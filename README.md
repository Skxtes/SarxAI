# SarxAI

Installeerbare studie-app (PWA). Upload lesmateriaal, kies een leermethode en laat SarxAI er studiemateriaal van maken.
De AI is Groq, via een Supabase Edge Function. De Groq-key staat alleen in Supabase Secrets en nooit in de app.

## Wat is nieuw
- **AI-verbinding opnieuw opgebouwd**: de app praat alleen nog met je Supabase Edge Function `sarxai-chat`, die met Groq praat. De key staat niet meer in `config.js`.
- **Foto's en PDF's lezen** gaat via een Groq-vision-model. De functie kiest zelf een model dat Groq echt aanbiedt en probeert een reservemodel als er een uitvalt. Foutmeldingen noemen de echte oorzaak.
- **Flashcards**: het typveld is weg. Je ziet alleen de kaart en de knoppen Nog niet en Weet ik. De voortgangsbalk heeft per kaart een blokje: groen = Weet ik, rood = Nog niet.
- **Planning op Home**: Sets > drie puntjes bij je planning > **Add to home** (of Remove from home). Alleen een planning die je zo toevoegt, staat op Home. In een geopende planning kan het ook met het huisje bovenin.
- **Echte meldingen** (zoals WhatsApp): reminders komen als systeemmelding binnen, ook als de app dicht is. Er komt geen popup meer in de app. Zie stap 4 hieronder.
- **Nieuw icoon**.

## Instellen: doe deze stappen in volgorde

### Stap 1: Groq-key in Supabase zetten
1. Ga naar https://console.groq.com/keys en maak een nieuwe key (Create API Key). Kopieer hem.
2. Ga naar https://supabase.com/dashboard en open je project.
3. Klik links op **Edge Functions**, dan op **Secrets** (staat dit er niet, ga dan naar Project Settings > Edge Functions > Secrets).
4. Klik **Add new secret**. Name: `GROQ_API_KEY`. Value: je key. Klik **Save**.
5. Verwijder in Groq (console.groq.com/keys) alle oude keys die je eerder gebruikte, vooral de key die in het oude `config.js` stond.

### Stap 2: Edge Function `sarxai-chat` vervangen
1. Supabase > **Edge Functions** > klik op **sarxai-chat**.
2. Open het tabblad **Code**. Selecteer alle tekst en verwijder die.
3. Open het bestand `supabase/functions/sarxai-chat/index.ts` uit deze map, kopieer alles en plak het erin.
4. Klik **Deploy updates**.
5. Open het tabblad **Details** en zet **Verify JWT** (soms "Enforce JWT Verification") **uit**. Klik Save. Dit is nodig omdat je app de nieuwe `sb_publishable_` sleutel gebruikt. Met JWT-controle aan weigert Supabase elke aanvraag en zie je in de app dat Supabase de aanvraag weigert.

### Stap 3: Controleer of de AI werkt
1. Open in je browser: `https://jzwglrsghjpnqloyyaos.supabase.co/functions/v1/sarxai-chat`
2. Je ziet `"ok":true` en een lijst met `textModels` en `visionModels`. Dat zijn de modellen die Groq nu echt beschikbaar heeft.
   - `"code":"missing_key"`: stap 1 niet gelukt (naam moet exact `GROQ_API_KEY` zijn).
   - `groqReachable:false`: de key is ongeldig. Maak een nieuwe en vervang de Secret.
3. Upload alle bestanden uit deze map naar GitHub (vervang de oude), open de app en maak een Samenvatting met een foto.

Wil je later een ander model? Voeg in Secrets `GROQ_TEXT_MODELS` of `GROQ_VISION_MODELS` toe met de modelnaam (meerdere gescheiden door een komma). De code hoef je dan niet te wijzigen.

### Stap 4: Echte meldingen aanzetten (ook als de app dicht is)
1. Open op je computer het bestand `tools/maak-vapid-sleutels.html` (dubbelklik) en klik **Maak mijn sleutels**. Je krijgt een openbare en een geheime sleutel.
2. Supabase > Edge Functions > Secrets > Add new secret, drie keer:
   - `VAPID_PUBLIC_KEY`: de openbare sleutel
   - `VAPID_PRIVATE_KEY`: de geheime sleutel
   - `VAPID_SUBJECT`: `mailto:` en je e-mailadres, bijvoorbeeld `mailto:naam@gmail.com`
3. Open `config.js` en zet de openbare sleutel tussen de aanhalingstekens bij `vapidPublicKey:''`.
4. Supabase > **SQL Editor** > **New query**. Plak de hele inhoud van `supabase/setup.sql` en klik **Run**. Geeft dit een fout over `pg_cron` of `pg_net`, ga dan naar Database > Extensions, zet beide aan en run het opnieuw.
5. Supabase > **Edge Functions** > **Deploy a new function** > **Via Editor**. Naam: `sarxai-push`. Plak de inhoud van `supabase/functions/sarxai-push/index.ts` en klik **Deploy**. Zet daarna bij Details **Verify JWT** uit.
6. Upload de bestanden opnieuw naar GitHub (in elk geval `config.js`).
7. Open de app op je telefoon > **Reminders** onderaan > **Meldingen aanzetten** > Toestaan. Tik daarna op **Testmelding sturen** en sluit de app. Binnen enkele seconden komt er een melding.
8. Android: zet batterij-optimalisatie voor Chrome (of de geïnstalleerde SarxAI-app) op Onbeperkt, anders kan Android meldingen vertragen.

Hoe het werkt: de app berekent je meldingen voor de komende 14 dagen en zet ze in Supabase. Elke minuut verstuurt Supabase wat aan de beurt is. Meldingen kunnen dus tot een minuut later komen. Open de app minstens elke twee weken om de meldingen te verlengen.

## Bestanden
- `index.html`: interface en stijlen.
- `config.js`: Supabase-adres en publieke sleutels. Geen geheimen.
- `lib.js`: iconen, parser, planning, downloadweergave en viewers.
- `app.js`: chat, AI-aanroepen, uploads, reminders, meldingen, widget en opslag.
- `sw.js`: service worker (offline en pushmeldingen).
- `supabase/functions/sarxai-chat`: de AI-functie (Groq).
- `supabase/functions/sarxai-push`: verstuurt de pushmeldingen.
- `supabase/setup.sql`: tabellen en de minuut-timer voor meldingen.
- `tools/maak-vapid-sleutels.html`: maakt de sleutels voor meldingen.
- `vendor/`: pdf.js om PDF's uit te lezen.

## Beperkingen
- De gratis Groq-limiet is klein (tokens per minuut en per dag). Bij "Free tier limit reached" even wachten.
- Een PWA kan geen echte Android-startschermwidget maken; de planning-widget zit bovenaan Home.
- Op iPhone werken meldingen alleen als je de app via Delen > Zet op beginscherm hebt geïnstalleerd (iOS 16.4 of nieuwer).
