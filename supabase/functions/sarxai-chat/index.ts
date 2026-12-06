// SarxAI backend: Supabase Edge Function die met Groq praat.
// De Groq-key staat ALLEEN in Supabase Secrets (naam: GROQ_API_KEY) en komt nooit in de app terecht.
//
// Aanroepen:
//   GET  /functions/v1/sarxai-chat   -> diagnose (is de key ingesteld, welke modellen zijn beschikbaar)
//   POST /functions/v1/sarxai-chat   -> { system, messages, temperature, maxTokens } -> { reply, model }

const GROQ = "https://api.groq.com/openai/v1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Eerste model dat werkt wordt gebruikt, de rest is reserve (uitgefaseerd model, rate limit of storing).
// Wil je later andere modellen? Zet in Supabase Secrets GROQ_TEXT_MODELS of GROQ_VISION_MODELS
// (komma-gescheiden). Je hoeft de code dan niet aan te passen.
const DEFAULT_TEXT = ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant"];
const DEFAULT_VISION = [
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "meta-llama/llama-4-maverick-17b-128e-instruct",
  "qwen/qwen3.8-27b",
];
const list = (name: string, fallback: string[]) => {
  const v = (Deno.env.get(name) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return v.length ? v : fallback;
};

// Lijst met modellen die Groq nu echt aanbiedt (10 minuten onthouden)
let modelCache: { at: number; ids: string[] } | null = null;
async function availableModels(key: string): Promise<string[] | null> {
  if (modelCache && Date.now() - modelCache.at < 600_000) return modelCache.ids;
  try {
    const r = await fetch(`${GROQ}/models`, { headers: { Authorization: `Bearer ${key}` } });
    if (!r.ok) return null;
    const d = await r.json();
    const ids = (d?.data ?? []).map((m: any) => String(m.id));
    if (!ids.length) return null;
    modelCache = { at: Date.now(), ids };
    return ids;
  } catch {
    return null;
  }
}
// Alleen modellen proberen die bestaan. Lukt de lijst niet op te halen, dan proberen we ze allemaal.
function usable(candidates: string[], ids: string[] | null) {
  if (!ids) return candidates;
  const ok = candidates.filter((m) => ids.includes(m));
  return ok.length ? ok : candidates;
}

type FilePart = { name?: string; media_type?: string; text?: string; data?: string };
type Msg = { role?: string; content?: unknown; files?: FilePart[] };

const IMG = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function toGroqMessages(system: string, messages: Msg[]) {
  const out: any[] = [{ role: "system", content: system }];
  let hasImage = false;
  for (const m of messages) {
    const text = String(m.content ?? "").trim();
    if (m.role === "assistant") {
      out.push({ role: "assistant", content: text || "-" });
      continue;
    }
    const files = Array.isArray(m.files) ? m.files : [];
    if (!files.length) {
      out.push({ role: "user", content: text || "-" });
      continue;
    }
    const parts: any[] = [];
    for (const f of files) {
      if (f.media_type === "text/plain") {
        if (typeof f.text === "string" && f.text.trim()) {
          parts.push({ type: "text", text: `Inhoud van bestand "${String(f.name ?? "lesmateriaal")}":\n\n${f.text}` });
        }
      } else if (f.data && IMG.has(String(f.media_type))) {
        hasImage = true;
        parts.push({ type: "image_url", image_url: { url: `data:${f.media_type};base64,${f.data}` } });
      }
    }
    parts.push({ type: "text", text: text || "Bekijk de bijlagen en gebruik de inhoud." });
    out.push({ role: "user", content: parts });
  }
  return { messages: out, hasImage };
}

// Reasoning-modellen schrijven soms hun gedachten in het antwoord; die moeten eruit
const clean = (s: string) => s.replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/^[\s\S]*?<\/think>/i, "").trim();

async function callGroq(key: string, model: string, messages: any[], temperature: number, maxTokens: number) {
  const body: Record<string, unknown> = { model, messages, temperature, max_completion_tokens: maxTokens };
  if (/gpt-oss/i.test(model)) body.reasoning_effort = "low";
  let r = await fetch(`${GROQ}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let raw = await r.text();
  // Ondersteunt dit model reasoning_effort niet? Dan zonder opnieuw proberen.
  if (r.status === 400 && body.reasoning_effort && /reasoning/i.test(raw)) {
    delete body.reasoning_effort;
    r = await fetch(`${GROQ}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    raw = await r.text();
  }
  let data: any = {};
  try { data = JSON.parse(raw); } catch { data = { error: { message: raw.slice(0, 500) } }; }
  return { r, data };
}

