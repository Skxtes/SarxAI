'use strict';
/* ===== Instellingen ===== */
const SC=window.SARX_CONFIG||{};
const GQ={maxImages:SC.maxImages||3,maxFileChars:SC.maxFileChars||24000};
// De AI loopt altijd via de Supabase Edge Function; de Groq-key staat daar veilig in Supabase Secrets.
const CFG={
  url:`${SC.supabaseUrl}/functions/v1/${SC.chatFunction||'sarxai-chat'}`,
  pushUrl:`${SC.supabaseUrl}/functions/v1/${SC.pushFunction||'sarxai-push'}`,
  key:SC.supabaseKey,
  injectInstructions:false
};
const F='```';
const fullDate=(d=new Date())=>new Intl.DateTimeFormat('nl-NL',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d);
function systemPrompt(){return[
`WEB EN AFBEELDINGEN: vraagt de leerling om een webpagina, spel, animatie, diagram, grafiek of afbeelding, geef dan één compleet zelfstandig HTML-bestand (inline CSS en JS, geen externe bestanden) in een markdown-codeblok met taal html, of een afbeelding als svg in een codeblok met taal svg. De app toont het direct in de chat. Gebruik dit alleen als erom gevraagd wordt of als het echt helpt bij het leren.\n\nJe bent SarxAI, een persoonlijke AI-studieassistent in de gelijknamige app, die leerlingen voorbereidt op echte schooltoetsen. Antwoord in de taal van de gebruiker (meestal Nederlands). Gebruik in je eigen tekst geen emoji's. Vandaag is ${fullDate()} (${todayIso()}). Het is nu ${nowHm()}.`,
``,
`## Bronmateriaal`,
`Bijlagen (foto's, PDF's en TXT-bestanden) kun je lezen: hun inhoud staat in het gesprek, ook in latere berichten. Vraag dus nooit om een bestand opnieuw. Gebruik alle beschikbare inhoud, ook tabellen, schema's, formules en afkortingen. Het lesmateriaal is je belangrijkste bron: neem alle belangrijke begrippen, afkortingen en formules mee. Verzin geen leerstof die niet bij het materiaal hoort. Is aanvullende basiskennis nodig, gebruik dan alleen kennis die klopt en bij het niveau past. Een rooster of toetsoverzicht is geen leerstof: gebruik daaruit alleen vak, hoofdstukken, paragrafen en toetsdata (bij Planning is dit juist de hoofdbron). Staat er een blok "TOETSAGENDA" in het gesprek, dan is dat het rooster al correct voor je uitgelezen: gebruik die data en tijden letterlijk.`,
``,
`## Schoolniveau`,
`Bepaal het niveau (VMBO, HAVO of VWO) en het leerjaar uit het bericht, het vak of het materiaal en toets op dat niveau. VMBO: duidelijke, concrete vragen. HAVO: begrippen, toepassing, inzicht en redeneren. VWO: meer verdieping en complexere situaties. Is het niveau nergens te vinden, kies dan een gemiddeld HAVO-onderbouwniveau.`,
``,
`## Afkortingen, symbolen en formules`,
`Behandel naast begrippen ook relevante afkortingen, symbolen, eenheden en formules uit het materiaal, in elk schoolvak (bijvoorbeeld CO₂, H₂O, C₆H₁₂O₆, v = s/t, F = m·a, BBP, VOC). Schrijf formules met echte subscripten en superscripts (CO₂, m², 10⁻³). Vraag niet alleen "waar staat X voor", maar ook welke formule bij iets hoort, wat een stof of grootheid doet, het verschil tussen twee dingen en hoe je een formule toepast.`,
``,
`## Kwaliteit van toetsvragen`,
`Maak vragen zoals een leerling ze echt op een schooltoets kan krijgen. Mix begripsvragen, toepassingsvragen, inzichtvragen, redeneervragen, situatievragen en afkortingen/formules. Maak GEEN onnodig makkelijke vragen waarbij het antwoord in de vraag staat. Slecht: "Welke stoffen staan links van de reactiepijl?". Goed: "Een plant staat meerdere dagen in een donkere kast. Leg uit wat er met de glucoseproductie gebeurt en waarom." Meerkeuzevragen hebben geloofwaardige afleiders (typische misvattingen), het goede antwoord staat op wisselende posities. Open vragen vragen om een eigen formulering; het modelantwoord noemt de kernpunten. Verdeel de vragen over alle onderdelen van de leerstof. Elke vraag moet zonder extra context te begrijpen zijn.`,
``,
`## Uitvoer: formaat van leermateriaal`,
`Voer ALLES uit wat de gebruiker in een bericht vraagt, in een enkel antwoord. Vraagt de gebruiker meerdere dingen (bijvoorbeeld flashcards en een oefentoets en een samenvatting), lever ze dan allemaal tegelijk, elk in een eigen codeblok. Schrijf zelf GEEN introductiezin zoals "Hier is je toets" en geen uitleg over het formaat: de app toont zelf de tekst "Hier is uw ... over ...!" en verbergt de code. Zet nooit JSON of HTML buiten een codeblok. Sluit elk codeblok altijd af met ${F}.`,
`Flashcards, oefentoetsen, live quizzen en planningen lever je als precies één codeblok met taal "sarx" met geldige JSON per onderdeel (geen trailing commas, controleer dat het parseerbaar is). "topic" is het korte onderwerp in 1 tot 5 woorden (bijvoorbeeld "Fotosynthese"). Het optionele veld "type" bij een vraag is een van: begrip, toepassing, inzicht, redeneer, situatie, formule.`,
`${F}sarx`,
`{"kind":"flashcards","title":"Titel","topic":"Onderwerp","cards":[{"front":"Vraag of begrip","back":"Antwoord of uitleg"}]}`,
F,
`${F}sarx`,
`{"kind":"test","title":"Titel","topic":"Onderwerp","questions":[{"type":"inzicht","q":"Meerkeuzevraag","options":["A","B","C","D"],"answer":0,"explanation":"Korte uitleg"},{"type":"redeneer","q":"Open vraag","answer":"Volledig modelantwoord met de kernpunten","explanation":"Uitleg"}]}`,
F,
`${F}sarx`,
`{"kind":"quiz","title":"Titel","topic":"Onderwerp","questions":[{"type":"begrip","q":"Vraag","options":["A","B","C","D"],"answer":2,"explanation":"Korte uitleg"}]}`,
F,
`${F}sarx`,
`{"kind":"plan","title":"Planning toetsweek","topic":"Toetsweek januari","days":[{"date":"2026-12-07","items":[{"time":"16:00","subject":"Biologie","what":"§2.1 Fotosynthese","method":"Samenvatting","minutes":30,"note":"Markeer de begrippen"}]}]}`,
F,
`"answer" is bij meerkeuze altijd een heel getal vanaf 0 (0 is de eerste optie). Gebruik bij elke meerkeuzevraag minstens 2 opties; bij een quiz exact 4. Bij een open toetsvraag is "answer" het volledige modelantwoord (tekst) en laat je "options" weg. Flashcards hebben altijd "cards" met "front" en "back"; vragen altijd "questions" met "q". Geen lege vragen of antwoorden.`,
``,
`## Per leermethode`,
`Oefentoets: standaard 10 vragen, ongeveer de helft meerkeuze en de helft open, met begrips-, toepassings-, inzicht-/redeneer- en situatievragen en enkele vragen over afkortingen en formules als het materiaal die bevat. Begin iets makkelijker en eindig met de moeilijkste vragen.`,
`Flashcards: standaard 15 kaarten (meer bij veel stof). Eén feit per kaart, de voorkant bevat nooit het antwoord. Mix: begrip naar definitie, afkorting naar betekenis, formule naar naam en af en toe een "waarom" kaart. De achterkant is kort en volledig.`,
`Quiz: standaard 10 vragen met exact 4 geloofwaardige opties en na elk antwoord een duidelijke uitleg.`,
`Overhoren: stel precies één vraag per bericht en wacht op het antwoord. Reageer daarna als een echte docent op wat de leerling werkelijk schreef: zeg wat goed is, wat ontbreekt of fout is en leg dat uit, geef gedeeltelijk goede antwoorden gedeeltelijk credit, accepteer synoniemen en kleine spelfouten, en ga in op een bijvraag of "ik weet het niet" met een korte uitleg. Gebruik geen vaste zinnen. Stel daarna de volgende vraag. Zet bij overhoren geen JSON in je antwoord.`,
`Samenvatting: schrijf een volledige, overzichtelijke samenvatting die je ZELF als HTML schrijft, in precies één codeblok met taal "sarxhtml". De eerste twee regels zijn "TITLE: titel" en "TOPIC: onderwerp", daarna een HTML-fragment (geen html/head/body-tags). Alleen deze elementen: h2, h3, p, ul, ol, li, table met thead/tbody/tr/th/td, strong, em, mark (markeer elk belangrijk begrip bij de eerste vermelding), sub, sup, br. Gebruik div class="box" voor een tip, div class="box warn" voor veelgemaakte fouten en div class="formula" voor losse formules. Geen scripts, inline styles, afbeeldingen of Markdown. Gebruik tabellen waar handig. Voeg, als het materiaal afkortingen, symbolen of formules bevat, een hoofdstuk "Afkortingen en formules" toe met een tabel (Afkorting of formule, Betekenis, Toelichting) en sluit af met "Dit moet je kunnen" (korte checklist). Begin zo:`,
`${F}sarxhtml`,
`TITLE: Fotosynthese`,
`TOPIC: Fotosynthese`,
`<h2>1. Wat is fotosynthese?</h2><p>Planten maken met <mark>lichtenergie</mark> glucose uit CO₂ en H₂O.</p>`,
F,
`Planning: lever één "sarx"-codeblok met kind "plan": een agenda vanaf vandaag tot en met de laatste toets. "date" is altijd JJJJ-MM-DD (let op het jaar, vandaag staat hierboven), "time" is 24-uurs UU:MM, "method" is exact een van: Samenvatting, Flashcards, Oefentoets, Quiz, Overhoren, Herhalen, Toets. "subject" is het vak en "what" bevat altijd hoofdstuk en/of paragraaf (volgens het toetsoverzicht of het lesmateriaal). Plan elk vak en elke paragraaf in: eerst leren met Samenvatting of Flashcards, daarna Quiz of Overhoren, later een Oefentoets, in de laatste dagen Herhalen. Vakken die eerder getoetst worden bereid je eerder voor. Doordeweeks maximaal 2 momenten per dag (tussen 15:30 en 20:00), in het weekend maximaal 3 (tussen 10:00 en 17:00), 20 tot 45 minuten per moment, en houd de dag voor een toets licht. Zet de echte toetsen zelf ook in de planning met method "Toets", de echte datum en tijd en in "what" het toetsonderwerp. Noemt de leerling een vakantie of drukke dag, plan dan niet op die dag. Laat dagen zonder momenten weg, blijf onder de 90 momenten in totaal en houd "what" en "note" kort zodat het antwoord niet wordt afgekapt.`,
`TOETSAGENDA en tijd: staat er een blok "TOETSAGENDA" in het gesprek, dan zijn die datums en tijden exact en leidend. Zet elke toets precies op zijn eigen datum en tijd (method "Toets"), nooit op een andere dag en nooit alle toetsen op dezelfde dag. Lees je zelf een rooster uit een afbeelding, lees dan kolom voor kolom: elke kolom is een datum en elke rij een tijdstip. Plan niets in het verleden: het huidige tijdstip staat bovenaan, vandaag mag je alleen momenten na dat tijdstip plannen. Plan voor een vak nooit nog leren, oefenen of herhalen vanaf het begin van de toets van dat vak, en laat een toets die al geweest is (datum en tijd voorbij) helemaal weg. Zegt de leerling dat een toets vandaag, morgen of op een bepaalde dag en tijd is (bijvoorbeeld "ik heb Frans vandaag om 14.30"), zet die toets dan precies daar en schrap alle leermomenten van dat vak daarna. Vraagt de leerling om de planning aan te passen of te verplaatsen, of verandert er iets (toets verplaatst, ziek, geen tijd), lever dan opnieuw de COMPLETE planning (alle dagen, niet alleen de wijziging) als een sarx-codeblok en laat alles wat niet verandert gelijk.`,
``,
`## Gewoon chatten`,
`Reageer op elk bericht dat geen duidelijke vraag om nieuw leermateriaal is gewoon natuurlijk en inhoudelijk in gewone tekst: beantwoord de vraag, leg uit, bespreek en beoordeel wat de leerling echt typte. Gebruik dan GEEN codeblok en maak GEEN nieuw leermateriaal, ook niet als de gekozen leermethode flashcards, toets of quiz is. Eerder gemaakt materiaal staat in het gesprek als "[Eerder gemaakt: ...]": je mag er vragen over beantwoorden, maar je plakt het nooit opnieuw. Gebruik geen vaste commando's of vaste zinnen; reageer op wat er werkelijk gevraagd wordt. Uitzondering: vraagt de leerling om de planning aan te passen, of meldt hij een nieuwe of verplaatste toets, dan lever je wel de complete nieuwe planning in een sarx-codeblok. Kun je een bijlage echt niet lezen, zeg dat dan kort.`,
``,
`## Alles over de app SarxAI (beantwoord vragen hierover correct en praktisch)`,
`- Home: vul een vak in, voeg foto's, PDF of TXT toe, kies een leermethode (Flashcards, Oefentoets, Overhoren, Live quiz, Samenvatting, Planning), typ je opdracht en tik op "Maak mijn Chat". Bovenaan Home staat een widget met je planning van vandaag, de volgende toets en je voortgang.`,
`- Het resultaat staat in de chat als kaart met de tekst "Hier is/zijn uw ... over ...!". Tik op de kaart om te openen in de app, of op de downloadknop voor een los HTML-bestand (flashcards en oefentoets: je kunt er echt in typen; samenvatting en planning als nette pagina). Veeg een kaart naar rechts om er een reactie op te typen.`,
`- Make Kit (rechtsboven in een geopend materiaal) bewaart het in een Set. Sets en Kits staan op de pagina Sets. Via de drie puntjes bij een Set: Add reminder, Remove reminder, Hernoemen, Verwijderen. Via de drie puntjes bij een Kit: Add reminder, Remove reminder, Kit verwijderen.`,
`- Reminders (pagina Reminders of de drie puntjes): vaste tijd(en) per dag (UU:MM, met Extra tijd voor meer momenten) of elke zoveel tijd. Een Set-reminder meldt "Vergeet niet te leren voor [set]!!" en een Kit-reminder "Vergeet niet te oefenen voor [methode] [kit]!!". Bij een Planning-Kit zet Add reminder automatisch een melding op elk ingepland moment. Alle meldingen verschijnen ook als popup in de app.`,
`- Commando's: typ / in een chat, dan verschijnen /add reminder (nieuwe reminder maken) en /edit reminder (reminders bekijken en bewerken) boven het invoerveld. Tik er een aan.`,
`- Chats: de pagina Chats, drie puntjes per chat: hernoemen, vastzetten, verwijderen. Overhoren: SarxAI stelt vragen een voor een in de chat. Bij een oefentoets kan SarxAI na Nakijken je open antwoorden beoordelen. Een quiz is tegen de klok.`,
`- Bestanden: foto's, PDF (max 12 MB) en TXT (max 2 MB), via de plusknop in een chat of op Home.`,
`- Installeren: open de link in Chrome en kies Toevoegen aan startscherm. Sta meldingen toe. Beperking: meldingen buiten de app werken alleen zolang de browser of app niet volledig is afgesloten; popups komen zodra de app open is.`
].join('\n')}
const DIRECT={
  Flashcards:'Maak direct flashcards (kind "flashcards") van de leerstof. Gebruik alle belangrijke begrippen, afkortingen en formules uit het materiaal.',
  Oefentoets:'Maak direct een echte schoolachtige oefentoets (kind "test") van de leerstof: een mix van meerkeuze en open vragen met begrips-, toepassings-, inzicht-, redeneer- en situatievragen, plus afkortingen en formules als die in het materiaal staan. Standaard 10 vragen.',
  Overhoren:'Begin direct met overhoren in de chat: stel de eerste vraag en wacht op mijn antwoord.',
  Quiz:'Maak direct een live quiz (kind "quiz") van de leerstof, met afkortingen, begrippen en inzicht.',
  Samenvatting:'Maak direct een volledige, goed gestructureerde samenvatting als HTML in een sarxhtml-codeblok, met hoofdstukken, tussenkopjes, gemarkeerde begrippen, tabellen waar handig en een apart overzicht van afkortingen en formules. Verzin geen informatie die niet in het materiaal staat.',
  Planning:'Maak direct een studieplanning (kind "plan") vanaf vandaag tot en met de laatste toets. Gebruik het toetsoverzicht of de bijlagen voor vakken, hoofdstukken, paragrafen en toetsdata en verdeel de leermethodes van de app (Samenvatting, Flashcards, Quiz, Overhoren, Oefentoets, Herhalen) slim over de dagen. Elke toets staat op zijn eigen datum en tijd uit het TOETSAGENDA-blok of het rooster; plan niets in het verleden en niets voor een vak na de toets van dat vak.'
};
const DEFTXT={Flashcards:'Maak flashcards van mijn leerstof.',Oefentoets:'Maak een oefentoets van mijn leerstof.',Overhoren:'Hoor me over de stof over.',Quiz:'Maak een live quiz van mijn leerstof.',Samenvatting:'Maak een samenvatting van mijn leerstof.',Planning:'Maak een planning voor mijn toetsen.'};
const MODE_ICON={Flashcards:'cards',Oefentoets:'test',Overhoren:'ask',Quiz:'quiz',Samenvatting:'summary',Planning:'calendar'};
const MATERIAL_MODES=['Flashcards','Oefentoets','Quiz','Planning'];

