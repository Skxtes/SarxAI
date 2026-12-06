// SarxAI meldingen: echte pushmeldingen (ook als de app dicht is), zoals WhatsApp.
//
// De app stuurt hier per apparaat de komende meldingen heen ("sync"). Elke minuut roept Supabase (pg_cron)
// deze functie aan met { action: "tick" }; die verstuurt alles wat dan aan de beurt is via Web Push.
//
// Secrets (Supabase > Edge Functions > Secrets):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (bijv. mailto:jij@example.com)
// SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY zijn automatisch beschikbaar.
import webpush from "npm:web-push@3.6.7";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const MAX_EVENTS = 400;
const HORIZON_MS = 15 * 24 * 3600 * 1000;
const clip = (v: unknown, n: number) => String(v ?? "").slice(0, n);

function db() {
  const base = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/$/, "") + "/rest/v1";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const call = async (path: string, init: RequestInit & { prefer?: string } = {}) => {
    const { prefer, ...rest } = init;
    const res = await fetch(base + path, { ...rest, headers: { ...headers, ...(prefer ? { Prefer: prefer } : {}) } });
    const text = await res.text();
    if (!res.ok) throw new Error(`Database ${res.status}: ${text.slice(0, 300)}`);
    return text ? JSON.parse(text) : null;
  };
  return { call, ready: !!key && !!Deno.env.get("SUPABASE_URL") };
}

let vapidDone = false;
function setupVapid() {
  if (vapidDone) return true;
  const pub = Deno.env.get("VAPID_PUBLIC_KEY"), priv = Deno.env.get("VAPID_PRIVATE_KEY");
  if (!pub || !priv) return false;
  webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT") || "mailto:sarxai@example.com", pub, priv);
  vapidDone = true;
  return true;
}

const validSub = (s: any) => s && typeof s.endpoint === "string" && s.endpoint.startsWith("https://") && s.keys?.p256dh && s.keys?.auth;
const validId = (s: unknown) => typeof s === "string" && /^[A-Za-z0-9_-]{16,80}$/.test(s);