const origins = () => (Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((s) => s.trim()).filter(Boolean);

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  const key = Deno.env.get("GROQ_API_KEY");

  // Optioneel: alleen je eigen website mag deze functie gebruiken (Secret ALLOWED_ORIGINS)
  const allowed = origins();
  const origin = req.headers.get("origin");
  if (allowed.length && origin && !allowed.includes(origin)) return json({ error: "Deze website mag SarxAI niet gebruiken.", code: "origin" }, 403);

  // Diagnose: open de functie-URL in je browser om te zien of alles goed staat
  if (req.method === "GET") {
    if (!key) return json({ ok: false, code: "missing_key", error: "GROQ_API_KEY ontbreekt in Supabase Secrets." }, 503);
    const ids = await availableModels(key);
    return json({
      ok: !!ids,
      keyConfigured: true,
      groqReachable: !!ids,
      textModels: usable(list("GROQ_TEXT_MODELS", DEFAULT_TEXT), ids),
      visionModels: usable(list("GROQ_VISION_MODELS", DEFAULT_VISION), ids),
      note: ids ? "Alles werkt. Groq-key is geldig." : "Groq niet bereikbaar of de key wordt geweigerd.",
    });
  }
  if (req.method !== "POST") return json({ error: "Gebruik POST." }, 405);

  try {
    if (!key) {
      return json({ error: "GROQ_API_KEY ontbreekt. Voeg deze toe bij Supabase > Edge Functions > Secrets en probeer opnieuw.", code: "missing_key" }, 503);
    }
    let input: any;
    try { input = await req.json(); } catch { return json({ error: "Ongeldig verzoek (geen JSON).", code: "bad_request" }, 400); }
    const msgs: Msg[] = Array.isArray(input?.messages) ? input.messages : [];
    if (!msgs.length) return json({ error: "Er is geen chatbericht meegestuurd.", code: "bad_request" }, 400);
    const system = typeof input?.system === "string" && input.system.trim() ? input.system : "Je bent SarxAI, een Nederlandse studie-assistent.";
    const temperature = Math.min(1.2, Math.max(0, Number(input?.temperature ?? 0.5)));
    const maxTokens = Math.min(8000, Math.max(200, Math.round(Number(input?.maxTokens ?? 7000))));

    const { messages, hasImage } = toGroqMessages(system, msgs);
    const ids = await availableModels(key);
    const models = usable(hasImage ? list("GROQ_VISION_MODELS", DEFAULT_VISION) : list("GROQ_TEXT_MODELS", DEFAULT_TEXT), ids);

    let last: { status: number; message: string; code?: string } | null = null;
    for (const model of models) {
      let res;
      try {
        res = await callGroq(key, model, messages, temperature, maxTokens);
      } catch (e) {
        last = { status: 502, message: `Groq niet bereikbaar: ${e instanceof Error ? e.message : String(e)}`, code: "network" };
        continue;
      }
      const { r, data } = res;
      if (r.ok) {
        const reply = clean(String(data?.choices?.[0]?.message?.content ?? ""));
        if (reply) return json({ reply, model });
        last = { status: 502, message: `Model ${model} gaf een leeg antwoord.`, code: "empty" };
        continue;
      }
      const message = String(data?.error?.message ?? `Groq gaf HTTP ${r.status} terug.`);
      last = { status: r.status, message, code: String(data?.error?.code ?? "") };
      // Ongeldige key: andere modellen proberen heeft geen zin
      if (r.status === 401) return json({ error: "De Groq-key is ongeldig of ingetrokken. Maak een nieuwe en zet die in Supabase Secrets (GROQ_API_KEY).", code: "bad_key", status: 401, detail: message }, 502);
      // Aanvraag te groot: nog een model proberen helpt niet
      if (r.status === 413 || /request too large|reduce (your|the) (message|input)|context.?length|too many tokens/i.test(message)) {
        return json({ error: message, code: "too_large", status: 413, tooLarge: true }, 502);
      }
      // Probleem met de afbeelding zelf (formaat, te groot): ander model helpt meestal niet
      if (hasImage && r.status === 400 && /image|base64|media|pixel|decode/i.test(message) && !/model/i.test(message)) {
        return json({ error: message, code: "bad_image", status: 400, fileError: true }, 502);
      }
      // Model bestaat niet meer, rate limit van dit model of storing: volgende model
      if ([400, 403, 404, 408, 409, 422, 429].includes(r.status) || r.status >= 500) continue;
      break;
    }
    const st = last?.status ?? 502;
    return json({
      error: last?.message ?? "Geen model beschikbaar.",
      code: last?.code ?? "failed",
      status: st,
      rateLimited: st === 429,
      fileError: hasImage && st === 400,
    }, 502);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e), code: "internal" }, 500);
  }
}

Deno.serve(handler);