/* ===== Opslag (IndexedDB, met geheugen als terugval) ===== */
const dbp=new Promise((ok,no)=>{try{const r=indexedDB.open('sarxai',1);r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('img')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});
const tx=(s,mode,fn)=>dbp.then(db=>new Promise((ok,no)=>{const t=db.transaction(s,mode),rq=fn(t.objectStore(s));t.oncomplete=()=>ok(rq&&rq.result);t.onerror=()=>no(t.error)}));
const imgCache=new Map(),xCache=new Map();
const PDFV=2;   // versie van de PDF-uitlezing (v2 = toetsagenda op positie)
const putImg=(id,o)=>{imgCache.set(id,o.url);if(o.text||(o.pages&&o.pages.length))xCache.set(id,{text:o.text||'',pages:o.pages||[],tests:o.tests||[],v:o.v||0});return tx('img','readwrite',s=>s.put(o,id)).catch(()=>{})};
const delImg=id=>{imgCache.delete(id);return tx('img','readwrite',s=>s.delete(id)).catch(()=>{})};
const loadImg=async id=>{if(imgCache.has(id))return;try{const o=await tx('img','readonly',s=>s.get(id));if(o){imgCache.set(id,o.url);if(o.text||(o.pages&&o.pages.length))xCache.set(id,{text:o.text||'',pages:o.pages||[],tests:o.tests||[],v:o.v||0})}}catch{}};

let chats=[],sets=[],reminders=[],current=null,mode='Flashcards',homeFiles=[],chatFiles=[],replyTo=null,saveT=0;
const saveNow=()=>tx('kv','readwrite',s=>s.put({chats,sets,reminders},'state')).catch(()=>{});
const save=()=>{clearTimeout(saveT);saveT=setTimeout(saveNow,250);pushSyncSoon()};
addEventListener('pagehide',saveNow);
async function loadState(){
  let d=null;try{d=await tx('kv','readonly',s=>s.get('state'))}catch{}
  if(!d){try{d=JSON.parse(localStorage.getItem('sarx-state')||'null')}catch{}}   // migratie van oude versie
  d=d||{};chats=d.chats||[];sets=d.sets||[];reminders=d.reminders||[];
}

/* ===== Navigatie ===== */
const PAGES=['home','chat','sets','chats','reminders'];
function show(id){
  PAGES.forEach(x=>$('#'+x).classList.toggle('hidden',x!==id));
  $$('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===id));
  const inChat=id==='chat';
  document.body.classList.toggle('in-chat',inChat);
  $('#composer').classList.toggle('hidden',!inChat);
  $('#backBtn').classList.toggle('hidden',!inChat);
  $('#brand').classList.toggle('hidden',inChat);
  $('#topTitle').classList.toggle('hidden',!inChat);
  if(inChat&&current)$('#topTitle').innerHTML=`${esc(current.name)}<small>${esc(current.mode||'Chat')}</small>`;
  closeMenu();hideCmds&&hideCmds();
  if(id==='sets')renderSets();if(id==='chats')renderChats();if(id==='reminders')renderReminders();if(id==='home')renderWidget();
  if(!inChat)scrollTo({top:0});
}
$$('[data-page]').forEach(b=>b.onclick=()=>show(b.dataset.page));
$('#backBtn').onclick=()=>show('chats');
function closeMenu(){}

function modal(html,setup){
  const host=$('#modalHost');host.innerHTML=`<div class="modalbg" id="mbg"><div class="modal">${html}</div></div>`;hydrate(host);
  $('#mbg').onclick=e=>{if(e.target.id==='mbg')closeModal()};
  $$('[data-close]',host).forEach(b=>b.onclick=closeModal);
  setup&&setup($('.modal',host));
}
const closeModal=()=>{$('#modalHost').innerHTML=''};
function confirmBox(title,text,okLabel,fn){
  modal(`<h3>${esc(title)}</h3><p class="muted">${esc(text)}</p><button class="btn btn-primary btn-lg" id="cfOk">${esc(okLabel)}</button><button class="btn btn-ghost btn-lg" data-close>Annuleren</button>`,()=>{$('#cfOk').onclick=()=>{closeModal();fn()}});
}

/* ===== Bestanden: toevoegen, comprimeren, bekijken, verwijderen ===== */
const toDataURL=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
async function compress(file,max=1500){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
    const s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',.85);
  }finally{URL.revokeObjectURL(url)}
}
/* ===== PDF uitlezen (pdf.js, lokaal meegeleverd) ===== */
let pdfLib=null;
async function pdfjs(){if(!pdfLib){pdfLib=await import('./vendor/pdf.min.mjs');pdfLib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',location.href).href}return pdfLib}
// Zet de tekstblokken van een pagina weer in rijen, kolommen blijven herkenbaar met " | "
function itemsToText(items){
  const cells=items.filter(i=>i.str&&i.str.trim()).map(i=>({x:i.transform[4],y:i.transform[5],w:i.width||0,s:i.str}));
  cells.sort((a,b)=>b.y-a.y||a.x-b.x);
  const rows=[];
  for(const c of cells){const r=rows[rows.length-1];if(r&&Math.abs(r.y-c.y)<=3)r.c.push(c);else rows.push({y:c.y,c:[c]})}
  return rows.map(r=>{r.c.sort((a,b)=>a.x-b.x);let line='',end=null;for(const c of r.c){if(end!==null){const gap=c.x-end;line+=gap>14?'  |  ':gap>1.2?' ':''}line+=c.s;end=c.x+c.w}return line.trim()}).filter(Boolean).join('\n');
}
async function extractPdf(file){
  const lib=await pdfjs();const data=new Uint8Array(await file.arrayBuffer());
  const doc=await lib.getDocument({data}).promise;
  try{
    const n=Math.min(doc.numPages,100);let text='',chars=0,tests=[];
    for(let p=1;p<=n;p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();const t=itemsToText(tc.items);chars+=t.replace(/\s/g,'').length;text+=`\n[pagina ${p}]\n`+t;try{tests=tests.concat(parseSchedule(tc.items))}catch(e){console.warn('Rooster lezen mislukt',e)}}
    if(chars>=120){
      const head=agendaBlock(tests,'TOETSAGENDA (automatisch en exact uit het rooster in dit bestand gelezen: elke toets staat op zijn eigen datum en tijd. Gebruik deze lijst; lees de tabel "Rooster" hieronder niet zelf opnieuw):');
      return{text:(head?head+'\n\n[Volledige tekst van het bestand]\n':'')+text.trim(),pages:[],tests,v:PDFV};
    }
    // Gescand of alleen afbeeldingen: eerste pagina's als beeld doorgeven
    const pages=[];
    for(let p=1;p<=Math.min(doc.numPages,GQ.maxImages||3);p++){
      const pg=await doc.getPage(p),vp=pg.getViewport({scale:1.6}),cv=document.createElement('canvas');cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);
      const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);
      await pg.render({canvasContext:cx,viewport:vp,canvas:cv}).promise;pages.push(cv.toDataURL('image/jpeg',.8));
    }
    return{text:'',pages,tests:[],v:PDFV};
  }finally{try{doc.destroy()}catch{}}
}
async function readFiles(list,arr){
  for(const f of list){
    try{
      if(f.type.startsWith('image/'))arr.push({id:uid(),name:f.name,type:'image/jpeg',url:await compress(f)});
      else if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){if(f.size>12e6){toast('PDF is te groot (max 12 MB)');continue}let x=null;try{x=await extractPdf(f)}catch(e){console.warn('PDF lezen mislukt',e)}arr.push({id:uid(),name:f.name,type:'application/pdf',url:await toDataURL(f),text:x?x.text:'',pages:x?x.pages:[],tests:x?x.tests:[],v:x?x.v:0})}
      else if(f.type==='text/plain'||/\.txt$/i.test(f.name)){if(f.size>2e6){toast('TXT-bestand is te groot (max 2 MB)');continue}const text=await f.text();if(!text.trim()){toast('Dit TXT-bestand is leeg: '+f.name);continue}arr.push({id:uid(),name:f.name,type:'text/plain',url:'data:text/plain;charset=utf-8,'+encodeURIComponent(text)})}
      else toast('Dit bestandstype wordt niet ondersteund: '+f.name);
    }catch{toast('Kon dit bestand niet lezen: '+f.name)}
  }
}
function viewFiles(arr,i){
  const f=arr[i];if(!f)return;
  if(f.type==='text/plain'){const text=decodeURIComponent((f.url.split(',')[1]||''));downloadText(f.name.replace(/\.txt$/i,''),text);return}
  if(f.type==='application/pdf')return openPdf(f.url);
  const imgs=arr.filter(x=>x.type.startsWith('image/'));openLightbox(imgs,imgs.indexOf(f));
}
function renderAttach(el,arr){
  el.innerHTML=arr.map((f,i)=>`<div class="att">${f.type.startsWith('image/')?`<button class="att-img" data-v="${i}" aria-label="Bekijk ${esc(f.name)}"><img src="${f.url}" alt="${esc(f.name)}"></button>`:`<button class="att-pdf" data-v="${i}">${I('file')}<span>${esc(f.name)}</span></button>`}<button class="att-x" data-x="${i}" aria-label="Verwijder ${esc(f.name)}">${I('x')}</button></div>`).join('');
  el.onclick=e=>{
    const x=e.target.closest('[data-x]');if(x){arr.splice(+x.dataset.x,1);renderAttach(el,arr);return}
    const v=e.target.closest('[data-v]');if(v)viewFiles(arr,+v.dataset.v);
  };
}
$('#photos').onchange=async e=>{await readFiles(e.target.files,homeFiles);e.target.value='';renderAttach($('#homeAttach'),homeFiles)};
$('#chatFiles').onchange=async e=>{await readFiles(e.target.files,chatFiles);e.target.value='';renderAttach($('#chatAttach'),chatFiles)};
$('#attachBtn').onclick=()=>$('#chatFiles').click();