async function sendOne(sub: any, payload: Record<string, unknown>) {
  return webpush.sendNotification(sub, JSON.stringify(payload), { TTL: 3600, urgency: "high" });
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method === "GET") {
    return json({
      ok: setupVapid() && db().ready,
      vapidConfigured: !!Deno.env.get("VAPID_PUBLIC_KEY") && !!Deno.env.get("VAPID_PRIVATE_KEY"),
      databaseConfigured: db().ready,
    });
  }
  if (req.method !== "POST") return json({ error: "Gebruik POST." }, 405);
  try {
    if (!setupVapid()) return json({ error: "VAPID_PUBLIC_KEY of VAPID_PRIVATE_KEY ontbreekt in Supabase Secrets.", code: "missing_vapid" }, 503);
    const d = db();
    if (!d.ready) return json({ error: "Database niet beschikbaar in de functie.", code: "no_db" }, 503);
    const input = await req.json().catch(() => ({}));
    const action = String(input?.action ?? "");

    // --- Apparaat + komende meldingen opslaan ---
    if (action === "sync") {
      if (!validId(input.deviceId) || !validSub(input.subscription)) return json({ error: "Ongeldig apparaat of abonnement.", code: "bad_request" }, 400);
      const id = input.deviceId as string;
      const now = Date.now();
      const events = (Array.isArray(input.events) ? input.events : []).slice(0, MAX_EVENTS)
        .map((e: any) => ({ at: new Date(e?.at).getTime(), title: clip(e?.title || "SarxAI", 80), body: clip(e?.body, 300), tag: clip(e?.tag, 80) }))
        .filter((e: any) => Number.isFinite(e.at) && e.at > now - 60_000 && e.at < now + HORIZON_MS && e.body);
      await d.call("/push_devices?on_conflict=device_id", {
        method: "POST", prefer: "resolution=merge-duplicates,return=minimal",
        body: JSON.stringify({ device_id: id, subscription: input.subscription, updated_at: new Date().toISOString() }),
      });
      await d.call(`/push_queue?device_id=eq.${id}&sent=eq.false`, { method: "DELETE", prefer: "return=minimal" });
      if (events.length) {
        await d.call("/push_queue", {
          method: "POST", prefer: "return=minimal",
          body: JSON.stringify(events.map((e: any) => ({ device_id: id, fire_at: new Date(e.at).toISOString(), title: e.title, body: e.body, tag: e.tag || null }))),
        });
      }
      return json({ ok: true, queued: events.length });
    }

    // --- Apparaat verwijderen (meldingen uit) ---
    if (action === "unsubscribe") {
      if (!validId(input.deviceId)) return json({ error: "Ongeldig apparaat.", code: "bad_request" }, 400);
      await d.call(`/push_devices?device_id=eq.${input.deviceId}`, { method: "DELETE", prefer: "return=minimal" });
      return json({ ok: true });
    }

    // --- Testmelding direct versturen ---
    if (action === "test") {
      if (!validId(input.deviceId)) return json({ error: "Ongeldig apparaat.", code: "bad_request" }, 400);
      const rows = await d.call(`/push_devices?device_id=eq.${input.deviceId}&select=subscription`);
      if (!rows?.length) return json({ error: "Dit apparaat is nog niet aangemeld voor meldingen.", code: "unknown_device" }, 404);
      try {
        await sendOne(rows[0].subscription, { title: "SarxAI", body: "Meldingen werken! Zo ziet een reminder eruit.", tag: "sarx-test" });
      } catch (e: any) {
        if (e?.statusCode === 404 || e?.statusCode === 410) {
          await d.call(`/push_devices?device_id=eq.${input.deviceId}`, { method: "DELETE", prefer: "return=minimal" });
          return json({ error: "Dit apparaat is niet meer geldig. Zet meldingen opnieuw aan.", code: "expired" }, 410);
        }
        return json({ error: `Versturen mislukt: ${e?.body || e?.message || e}`, code: "send_failed", status: e?.statusCode ?? 502 }, 502);
      }
      return json({ ok: true });
    }

    // --- Elke minuut: verstuur wat aan de beurt is ---
    if (action === "tick") {
      const now = Date.now();
      const due = await d.call(
        `/push_queue?sent=eq.false&fire_at=lte.${encodeURIComponent(new Date(now).toISOString())}` +
        `&fire_at=gte.${encodeURIComponent(new Date(now - 2 * 3600 * 1000).toISOString())}&order=fire_at.asc&limit=300&select=id,device_id,title,body,tag`,
      ) as any[];
      let sent = 0, failed = 0;
      if (due.length) {
        const ids = [...new Set(due.map((x) => x.device_id))];
        const devs = await d.call(`/push_devices?device_id=in.(${ids.join(",")})&select=device_id,subscription`) as any[];
        const subs = new Map(devs.map((x) => [x.device_id, x.subscription]));
        const gone: string[] = [];
        await Promise.all(due.map(async (m) => {
          const sub = subs.get(m.device_id);
          if (!sub) { failed++; return; }
          try { await sendOne(sub, { title: m.title, body: m.body, tag: m.tag || `sarx-${m.id}` }); sent++; }
          catch (e: any) { failed++; if (e?.statusCode === 404 || e?.statusCode === 410) gone.push(m.device_id); }
        }));
        await d.call(`/push_queue?id=in.(${due.map((x) => x.id).join(",")})`, { method: "PATCH", prefer: "return=minimal", body: JSON.stringify({ sent: true }) });
        for (const g of new Set(gone)) await d.call(`/push_devices?device_id=eq.${g}`, { method: "DELETE", prefer: "return=minimal" });
      }
      // Opruimen: oude rijen weg
      await d.call(`/push_queue?fire_at=lt.${encodeURIComponent(new Date(now - 24 * 3600 * 1000).toISOString())}`, { method: "DELETE", prefer: "return=minimal" }).catch(() => {});
      return json({ ok: true, due: due.length, sent, failed });
    }

    return json({ error: "Onbekende actie.", code: "bad_request" }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e), code: "internal" }, 500);
  }
}

Deno.serve(handler);
