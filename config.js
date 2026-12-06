/* SarxAI instellingen. Hier staan GEEN geheimen: de Groq-key staat veilig in Supabase Secrets (GROQ_API_KEY). */
window.SARX_CONFIG={
  supabaseUrl:'https://jzwglrsghjpnqloyyaos.supabase.co',
  supabaseKey:'sb_publishable_r-AXKV-CEL2JjO8CdFc8jQ_bp0oL10I',   // publieke sleutel, mag in de app staan
  chatFunction:'sarxai-chat',
  pushFunction:'sarxai-push',
  // Publieke VAPID-sleutel voor echte meldingen (maak je met tools/maak-vapid-sleutels.html, zie README)
  vapidPublicKey:'',
  maxImages:3,          // maximaal aantal afbeeldingen per bericht
  maxFileChars:24000    // maximaal aantal tekens uit PDF's/TXT per vraag (gratis Groq-limiet)
};