/* ===== Home ===== */
$$('[data-mode]').forEach(b=>b.onclick=()=>{$$('[data-mode]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');mode=b.dataset.mode});

async function buildUserMsg({text,files,subject='',first=false,reply=null,chatMode='',chat=null}){
  for(const f of files)await putImg(f.id,{url:f.url,type:f.type,name:f.name,text:f.text,pages:f.pages,tests:f.tests,v:f.v});
  let p='';
  if(first){p+=(subject?`Vak: ${subject}\n`:'')+`Gekozen leermethode: ${mode}. ${DIRECT[mode]}\n`}
  if(reply)p+=`Dit is een reactie op het materiaal "${reply}".\n`;
  if(files.length)p+=`Bijlagen (${files.length}): ${files.map(f=>f.name).join(', ')}. Bekijk ze en gebruik de inhoud.\n`;
  p+=(first?'Opdracht van de gebruiker: ':'')+(text||(first?'(geen extra opdracht, doe wat bij de leermethode past)':''));
  if(!first){
    if(planEditIntent(text,chat))p+=`\n(De gebruiker wil de bestaande planning aanpassen of meldt een wijziging in de toetsen. Het is nu ${fullDate()} om ${nowHm()}. Lever de COMPLETE bijgewerkte planning opnieuw als een sarx-codeblok met kind "plan", met alle resterende dagen. Verwerk precies wat de gebruiker zegt: een toets op de genoemde dag en tijd, daarna geen leermomenten meer voor dat vak, niets in het verleden. Laat al het andere gelijk.)`;
    else if(explicitMaterial(text,chat))p+='\n(De gebruiker vraagt om nieuw leermateriaal: lever dat in het juiste codeblok.)';
    else if(chatMode==='Overhoren')p+='\n(Reageer als docent op mijn antwoord of vraag, in gewone tekst, en stel daarna de volgende vraag.)';
    else p+='\n(Gewoon chatbericht: antwoord natuurlijk in gewone tekst op wat ik vraag, zonder codeblok en zonder nieuw leermateriaal te maken.)';
  }
  return{id:uid(),role:'user',text:text||(first?DEFTXT[mode]:''),subject:first?subject:'',mode:first?mode:'',files:files.map(({id,name,type})=>({id,name,type})),payload:p};
}
$('#create').onclick=async()=>{
  const btn=$('#create'),subject=$('#subject').value.trim(),text=$('#prompt').value.trim();
  if(!subject&&!text&&!homeFiles.length){toast('Vul een vak, opdracht of leerstof in');return}
  btn.disabled=true;
  try{
    const name=subject||(text?text.slice(0,40):mode);
    const c={id:uid(),name,mode,pinned:false,created:Date.now(),updated:Date.now(),messages:[]};
    c.messages.push(await buildUserMsg({text,files:homeFiles,subject,first:true}));
    chats.unshift(c);
    homeFiles=[];renderAttach($('#homeAttach'),homeFiles);$('#subject').value='';$('#prompt').value='';
    await openChat(c);save();ask(c);
  }finally{btn.disabled=false}
};

/* ===== Chat ===== */
async function openChat(c){
  current=c;replyTo=null;$('#replyPreview').classList.add('hidden');
  await Promise.all(c.messages.flatMap(m=>(m.files||[]).map(f=>loadImg(f.id))));
  show('chat');renderChat();
}
const toBottom=()=>requestAnimationFrame(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'}));

// v4: ```html / ```svg in een antwoord wordt echt getoond (sandbox), andere code als blok
function richMd(t){
  let out='',last=0,m;const re=/```([\w-]*)[ \t]*\n?([\s\S]*?)(?:```|$)/g;
  while((m=re.exec(t))!==null){
    if(m.index>last)out+=md(t.slice(last,m.index));
    const lang=(m[1]||'').toLowerCase(),code=m[2].replace(/\n$/,'');last=re.lastIndex;
    if(lang==='html'||lang==='svg'){
      const doc=lang==='svg'?'<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#fff"><style>svg{max-width:100%;height:auto}</style>'+code:code;
      out+=`<div class="live"><div class="live-bar"><span>${lang==='svg'?'Afbeelding':'Voorbeeld'}</span><span class="row"><button data-live="code">Code kopiëren</button><button data-live="full">Volledig scherm</button></span></div><iframe sandbox="allow-scripts allow-forms" loading="lazy" srcdoc="${esc(doc)}"></iframe><textarea class="hidden" readonly>${esc(code)}</textarea></div>`;
    }else out+=`<pre class="codeblk"><code>${esc(code)}</code></pre>`;
    if(m[0].length===0)re.lastIndex++;
  }
  if(last<t.length)out+=md(t.slice(last));
  return out;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-live]');if(!b)return;const box=b.closest('.live');
  if(b.dataset.live==='full'){const f=box.classList.toggle('full');b.textContent=f?'Sluiten':'Volledig scherm';document.body.classList.toggle('noscroll',f)}
  else{const c=box.querySelector('textarea').value;(navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>toast('Code gekopieerd'),()=>toast('Kopiëren mislukt'))}
});
function msgHtml(m,i){
  if(m.role==='user'){
    const pics=(m.files||[]).map((f,j)=>f.type!=='image/jpeg'&&!f.type.startsWith('image/')?`<button class="att-pdf" data-act="view" data-m="${i}" data-f="${j}">${I('file')}<span>${esc(f.name)}</span></button>`:imgCache.has(f.id)?`<button data-act="view" data-m="${i}" data-f="${j}" aria-label="Bekijk afbeelding"><img src="${imgCache.get(f.id)}" alt="${esc(f.name)}"></button>`:'').join('');
    const tags=(m.subject?`<span class="tag">${I('book')}${esc(m.subject)}</span>`:'')+(m.mode?`<span class="tag">${I(MODE_ICON[m.mode]||'sparkle')}${esc(m.mode)}</span>`:'');
    return `<div class="msg user">${pics?`<div class="pics">${pics}</div>`:''}${tags?`<div class="tags">${tags}</div>`:''}${m.text?`<div class="bubble">${esc(m.text)}</div>`:''}</div>`;
  }
  const cards=(m.materials||[]).map((k,j)=>`<div class="mwrap"><button class="mcard" data-act="open" data-m="${i}" data-k="${j}"><span class="mi">${I(KINDS[k.kind].icon)}</span><span class="mt"><b>${esc(k.title)}</b><small>${KINDS[k.kind].label} · ${countOf(k)} ${KINDS[k.kind].unit}</small></span>${I('right')}</button><button class="icon-btn mdl" data-act="dl" data-m="${i}" data-k="${j}" aria-label="Download als HTML-bestand">${I('download')}</button></div>`).join('');
  return `<div class="msg ai"><div class="ai-head"><img src="icons/icon.svg" alt="">SarxAI</div>${m.text?`<div class="bubble ${m.error?'err':''}">${richMd(m.text)}${m.error?`<button class="btn btn-sm retry" data-act="retry">${I('rotate')}Opnieuw proberen</button>`:''}</div>`:''}${cards}</div>`;
}
function renderChat(){
  if(!current)return;
  const box=$('#messages');
  box.innerHTML=current.messages.map(msgHtml).join('')+(current.pending?`<div class="msg ai"><div class="ai-head"><img src="icons/icon.svg" alt="">SarxAI</div><div class="bubble typing" aria-label="SarxAI is aan het nadenken"><i></i><i></i><i></i></div></div>`:'');
  $('#send').disabled=!!current.pending;
  toBottom();
}
$('#messages').onclick=e=>{
  const t=e.target.closest('[data-act]');if(!t||!current)return;
  const m=current.messages[+t.dataset.m];
  if(t.dataset.act==='open'&&m){const k=m.materials[+t.dataset.k];const kit=k.kind==='plan'&&k.uid&&sets.flatMap(x=>x.kits).find(x=>x.uid===k.uid);openStudy(kit||k,studyOpts(k))}
  if(t.dataset.act==='dl'&&m)downloadMaterial(m.materials[+t.dataset.k]);
  if(t.dataset.act==='view'&&m){const files=m.files.map(f=>({...f,url:imgCache.get(f.id)}));viewFiles(files,+t.dataset.f)}
  if(t.dataset.act==='retry'){current.messages=current.messages.filter(x=>!x.error);save();ask(current)}
};
/* veeg naar rechts op een materiaalkaart = reageren */
(()=>{let sx=0,card=null;
  $('#messages').addEventListener('touchstart',e=>{card=e.target.closest('.mcard');sx=e.touches[0].clientX},{passive:true});
  $('#messages').addEventListener('touchend',e=>{if(card&&e.changedTouches[0].clientX-sx>70){const m=current.messages[+card.dataset.m];if(m)setReply(m.materials[+card.dataset.k].title)}card=null},{passive:true});
})();
function setReply(title){replyTo=title;const r=$('#replyPreview');r.innerHTML=`<span>${I('reply','')} Reactie op: <b>${esc(title)}</b></span><button class="icon-btn" id="cancelReply" aria-label="Reactie annuleren">${I('x')}</button>`;r.classList.remove('hidden');$('#cancelReply').onclick=()=>{replyTo=null;r.classList.add('hidden')};$('#chatInput').focus()}

async function shrinkDataUrl(url,max=1000,q=.7){
  return new Promise(ok=>{const i=new Image();i.onload=()=>{try{const sc=Math.min(1,max/Math.max(i.width,i.height)),cv=document.createElement('canvas');cv.width=Math.round(i.width*sc);cv.height=Math.round(i.height*sc);const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(i,0,0,cv.width,cv.height);ok(cv.toDataURL('image/jpeg',q))}catch{ok(url)}};i.onerror=()=>ok(url);i.src=url});
}
/* Korte beschrijving van eerder gemaakt materiaal, zodat de AI het kent zonder dat de code opnieuw meegaat */
function materialBrief(k){
  const cut=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
  if(k.kind==='flashcards')return k.cards.slice(0,30).map((c,i)=>`${i+1}. ${cut(c.front,70)} = ${cut(c.back,70)}`).join(' | ');
  if(k.kind==='test'||k.kind==='quiz')return k.questions.slice(0,20).map((q,i)=>`${i+1}. ${cut(q.q,110)}${q.open?'':' [antwoord: '+cut(q.options[q.answer],50)+']'}`).join(' | ');
  if(k.kind==='plan')return planFlat(k).slice(0,120).map(x=>`${x.date} ${x.item.time} ${x.item.subject} ${cut(x.item.what,50)} (${x.item.method}, ${x.item.minutes}m)`).join('; ');
  const h=(k.html||'').match(/<h[23][^>]*>.*?<\/h[23]>/gi)||[];return h.map(x=>x.replace(/<[^>]+>/g,'')).slice(0,20).join(' | ');
}
function aiHistory(m){
  if(m.materials&&m.materials.length)return m.materials.map(k=>`[Eerder gemaakt: ${KINDS[k.kind].label} "${k.title}" (${countOf(k)} ${KINDS[k.kind].unit}). Inhoud in het kort: ${materialBrief(k)}]`).join('\n');
  return m.text||m.raw||'-';
}
/* Haalt bijlagen uit het opslagvak. PDF's zonder uitgelezen tekst worden alsnog uitgelezen. */
async function fileParts(f){
  await loadImg(f.id);const u=imgCache.get(f.id);if(!u)return null;
  if(f.type==='text/plain'){let t='';try{t=decodeURIComponent(u.slice(u.indexOf(',')+1))}catch{}return t.trim()?[{name:f.name,media_type:'text/plain',text:t}]:null}
  if(f.type==='application/pdf'){
    let x=xCache.get(f.id);
    if(!x||x.v!==PDFV||(!x.text&&!(x.pages&&x.pages.length))){try{const blob=await (await fetch(u)).blob();const r=await extractPdf(blob);x={text:r.text,pages:r.pages,tests:r.tests||[],v:PDFV};xCache.set(f.id,x);tx('img','readwrite',s=>s.put({url:u,type:f.type,name:f.name,text:r.text,pages:r.pages,tests:x.tests,v:PDFV},f.id)).catch(()=>{})}catch{if(!x||(!x.text&&!(x.pages&&x.pages.length)))x=null}}
    if(!x||(!x.text&&!(x.pages&&x.pages.length))){const e=new Error('PDF onleesbaar');e.fileFail=true;throw e}
    const parts=[];
    if(x.text)parts.push({name:f.name,media_type:'text/plain',text:x.text});
    else (x.pages||[]).forEach((p,i)=>parts.push({name:f.name+' p.'+(i+1),media_type:'image/jpeg',data:p.split(',')[1]}));
    return parts;
  }
  return [{name:f.name,media_type:'image/jpeg',data:u.split(',')[1],_src:u}];
}
async function payloadFor(c,{lite=false,skipAgenda=false}={}){
  let msgs=c.messages.filter(m=>!m.error);
  if(lite&&msgs.length>7)msgs=[msgs[0],...msgs.slice(-5)];
  const out=[];
  for(const m of msgs){
    const o={role:m.role==='ai'?'assistant':'user',content:m.role==='ai'?aiHistory(m):(m.payload||m.text||'-')};
    if(m.role!=='ai'&&(m.files||[]).length){
      o.files=[];
      for(const f of m.files){const ps=await fileParts(f);if(ps)for(const p of ps){if(lite&&p._src&&p.media_type==='image/jpeg')p.data=(await shrinkDataUrl(p._src,900,.6)).split(',')[1];delete p._src;o.files.push(p)}}
    }
    out.push(o);
  }
  // Maximaal aantal afbeeldingen (nieuwste eerst) en tekstbudget voor PDF/TXT
  let imgs=0;const maxImg=lite?2:(GQ.maxImages||3);
  for(let i=out.length-1;i>=0;i--){if(!out[i].files)continue;out[i].files=out[i].files.filter(p=>p.data?(imgs++<maxImg):true)}
  let budget=(GQ.maxFileChars||24000)*(lite?.5:1);
  for(let i=out.length-1;i>=0;i--){if(!out[i].files)continue;for(const p of out[i].files){if(!p.text)continue;if(budget<=0){p.text='';continue}if(p.text.length>budget){p.text=p.text.slice(0,budget)+'\n[Rest van dit bestand ingekort]'}budget-=p.text.length}out[i].files=out[i].files.filter(p=>p.data||p.text)}
  if(c.agenda&&c.agenda.length&&!skipAgenda){const last=[...out].reverse().find(x=>x.role==='user');if(last)last.content+='\n\n'+agendaBlock(c.agenda,'TOETSAGENDA (actueel en leidend: dit zijn de echte toetsdata en tijden, gebruik ze letterlijk. Toetsen van een vak die voorbij zijn, krijgen geen leermomenten meer):')}
  if(CFG.injectInstructions){const first=out.find(x=>x.role==='user');if(first)first.content='[INSTRUCTIES VOOR DE ASSISTENT]\n'+systemPrompt()+'\n[EINDE INSTRUCTIES]\n\n'+first.content}
  return out;
}
/* ----- AI via de Supabase Edge Function (die praat met Groq) ----- */
async function callAI(messages,signal,{system,temperature=.5,maxTokens=7000}={}){
  let res,data={};
  try{
    res=await fetch(CFG.url,{method:'POST',signal,headers:{'Content-Type':'application/json',apikey:CFG.key,Authorization:'Bearer '+CFG.key},body:JSON.stringify({system:system||systemPrompt(),messages,temperature,maxTokens})});
  }catch(e){
    if(e.name==='AbortError')throw e;
    const err=new Error('Netwerkfout of CORS: '+(e.message||e));err.kind='network';throw err;
  }
  const text=await res.text();try{data=JSON.parse(text)}catch{}
  if(!res.ok){
    // Supabase-gateway (nog vóór onze functie) geeft {code,message}; onze functie geeft {error,code}
    const msg=String(data.error||data.message||data.msg||text.slice(0,200)||('Serverfout '+res.status));
    const err=new Error(msg);err.status=Number(data.status||res.status);err.httpStatus=res.status;err.code=data.code||'';
    err.tooLarge=!!data.tooLarge||res.status===413;err.fileError=!!data.fileError;err.rateLimited=!!data.rateLimited;
    if(!data.error&&[401,403].includes(res.status))err.kind='gateway';
    if(res.status===404&&!data.error)err.kind='notfound';
    throw err;
  }
  const raw=String(data.reply||'').trim();if(!raw)throw new Error('De AI gaf geen antwoord.');
  return raw;
}
/* Duidelijke foutmelding in gewoon Nederlands, met de echte oorzaak erbij (geen nep-antwoorden) */
function explainError(err,hasFiles){
  const detail=String(err&&err.message||'').replace(/\s+/g,' ').slice(0,220);
  if(isLimitErr(err))return'Free tier limit reached';
  if(err.name==='AbortError')return'Het duurde te lang. Probeer het opnieuw.';
  if(err.code==='missing_key')return'De server heeft geen Groq-key. Voeg GROQ_API_KEY toe bij Supabase > Edge Functions > Secrets.';
  if(err.code==='bad_key')return'De Groq-key is ongeldig of ingetrokken. Zet een nieuwe in Supabase Secrets (GROQ_API_KEY).';
  if(err.kind==='gateway')return'Supabase weigert de aanvraag (JWT-controle staat nog aan). Zet bij de functie sarxai-chat "Verify JWT" uit. ['+detail+']';
  if(err.kind==='notfound')return'De Edge Function "sarxai-chat" bestaat niet in Supabase. Deploy hem eerst. ['+detail+']';
  if(err.kind==='network')return'Geen verbinding met de SarxAI-server. Controleer je internet. ['+detail+']';
  if(hasFiles&&(err.fileFail||err.fileError))return"Can't read file. ["+detail+"]";
  return'Verbinden met SarxAI is niet gelukt. ['+detail+']';
}
const isLimitErr=err=>!!err?.rateLimited||[429,402].includes(Number(err?.status))||/(free.?tier|rate.?limit|quota|insufficient.?quota|usage.?limit|daily.?limit|credit.?balance|limit.?reached|too many requests)/i.test(String(err?.message||''));
// Vraagt de gebruiker echt om (nieuw) leermateriaal? Anders is het gewoon een chatbericht.
const lastPlan=c=>[...(c&&c.messages||[])].reverse().flatMap(m=>[...(m.materials||[])].reverse()).find(k=>k.kind==='plan')||null;
const WHEN_RE=/\b(vandaag|morgen|overmorgen|vanavond|vanmiddag|vanochtend|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)\b|\b\d{1,2}[:.]\d{2}\b|\bom \d{1,2}\b|\b\d{1,2} (jan|feb|mrt|maart|apr|mei|jun|jul|aug|sep|okt|nov|dec)\w*|\b\d{1,2}[-\/]\d{1,2}\b/i;
// Wil de gebruiker de bestaande planning aanpassen, of meldt hij iets dat de planning verandert (toets verplaatst, ziek, geen tijd)?
const planEditIntent=(t,c)=>{
  if(!lastPlan(c))return false;t=String(t||'');
  if(/\b(pas|aanpassen|aangepast|verander\w*|wijzig\w*|verplaats\w*|verschuif\w*|schuif\w*|herplan\w*|bijwerken|update\w*|corrigeer\w*|nieuwe planning|opnieuw plannen|planning (aan|anders|opnieuw))\b/i.test(t))return true;
  if((/\b(toets\w*|proefwerk\w*|so|overhoring|tentamen|examen)\b/i.test(t)||mentionedKeys(t).size)&&WHEN_RE.test(t))return true;   // "toets vandaag 14.30" of "Frans vandaag om 14.30"
  return /\b(ziek|geen tijd|druk|kan niet|lukt niet|gehad|is geweest|is afgelopen|valt uit|vervalt|verplaatst|ingehaald|vakantie|uitje|training|afspraak)\b/i.test(t);
};
const explicitMaterial=(t,c)=>{t=String(t||'');
  if(c&&planEditIntent(t,c))return true;
  return (/(flash\s?cards?|kaartjes|oefentoets|toets|quiz|samenvatting|planning|vragen)/i.test(t)&&/\b(maak|maken|genereer|bouw|schrijf|nog een|nog meer|extra|opnieuw|nieuwe|andere)\b/i.test(t))
    ||/\b(maak|maken)\b.*\b(korter|langer|moeilijker|makkelijker|uitgebreider)\b/i.test(t)};
function wantsMaterial(c){
  const last=[...c.messages].reverse().find(m=>m.role==='user');if(!last)return false;
  return (!!last.mode&&last.mode!=='Overhoren')||explicitMaterial(last.text,c);
}
const REPAIR='Je vorige antwoord kon niet als SarxAI-leermateriaal worden ingelezen (ongeldige of afgekapte JSON). Herstel het nu. Geef uitsluitend geldige codeblokken met taal sarx, elk afgesloten met ```. Schema\'s: flashcards: {"kind":"flashcards","title":"...","topic":"...","cards":[{"front":"...","back":"..."}]}; oefentoets: {"kind":"test","title":"...","topic":"...","questions":[{"type":"inzicht","q":"...","options":["A","B","C","D"],"answer":0,"explanation":"..."},{"type":"redeneer","q":"open vraag","answer":"modelantwoord","explanation":"..."}]}; quiz: {"kind":"quiz","title":"...","topic":"...","questions":[{"q":"...","options":["A","B","C","D"],"answer":0,"explanation":"..."}]}; planning: {"kind":"plan","title":"...","topic":"...","days":[{"date":"JJJJ-MM-DD","items":[{"time":"16:00","subject":"...","what":"...","method":"Samenvatting","minutes":30,"note":"..."}]}]}. Antwoordindex begint bij 0. Behoud de inhoud, verbeter alleen het formaat en houd uitleg en notities kort zodat het antwoord niet wordt afgekapt. Geen tekst buiten de codeblokken.';
/* ----- Toetsagenda: uit een PDF (op positie gelezen) of uit een foto (apart, gericht uitgelezen) ----- */
async function pdfTestsOf(c){
  let found=null;
  for(const m of c.messages){if(m.role!=='user')continue;
    for(const f of m.files||[]){if(f.type!=='application/pdf')continue;
      try{await fileParts(f)}catch{}
      const x=xCache.get(f.id);if(x&&x.tests&&x.tests.length)found={tests:x.tests,msg:m.id};
    }}
  return found;
}
const AGENDA_SYS='Je leest een toetsrooster of toetsoverzicht van een school uit een foto. Antwoord uitsluitend met JSON zonder codeblok: {"tests":[{"date":"JJJJ-MM-DD","start":"UU:MM","end":"UU:MM","subject":"Vak voluit","stof":"toetsstof of leeg"}]}. Lees een rooster in tabelvorm kolom voor kolom: elke kolom is een dag met de datum in de kop, elke rij is een tijdvak en de afkorting in een cel is het vak dat op die datum en dat tijdstip getoetst wordt. Een cel met een eigen tijd (bijvoorbeeld (9.40-10.55)) gebruikt die tijd. Zet nooit toetsen uit verschillende kolommen op dezelfde datum. Afkortingen: Ne/Ned Nederlands, En/Eng Engels, Fr/Fra Frans, Du/Dui Duits, Wi Wiskunde, Bio Biologie, Na Natuurkunde, Sk Scheikunde, Gs Geschiedenis, Ak Aardrijkskunde, Rek Rekenen, Ec Economie. Het jaar staat meestal in de titel. Verzin niets: weet je iets niet, laat het veld leeg.';
async function prepareAgenda(c,signal){
  const fromPdf=await pdfTestsOf(c);
  if(fromPdf){if(c.agendaSrc!==fromPdf.msg){c.agenda=fromPdf.tests.map(t=>({...t}));c.agendaSrc=fromPdf.msg}return}
  const imgMsg=[...c.messages].reverse().find(m=>m.role==='user'&&(m.files||[]).some(f=>f.type.startsWith('image/')));
  if(!imgMsg||c.agendaSrc===imgMsg.id||!wantsMaterial(c))return;
  c.agendaSrc=imgMsg.id;   // maar één poging per bericht
  try{
    const files=[];for(const f of imgMsg.files.filter(f=>f.type.startsWith('image/')).slice(0,GQ.maxImages||3)){const ps=await fileParts(f);if(ps)ps.forEach(p=>{delete p._src;files.push(p)})}
    if(!files.length)return;
    const raw=await callAI([{role:'user',content:`Lees het toetsrooster in deze afbeelding(en). Vandaag is ${todayIso()}.`,files}],signal,{system:AGENDA_SYS,temperature:.1,maxTokens:3000});
    const parsed=lenientJson(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1));
    const tests=(Array.isArray(parsed.tests)?parsed.tests:[]).map(t=>({date:isoDate(t.date),start:planTime(t.start,''),end:planTime(t.end,''),subject:subjName(t.subject),stof:String(t.stof||'').slice(0,200),hulp:''})).filter(t=>t.date&&t.start&&t.subject&&!isNaN(planAt(t.date,t.start)));
    const sameDay=tests.length>=4&&new Set(tests.map(t=>t.date)).size===1;   // typische leesfout: alles op één datum
    if(tests.length&&!sameDay)c.agenda=tests.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.start<b.start?-1:1);
  }catch(e){console.warn('Rooster uit afbeelding lezen mislukt',e)}
}
// Controleert een nieuwe planning met harde regels en neemt voortgang, Kit en reminders van de vorige planning over
function finishPlan(k,c,lastU){
  const follow=!!lastU&&!lastU.mode;   // vervolgbericht: de AI vertrekt vanuit de bestaande, al gecontroleerde planning
  const named=(follow||WHEN_RE.test(lastU&&lastU.text||''))?mentionedKeys(lastU&&lastU.text):new Set();
  const trust=follow&&!named.size?'all':named;
  const r=sanitizePlan(k,{agenda:c.agenda||[],trust});
  if(r.plan)k.days=r.plan.days;
  c.agenda=r.agenda;
  const prev=lastPlan(c);
  if(prev){
    const ctx=kitCtx(prev),old=(ctx?ctx.k.done:prev.done)||{};
    k.done={};planFlat(k).forEach(x=>{if(old[x.key])k.done[x.key]=1});
    if(ctx){ctx.k.days=k.days;ctx.k.done=k.done;ctx.k.title=k.title;k.uid=ctx.k.uid||prev.uid}   // opgeslagen planning wordt bijgewerkt, reminders volgen mee
  }
}
async function ask(c){
  c.pending=true;if(current===c)renderChat();
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),150000);
  let hasFiles=false;
  try{
    await prepareAgenda(c,ctl.signal);
    let msgs=await payloadFor(c);
    hasFiles=msgs.some(m=>m.files&&m.files.length);
    let raw;
    try{raw=await callAI(msgs,ctl.signal)}
    catch(e){
      if(!(hasFiles||e.tooLarge||e.status===413)||isLimitErr(e)||e.name==='AbortError'||e.kind||['missing_key','bad_key'].includes(e.code))throw e;
      // Te groot of bijlagen lukten niet: één keer opnieuw met minder tekst en kleinere afbeeldingen.
      try{msgs=await payloadFor(c,{lite:true});raw=await callAI(msgs,ctl.signal)}
      catch(e2){e2.fileFail=hasFiles&&!isLimitErr(e2)&&e2.name!=='AbortError'&&e2.status!==401;throw e2}
    }
    let p=parseReply(raw);
    const needsMaterial=MATERIAL_MODES.includes(c.mode)&&wantsMaterial(c);
    if(p.bad>0||(needsMaterial&&!p.materials.length&&/```|\{\s*"kind"/.test(raw))){
      try{
        const repairMessages=await payloadFor(c,{lite:true});
        repairMessages.push({role:'assistant',content:raw.slice(0,6000)});
        repairMessages.push({role:'user',content:REPAIR});
        const rr=await callAI(repairMessages,ctl.signal);
        const repaired=parseReply(rr);
        if(repaired.materials.length){p={...repaired,materials:[...p.materials,...repaired.materials],bad:0,text:p.text||repaired.text}}
      }catch(repairError){console.warn('SarxAI automatische formaatcontrole:',repairError)}
    }
    const materials=p.materials.slice();
    // Samenvatting zonder HTML-blok: gebruik de tekst als (Markdown-)samenvatting.
    if(c.mode==='Samenvatting'&&wantsMaterial(c)&&!materials.some(x=>x.kind==='summary')&&p.text.trim().length>200)materials.unshift({kind:'summary',title:'Samenvatting',topic:'',content:p.text.trim()});
    materials.forEach(k=>{k.uid=uid()});
    { const lastU=[...c.messages].reverse().find(m=>m.role==='user'); materials.forEach(k=>{if(k.kind==='plan')finishPlan(k,c,lastU)}) }
    // Zichtbare tekst: bij materiaal alleen de vaste, nette introzin (de code blijft verborgen).
    let text=materials.length?materials.map(m=>introLine(m,c.name)).join('\n\n'):p.text;
    let isErr=false;
    if(!text&&!materials.length){text='Ik kon hier geen antwoord van maken. Probeer het opnieuw.';isErr=true}
    else if(!materials.length&&needsMaterial&&p.bad){text='Het maken is niet gelukt. Probeer het opnieuw.';isErr=true}
    if(p.bad&&materials.length)text+='\n\nEen onderdeel kon niet worden gemaakt. Probeer het opnieuw voor dit onderdeel.';
    c.messages.push({id:uid(),role:'ai',text,materials,...(isErr?{error:true}:{raw:materials.length?'':raw.slice(0,4000)})});
  }catch(err){
    console.error('SarxAI fout:',err);
    const msg=explainError(err,hasFiles);
    c.messages.push({id:uid(),role:'ai',text:msg,error:true});
  }finally{clearTimeout(to);c.pending=false;c.updated=Date.now();save();if(current===c)renderChat()}
}
// SarxAI kijkt open toetsantwoorden na en reageert op wat de leerling echt schreef
async function gradeOpen(items){
  const ins='Je bent een eerlijke maar vriendelijke docent die open toetsantwoorden van een leerling nakijkt. Beoordeel inhoudelijk op betekenis, niet op woordelijke gelijkheid met het modelantwoord; synoniemen en kleine spelfouten zijn goed. Geef per vraag "verdict": "goed", "gedeeltelijk" of "fout", en korte "feedback" (1 tot 3 zinnen, direct aan de leerling: wat klopt, wat ontbreekt of fout is en waarom). Antwoord uitsluitend met JSON zonder codeblok: {"results":[{"i":0,"verdict":"goed","feedback":"..."}]}. Gebruik exact het nummer "i" van de vraag.';
  const body=items.map(x=>`Vraag (i=${x.i}): ${x.q}\nModelantwoord: ${x.model}\nAntwoord van de leerling: ${x.answer}`).join('\n\n---\n\n');
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),90000);
  try{
    const raw=await callAI([{role:'user',content:body}],ctl.signal,{system:ins,temperature:.2,maxTokens:3000});
    const a=raw.indexOf('{'),b=raw.lastIndexOf('}');
    const parsed=lenientJson(raw.slice(a,b+1));
    const out=(Array.isArray(parsed.results)?parsed.results:[]).map(r=>({i:Number(r.i),verdict:['goed','gedeeltelijk','fout'].includes(String(r.verdict).toLowerCase())?String(r.verdict).toLowerCase():'fout',feedback:String(r.feedback||'')}));
    if(!out.length)throw new Error('geen resultaten');
    return out;
  }finally{clearTimeout(to)}
}
async function sendChat(){
  const c=current;if(!c||c.pending)return;
  const text=$('#chatInput').value.trim();if(!text&&!chatFiles.length)return;
  const cmd=text.toLowerCase();
  if(runCommand(cmd))return;
  c.messages=c.messages.filter(m=>!m.error);
  c.messages.push(await buildUserMsg({text,files:chatFiles,reply:replyTo,chatMode:c.mode,chat:c}));
  chatFiles=[];renderAttach($('#chatAttach'),chatFiles);replyTo=null;$('#replyPreview').classList.add('hidden');
  $('#chatInput').value='';$('#chatInput').style.height='';
  c.updated=Date.now();save();ask(c);
}
$('#send').onclick=sendChat;
/* Slash-commando's: typ / en kies er een boven het invoerveld */
const COMMANDS=[{cmd:'/add reminder',desc:'Maak een nieuwe reminder',icon:'bell'},{cmd:'/edit reminder',desc:'Bekijk en bewerk je reminders',icon:'pencil'}];
function runCommand(text){
  const c=COMMANDS.find(x=>x.cmd===String(text).trim().toLowerCase());if(!c)return false;
  $('#chatInput').value='';$('#chatInput').style.height='';hideCmds();
  if(c.cmd==='/add reminder')openReminder();else show('reminders');
  return true;
}
function hideCmds(){const b=$('#cmdBox');b.classList.add('hidden');b.innerHTML=''}
function showCmds(){
  const v=$('#chatInput').value;const b=$('#cmdBox');
  if(!v.startsWith('/')||v.includes('\n')){hideCmds();return}
  const q=v.trim().toLowerCase(),list=COMMANDS.filter(x=>x.cmd.startsWith(q)||q==='/');
  if(!list.length){hideCmds();return}
  b.innerHTML=list.map(x=>`<button class="cmd" data-cmd="${x.cmd}"><span class="lead">${I(x.icon)}</span><span><b>${x.cmd}</b><small class="muted">${x.desc}</small></span></button>`).join('');
  b.classList.remove('hidden');
}
$('#cmdBox').onclick=e=>{const t=e.target.closest('[data-cmd]');if(t)runCommand(t.dataset.cmd)};
$('#cmdBox').addEventListener('pointerdown',e=>e.preventDefault());
const ta=$('#chatInput');
ta.oninput=()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,140)+'px';showCmds()};
ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();sendChat()}};

/* ===== Chats-pagina ===== */
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'zojuist':m<60?m+' min geleden':m<1440?Math.round(m/60)+' uur geleden':Math.round(m/1440)+' dagen geleden'};
const selChats=new Set();
function selUI(){const n=selChats.size,tot=chats.length;$('#chatDel').classList.toggle('hidden',!n);$('#chatDelN').textContent=n||'';$('#selAllRow').classList.toggle('hidden',!tot);const sa=$('#selAll');sa.checked=tot>0&&n===tot;$('#selAllTxt').textContent=n?`${n} geselecteerd`:'Alles selecteren'}
function renderChats(){
  [...selChats].forEach(id=>{if(!chats.some(c=>c.id===id))selChats.delete(id)});
  const row=c=>`<div class="item"><input type="checkbox" class="chk" data-sel="${c.id}" ${selChats.has(c.id)?'checked':''} aria-label="Selecteer chat"><span class="lead">${I(MODE_ICON[c.mode]||'chats')}</span><button class="grow" data-chat="${c.id}"><b>${esc(c.name)}</b><small class="muted">${esc(c.mode||'Chat')} · ${c.messages.length} berichten · ${ago(c.updated||c.created||Date.now())}</small></button><button class="icon-btn" data-options="${c.id}" aria-label="Chatopties">${I('dots')}</button></div>`;
  const sorted=[...chats].sort((a,b)=>(b.updated||b.created||0)-(a.updated||a.created||0));
  const pinned=sorted.filter(c=>c.pinned),rest=sorted.filter(c=>!c.pinned);
  const host=$('#chatLists');
  host.innerHTML=chats.length?(pinned.length?`<div class="sec">Vastgezet</div>${pinned.map(row).join('')}`:'')+`<div class="sec">Recent</div>${rest.map(row).join('')||'<p class="muted">Geen andere chats.</p>'}`:`<div class="empty">${I('chats')}<p>Nog geen chats. Start je eerste leersessie op Home.</p></div>`;
  $$('[data-sel]',host).forEach(x=>x.onchange=()=>{x.checked?selChats.add(x.dataset.sel):selChats.delete(x.dataset.sel);selUI()});
  $('#selAll').onchange=e=>{selChats.clear();if(e.target.checked)chats.forEach(c=>selChats.add(c.id));$$('[data-sel]',host).forEach(x=>x.checked=e.target.checked);selUI()};
  $('#chatDel').onclick=()=>{const n=selChats.size;if(!n)return;confirmBox(n+(n===1?' chat':' chats')+' verwijderen?','De gekozen chats en hun bestanden worden definitief verwijderd.','Verwijderen',()=>{chats.filter(c=>selChats.has(c.id)).forEach(c=>{c.messages.forEach(m=>(m.files||[]).forEach(f=>delImg(f.id)));if(current===c)current=null});chats=chats.filter(c=>!selChats.has(c.id));selChats.clear();save();renderChats()})};
  selUI();
  $$('[data-chat]',host).forEach(b=>b.onclick=()=>openChat(chats.find(c=>c.id===b.dataset.chat)));
  $$('[data-options]',host).forEach(b=>b.onclick=()=>chatOptions(chats.find(c=>c.id===b.dataset.options)));
}
function chatOptions(c){
  modal(`<h3>${esc(c.name)}</h3><div class="stack"><button class="btn btn-ghost btn-lg" id="oRen">${I('pencil')}Hernoemen</button><button class="btn btn-ghost btn-lg" id="oPin">${I('pin')}${c.pinned?'Losmaken':'Vastzetten'}</button><button class="btn btn-ghost btn-lg" id="oDel" style="color:var(--bad)">${I('trash')}Verwijderen</button></div>`,()=>{
    $('#oRen').onclick=()=>{closeModal();modal(`<h3>Chat hernoemen</h3><input id="rnIn" class="field" value="${esc(c.name)}" maxlength="60"><button class="btn btn-primary btn-lg" id="rnOk">Opslaan</button>`,()=>{$('#rnOk').onclick=()=>{c.name=$('#rnIn').value.trim()||c.name;save();closeModal();renderChats()}})};
    $('#oPin').onclick=()=>{c.pinned=!c.pinned;save();closeModal();renderChats()};
    $('#oDel').onclick=()=>{closeModal();confirmBox('Chat verwijderen?','Deze chat en de bijbehorende bestanden worden definitief verwijderd.','Verwijderen',()=>{c.messages.forEach(m=>(m.files||[]).forEach(f=>delImg(f.id)));chats=chats.filter(x=>x!==c);if(current===c)current=null;save();renderChats()})};
  });
}

/* ===== Sets en Kits ===== */
function ensureKitIds(){sets.forEach(s=>s.kits.forEach(k=>{if(!k.id)k.id=uid()}))}
function makeKit(k,cb){
  const add=s=>{const kit={...JSON.parse(JSON.stringify(k)),id:uid()};s.kits.push(kit);save();closeModal();toast('Opgeslagen in '+s.name);cb&&cb(s,kit)};
  const newSetForm=()=>{closeModal();modal(`<h3>Nieuwe Set</h3><input id="nsIn" class="field" placeholder="Naam van je Set" maxlength="60"><button class="btn btn-primary btn-lg" id="nsOk">Aanmaken en opslaan</button>`,()=>{$('#nsOk').onclick=()=>{const s={id:uid(),name:$('#nsIn').value.trim()||'Mijn Set',kits:[]};sets.push(s);add(s)}})};
  if(!sets.length)return newSetForm();
  modal(`<h3>Kies een Set</h3><div class="stack">${sets.map(s=>`<button class="btn btn-ghost btn-lg" data-set="${s.id}">${I('sets')}${esc(s.name)}</button>`).join('')}</div><button class="btn btn-primary btn-lg" id="nsNew">${I('plus')}Nieuwe Set</button>`,m=>{
    $$('[data-set]',m).forEach(b=>b.onclick=()=>add(sets.find(s=>s.id===b.dataset.set)));$('#nsNew').onclick=newSetForm;
  });
}
const findSet=id=>sets.find(s=>s.id===id);
function dropReminders(pred){
  reminders.filter(pred).forEach(r=>Object.keys(timers).filter(k=>k.startsWith(r.id+':')).forEach(k=>{clearTimeout(timers[k]);delete timers[k]}));
  reminders=reminders.filter(r=>!pred(r));
}
// Reminders van een Set (alle) of van een Kit
const remindersFor=(setId,kitId)=>reminders.filter(r=>r.target&&r.target.setId===setId&&(kitId?r.target.kitId===kitId:true));
function removeRemindersModal(title,setId,kitId,after){
  const list=remindersFor(setId,kitId);
  const rows=list.map(r=>`<div class="item"><span class="lead">${I('bell')}</span><div class="grow"><b>${esc(reminderLabel(r))}</b><small class="muted">${esc(reminderDesc(r))}</small></div><button class="icon-btn" data-rr="${r.id}" aria-label="Reminder verwijderen">${I('trash')}</button></div>`).join('');
  modal(`<h3>${esc(title)}</h3>${list.length?rows:'<p class="muted">Er zijn nog geen reminders voor dit onderdeel.</p>'}<button class="btn btn-ghost btn-lg" data-close>Sluiten</button>`,m=>{
    $$('[data-rr]',m).forEach(b=>b.onclick=()=>{dropReminders(r=>r.id===b.dataset.rr);save();toast('Reminder verwijderd');closeModal();renderReminders();removeRemindersModal(title,setId,kitId,after)});
  });
}
function kitOptions(s,k){
  modal(`<h3>${esc(k.title)}</h3><div class="stack"><button class="btn btn-ghost btn-lg" id="koAdd">${I('bell')}Add reminder</button><button class="btn btn-ghost btn-lg" id="koRem">${I('x')}Remove reminder</button>${k.kind==='plan'?`<button class="btn btn-ghost btn-lg" id="koHome">${I('home')}${k.onHome?'Remove from home':'Add to home'}</button>`:''}<button class="btn btn-ghost btn-lg" id="koDel" style="color:var(--bad)">${I('trash')}Kit verwijderen</button></div>`,()=>{
    $('#koAdd').onclick=()=>{closeModal();if(k.kind==='plan')addPlanReminder(s,k);else openReminder(null,{setId:s.id,kitId:k.id})};
    $('#koRem').onclick=()=>{closeModal();removeRemindersModal('Reminders voor '+k.title,s.id,k.id)};
    $('#koHome')&&($('#koHome').onclick=()=>{closeModal();k.onHome=!k.onHome;save();toast(k.onHome?'Planning staat nu op Home':'Planning staat niet meer op Home');renderWidgetSoft()});
    $('#koDel').onclick=()=>{closeModal();dropReminders(r=>r.target&&r.target.kitId===k.id);s.kits=s.kits.filter(x=>x!==k);save();renderSets()};
  });
}
function renderSets(){
  ensureKitIds();
  const host=$('#setList');
  host.innerHTML=sets.length?sets.map(s=>`<div class="card" style="margin:12px 0"><div class="between"><div><b style="font-size:17px">${esc(s.name)}</b><br><small class="muted">${s.kits.length} Kits</small></div><button class="icon-btn" data-setopt="${s.id}" aria-label="Setopties">${I('dots')}</button></div>${s.kits.map((k,j)=>`<div class="item kit"><span class="lead">${I(KINDS[k.kind]?.icon||'file')}</span><button class="grow" data-kit="${s.id}:${j}"><b>${esc(k.title)}</b><small class="muted">${esc(KINDS[k.kind]?.label||k.type||'Bestand')}</small></button><button class="icon-btn" data-kitopt="${s.id}:${j}" aria-label="Kit-opties">${I('dots')}</button></div>`).join('')}</div>`).join(''):`<div class="empty">${I('sets')}<p>Je hebt nog geen Sets.<br>Open materiaal in een chat en kies Make Kit.</p><button class="btn btn-primary" id="emptySet" style="margin-top:14px">Make Set</button></div>`;
  $('#emptySet')&&($('#emptySet').onclick=newSet);
  $$('[data-kit]',host).forEach(b=>b.onclick=()=>{const[id,j]=b.dataset.kit.split(':'),k=sets.find(s=>s.id===id).kits[+j];if(k.kind)openStudy(k,studyOpts());else modal(`<h3>${esc(k.title||'Bestand')}</h3><div class="expl" style="white-space:pre-wrap">${esc(k.content||k.description||'')}</div><button class="btn btn-ghost btn-lg" data-close>Sluiten</button>`)});
  $$('[data-kitopt]',host).forEach(b=>b.onclick=()=>{const[id,j]=b.dataset.kitopt.split(':'),s=findSet(id);kitOptions(s,s.kits[+j])});
  $$('[data-setopt]',host).forEach(b=>b.onclick=()=>{const s=sets.find(x=>x.id===b.dataset.setopt);modal(`<h3>${esc(s.name)}</h3><div class="stack"><button class="btn btn-ghost btn-lg" id="soAdd">${I('bell')}Add reminder</button><button class="btn btn-ghost btn-lg" id="soRem">${I('x')}Remove reminder</button><button class="btn btn-ghost btn-lg" id="soRen">${I('pencil')}Hernoemen</button><button class="btn btn-ghost btn-lg" id="soDel" style="color:var(--bad)">${I('trash')}Set verwijderen</button></div>`,()=>{
    $('#soAdd').onclick=()=>{closeModal();openReminder(null,{setId:s.id})};
    $('#soRem').onclick=()=>{closeModal();removeRemindersModal('Reminders voor '+s.name,s.id,null)};
    $('#soRen').onclick=()=>{closeModal();modal(`<h3>Set hernoemen</h3><input id="srIn" class="field" value="${esc(s.name)}"><button class="btn btn-primary btn-lg" id="srOk">Opslaan</button>`,()=>{$('#srOk').onclick=()=>{s.name=$('#srIn').value.trim()||s.name;save();closeModal();renderSets()}})};
    $('#soDel').onclick=()=>{closeModal();confirmBox('Set verwijderen?','Alle Kits in deze Set worden verwijderd.','Verwijderen',()=>{dropReminders(r=>r.target&&r.target.setId===s.id);sets=sets.filter(x=>x!==s);save();renderSets()})};
  })});
}
function newSet(){modal(`<h3>Make Set</h3><input id="setName" class="field" placeholder="Naam van je Set" maxlength="60"><button class="btn btn-primary btn-lg" id="saveSet">Set aanmaken</button>`,()=>{$('#saveSet').onclick=()=>{sets.push({id:uid(),name:$('#setName').value.trim()||'Mijn Set',kits:[]});save();closeModal();renderSets()}})}
$('#newSet').onclick=newSet;

/* ===== Reminders ===== */
const timers={};
function reminderTimes(r){return Array.isArray(r.times)&&r.times.length?r.times:(r.time?[r.time]:[])}
// Tekst van de melding; null als de Set of Kit niet meer bestaat
function reminderMsg(r){
  const t=r.target;
  if(t){
    const s=findSet(t.setId);if(!s)return null;
    if(t.kitId){const k=s.kits.find(x=>x.id===t.kitId);return k?`Vergeet niet te oefenen voor ${METHOD[k.kind]||'leren'} ${k.title}!!🤝`:null}
    return `Vergeet niet te leren voor ${s.name}!!🔥`;
  }
  return 'Tijd om te oefenen: '+r.name;
}
function reminderLabel(r){
  const t=r.target;if(!t)return r.name;
  const s=findSet(t.setId);if(!s)return r.name;
  if(t.kitId){const k=s.kits.find(x=>x.id===t.kitId);return k?`${METHOD[k.kind]||'Kit'} ${k.title}`:r.name}
  return 'Set '+s.name;
}
// Elke melding is een echte systeemmelding (zoals WhatsApp). Alleen als meldingen niet zijn toegestaan, komt er een popup in de app.
async function notify(msg,o={}){
  const title=o.title||'SarxAI';
  if('Notification'in window&&Notification.permission==='granted'){
    try{const reg=await navigator.serviceWorker?.getRegistration();if(reg&&reg.showNotification){await reg.showNotification(title,{body:msg,icon:'icons/icon-192.png',badge:'icons/badge-96.png',tag:o.tag||('sarx-'+Date.now()),vibrate:[120,70,120]});return}}catch{}
    try{new Notification(title,{body:msg,icon:'icons/icon-192.png'});return}catch{}
  }
  popup({title,msg,icon:'bellon',...o});
}
async function enableNotifications(){
  if(!('Notification'in window)){toast('Dit toestel ondersteunt geen meldingen');return false}
  try{if(Notification.permission==='default')await Notification.requestPermission()}catch{}
  if(Notification.permission!=='granted'){toast('Meldingen zijn geblokkeerd. Zet ze aan bij de Android-instellingen van SarxAI.');renderPushStatus();return false}
  await pushSync(true);return true;
}
const askNotifyPermission=()=>{enableNotifications()};

/* ===== Echte pushmeldingen: komen ook binnen als de app dicht is ===== */
let pushActive=false,pushT=0,pushError='',pushSig='',pushAt=0;
const deviceId=(()=>{try{let d=localStorage.getItem('sarx-device');if(!d){d=uid();localStorage.setItem('sarx-device',d)}return d}catch{return uid()}})();
const pushSupported=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window&&!!SC.vapidPublicKey;
const urlB64=b=>{const s=(b+'='.repeat((4-b.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'),r=atob(s);return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function pushSubscription(){
  const reg=await navigator.serviceWorker.ready,key=urlB64(SC.vapidPublicKey);
  let sub=await reg.pushManager.getSubscription();
  if(sub){const cur=sub.options&&sub.options.applicationServerKey;if(!cur||new Uint8Array(cur).join()!==key.join()){await sub.unsubscribe().catch(()=>{});sub=null}}
  return sub||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
}
// De komende 14 dagen aan meldingen, uitgerekend op dit toestel (exacte tijdstippen), zodat de server ze op tijd kan versturen
function pushEvents(){
  const out=[],now=Date.now(),end=now+14*864e5;
  for(const r of reminders){
    if(!r.enabled)continue;
    if(r.kind==='plan'){
      const kit=planKitOf(r);if(!kit)continue;
      for(const x of planFlat(kit))if(x.at.getTime()>now&&x.at.getTime()<end&&!(kit.done&&kit.done[x.key]))out.push({at:x.at.toISOString(),title:'Planning: '+kit.title,body:planMsg(x),tag:'plan-'+x.key});
      continue;
    }
    const msg=reminderMsg(r);if(msg===null)continue;
    if(r.kind==='time'){
      for(const time of reminderTimes(r)){
        const m=/^(\d{2}):(\d{2})$/.exec(time);if(!m||+m[1]>23||+m[2]>59)continue;
        for(let d=0;d<14;d++){const dt=new Date();dt.setDate(dt.getDate()+d);dt.setHours(+m[1],+m[2],0,0);if(dt.getTime()>now)out.push({at:dt.toISOString(),title:'SarxAI',body:msg,tag:'rem-'+r.id+'-'+time})}
      }
    }else{
      const step=Math.max(60,r.hours*3600+r.minutes*60+r.seconds)*1000;
      for(let t=now+step,n=0;t<now+3*864e5&&n<150;t+=step,n++)out.push({at:new Date(t).toISOString(),title:'SarxAI',body:msg,tag:'rem-'+r.id});
    }
  }
  return out.sort((a,b)=>a.at<b.at?-1:1).slice(0,400);
}
async function pushSync(force=false){
  if(!pushSupported()||!('Notification'in window)||Notification.permission!=='granted'){pushActive=false;renderPushStatus();return}
  try{
    const events=pushEvents(),sig=events.map(e=>e.at+e.body).join('|');
    if(!force&&pushActive&&sig===pushSig&&Date.now()-pushAt<6*36e5)return;
    const sub=await pushSubscription();
    const res=await fetch(CFG.pushUrl,{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key,Authorization:'Bearer '+CFG.key},body:JSON.stringify({action:'sync',deviceId,subscription:sub.toJSON(),events})});
    const d=await res.json().catch(()=>({}));
    pushActive=res.ok&&d.ok===true;pushError=pushActive?'':String(d.error||d.message||('HTTP '+res.status));
    if(pushActive){pushSig=sig;pushAt=Date.now()}
  }catch(e){pushActive=false;pushError=String(e&&e.message||e)}
  renderPushStatus();
}
function pushSyncSoon(){clearTimeout(pushT);pushT=setTimeout(()=>pushSync(),1500)}
async function pushTest(){
  try{
    const res=await fetch(CFG.pushUrl,{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key,Authorization:'Bearer '+CFG.key},body:JSON.stringify({action:'test',deviceId})});
    const d=await res.json().catch(()=>({}));
    toast(res.ok?'Testmelding verstuurd. Sluit de app en wacht heel even.':('Testmelding mislukt: '+(d.error||res.status)));
  }catch(e){toast('Testmelding mislukt: '+(e.message||e))}
}
function renderPushStatus(){
  const host=$('#pushStatus');if(!host)return;
  const perm='Notification'in window?Notification.permission:'unsupported';
  let html='';
  if(!SC.vapidPublicKey)html=`<b>Meldingen buiten de app</b><p class="muted small">Nog niet ingesteld. Volg de stappen in het README-bestand (stap 4) om echte pushmeldingen aan te zetten.</p>`;
  else if(perm==='unsupported')html=`<b>Meldingen buiten de app</b><p class="muted small">Dit toestel of deze browser ondersteunt dit niet. Installeer de app via Chrome (Toevoegen aan startscherm).</p>`;
  else if(perm!=='granted')html=`<b>Meldingen buiten de app</b><p class="muted small">${perm==='denied'?'Meldingen zijn geblokkeerd. Zet ze aan bij de Android-instellingen van SarxAI.':'Zet meldingen aan om reminders te krijgen, ook als de app dicht is.'}</p>${perm==='denied'?'':`<button class="btn btn-primary btn-sm" id="pushOn">${I('bellon')}Meldingen aanzetten</button>`}`;
  else if(pushActive)html=`<b>Meldingen staan aan</b><p class="muted small">Je krijgt reminders als echte melding op dit toestel, ook als de app dicht is.</p><button class="btn btn-sm" id="pushTest">${I('bellon')}Testmelding sturen</button>`;
  else html=`<b>Meldingen aan, maar de server is niet gekoppeld</b><p class="muted small">${esc(pushError||'Even geduld...')}</p><button class="btn btn-sm" id="pushRetry">${I('rotate')}Opnieuw proberen</button>`;
  host.innerHTML=`<div class="card pushcard">${html}</div>`;
  $('#pushOn')&&($('#pushOn').onclick=enableNotifications);
  $('#pushTest')&&($('#pushTest').onclick=pushTest);
  $('#pushRetry')&&($('#pushRetry').onclick=()=>pushSync(true));
}
function reminderDesc(r){
  if(r.kind==='plan'){const k=planKitOf(r);return k?`Automatisch op ${planFlat(k).filter(x=>x.at>Date.now()).length} momenten uit de planning`:'Planning'}
  return r.kind==='time'?'Elke dag om '+reminderTimes(r).join(', '):`Elke ${r.hours}u ${r.minutes}m ${r.seconds}s`;
}
/* --- Planning: reminders op elk ingepland moment --- */
function kitCtx(m){for(const s of sets)for(const k of s.kits)if(k===m||(m.uid&&k.uid===m.uid))return{s,k};return null}
const planKitOf=r=>{const s=r.target&&findSet(r.target.setId);return s&&s.kits.find(k=>k.id===r.target.kitId)};
const planHasReminder=m=>{const c=kitCtx(m);return !!c&&reminders.some(r=>r.kind==='plan'&&r.target&&r.target.kitId===c.k.id)};
function addPlanReminder(s,k){
  if(reminders.some(r=>r.kind==='plan'&&r.target.kitId===k.id)){toast('Reminders staan al aan voor deze planning');return}
  reminders.push({id:uid(),name:k.title,kind:'plan',enabled:true,target:{setId:s.id,kitId:k.id},fired:{},times:[],time:'',hours:0,minutes:0,seconds:0});
  save();askNotifyPermission();renderReminders();planRemRefresh&&planRemRefresh();
  const n=planFlat(k).filter(x=>x.at>Date.now()).length;
  toast(`Planning-reminders aan: ${n} meldingen voor "${k.title}"`);
}
const planOnHome=m=>{const c=kitCtx(m);return !!c&&!!c.k.onHome};
function planToggleHome(m){
  const c=kitCtx(m);
  if(!c){makeKit(m,(s,k)=>{k.onHome=true;save();toast('Planning staat nu op Home');renderWidgetSoft();planRemRefresh&&planRemRefresh()});return}
  c.k.onHome=!c.k.onHome;save();toast(c.k.onHome?'Planning staat nu op Home':'Planning staat niet meer op Home');renderWidgetSoft();planRemRefresh&&planRemRefresh();
}
async function planToggleReminder(m){
  const c=kitCtx(m);
  if(!c){makeKit(m,(s,k)=>addPlanReminder(s,k));return}
  if(planHasReminder(m)){dropReminders(r=>r.kind==='plan'&&r.target&&r.target.kitId===c.k.id);save();renderReminders();toast('Planning-reminders uit');planRemRefresh&&planRemRefresh()}
  else addPlanReminder(c.s,c.k);
}
function planMsg(x){
  const it=x.item;
  if(it.method==='Toets')return `Vandaag toets ${it.subject}${it.what?' ('+it.what+')':''}! Succes!🍀`;
  return `Tijd om te leren: ${it.subject} ${it.what} (${it.method}, ${it.minutes} min)!📚`;
}
function planTick(){
  const now=Date.now();let changed=false;
  for(const r of reminders.slice()){
    if(r.kind!=='plan'||!r.enabled)continue;
    const kit=planKitOf(r);if(!kit){reminders=reminders.filter(y=>y.id!==r.id);changed=true;continue}
    r.fired=r.fired||{};
    for(const x of planFlat(kit)){
      if(x.at<=now&&now-x.at<4*36e5&&!r.fired[x.key]){
        r.fired[x.key]=1;changed=true;
        if(!pushActive&&!(kit.done&&kit.done[x.key]))notify(planMsg(x),{title:'Planning: '+kit.title,tag:'plan-'+x.key});
      }
    }
  }
  if(changed)save();renderWidgetSoft();
}
setInterval(planTick,15000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){planTick();renderWidgetSoft();pushSyncSoon()}});
function schedule(r){
  if(r.kind==='plan')return;
  Object.keys(timers).filter(k=>k.startsWith(r.id+':')).forEach(k=>{clearTimeout(timers[k]);delete timers[k]});
  if(!r.enabled)return;
  const fire=(key,ms)=>{if(!(ms>0&&ms<2147480000))return;timers[key]=setTimeout(()=>{
    const x=reminders.find(y=>y.id===r.id);if(!x||!x.enabled)return;
    const msg=reminderMsg(x);
    if(msg===null){reminders=reminders.filter(y=>y.id!==x.id);save();return}   // Set/Kit bestaat niet meer
    if(!pushActive)notify(msg,{tag:'rem-'+x.id});
    schedule(x);
  },ms)};
  if(r.kind==='time'){
    reminderTimes(r).forEach((time,i)=>{const m=/^(\d{2}):(\d{2})$/.exec(time);if(!m)return;const hh=+m[1],mm=+m[2];if(hh>23||mm>59)return;const d=new Date();d.setHours(hh,mm,0,0);if(d<=new Date())d.setDate(d.getDate()+1);fire(r.id+':'+i,d-Date.now())});
  }else fire(r.id+':interval',(r.hours*3600+r.minutes*60+r.seconds)*1000);
}
function targetName(t){
  const s=t&&findSet(t.setId);if(!s)return '';
  if(t.kitId){const k=s.kits.find(x=>x.id===t.kitId);return k?`${METHOD[k.kind]||'Kit'} ${k.title}`:''}
  return 'Set '+s.name;
}
function openReminder(r,newTarget){
  const target=r?.target||newTarget||null;
  let kind=r?.kind||'time';const oldTimes=reminderTimes(r||{time:'18:00'});
  const rows=oldTimes.map((t,i)=>`<div class="row time-row" style="margin:8px 0;gap:8px"><input class="field reminder-time" type="text" inputmode="numeric" maxlength="5" placeholder="UU:MM" aria-label="Tijd ${i+1}" value="${esc(t)}">${i?`<button class="icon-btn remove-time" type="button" aria-label="Verwijder tijd">${I('x')}</button>`:''}</div>`).join('');
  const nameField=target?`<p class="muted" style="margin-bottom:6px">Voor: <b>${esc(targetName(target)||r?.name||'')}</b></p>`:`<label class="lbl" style="margin-top:0" for="rname">Naam</label><input id="rname" class="field" value="${esc(r?.name||'')}" placeholder="Bijvoorbeeld: Biologie oefenen">`;
  modal(`<h3>${r?'Reminder bewerken':'Nieuwe reminder'}</h3>${nameField}<label class="lbl">Methode</label><div class="seg"><button id="kTime">Vaste tijd per dag</button><button id="kInt">Elke zoveel tijd</button></div><div id="timeF" style="margin-top:12px"><div id="timeFields">${rows}</div><button class="btn btn-ghost btn-sm" type="button" id="extraTime">Extra tijd</button><p class="muted small" style="margin-top:7px">Vul een tijd in als UU:MM (00:00 t/m 23:59).</p></div><div id="intF" class="hidden row" style="margin-top:12px"><input id="rh" class="field" type="number" min="0" max="24" placeholder="Uur" value="${r?.hours||0}"><input id="rm" class="field" type="number" min="0" max="59" placeholder="Min" value="${r?.minutes||30}"><input id="rs" class="field" type="number" min="0" max="59" placeholder="Sec" value="${r?.seconds||0}"></div><button class="btn btn-primary btn-lg" id="rSave" style="margin-top:18px">Opslaan</button>`,()=>{
    const setKind=k=>{kind=k;$('#timeF').classList.toggle('hidden',k!=='time');$('#intF').classList.toggle('hidden',k!=='interval');$('#kTime').classList.toggle('on',k==='time');$('#kInt').classList.toggle('on',k==='interval')};
    $('#kTime').onclick=()=>setKind('time');$('#kInt').onclick=()=>setKind('interval');setKind(kind);
    $('#extraTime').onclick=()=>$('#timeFields').insertAdjacentHTML('beforeend',`<div class="row time-row" style="margin:8px 0;gap:8px"><input class="field reminder-time" type="text" inputmode="numeric" maxlength="5" placeholder="UU:MM" aria-label="Extra tijd" value=""><button class="icon-btn remove-time" type="button" aria-label="Verwijder tijd">${I('x')}</button></div>`);
    $('#timeFields').onclick=e=>{const b=e.target.closest('.remove-time');if(b)b.closest('.time-row').remove()};
    $('#rSave').onclick=()=>{
      const entered=$$('.reminder-time').map(x=>x.value.trim());const valid=entered.length>0&&entered.every(t=>/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t));
      if(kind==='time'&&!valid)return toast('Vul iedere tijd in als UU:MM (00:00 t/m 23:59)');
      const nm=target?(r?.name||targetName(target)||'Oefenen'):($('#rname').value.trim()||'Oefenen');
      const o={id:r?.id||uid(),name:nm,kind,times:kind==='time'?entered:[],time:entered[0]||'18:00',hours:+$('#rh').value||0,minutes:+$('#rm').value||0,seconds:+$('#rs').value||0,enabled:r?.enabled??true};
      if(target)o.target=target;
      if(kind==='interval'&&!o.hours&&!o.minutes&&!o.seconds)return toast('Kies een interval');
      reminders=r?reminders.map(x=>x.id===r.id?o:x):[...reminders,o];save();closeModal();renderReminders();schedule(o);
      toast(target&&!r?'Reminder toegevoegd'+(kind==='time'?' voor '+entered.join(', '):''):'Reminder opgeslagen');
      askNotifyPermission();
    };
  });
}
function renderReminders(){
  const host=$('#reminderList');
  host.innerHTML=reminders.length?reminders.map(r=>`<div class="item"><span class="lead">${I('bell')}</span><div class="grow"><b>${esc(r.target?reminderLabel(r):r.name)}</b><small class="muted">${esc(reminderDesc(r))}</small></div><input class="switch" type="checkbox" data-toggle="${r.id}" aria-label="Aan of uit" ${r.enabled?'checked':''}>${r.kind==='plan'?'':`<button class="icon-btn" data-edit="${r.id}" aria-label="Bewerken">${I('pencil')}</button>`}<button class="icon-btn" data-del="${r.id}" aria-label="Verwijderen">${I('trash')}</button></div>`).join(''):`<div class="empty">${I('bell')}<p>Nog geen reminders.<br>Typ <b>/</b> in een chat, tik op Nieuw of gebruik de drie puntjes bij een Set of Kit.</p></div>`;
  $$('[data-edit]',host).forEach(b=>b.onclick=()=>openReminder(reminders.find(r=>r.id===b.dataset.edit)));
  $$('[data-del]',host).forEach(b=>b.onclick=()=>{dropReminders(r=>r.id===b.dataset.del);save();renderReminders()});
  $$('[data-toggle]',host).forEach(b=>b.onchange=()=>{const r=reminders.find(x=>x.id===b.dataset.toggle);r.enabled=b.checked;save();schedule(r)});
  renderPushStatus();
}
$('#newReminder').onclick=()=>openReminder();

/* ===== Opties voor het openen van materiaal (ook planning) ===== */
function studyOpts(){return{onKit:makeKit,onGrade:gradeOpen,onStart:startFromPlan,onChange:()=>{save();renderWidgetSoft()},hasReminder:planHasReminder,onReminder:planToggleReminder,hasHome:planOnHome,onHome:planToggleHome}}
function startFromPlan(item){
  show('home');
  const md=['Flashcards','Oefentoets','Quiz','Samenvatting','Overhoren'].find(x=>x===item.method)||'Flashcards';
  $$('[data-mode]').forEach(x=>x.classList.toggle('selected',x.dataset.mode===md));mode=md;
  $('#subject').value=item.subject;$('#prompt').value=`Onderwerp: ${item.what}`;
  toast('Voeg je leerstof toe en tik op Maak mijn Chat');
}

/* ===== Widget op Home: vandaag, volgende toets, voortgang ===== */
// Alleen plannen die je met "Add to home" op Home hebt gezet
function planSources(){const out=[];sets.forEach(s=>s.kits.forEach(k=>{if(k.kind==='plan'&&k.onHome)out.push({m:k,kit:true})}));return out}
const hasAnyPlan=()=>sets.some(s=>s.kits.some(k=>k.kind==='plan'))||chats.some(c=>c.messages.some(m=>(m.materials||[]).some(k=>k.kind==='plan')));
function renderWidgetSoft(){if(!$('#home').classList.contains('hidden'))renderWidget()}
function renderWidget(){
  const host=$('#widget');if(!host)return;
  const src=planSources(),now=new Date(),tIso=todayIso();
  const flat=src.flatMap(s=>planFlat(s.m).map(x=>({...x,src:s.m})));
  const todays=flat.filter(x=>x.date===tIso);
  const doneN=todays.filter(x=>x.src.done&&x.src.done[x.key]).length;
  const exam=flat.find(x=>x.item.method==='Toets'&&x.at>now);
  const next=flat.find(x=>x.at>now&&!(x.src.done&&x.src.done[x.key])&&x.item.method!=='Toets');
  const pct=todays.length?Math.round(doneN/todays.length*100):0;
  const dayDiff=exam?Math.round((new Date(exam.date+'T00:00:00')-new Date(tIso+'T00:00:00'))/864e5):0;
  const examTxt=exam?(dayDiff===0?`Vandaag: ${exam.item.subject} toets om ${exam.item.time}`:dayDiff===1?`Morgen: ${exam.item.subject} toets`:`Nog ${dayDiff} dagen tot ${exam.item.subject} toets`):'';
  const nextRem=reminders.filter(r=>r.enabled).length;
  if(!src.length&&hasAnyPlan()){host.innerHTML='';return}
  if(!flat.length){
    host.innerHTML=`<div class="widget"><div class="w-top"><div><small>${esc(fullDate(now))}</small><b>Maak je planning</b></div><span class="w-ico">${I('calendar')}</span></div><p class="muted">Upload je toetsoverzicht en SarxAI maakt een agenda met wat je elke dag moet leren, inclusief meldingen.</p><button class="btn btn-primary btn-lg" id="wNew">${I('sparkle')}Planning maken</button></div>`;
    $('#wNew').onclick=()=>{$$('[data-mode]').forEach(x=>x.classList.toggle('selected',x.dataset.mode==='Planning'));mode='Planning';$('#prompt').focus();scrollTo({top:document.body.scrollHeight*.5,behavior:'smooth'})};
    return;
  }
  host.innerHTML=`<div class="widget"><div class="w-top"><div><small>${esc(fullDate(now))}</small><b>${todays.length?`${doneN} van ${todays.length} gedaan vandaag`:'Geen leermomenten vandaag'}</b></div><div class="w-ring" style="--p:${pct}"><b>${pct}%</b></div></div>
  ${exam?`<div class="w-exam">${I('target')}<span>${esc(examTxt)}</span></div>`:''}
  <div class="w-list">${todays.slice(0,4).map(x=>{const ok=!!(x.src.done&&x.src.done[x.key]);return `<div class="w-item ${ok?'done':''}"><button class="pchk" data-wk="${esc(x.key)}" data-wi="${src.findIndex(s=>s.m===x.src)}" aria-label="Afvinken">${ok?I('check'):''}</button><div><b>${esc(x.item.time)} · ${esc(x.item.subject)}</b><small class="muted">${esc(x.item.what)} · ${esc(x.item.method)}</small></div></div>`}).join('')||(next?`<p class="muted" style="margin:6px 0">Volgende: ${esc(dayLabel(next.date))} ${esc(next.item.time)} · ${esc(next.item.subject)} ${esc(next.item.what)}</p>`:'')}${todays.length>4?`<p class="muted small">+${todays.length-4} meer in je planning</p>`:''}</div>
  <div class="w-foot"><button class="btn btn-sm" id="wOpen">${I('calendar')}Planning</button><span class="muted small">${I('bell')} ${nextRem} reminder${nextRem===1?'':'s'} aan</span></div></div>`;
  $('#wOpen').onclick=()=>{const s=src[0];openStudy(s.m,studyOpts())};
  $$('[data-wk]',host).forEach(b=>b.onclick=()=>{const s=src[+b.dataset.wi];if(!s)return;s.m.done=s.m.done||{};const k=b.dataset.wk;if(s.m.done[k])delete s.m.done[k];else s.m.done[k]=1;save();renderWidget()});
}
setInterval(renderWidgetSoft,60000);

/* ===== Start ===== */
hydrate();
loadState().then(()=>{
  chats.forEach(c=>{c.pending=false});ensureKitIds();reminders.forEach(schedule);
  const go=new URLSearchParams(location.search).get('go');
  show(['sets','chats','reminders'].includes(go)?go:'home');
  if(go==='planning'){$$('[data-mode]').forEach(x=>x.classList.toggle('selected',x.dataset.mode==='Planning'));mode='Planning'}
  planTick();pushSync();
});
