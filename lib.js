'use strict';
/* ===== Basis ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ===== Pictogrammen (lijnstijl, 24x24) ===== */
const P={
home:'<path d="m3 10.5 9-7 9 7V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
sets:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
chats:'<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 20.5l1.6-4.9A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 10.5h7M8.5 14h4"/>',
bell:'<path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 9"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
send:'<path d="M12 19V5M6 11l6-6 6 6"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
dots:'<circle cx="12" cy="5.5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="18.5" r="1.3"/>',
pin:'<path d="M12 16.5V22"/><path d="M8.5 3h7l-1 6 3 3.5V15h-11v-2.5L9.5 9z"/>',
trash:'<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5"/>',
pencil:'<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
download:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
cards:'<rect x="3" y="7" width="14" height="13" rx="2.5"/><path d="M7 7V6a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 21 6v8.5a2.5 2.5 0 0 1-2.5 2.5H17"/>',
test:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4h6v3H9z"/><path d="m9 14 2 2 4-4.5"/>',
ask:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.8M12 17h.01"/>',
quiz:'<path d="M13 2.5 4.5 14H11l-1 7.5L19.5 10H13z"/>',
summary:'<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',
check:'<path d="m5 12.5 5 5L19.5 7"/>',
back:'<path d="m15 5-7 7 7 7"/>',
right:'<path d="m9 5 7 7-7 7"/>',
rotate:'<path d="M20 11.5A8 8 0 1 0 17.7 17"/><path d="M20.5 4v7.5H13"/>',
shuffle:'<path d="M3 7h3c5 0 6 10 11 10h3M3 17h3c1.6 0 2.8-.9 3.8-2.2M13.8 9.2C14.8 7.9 16 7 17.5 7H20"/><path d="m17.5 4 3 3-3 3M17.5 14l3 3-3 3"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3 1.8"/>',
flame:'<path d="M12 3c.8 4.2 6 5.6 6 11a6 6 0 0 1-12 0c0-2.6 1.3-4.2 2.7-5.2.3 1.7 1 2.5 2 2.6C10.2 8.6 10.6 5.6 12 3z"/>',
list:'<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r=".6"/><circle cx="4.5" cy="12" r=".6"/><circle cx="4.5" cy="18" r=".6"/>',
eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
file:'<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3v5h5"/>',
reply:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v3"/>',
alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5M12 16h.01"/>',
trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>',
book:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
sparkle:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16v4M17 18h4"/>',
zoom:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M12 14h2M8 17.5h2"/>',
bellon:'<path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9z"/><path d="M10 20a2 2 0 0 0 4 0M2.5 8.5a10 10 0 0 1 3-4.5M21.5 8.5a10 10 0 0 0-3-4.5"/>',
play:'<path d="M7 4.5v15l12-7.5z"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
};
const I=(n,c='')=>`<span class="ico ${c}"><svg viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg></span>`;
const hydrate=(root=document)=>$$('[data-icon]',root).forEach(e=>{if(!e.dataset.done){e.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${P[e.dataset.icon]||''}</svg>`;e.dataset.done=1}});

function toast(msg){const t=document.createElement('div');t.className='toast';t.innerHTML=`${I('bell')}<span></span>`;t.lastChild.textContent=msg;$('#toasts').append(t);t.onclick=()=>t.remove();setTimeout(()=>t.classList.add('out'),3200);setTimeout(()=>t.remove(),3700)}
/* Popups voor meldingen: blijven staan tot je op OK tikt. Wachten netjes tot de app open is. */
const popQ=[];let popOpen=false;
function popup(o){popQ.push(o);popNext()}
function popNext(){
  if(popOpen||!popQ.length||document.visibilityState!=='visible'||!document.body)return;
  const o=popQ.shift();popOpen=true;
  const el=document.createElement('div');el.className='popup';el.setAttribute('role','alert');
  el.innerHTML=`<div class="pop-ico">${I(o.icon||'bellon')}</div><div class="pop-txt"><b>${esc(o.title||'SarxAI')}</b><p>${esc(o.msg)}</p></div><div class="pop-btns">${o.action?`<button class="btn btn-primary btn-sm" data-go>${esc(o.action)}</button>`:''}<button class="btn btn-sm" data-ok>${o.action?'Later':'OK'}</button></div>`;
  $('#popups').append(el);try{navigator.vibrate&&navigator.vibrate([120,70,120])}catch{}
  const close=()=>{el.classList.add('out');setTimeout(()=>{el.remove();popOpen=false;popNext()},220)};
  el.querySelector('[data-ok]').onclick=close;
  const go=el.querySelector('[data-go]');if(go)go.onclick=()=>{close();o.onAction&&o.onAction()};
}
document.addEventListener('visibilitychange',popNext);

/* ===== Markdown (veilig, klein) ===== */
function md(src){
  const inline=t=>t.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g,'$1<i>$2</i>');
  let out='',list=null;const close=()=>{if(list){out+=`</${list}>`;list=null}};
  for(const raw of esc(src).split('\n')){
    const l=raw.trimEnd();let m;
    if(m=l.match(/^#{1,4}\s+(.*)/)){close();out+=`<h4>${inline(m[1])}</h4>`}
    else if(m=l.match(/^\s*[-*]\s+(.*)/)){if(list!=='ul'){close();out+='<ul>';list='ul'}out+=`<li>${inline(m[1])}</li>`}
    else if(m=l.match(/^\s*\d+[.)]\s+(.*)/)){if(list!=='ol'){close();out+='<ol>';list='ol'}out+=`<li>${inline(m[1])}</li>`}
    else if(!l.trim())close();
    else{close();out+=`<p>${inline(l)}</p>`}
  }
  close();return out;
}

/* ===== AI-antwoord -> tekst + materiaal ===== */
const KINDS={flashcards:{label:'Flashcards',icon:'cards',unit:'kaarten'},test:{label:'Oefentoets',icon:'test',unit:'vragen'},quiz:{label:'Live quiz',icon:'quiz',unit:'vragen'},summary:{label:'Samenvatting',icon:'summary',unit:'document'},plan:{label:'Planning',icon:'calendar',unit:'momenten'}};
// Namen zoals ze in meldingen en in het introbericht verschijnen
const METHOD={flashcards:'Flashcards',test:'Oefentoets',quiz:'Quiz',summary:'Samenvatting',plan:'Planning'};
const KIND_ALIAS={flashcards:'flashcards',flashcard:'flashcards',cards:'flashcards',test:'test',oefentoets:'test',toets:'test',quiz:'quiz',livequiz:'quiz',summary:'summary',samenvatting:'summary',summarydocument:'summary',plan:'plan',planning:'plan',studieplanning:'plan',studyplan:'plan',studyplanning:'plan'};
const countOf=m=>m.kind==='flashcards'?m.cards.length:m.kind==='summary'?1:m.kind==='plan'?m.days.reduce((n,d)=>n+d.items.length,0):m.questions.length;
// "Hier is/zijn uw [methode] over [onderwerp]!"
function introLine(m,fallbackTopic){
  const label=METHOD[m.kind]||'materiaal',verb=m.kind==='flashcards'?'zijn':'is';
  let topic=String(m.topic||'').trim();
  if(!topic){const t=String(m.title||'').trim();topic=(t&&!/^(flashcards?|oefentoets|toets|quiz|live quiz|samenvatting|planning)$/i.test(t))?t:String(fallbackTopic||'').trim()}
  return `Hier ${verb} uw ${label}${topic?' over '+topic:''}!`;
}
const QTYPES={begrip:'Begripsvraag',toepassing:'Toepassingsvraag',inzicht:'Inzichtvraag',redeneer:'Redeneervraag',situatie:'Situatievraag',formule:'Afkorting / formule'};
function qType(v){
  const s=String(v||'').toLowerCase();if(!s)return '';
  if(/begrip|definitie|kennis/.test(s))return 'begrip';
  if(/toepas/.test(s))return 'toepassing';
  if(/inzicht/.test(s))return 'inzicht';
  if(/redeneer|verklaar|uitleg/.test(s))return 'redeneer';
  if(/situatie|praktijk|casus/.test(s))return 'situatie';
  if(/afkort|formule|symbool|eenheid/.test(s))return 'formule';
  return '';
}
function answerIndex(q,opts){
  const raw=q.answer??q.correctAnswer??q.correct_answer??q.answerIndex??q.answer_index??q.correctOption??q.correct_option??q.correct;
  if(raw===null||raw===undefined||raw==='')return NaN;
  if(typeof raw==='number'&&Number.isInteger(raw))return raw;
  const s=String(raw).trim();
  if(/^[A-D]$/i.test(s))return s.toUpperCase().charCodeAt(0)-65;
  const n=Number(s);if(Number.isInteger(n))return n;
  const found=opts.findIndex(x=>x.toLowerCase()===s.toLowerCase());
  return found;
}

/* --- HTML veilig maken (samenvattingen die de AI zelf in HTML schrijft) --- */
const OK_TAGS=new Set('h1 h2 h3 h4 h5 h6 p ul ol li table thead tbody tfoot tr th td caption colgroup col strong b em i u mark sub sup code pre br hr span div section article blockquote small dl dt dd abbr details summary'.split(' '));
const OK_CLASS=new Set(['box','tip','warn','formula','key','abbr']);
const DROP_TAGS='script,style,iframe,object,embed,link,meta,base,form,input,button,textarea,select,svg,math,img,video,audio,canvas,noscript,template,title,head,frame,frameset';
function sanitizeHtml(src){
  const doc=new DOMParser().parseFromString('<!doctype html><body>'+String(src||''),'text/html');
  doc.body.querySelectorAll(DROP_TAGS).forEach(e=>e.remove());
  const walk=node=>{
    [...node.children].forEach(el=>{
      walk(el);
      const tag=el.tagName.toLowerCase();
      if(!OK_TAGS.has(tag)){el.replaceWith(...el.childNodes);return}
      [...el.attributes].forEach(a=>{
        const n=a.name.toLowerCase();
        if(n==='class'){const keep=a.value.split(/\s+/).filter(c=>OK_CLASS.has(c));if(keep.length)el.setAttribute('class',keep.join(' '));else el.removeAttribute('class')}
        else if(!(['colspan','rowspan'].includes(n)||(n==='title'&&tag==='abbr')))el.removeAttribute(a.name);
      });
    });
  };
  walk(doc.body);
  return doc.body.innerHTML.trim();
}
function htmlToText(html){
  const d=document.createElement('div');d.innerHTML=String(html||'').replace(/<\/(p|h[1-6]|li|tr|div|section|table)>/gi,'$&\n').replace(/<\/(td|th)>/gi,'$& | ');
  return d.textContent.replace(/\n{3,}/g,'\n\n').trim();
}
function parseHtmlSummary(body){
  let title='',topic='',html=String(body||'');
  for(let n=0;n<3;n++){const m=html.match(/^\s*(TITLE|TITEL|TOPIC|ONDERWERP)\s*:\s*(.*)\r?\n/i);if(!m)break;if(/^(TITLE|TITEL)$/i.test(m[1]))title=m[2].trim();else topic=m[2].trim();html=html.slice(m[0].length)}
  html=sanitizeHtml(html);
  if(htmlToText(html).length<40)return null;
  if(!title){const h=document.createElement('div');h.innerHTML=html;title=(h.querySelector('h1,h2')?.textContent||'Samenvatting').trim()}
  return{kind:'summary',title:title.slice(0,80),topic:topic.slice(0,60),html};
}
/* --- Planning --- */
const PLAN_METHODS=[[/samenvat/,'Samenvatting'],[/flash|kaart/,'Flashcards'],[/oefentoets|oefen\s*toets/,'Oefentoets'],[/quiz/,'Quiz'],[/overhoor|overhoren/,'Overhoren'],[/herhal/,'Herhalen'],[/^toets|^proefwerk|^so$|examen/,'Toets']];
const PLAN_ICON={Samenvatting:'summary',Flashcards:'cards',Oefentoets:'test',Quiz:'quiz',Overhoren:'ask',Herhalen:'rotate',Toets:'target',Leren:'book'};
function planMethod(v){const s=String(v||'').toLowerCase().trim();for(const[r,n]of PLAN_METHODS)if(r.test(s))return n;return 'Leren'}
function isoDate(v){
  const s=String(v||'').trim();let m;
  if(m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
  if(m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/))return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');
  return '';
}
function planTime(v,def='16:00'){const m=String(v||'').match(/^(\d{1,2})\s*(?:[:.hu]\s*(\d{2}))?/i);if(!m)return def;const h=+m[1],mi=+(m[2]||0);return h<24&&mi<60?String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0'):def}
const planAt=(date,time)=>new Date(date+'T'+time+':00');
const DAGEN=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'],MAANDEN=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const dayLabel=date=>{const d=planAt(date,'12:00');return DAGEN[d.getDay()]+' '+d.getDate()+' '+MAANDEN[d.getMonth()]};
const todayIso=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const planKey=(date,it)=>date+'|'+it.time+'|'+it.subject+'|'+it.what+'|'+it.method;
// Alle momenten van een planning op een rij, op tijd gesorteerd
function planFlat(m){const out=[];(m.days||[]).forEach(d=>d.items.forEach(it=>out.push({key:planKey(d.date,it),date:d.date,item:it,at:planAt(d.date,it.time)})));return out.sort((a,b)=>a.at-b.at)}
function normPlan(o,kind,title,topic){
  const src=Array.isArray(o.days)?o.days:(Array.isArray(o.planning)?o.planning:(Array.isArray(o.schedule)?o.schedule:[]));
  const byDate={};
  src.forEach(d=>{
    if(!d||typeof d!=='object')return;
    const date=isoDate(d.date??d.datum??d.day);if(!date||isNaN(planAt(date,'12:00')))return;
    const list=Array.isArray(d.items)?d.items:(Array.isArray(d.taken)?d.taken:(Array.isArray(d.tasks)?d.tasks:[]));
    list.forEach(it=>{
      if(!it||typeof it!=='object')return;
      const subject=String(it.subject??it.vak??'').trim().slice(0,40),what=String(it.what??it.wat??it.onderwerp??it.topic??'').trim().slice(0,120);
      if(!subject&&!what)return;
      const method=planMethod(it.method??it.methode??it.type);
      const minutes=Math.min(240,Math.max(5,Math.round(+(it.minutes??it.minuten)||30)));
      (byDate[date]=byDate[date]||[]).push({time:planTime(it.time??it.tijd),subject,what,method,minutes,note:String(it.note??it.tip??it.notitie??'').trim().slice(0,160)});
    });
  });
  const days=Object.keys(byDate).sort().map(date=>({date,items:byDate[date].sort((a,b)=>a.time<b.time?-1:a.time>b.time?1:0)}));
  return days.length?{kind,title,topic,days,done:{}}:null;
}
/* --- Toetsagenda (v5): rooster uit een PDF op POSITIE lezen, plus controle op de planning --- */
const nowHm=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const MAANDEN_LANG=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const MON_ABBR={jan:0,feb:1,mrt:2,maa:2,mar:2,apr:3,mei:4,jun:5,jul:6,aug:7,sep:8,okt:9,oct:9,nov:10,dec:11};
const SUBJ_FULL={ned:'Nederlands',eng:'Engels',fra:'Frans',dui:'Duits',wi:'Wiskunde',bio:'Biologie',na:'Natuurkunde',sk:'Scheikunde',gs:'Geschiedenis',ak:'Aardrijkskunde',rek:'Rekenen',ec:'Economie',ml:'Maatschappijleer'};
const SUBJ_ALIAS={ne:'ned',nl:'ned',ned:'ned',nederlands:'ned',en:'eng',eng:'eng',engels:'eng',fr:'fra',fra:'fra',frans:'fra',du:'dui',dui:'dui',dts:'dui',duits:'dui',wi:'wi',wis:'wi',wiskunde:'wi',bio:'bio',biologie:'bio',na:'na',nat:'na',nask:'na',natuurkunde:'na',sk:'sk',scheikunde:'sk',gs:'gs',ges:'gs',geschiedenis:'gs',ak:'ak',aardrijkskunde:'ak',rek:'rek',rekenen:'rek',rekentoets:'rek',ec:'ec',econ:'ec',economie:'ec',ml:'ml',maatschappijleer:'ml'};
const plain=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
// "Biologie SO H2", "Bio" en "bio" zijn allemaal hetzelfde vak
const subjKey=s=>{const w=plain(s).split(/[^a-z]+/).filter(Boolean);for(const x of w)if(SUBJ_ALIAS[x])return SUBJ_ALIAS[x];return w[0]||''};
const subjName=s=>SUBJ_FULL[subjKey(s)]||String(s||'').trim();
// Vakken die de gebruiker in een bericht noemt (alleen duidelijke namen, geen "en" of "na")
function mentionedKeys(text){const set=new Set();plain(text).split(/[^a-z]+/).forEach(w=>{if(w.length>=3&&SUBJ_ALIAS[w])set.add(SUBJ_ALIAS[w])});return set}
const dateNl=date=>{const d=planAt(date,'12:00');return DAGEN[d.getDay()]+' '+d.getDate()+' '+MAANDEN_LANG[d.getMonth()]+' '+d.getFullYear()};
function agendaBlock(tests,head){
  if(!tests||!tests.length)return '';
  return head+'\n'+tests.map(t=>`- ${dateNl(t.date)} (${t.date}), ${t.start}${t.end?'-'+t.end:''}: ${t.subject}${t.stof?' | toetsstof: '+t.stof:''}${t.hulp?' | hulpmiddel: '+t.hulp:''}`).join('\n');
}
/* items = pdf.js tekstblokken met positie. Zoekt de kop met datums (do/vrij/ma... + 14-jan), de tijdvakken links
   en de vakken in de cellen, en koppelt elke cel aan de juiste kolom (= datum) en rij (= tijdstip). */
function parseSchedule(items){
  const cells=items.filter(i=>i.str&&i.str.trim()).map(i=>({x:i.transform[4],y:i.transform[5],w:i.width||0,s:i.str.trim()}));
  if(cells.length<8)return[];
  const dateRe=/^(\d{1,2})\s*[-\/.]\s*([A-Za-z]{3,9}|\d{1,2})\.?$/;
  const toDate=c=>{const m=dateRe.exec(c.s);if(!m)return null;const d=+m[1];const mo=/^\d+$/.test(m[2])?+m[2]-1:MON_ABBR[m[2].toLowerCase().slice(0,3)];return(mo>=0&&mo<=11&&d>=1&&d<=31)?{d,mo}:null};
  const dated=cells.filter(toDate).sort((a,b)=>b.y-a.y);
  let dateRow=null;
  for(const c of dated){const same=dated.filter(o=>Math.abs(o.y-c.y)<=3);if(same.length>=3){dateRow=same.sort((a,b)=>a.x-b.x);break}}
  if(!dateRow)return[];
  const dateY=dateRow[0].y,centers=dateRow.map(c=>c.x+c.w/2),half=(centers[1]-centers[0])/2;
  const bounds=centers.map((c,i)=>[i?(centers[i-1]+c)/2:c-half,i<centers.length-1?(c+centers[i+1])/2:c+half]);
  const firstLeft=bounds[0][0];
  const stop=cells.filter(c=>c.y<dateY-3&&/^(lokaal|leerstof|toetsstof)/i.test(c.s)).sort((a,b)=>b.y-a.y)[0];
  const stopY=stop?stop.y+4:dateY-150;
  const below=cells.filter(c=>c.y<dateY-3&&c.y>stopY);
  const tm=(h,m)=>String(+h).padStart(2,'0')+':'+m;
  // tijdvakken (links van de kolommen)
  const slots=[];
  for(const c of below.filter(c=>c.x+c.w/2<firstLeft+1).sort((a,b)=>b.y-a.y)){const s=slots[slots.length-1];if(s&&Math.abs(s.y-c.y)<=3)s.c.push(c);else slots.push({y:c.y,c:[c]})}
  const slotList=slots.map(s=>{const t=s.c.sort((a,b)=>a.x-b.x).map(c=>c.s).join(' ');const m=/(\d{1,2})[.:](\d{2})\s*-\s*(\d{1,2})[.:](\d{2})/.exec(t);return m?{y:s.y,start:tm(m[1],m[2]),end:tm(m[3],m[4])}:null}).filter(Boolean);
  if(!slotList.length)return[];
  // cellen aan kolom en tijdvak koppelen
  const grid={};
  for(const c of below.filter(c=>c.x+c.w/2>=firstLeft+1)){
    const cx=c.x+c.w/2,col=bounds.findIndex(b=>cx>=b[0]&&cx<b[1]);if(col<0)continue;
    let si=0,best=1e9;slotList.forEach((s,i)=>{const dd=Math.abs(s.y-c.y);if(dd<best){best=dd;si=i}});
    (grid[col+':'+si]=grid[col+':'+si]||[]).push(c);
  }
  const ym=cells.map(c=>/\b(20\d\d)\b/.exec(c.s)).find(Boolean),year=ym?+ym[1]:new Date().getFullYear();
  const out=[];
  Object.keys(grid).forEach(key=>{
    const[col,si]=key.split(':').map(Number),dt=toDate(dateRow[col]),slot=slotList[si];
    let t=grid[key].sort((a,b)=>b.y-a.y||a.x-b.x).map(c=>c.s).join(' '),start=slot.start,end=slot.end;
    const ov=/\(?\s*(\d{1,2})[.:](\d{2})\s*-\s*(\d{1,2})[.:](\d{2})\s*\)?/.exec(t);   // cel met eigen tijd, bijv. (9.40 -10.55)
    if(ov){start=tm(ov[1],ov[2]);end=tm(ov[3],ov[4]);t=t.replace(ov[0],' ')}
    t.split(/[\s,\/&+]+/).map(x=>x.replace(/[^A-Za-zÀ-ÿ]/g,'')).filter(x=>x.length>=2).forEach(ab=>out.push({date:year+'-'+String(dt.mo+1).padStart(2,'0')+'-'+String(dt.d).padStart(2,'0'),start,end,subject:subjName(ab),stof:'',hulp:''}));
  });
  // toetsstof en hulpmiddel uit de tabel "vak | toetsstof | hulpmiddel"
  const hS=cells.find(c=>/^toetsstof$/i.test(c.s)),hH=cells.find(c=>/^hulpmiddel$/i.test(c.s));
  if(hS&&hH){
    const labs=cells.filter(c=>c.x<hS.x-3&&c.y<hS.y-3&&/^[A-Za-z]{2,4}\.?$/.test(c.s)&&SUBJ_ALIAS[plain(c.s).replace('.','')]).sort((a,b)=>b.y-a.y);
    labs.forEach((l,i)=>{
      const nextY=labs[i+1]?labs[i+1].y+3:-1e9,rowCells=cells.filter(c=>c.y<=l.y+3&&c.y>nextY&&c.y<hS.y-3);
      const join=arr=>arr.sort((a,b)=>b.y-a.y||a.x-b.x).map(c=>c.s).join(' ').replace(/\s+/g,' ').trim();
      const stof=join(rowCells.filter(c=>c.x>=hS.x-3&&c.x<hH.x-3)),hulp=join(rowCells.filter(c=>c.x>=hH.x-3));
      const key=SUBJ_ALIAS[plain(l.s).replace('.','')];
      out.forEach(t=>{if(subjKey(t.subject)===key){t.stof=stof.slice(0,200);t.hulp=hulp.slice(0,60)}});
    });
  }
  return out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.start<b.start?-1:a.start>b.start?1:0);
}
/* Controleert een planning van de AI met harde regels, zodat het ook klopt als de AI zich vergist:
   1. toetsen staan op hun echte datum en tijd (agenda), tenzij de gebruiker dat vak zelf net aanpaste
   2. niets in het verleden
   3. niets meer voor een vak vanaf het begin van zijn toets
   Geeft ook de bijgewerkte agenda terug. */
function sanitizePlan(plan,{now=new Date(),agenda=[],trust=new Set()}={}){
  if(!plan||!plan.days)return{plan,agenda};
  let items=[];plan.days.forEach(d=>d.items.forEach(it=>items.push({...it,date:d.date})));
  const at=x=>planAt(x.date,x.time),trusted=k=>trust==='all'||(trust instanceof Set&&trust.has(k));
  const agendaBy={};agenda.forEach(t=>{const k=subjKey(t.subject);if(k)(agendaBy[k]=agendaBy[k]||[]).push(t)});
  const planExams={};items.filter(x=>x.method==='Toets').forEach(x=>{const k=subjKey(x.subject);if(k)(planExams[k]=planExams[k]||[]).push(x)});
  const newAgenda=agenda.map(t=>({...t}));
  const examAt={};
  // 1. toetsen
  for(const k of new Set([...Object.keys(agendaBy),...Object.keys(planExams)])){
    const pe=(planExams[k]||[]).sort((a,b)=>at(a)-at(b)),ag=(agendaBy[k]||[]).slice().sort((a,b)=>planAt(a.date,a.start)-planAt(b.date,b.start));
    if(ag.length&&!(trusted(k)&&pe.length)){
      // agenda is leidend: alle Toets-momenten van dit vak vervangen door die uit de agenda
      const oldWhat=(pe[0]&&pe[0].what)||'';
      items=items.filter(x=>!(x.method==='Toets'&&subjKey(x.subject)===k));
      ag.forEach((t,i)=>{
        const minutes=(()=>{const a=planAt(t.date,t.start),b=t.end?planAt(t.date,t.end):null;return b&&b>a?Math.round((b-a)/6e4):60})();
        items.push({date:t.date,time:t.start,subject:t.subject,what:(i===0&&oldWhat)||(t.stof||'Toets').slice(0,120),method:'Toets',minutes:Math.min(240,Math.max(5,minutes)),note:''});
      });
      examAt[k]=planAt(ag[0].date,ag[0].start);
    }else if(pe.length){
      // gebruiker paste dit vak aan (of vak stond nog niet in de agenda): de planning is leidend en wordt de nieuwe agenda
      examAt[k]=at(pe[0]);
      for(let i=newAgenda.length-1;i>=0;i--)if(subjKey(newAgenda[i].subject)===k)newAgenda.splice(i,1);
      pe.forEach(x=>newAgenda.push({date:x.date,start:x.time,end:'',subject:subjName(x.subject),stof:(ag[0]&&ag[0].stof)||'',hulp:(ag[0]&&ag[0].hulp)||''}));
    }
  }
  newAgenda.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.start<b.start?-1:1);
  // 2 en 3: verleden en alles na het begin van de toets van dat vak
  const kept=items.filter(x=>{
    if(at(x)<now)return false;
    if(x.method==='Toets')return true;
    const k=subjKey(x.subject);return !(k&&examAt[k]&&at(x)>=examAt[k]);
  });
  if(!kept.length)return{plan,agenda:newAgenda};
  const by={};kept.forEach(x=>{const{date,...it}=x;(by[date]=by[date]||[]).push(it)});
  const days=Object.keys(by).sort().map(date=>({date,items:by[date].sort((a,b)=>a.time<b.time?-1:a.time>b.time?1:0)}));
  return{plan:{...plan,days},agenda:newAgenda};
}
/* Haalt zoveel mogelijk uit JSON met kleine foutjes (komma's, afgekapt antwoord). */
function lenientJson(src){
  const s=String(src||'').trim();
  try{return JSON.parse(s)}catch{}
  const fix=t=>t.replace(/,\s*([}\]])/g,'$1').replace(/[\u201c\u201d]/g,'"').replace(/[\u0000-\u001f]+/g,c=>c==='\n'||c==='\r'||c==='\t'?' ':'');
  try{return JSON.parse(fix(s))}catch{}
  // Afgekapt: knip terug tot een punt waar we netjes kunnen sluiten.
  const cuts=[];for(let i=0;i<s.length;i++)if(s[i]==='}'||s[i]===']')cuts.push(i);
  for(let n=cuts.length-1;n>=Math.max(0,cuts.length-60);n--){
    const head=s.slice(0,cuts[n]+1);const st=[];let inStr=false,esc2=false;
    for(const ch of head){if(inStr){if(esc2)esc2=false;else if(ch==='\\')esc2=true;else if(ch==='"')inStr=false;continue}if(ch==='"')inStr=true;else if(ch==='{')st.push('}');else if(ch==='[')st.push(']');else if(ch==='}'||ch===']')st.pop()}
    if(inStr)continue;
    try{return JSON.parse(fix(head+st.reverse().join('')))}catch{}
  }
  throw new Error('json');
}
function normalize(o){
  if(!o||typeof o!=='object')return null;
  const kind=KIND_ALIAS[String(o.kind||o.type||o.mode||'').toLowerCase().replace(/[\s_-]/g,'')];if(!kind)return null;
  const title=String(o.title||o.name||KINDS[kind].label).slice(0,80);
  const topic=String(o.topic||o.onderwerp||'').trim().slice(0,60);
  if(kind==='plan')return normPlan(o,kind,title,topic);
  if(kind==='summary'){
    if(typeof o.html==='string'&&o.html.trim()){const html=sanitizeHtml(o.html);return html?{kind,title,topic,html}:null}
    const content=String(o.content??o.summary??o.text??o.body??'').trim();
    if(/<(h[1-6]|p|table|ul)\b/i.test(content)){const html=sanitizeHtml(content);return html?{kind,title,topic,html}:null}
    return content?{kind,title,topic,content}:null;
  }
  if(kind==='flashcards'){
    const source=Array.isArray(o.cards)?o.cards:(Array.isArray(o.flashcards)?o.flashcards:[]);
    const cards=source.map(c=>({front:String(c?.front??c?.question??c?.term??c?.q??'').trim(),back:String(c?.back??c?.answer??c?.definition??c?.a??'').trim()})).filter(c=>c.front&&c.back);
    return cards.length?{kind,title,topic,cards}:null;
  }
  const source=Array.isArray(o.questions)?o.questions:(Array.isArray(o.items)?o.items:[]);
  const questions=source.map(q=>{
    if(!q||typeof q!=='object')return null;
    const text=String(q.q??q.question??q.prompt??q.text??'').trim();if(!text)return null;
    const rawOpts=Array.isArray(q.options)?q.options:(Array.isArray(q.choices)?q.choices:(Array.isArray(q.answers)?q.answers:[]));
    const opts=rawOpts.map(x=>String(typeof x==='object'?(x.label??x.text??x.value??''):x).trim()).filter(Boolean);
    const exp=String(q.explanation??q.feedback??q.explain??'');
    const type=qType(q.type??q.skill??q.soort);
    const ai=answerIndex(q,opts);
    if(opts.length>=2&&Number.isInteger(ai)&&ai>=0&&ai<opts.length){
      if(kind==='quiz'&&opts.length!==4)return null;
      return{q:text,options:opts,answer:ai,explanation:exp,type};
    }
    const openAnswer=q.answerText??q.answer_text??q.modelAnswer??q.model_answer??(typeof q.answer==='string'&&!opts.length?q.answer:null);
    if(kind==='test'&&openAnswer!==null&&openAnswer!==undefined&&String(openAnswer).trim())return{q:text,open:true,answerText:String(openAnswer).trim(),explanation:exp,type};
    return null;
  }).filter(Boolean);
  return questions.length?{kind,title,topic,questions}:null;
}
function parseReply(raw){
  const materials=[];let bad=0;
  let text=String(raw||'');
  const tryJson=body=>{
    const c=body.trim();
    try{const m=normalize(lenientJson(c));if(m){materials.push(m);return true}}catch{}
    if(/^\s*\{/.test(c)&&/"(kind|type|cards|questions|flashcards|summary|days)"/i.test(c))bad++;
    return false;
  };
  // Codeblokken: het sluitende ``` mag ontbreken (bijv. bij een afgekapt antwoord).
  text=text.replace(/```([a-z0-9_-]*)[ \t]*\r?\n?([\s\S]*?)(?:```|$)/gi,(all,lang,body)=>{
    lang=lang.toLowerCase();
    if(lang==='sarxhtml'||lang==='html'){
      if(lang==='html'&&!/<(h[1-6]|p|table|ul|ol|div)\b/i.test(body))return all;
      const m=parseHtmlSummary(body);if(m){materials.push(m);return ''}
      return lang==='sarxhtml'?'':all;
    }
    if(lang===''||lang==='sarx'||lang==='json'){
      if(tryJson(body))return '';
      return /^\s*\{/.test(body)&&lang!=='json'?'':all;
    }
    return all;
  });
  // Ook een JSON-object midden in gewone tekst accepteren.
  if(!materials.length){
    const trimmed=text.trim();
    const starts=[];
    for(let i=0;i<trimmed.length;i++)if(trimmed[i]==='{')starts.push(i);
    for(const start of starts){
      let depth=0,inString=false,escape=false,end=-1;
      for(let i=start;i<trimmed.length;i++){
        const ch=trimmed[i];
        if(inString){if(escape)escape=false;else if(ch==='\\')escape=true;else if(ch==='"')inString=false;continue}
        if(ch==='"'){inString=true;continue}
        if(ch==='{')depth++;else if(ch==='}'&&--depth===0){end=i+1;break}
      }
      if(end>start){
        try{const m=normalize(lenientJson(trimmed.slice(start,end)));if(m){materials.push(m);text=(trimmed.slice(0,start)+'\n'+trimmed.slice(end)).trim();break}}catch{}
      }
    }
  }
  // Losse resten van codehekjes nooit tonen.
  text=text.replace(/^[ \t]*```[a-z0-9_-]*[ \t]*$/gim,'').replace(/^[ \t]*sarx(html)?[ \t]*$/gim,'').replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/\n{3,}/g,'\n\n');
  return{text:text.trim(),materials,bad};
}
function materialText(m){
  if(m.kind==='plan')return m.title+'\n\n'+m.days.map(d=>dayLabel(d.date)+'\n'+d.items.map(it=>`  ${it.time}  ${it.subject}: ${it.what} (${it.method}, ${it.minutes} min)${it.note?' - '+it.note:''}`).join('\n')).join('\n\n');
  if(m.kind==='summary')return m.title+'\n\n'+(m.html?htmlToText(m.html):m.content);
  if(m.kind==='flashcards')return m.title+'\n\n'+m.cards.map((c,i)=>`${i+1}. ${c.front}\n   ${c.back}`).join('\n\n');
  return m.title+'\n\n'+m.questions.map((q,i)=>`${i+1}. ${q.q}\n`+(q.open?`   Antwoord: ${q.answerText}`:q.options.map((o,k)=>`   ${'ABCD'[k]||k+1}) ${o}${k===q.answer?'  (juist)':''}`).join('\n'))+(q.explanation?`\n   Uitleg: ${q.explanation}`:'')).join('\n\n');
}
function downloadFile(name,content,mime,ext){
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([content],{type:mime}));
  a.href=u;a.download=(name||'SarxAI').replace(/[^a-z0-9._-]/gi,'_')+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
function downloadText(name,text){downloadFile(name,text,'text/plain','.txt')}

/* ===== Zelfstandige HTML-bestanden (flashcards, oefentoets, quiz, samenvatting) ===== */
const DOC_CSS=`:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;background:#f3f5fb;color:#20283a;font:16px/1.65 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:820px;margin:0 auto;padding:26px 16px 60px}header{margin-bottom:18px;border-bottom:3px solid #7867ee;padding-bottom:14px}h1{font-size:1.8rem;line-height:1.2;margin:0 0 6px;color:#29264f}header p{margin:0;color:#69738b}
.card{background:#fff;border-radius:18px;padding:20px;margin:14px 0;box-shadow:0 8px 30px #18264a14}h2,h3{color:#3b3487;margin:0 0 10px}.muted{color:#69738b}.center{text-align:center}
.btn{display:inline-block;border:0;border-radius:12px;padding:12px 20px;background:linear-gradient(120deg,#8b5cf6,#4f6bf0);color:#fff;font:inherit;font-weight:650;cursor:pointer;margin:6px 6px 0 0}.btn.ghost{background:#fff;color:#4a3fb0;border:1.5px solid #cfc8f7}.btn.good{background:#1f9d6b}.btn.bad{background:#d64560}.btn:disabled{opacity:.5;cursor:default}
textarea{width:100%;font:inherit;padding:12px;border:1.5px solid #d3d8ea;border-radius:12px;background:#fbfcff;resize:vertical;margin:10px 0}textarea:focus{outline:2px solid #8b6cf6;border-color:#8b6cf6}
.opt{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1.5px solid #d3d8ea;border-radius:12px;margin:8px 0;cursor:pointer;background:#fbfcff;width:100%;text-align:left;font:inherit;color:inherit}.opt:hover{border-color:#8b6cf6}.opt b{flex:0 0 28px;height:28px;border-radius:8px;background:#ece8ff;color:#4a3fb0;display:grid;place-items:center;font-size:13px}.opt input{margin-top:6px}
.opt.right{border-color:#1f9d6b;background:#e8f8f1}.opt.wrong{border-color:#d64560;background:#fdecef}.opt.sel{border-color:#8b6cf6;background:#f1edff}
.tag{display:inline-block;font-size:12px;font-weight:700;color:#5146a4;background:#ece8ff;padding:3px 10px;border-radius:99px;margin-left:8px}.expl{margin-top:12px;padding:12px;border-radius:12px;background:#f1f3fb;font-size:15px}
.bar{height:8px;border-radius:9px;background:#e1e4f2;overflow:hidden;margin:8px 0 14px}.bar i{display:block;height:100%;background:linear-gradient(120deg,#8b5cf6,#4f6bf0)}
.segbar{display:flex;gap:3px;margin:8px 0 14px}.segbar i{flex:1;height:8px;border-radius:9px;background:#e1e4f2}.segbar i.ok{background:#1f9d6b}.segbar i.no{background:#d64560}.segbar i.cur{box-shadow:0 0 0 2px #8b6cf6}
.big{font-size:1.35rem;font-weight:650;margin:10px 0 6px;overflow-wrap:anywhere}.lab{font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#7867ee;font-weight:700}.grade{font-size:3rem;font-weight:800;color:#5146a4;line-height:1}
.mine{background:#fff8e6;border-left:4px solid #f0b43c;padding:10px 12px;border-radius:8px;margin:10px 0}
table{border-collapse:collapse;width:100%;margin:14px 0;font-size:15px}th,td{border:1px solid #dfe3f1;padding:8px 10px;text-align:left;vertical-align:top}th{background:#eeeafd;color:#3b3487}tr:nth-child(even) td{background:#fafbff}
.tablewrap{overflow-x:auto}mark{background:#fff0b3;color:inherit;padding:0 3px;border-radius:4px;font-weight:600}.box{margin:16px 0;padding:12px 16px;border-left:4px solid #8172ef;background:#f5f3ff;border-radius:0 10px 10px 0}.warn{border-left-color:#e0952a;background:#fff6e8}.formula{display:block;margin:12px 0;padding:10px 14px;background:#f1f3fb;border-radius:10px;font-weight:600;text-align:center}
@media(max-width:640px){main{padding:18px 12px 50px}h1{font-size:1.5rem}}@media print{body{background:#fff}.card{box-shadow:none}}`;
/* Wordt als tekst in het HTML-bestand gezet en draait daar zelfstandig. */
function studyRuntime(D){
  const app=document.getElementById('app');
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const TYPES={begrip:'Begripsvraag',toepassing:'Toepassingsvraag',inzicht:'Inzichtvraag',redeneer:'Redeneervraag',situatie:'Situatievraag',formule:'Afkorting / formule'};
  const tag=q=>q.type&&TYPES[q.type]?'<span class="tag">'+TYPES[q.type]+'</span>':'';
  const L='ABCD';
  const fmt=n=>(Math.round(n*10)/10).toFixed(1).replace('.',',');
  if(D.kind==='flashcards')flash();else if(D.kind==='test')test();else quiz();

  function flash(){
    let deck=D.cards.slice(),i=0,known=0,missed=[],shown=false,typed='',res=[];
    function draw(){
      if(i>=deck.length){
        const pct=Math.round(known/(known+missed.length||1)*100);
        app.innerHTML='<div class="card center"><div class="grade">'+pct+'%</div><h2>Ronde klaar</h2><p class="muted">'+known+' gekend, '+missed.length+' nog te oefenen</p>'+(missed.length?'<button class="btn" id="retry">Oefen '+missed.length+' lastige kaarten</button>':'')+'<button class="btn ghost" id="again">Alles opnieuw</button></div>';
        const r=document.getElementById('retry');if(r)r.onclick=()=>{deck=shuf(missed);missed=[];known=0;i=0;shown=false;typed='';res=[];draw()};
        document.getElementById('again').onclick=()=>{deck=shuf(D.cards);missed=[];known=0;i=0;shown=false;typed='';res=[];draw()};
        return;
      }
      const c=deck[i];
      let h='<div class="muted">Kaart '+(i+1)+' van '+deck.length+'</div><div class="segbar">'+deck.map((_,n)=>'<i class="'+(res[n]===true?'ok':res[n]===false?'no':'')+(n===i?' cur':'')+'"></i>').join('')+'</div><div class="card"><div class="lab">Vraag</div><div class="big">'+esc(c.front)+'</div>';
      if(!shown)h+='<button class="btn" id="show">Toon antwoord</button>';
      else h+='<div class="expl"><div class="lab">Juiste antwoord</div><div class="big" style="font-size:1.1rem">'+esc(c.back)+'</div></div><p class="muted">Had je het goed?</p><button class="btn good" id="yes">Weet ik</button><button class="btn bad" id="no">Nog niet</button>';
      app.innerHTML=h+'</div>';
      if(!shown){document.getElementById('show').onclick=()=>{shown=true;draw()}}
      else{
        document.getElementById('yes').onclick=()=>{res[i]=true;known++;i++;shown=false;typed='';draw()};
        document.getElementById('no').onclick=()=>{res[i]=false;missed.push(c);i++;shown=false;typed='';draw()};
      }
    }
    draw();
  }

  function test(){
    const Q=D.questions,ans=Q.map(()=>null),self=Q.map(()=>null);let done=false;
    function score(){let s=0,pend=0;Q.forEach((q,k)=>{if(q.open){if(self[k]===true)s++;else if(self[k]===null)pend++}else if(ans[k]===q.answer)s++});return{s,pend}}
    function draw(){
      let h='';
      if(done){const r=score(),g=Math.min(10,Math.max(1,1+9*r.s/Q.length));
        h+='<div class="card"><div class="grade">'+fmt(g)+'</div><h2>'+r.s+' van '+Q.length+' goed</h2><p class="muted">'+(r.pend?'Beoordeel nog '+r.pend+' open vra'+(r.pend>1?'gen':'ag')+' om je cijfer compleet te maken.':'Cijfer op basis van je antwoorden.')+'</p></div>';}
      Q.forEach((q,k)=>{
        h+='<div class="card"><small class="muted">Vraag '+(k+1)+' van '+Q.length+'</small>'+tag(q)+'<h3 style="margin-top:8px">'+esc(q.q)+'</h3>';
        if(q.open){
          h+='<textarea data-open="'+k+'" rows="4" placeholder="Typ hier je antwoord"'+(done?' disabled':'')+'>'+esc(ans[k]||'')+'</textarea>';
          if(done){h+='<div class="expl"><div class="lab">Modelantwoord</div>'+esc(q.answerText)+'</div><p class="muted">Vergelijk met je eigen antwoord:</p><button class="btn good" data-self="'+k+':1" '+(self[k]===true?'style="outline:3px solid #0a5c3c"':'')+'>Had ik goed</button><button class="btn bad" data-self="'+k+':0" '+(self[k]===false?'style="outline:3px solid #8a1e33"':'')+'>Had ik fout</button>'}
        }else{
          q.options.forEach((o,j)=>{
            let c='opt';if(!done&&ans[k]===j)c+=' sel';if(done){if(j===q.answer)c+=' right';else if(ans[k]===j)c+=' wrong'}
            h+='<label class="'+c+'"><input type="radio" name="q'+k+'" value="'+j+'"'+(ans[k]===j?' checked':'')+(done?' disabled':'')+'><b>'+(L[j]||j+1)+'</b><span>'+esc(o)+'</span></label>';
          });
        }
        if(done&&q.explanation)h+='<div class="expl">'+esc(q.explanation)+'</div>';
        h+='</div>';
      });
      h+=done?'<button class="btn ghost" id="redo">Opnieuw proberen</button>':'<button class="btn" id="check">Nakijken</button>';
      const y=window.scrollY;app.innerHTML=h;window.scrollTo(0,y);
      const chk=document.getElementById('check');if(chk)chk.onclick=()=>{collect();done=true;draw();window.scrollTo(0,0)};
      const rd=document.getElementById('redo');if(rd)rd.onclick=()=>{ans.fill(null);self.fill(null);done=false;draw();window.scrollTo(0,0)};
    }
    function collect(){
      Q.forEach((q,k)=>{
        if(q.open){const t=app.querySelector('[data-open="'+k+'"]');ans[k]=t?t.value.trim():ans[k]}
        else{const r=app.querySelector('input[name="q'+k+'"]:checked');ans[k]=r?+r.value:null}
      });
    }
    app.addEventListener('click',e=>{const b=e.target.closest('[data-self]');if(b&&done){const p=b.dataset.self.split(':');self[+p[0]]=p[1]==='1';draw()}});
    draw();
  }

  function quiz(){
    const mc=D.questions.filter(q=>!q.open);
    if(!mc.length){app.innerHTML='<div class="card">Deze quiz bevat geen meerkeuzevragen.</div>';return}
    let qs,i=0,correct=0,answered=false;
    const prep=q=>{const idx=shuf(q.options.map((_,k)=>k));return{q:q.q,type:q.type,opts:idx.map(k=>q.options[k]),ans:idx.indexOf(q.answer),exp:q.explanation}};
    function start(){qs=shuf(mc).map(prep);i=0;correct=0;draw()}
    function draw(){
      if(i>=qs.length){
        const pct=Math.round(correct/qs.length*100);
        app.innerHTML='<div class="card center"><div class="grade">'+correct+'/'+qs.length+'</div><h2>'+(pct>=90?'Meester':pct>=70?'Gevorderd':pct>=50?'Op weg':'Blijf oefenen')+'</h2><button class="btn" id="again">Nog een keer</button></div>';
        document.getElementById('again').onclick=start;return;
      }
      const q=qs[i];answered=false;
      app.innerHTML='<div class="muted">Vraag '+(i+1)+' van '+qs.length+'</div><div class="bar"><i style="width:'+(i/qs.length*100)+'%"></i></div><div class="card"><h3>'+esc(q.q)+tag(q)+'</h3>'+q.opts.map((o,k)=>'<button class="opt" data-k="'+k+'"><b>'+L[k]+'</b><span>'+esc(o)+'</span></button>').join('')+'<div id="fb"></div></div>';
      app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.k));
    }
    function pick(k){
      if(answered)return;answered=true;const q=qs[i],ok=k===q.ans;if(ok)correct++;
      app.querySelectorAll('.opt').forEach((b,n)=>{b.disabled=true;if(n===q.ans)b.classList.add('right');else if(n===k)b.classList.add('wrong')});
      document.getElementById('fb').innerHTML='<div class="expl"><b>'+(ok?'Goed!':'Helaas, niet juist.')+'</b>'+(q.exp?'<p style="margin:6px 0 0">'+esc(q.exp)+'</p>':'')+'</div><button class="btn" id="nx">'+(i+1>=qs.length?'Resultaat':'Volgende vraag')+'</button>';
      document.getElementById('nx').onclick=()=>{i++;draw()};
    }
    start();
  }
}
function studyHtml(m){
  const data=JSON.stringify(m).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const sub={flashcards:'Interactieve flashcards. Draai de kaart en kies Weet ik of Nog niet.',test:'Oefentoets. Typ bij open vragen je eigen antwoord, kies bij meerkeuze en klik daarna op Nakijken.',quiz:'Quiz. Kies het juiste antwoord en lees de uitleg.'}[m.kind]||'';
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(m.title)}</title><style>${DOC_CSS}</style></head><body><main><header><h1>${esc(m.title)}</h1><p>${esc(sub)}</p></header><div id="app"></div></main><script>(${studyRuntime.toString()})(${data});<\/script></body></html>`;
}
function materialDoc(m){return m.kind==='summary'?summaryHtml(m):m.kind==='plan'?planHtml(m):studyHtml(m)}
function downloadMaterial(m){downloadFile(m.title||'SarxAI','\ufeff'+materialDoc(m),'text/html;charset=utf-8','.html')}

/* ===== Planning: zelfstandig HTML-bestand ===== */
const PLAN_CSS=`.pd{border-left:4px solid #d3d8ea;padding:2px 0 2px 14px;margin:18px 0}.pd.today{border-left-color:#7867ee}.pd h3{margin:0 0 8px;font-size:1.05rem;text-transform:capitalize}.pd.today h3::after{content:"vandaag";margin-left:10px;font-size:11px;letter-spacing:1px;text-transform:uppercase;background:#7867ee;color:#fff;padding:2px 9px;border-radius:99px;vertical-align:middle}
.pi{display:flex;gap:12px;align-items:flex-start;background:#fff;border-radius:14px;padding:12px 14px;margin:8px 0;box-shadow:0 4px 18px #18264a10}.pi input{width:22px;height:22px;margin-top:3px;accent-color:#7867ee;flex:0 0 22px}.pi.done .pt{text-decoration:line-through;opacity:.5}
.pt{flex:1;min-width:0}.pt b{display:block}.pt small{color:#69738b}.tm{font-weight:700;color:#4a3fb0;min-width:48px}.mth{font-size:12px;font-weight:700;color:#5146a4;background:#ece8ff;padding:3px 10px;border-radius:99px;white-space:nowrap}.mth.Toets{background:#ffe3e8;color:#b32646}
.prog{display:flex;align-items:center;gap:12px;margin:6px 0 4px}.prog .bar{flex:1;margin:0}`;
function planRuntime(D){
  const app=document.getElementById('app'),K='sarxplan:'+D.title;let done={};try{done=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key=(d,it)=>d+'|'+it.time+'|'+it.subject+'|'+it.what+'|'+it.method;
  const DG=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'],MD=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
  const t=new Date(),today=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
  function draw(){
    let total=0,n=0;D.days.forEach(d=>d.items.forEach(it=>{total++;if(done[key(d.date,it)])n++}));
    let h='<div class="card"><div class="prog"><b>'+n+' / '+total+' klaar</b><div class="bar"><i style="width:'+(total?n/total*100:0)+'%"></i></div></div></div>';
    D.days.forEach(d=>{const dt=new Date(d.date+'T12:00:00');
      h+='<section class="pd'+(d.date===today?' today':'')+'" id="d'+d.date+'"><h3>'+DG[dt.getDay()]+' '+dt.getDate()+' '+MD[dt.getMonth()]+'</h3>';
      d.items.forEach(it=>{const k=key(d.date,it);h+='<label class="pi'+(done[k]?' done':'')+'"><input type="checkbox" data-k="'+esc(k)+'"'+(done[k]?' checked':'')+'><span class="tm">'+esc(it.time)+'</span><span class="pt"><b>'+esc(it.subject)+': '+esc(it.what)+'</b><small>'+it.minutes+' min'+(it.note?' · '+esc(it.note):'')+'</small></span><span class="mth '+esc(it.method)+'">'+esc(it.method)+'</span></label>'});
      h+='</section>'});
    app.innerHTML=h;
  }
  app.addEventListener('change',e=>{const c=e.target.closest('[data-k]');if(!c)return;if(c.checked)done[c.dataset.k]=1;else delete done[c.dataset.k];try{localStorage.setItem(K,JSON.stringify(done))}catch(x){}const y=scrollY;draw();scrollTo(0,y)});
  draw();const el=document.getElementById('d'+today);if(el)el.scrollIntoView();
}
function planHtml(m){
  const data=JSON.stringify(m).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(m.title)}</title><style>${DOC_CSS}${PLAN_CSS}</style></head><body><main><header><h1>${esc(m.title)}</h1><p>Planning. Vink af wat je gedaan hebt, je voortgang blijft bewaard in deze browser.</p></header><div id="app"></div></main><script>(${planRuntime.toString()})(${data});<\/script></body></html>`;
}
/* --- Planning bekijken in de app --- */
let planRemRefresh=null;
function openPlan(m,opts={}){
  const host=$('#studyHost');runCleanups();host.classList.remove('hidden');document.body.classList.add('noscroll');
  m.done=m.done||{};
  host.innerHTML=`<div class="study"><div class="study-bar"><button class="icon-btn" id="stClose" aria-label="Sluiten">${I('x')}</button><div class="study-title"><b>${esc(m.title)}</b><small>Planning · ${countOf(m)} momenten</small></div><button class="icon-btn" id="stHome" aria-label="Planning op Home zetten">${I('home')}</button><button class="icon-btn" id="stRem" aria-label="Reminders voor deze planning">${I('bell')}</button><button class="icon-btn" id="stDl" aria-label="Downloaden">${I('download')}</button>${opts.onKit?`<button class="btn btn-sm" id="stKit">${I('plus')}Make Kit</button>`:''}</div><div class="study-body" id="stBody"></div></div>`;
  const closeUI=()=>{planRemRefresh=null;runCleanups();host.classList.add('hidden');host.innerHTML='';document.body.classList.remove('noscroll');opts.onClose&&opts.onClose()};
  if(!host.dataset.ov){pushOverlay(()=>{delete host.dataset.ov;closeUI()});host.dataset.ov=1}
  $('#stClose').onclick=backOverlay;
  $('#stDl').onclick=()=>downloadMaterial(m);
  $('#stKit')&&($('#stKit').onclick=()=>opts.onKit(m));
  const rem=()=>{const b=$('#stRem');if(!b)return;const on=opts.hasReminder&&opts.hasReminder(m);b.classList.toggle('on',!!on);b.innerHTML=I(on?'bellon':'bell')};
  const hm=()=>{const b=$('#stHome');if(!b)return;const on=opts.hasHome&&opts.hasHome(m);b.classList.toggle('on',!!on);b.setAttribute('aria-label',on?'Planning van Home halen':'Planning op Home zetten')};
  planRemRefresh=()=>{rem();hm()};
  $('#stRem').onclick=async()=>{if(opts.onReminder){await opts.onReminder(m);rem()}};rem();
  $('#stHome').onclick=()=>{opts.onHome&&opts.onHome(m);hm()};hm();
  const body=$('#stBody'),today=todayIso();
  function draw(){
    const keep=body.scrollTop,flat=planFlat(m),total=flat.length,n=flat.filter(x=>m.done[x.key]).length;
    let h=`<div class="card plan-sum"><div class="between"><b>${n} van ${total} klaar</b><span class="muted small">${m.days[0]?dayLabel(m.days[0].date)+' t/m '+dayLabel(m.days[m.days.length-1].date):''}</span></div><div class="bar" style="margin:10px 0 0"><i style="width:${total?n/total*100:0}%"></i></div></div>`;
    h+=m.days.map(d=>{
      const isT=d.date===today,past=d.date<today;
      return `<section class="pday ${isT?'today':''} ${past?'past':''}" id="pd${d.date}"><h3>${esc(dayLabel(d.date))}${isT?'<span class="tnow">vandaag</span>':''}</h3>${d.items.map(it=>{
        const k=planKey(d.date,it),ok=!!m.done[k];
        return `<div class="pitem ${ok?'done':''} ${it.method==='Toets'?'exam':''}"><button class="pchk" data-k="${esc(k)}" aria-label="Afvinken">${ok?I('check'):''}</button><div class="ptx"><div class="between"><b>${esc(it.time)} · ${esc(it.subject)}</b><span class="pm">${I(PLAN_ICON[it.method]||'book')}${esc(it.method)}</span></div><span>${esc(it.what)}</span><small class="muted">${it.minutes} min${it.note?' · '+esc(it.note):''}</small>${opts.onStart&&['Flashcards','Oefentoets','Quiz','Samenvatting','Overhoren'].includes(it.method)?`<button class="btn btn-sm pstart" data-s="${esc(k)}">${I('play')}Start met ${esc(it.method.toLowerCase())}</button>`:''}</div></div>`}).join('')}</section>`}).join('');
    body.innerHTML=h;body.scrollTop=keep;
  }
  body.onclick=e=>{
    const c=e.target.closest('[data-k]');if(c){const k=c.dataset.k;if(m.done[k])delete m.done[k];else m.done[k]=1;opts.onChange&&opts.onChange(m);draw();return}
    const s=e.target.closest('[data-s]');if(s){const f=planFlat(m).find(x=>x.key===s.dataset.s);if(f){backOverlay();setTimeout(()=>opts.onStart(f.item,m),60)}}
  };
  draw();
  const el=$('#pd'+today)||[...$$('.pday',body)].find(x=>x.id>'pd'+today);if(el)body.scrollTop=Math.max(0,el.offsetTop-70);
}

/* ===== Overlays + Android terugknop ===== */
const overlays=[];
function pushOverlay(close){overlays.push(close);history.pushState({ov:overlays.length},'')}
function backOverlay(){overlays.length?history.back():null}
addEventListener('popstate',()=>{const f=overlays.pop();if(f)f()});

/* ===== Study-viewer (flashcards / toets / quiz) ===== */
let cleanups=[];
const runCleanups=()=>{cleanups.forEach(f=>{try{f()}catch{}});cleanups=[]};
function openStudy(m,opts={}){
  const {onKit}=opts;
  if(m.kind==='summary')return openSummary(m);
  if(m.kind==='plan')return openPlan(m,opts);
  const host=$('#studyHost');runCleanups();
  host.classList.remove('hidden');document.body.classList.add('noscroll');
  host.innerHTML=`<div class="study"><div class="study-bar"><button class="icon-btn" id="stClose" aria-label="Sluiten">${I('x')}</button><div class="study-title"><b>${esc(m.title)}</b><small>${KINDS[m.kind].label} · ${countOf(m)} ${KINDS[m.kind].unit}</small></div><button class="icon-btn" id="stDl" aria-label="Downloaden">${I('download')}</button><button class="btn btn-sm" id="stKit">${I('plus')}Make Kit</button></div><div class="study-body" id="stBody"></div></div>`;
  const closeUI=()=>{runCleanups();host.classList.add('hidden');host.innerHTML='';document.body.classList.remove('noscroll')};
  if(!host.dataset.ov){pushOverlay(()=>{delete host.dataset.ov;closeUI()});host.dataset.ov=1}
  $('#stClose').onclick=backOverlay;
  $('#stDl').onclick=()=>downloadChoice(m);
  $('#stKit').onclick=()=>onKit&&onKit(m);
  const body=$('#stBody');
  ({flashcards:viewFlash,test:viewTest,quiz:viewQuiz})[m.kind](body,m,opts);
}
// Keuze: interactief HTML-bestand (om in te typen) of platte tekst
function downloadChoice(m){
  const host=$('#modalHost');
  host.innerHTML=`<div class="modalbg" id="dlbg"><div class="modal"><h3>Downloaden</h3><div class="stack"><button class="btn btn-primary btn-lg" id="dlHtml">${I('download')}Interactief HTML-bestand</button><button class="btn btn-ghost btn-lg" id="dlTxt">${I('file')}Tekstbestand (.txt)</button><button class="btn btn-ghost btn-lg" id="dlNo">Annuleren</button></div><p class="muted small" style="margin-top:10px">Het HTML-bestand opent in elke browser en daar kun je gewoon in typen en nakijken.</p></div></div>`;
  const close=()=>{host.innerHTML=''};
  $('#dlbg').onclick=e=>{if(e.target.id==='dlbg')close()};
  $('#dlNo').onclick=close;
  $('#dlHtml').onclick=()=>{downloadMaterial(m);close()};
  $('#dlTxt').onclick=()=>{downloadText(m.title,materialText(m));close()};
}

/* --- Samenvatting: leesbaar HTML-document (door de AI zelf in HTML geschreven) --- */
function summaryBodyHtml(m){
  if(m.html)return m.html.replace(/<table[\s\S]*?<\/table>/gi,t=>'<div class="tablewrap">'+t+'</div>');
  return md(m.content||'');
}
function summaryHtml(m){
  const body=summaryBodyHtml(m);
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(m.title)}</title><style>
  ${DOC_CSS}
  main{max-width:900px;margin:36px auto;padding:42px 52px;background:#fff;border-radius:22px;box-shadow:0 12px 45px #18264a12}
  h2,h3,h4{color:#5146a4;line-height:1.3;margin:1.7em 0 .55em}h2{font-size:1.55rem;border-bottom:1px solid #e6e8f2;padding-bottom:8px}h3{font-size:1.2rem}
  p{margin:.65em 0}li{margin:.35em 0}ul,ol{padding-left:1.5em}
  @media(max-width:640px){main{margin:0;padding:26px 16px;border-radius:0}}
  </style></head><body><main><header><h1>${esc(m.title)}</h1><p>Studieoverzicht · gegenereerd op basis van het aangeleverde lesmateriaal</p></header>${body}</main></body></html>`;
}
function openSummary(m){
  const host=$('#studyHost');runCleanups();host.classList.remove('hidden');document.body.classList.add('noscroll');
  host.innerHTML=`<div class="study"><div class="study-bar"><button class="icon-btn" id="stClose" aria-label="Sluiten">${I('x')}</button><div class="study-title"><b>${esc(m.title)}</b><small>Samenvatting · HTML-document</small></div><button class="icon-btn" id="stDl" aria-label="Downloaden">${I('download')}</button></div><div class="study-body" id="summaryBody"><article class="card summary-view">${summaryBodyHtml(m)}</article></div></div>`;
  const closeUI=()=>{host.classList.add('hidden');host.innerHTML='';document.body.classList.remove('noscroll')};
  if(!host.dataset.ov){pushOverlay(()=>{delete host.dataset.ov;closeUI()});host.dataset.ov=1}
  $('#stClose').onclick=backOverlay;
  $('#stDl').onclick=()=>downloadMaterial(m);
}

/* --- Flashcards --- */
function viewFlash(body,m){
  let deck=m.cards.map(c=>({...c})),idx=0,known=0,missed=[],list=false,busy=false,res=[];
  const key=e=>{if(list||busy||idx>=deck.length)return;if(e.target&&e.target.matches&&e.target.matches('textarea,input'))return;if(e.code==='Space'){e.preventDefault();flip()}if(e.key==='ArrowRight')mark(true);if(e.key==='ArrowLeft')mark(false)};
  document.addEventListener('keydown',key);cleanups.push(()=>document.removeEventListener('keydown',key));
  const flip=()=>$('#fc')?.classList.toggle('flipped');
  function draw(){
    if(list){
      body.innerHTML=`<div class="fc-top"><span class="muted">${m.cards.length} kaarten</span><button class="icon-btn" id="fcList" aria-label="Terug naar kaarten">${I('cards')}</button></div>`+m.cards.map((c,i)=>`<div class="card fc-row"><small class="muted">${i+1}</small><b>${esc(c.front)}</b><p>${esc(c.back)}</p></div>`).join('');
      $('#fcList').onclick=()=>{list=false;draw()};return;
    }
    if(idx>=deck.length){
      const pct=Math.round(known/(known+missed.length||1)*100);
      body.innerHTML=`<div class="center-col"><div class="ring" style="--p:${pct}"><b>${pct}%</b></div><h2>Ronde klaar</h2><p class="muted">${known} gekend, ${missed.length} nog te oefenen</p>${missed.length?`<button class="btn btn-primary btn-lg" id="fcRetry">${I('rotate')}Oefen ${missed.length} lastige kaarten</button>`:''}<button class="btn btn-ghost btn-lg" id="fcAgain">Alles opnieuw</button><button class="btn btn-ghost btn-lg" id="fcDone">Sluiten</button></div>`;
      $('#fcRetry')&&($('#fcRetry').onclick=()=>{deck=shuffle(missed);missed=[];known=0;idx=0;res=[];draw()});
      $('#fcAgain').onclick=()=>{deck=shuffle(m.cards.map(c=>({...c})));missed=[];known=0;idx=0;res=[];draw()};
      $('#fcDone').onclick=backOverlay;return;
    }
    const c=deck[idx];
    body.innerHTML=`<div class="fc-top"><span class="muted">${idx+1} / ${deck.length}</span><div class="row"><button class="icon-btn" id="fcShuf" aria-label="Husselen">${I('shuffle')}</button><button class="icon-btn" id="fcList" aria-label="Lijstweergave">${I('list')}</button></div></div>
    <div class="segbar" role="progressbar" aria-valuemin="0" aria-valuemax="${deck.length}" aria-valuenow="${idx}">${deck.map((_,i)=>`<i class="${res[i]===true?'ok':res[i]===false?'no':''}${i===idx?' cur':''}"></i>`).join('')}</div>
    <div class="fc-wrap enter" id="fcWrap"><div class="fc-scene"><div class="fc" id="fc"><div class="fc-face fc-front"><small>Vraag</small><div class="fc-text">${esc(c.front)}</div><em>Tik om te draaien</em></div><div class="fc-face fc-back"><small>Antwoord</small><div class="fc-text">${esc(c.back)}</div></div></div></div></div>
    <div class="fc-actions"><button class="btn btn-ghost btn-lg no" id="fcNo">${I('x')}Nog niet</button><button class="btn btn-primary btn-lg" id="fcYes">${I('check')}Weet ik</button></div><p class="muted center small">Veeg naar rechts als je het weet, naar links als je het nog moet oefenen</p>`;
    $('#fcShuf').onclick=()=>{const rest=shuffle(deck.slice(idx));deck=deck.slice(0,idx).concat(rest);draw()};
    $('#fcList').onclick=()=>{list=true;draw()};
    $('#fcNo').onclick=()=>mark(false);$('#fcYes').onclick=()=>mark(true);
    const w=$('#fcWrap');let sx=0,dx=0,drag=false;
    w.onclick=()=>{if(Math.abs(dx)<8)flip()};
    w.ontouchstart=e=>{sx=e.touches[0].clientX;dx=0;drag=true;w.style.transition='none'};
    w.ontouchmove=e=>{if(!drag)return;dx=e.touches[0].clientX-sx;w.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`};
    w.ontouchend=()=>{drag=false;w.style.transition='';if(Math.abs(dx)>90)mark(dx>0);else{w.style.transform='';setTimeout(()=>dx=0,50)}};
  }
  function mark(ok){
    if(busy||idx>=deck.length)return;busy=true;
    const w=$('#fcWrap');w.style.transform='';w.classList.remove('enter');w.classList.add(ok?'out-r':'out-l');
    res[idx]=ok;if(ok)known++;else missed.push(deck[idx]);
    setTimeout(()=>{idx++;busy=false;draw()},260);
  }
  draw();
}

/* --- Oefentoets --- */
function viewTest(body,m,opts={}){
  const Q=m.questions,ans=Q.map(()=>null),self=Q.map(()=>null),fb=Q.map(()=>null);let done=false,grading=false;
  const val=k=>self[k]===true?1:self[k]==='half'?.5:0;
  const score=()=>{let s=0,pend=0;Q.forEach((q,i)=>{if(q.open){if(self[i]===null)pend++;else s+=val(i)}else if(ans[i]===q.answer)s++});return{s,pend}};
  const filled=()=>ans.filter(a=>a!==null&&a!=='').length;
  const fmt=n=>String(Math.round(n*10)/10).replace('.',',');
  const hasOpenAnswers=()=>Q.some((q,i)=>q.open&&ans[i]);
  async function aiGrade(){
    const items=Q.map((q,i)=>q.open&&ans[i]?{i,q:q.q,model:q.answerText,answer:ans[i]}:null).filter(Boolean);
    if(!items.length||!opts.onGrade)return;
    grading=true;draw();
    try{
      const res=await opts.onGrade(items);
      res.forEach(r=>{const k=+r.i;if(!Q[k]||!Q[k].open)return;fb[k]=r;self[k]=r.verdict==='goed'?true:r.verdict==='gedeeltelijk'?'half':false});
      Q.forEach((q,k)=>{if(q.open&&!ans[k]&&self[k]===null){self[k]=false;fb[k]={verdict:'fout',feedback:'Niet beantwoord.'}}});
    }catch{toast('Nakijken door SarxAI is niet gelukt. Beoordeel zelf met de knoppen.')}
    grading=false;draw();
  }
  function draw(){
    const keep=body.scrollTop;let h='';
    if(done){const{s,pend}=score(),g=Math.min(10,Math.max(1,1+9*s/Q.length));
      h+=`<div class="card result"><div class="grade">${g.toFixed(1).replace('.',',')}</div><div><b>${fmt(s)} van ${Q.length} goed</b><p class="muted">${pend?`Beoordeel nog ${pend} open vra${pend>1?'gen':'ag'} om je cijfer compleet te maken.`:'Cijfer op basis van je antwoorden.'}</p></div></div>`;
      if(opts.onGrade&&hasOpenAnswers()&&Q.some((q,i)=>q.open&&ans[i]&&!fb[i]))h+=`<button class="btn btn-primary btn-lg" id="tsAi" style="margin-top:10px" ${grading?'disabled':''}>${I('sparkle')}${grading?'SarxAI kijkt je antwoorden na...':'Laat SarxAI mijn open antwoorden nakijken'}</button>`;
    }
    h+=Q.map((q,i)=>{
      let b='';
      const tg=q.type&&QTYPES[q.type]?`<span class="tag" style="margin-left:6px">${QTYPES[q.type]}</span>`:'';
      if(q.open){
        b=`<textarea class="field" data-open="${i}" rows="3" placeholder="Typ je antwoord" ${done?'disabled':''}>${esc(ans[i]||'')}</textarea>`;
        if(done){
          b+=`<div class="model"><small>Modelantwoord</small><p>${esc(q.answerText)}</p>`;
          if(fb[i])b+=`<p class="expl" style="margin-top:10px"><small>SarxAI over jouw antwoord (${esc(fb[i].verdict)})</small><br>${esc(fb[i].feedback||'')}</p>`;
          b+=`<div class="row"><button class="chip ${self[i]===true?'on-good':''}" data-self="${i}:1">${I('check')}Had ik goed</button><button class="chip ${self[i]===false?'on-bad':''}" data-self="${i}:0">${I('x')}Had ik fout</button></div></div>`;
        }
      }else b=`<div class="opts">`+q.options.map((o,k)=>{
        let c='opt';if(ans[i]===k)c+=' sel';if(done){if(k===q.answer)c+=' right';else if(ans[i]===k)c+=' wrong'}
        return `<button class="${c}" data-q="${i}" data-o="${k}" ${done?'disabled':''}><b>${'ABCD'[k]||k+1}</b><span>${esc(o)}</span></button>`}).join('')+`</div>`;
      if(done&&q.explanation)b+=`<p class="expl">${esc(q.explanation)}</p>`;
      return `<div class="card tq"><small class="muted">Vraag ${i+1}</small>${tg}<h3>${esc(q.q)}</h3>${b}</div>`}).join('');
    h+=done?`<button class="btn btn-ghost btn-lg" id="tsRe">${I('rotate')}Opnieuw proberen</button>`:`<div class="stickybar"><span id="tsCount">${filled()} van ${Q.length} beantwoord</span><button class="btn btn-primary" id="tsCheck">Nakijken</button></div>`;
    body.innerHTML=h;body.scrollTop=keep;
    $('#tsCheck')&&($('#tsCheck').onclick=()=>{done=true;body.scrollTop=0;draw()});
    $('#tsRe')&&($('#tsRe').onclick=()=>{ans.fill(null);self.fill(null);fb.fill(null);done=false;body.scrollTop=0;draw()});
    $('#tsAi')&&($('#tsAi').onclick=aiGrade);
  }
  body.onclick=e=>{
    const o=e.target.closest('[data-o]');if(o&&!done){ans[+o.dataset.q]=+o.dataset.o;draw();return}
    const s=e.target.closest('[data-self]');if(s){const[i,v]=s.dataset.self.split(':');self[+i]=v==='1';draw()}
  };
  body.oninput=e=>{const t=e.target.closest('[data-open]');if(t){ans[+t.dataset.open]=t.value.trim();const c=$('#tsCount');if(c)c.textContent=`${filled()} van ${Q.length} beantwoord`}};
  draw();
}

/* --- Live quiz (tegen de klok) --- */
const SHAPES=['<path d="M12 4 21 20H3z"/>','<path d="M12 3 21 12 12 21 3 12z"/>','<circle cx="12" cy="12" r="8.5"/>','<rect x="4" y="4" width="16" height="16" rx="2"/>'];
function viewQuiz(body,m){
  const mc=m.questions.filter(q=>!q.open),T=20;
  if(!mc.length){body.innerHTML='<div class="center-col"><p class="muted">Deze quiz bevat geen meerkeuzevragen.</p></div>';return}
  let qs,i,score,streak,best,correct,left,timer,state;
  cleanups.push(()=>clearInterval(timer));
  const prep=q=>{const others=shuffle(q.options.map((_,k)=>k).filter(k=>k!==q.answer)).slice(0,3),idx=shuffle([q.answer,...others]);return{q:q.q,opts:idx.map(k=>q.options[k]),ans:idx.indexOf(q.answer),exp:q.explanation}};
  function intro(){
    body.innerHTML=`<div class="center-col"><div class="badge-big">${I('quiz')}</div><h2>${esc(m.title)}</h2><p class="muted">${mc.length} vragen. ${T} seconden per vraag, hoe sneller je antwoordt hoe meer punten. Een reeks goede antwoorden geeft bonus.</p><button class="btn btn-primary btn-lg" id="qzStart">Start quiz</button></div>`;
    $('#qzStart').onclick=()=>{qs=shuffle(mc).map(prep);i=0;score=0;streak=0;best=0;correct=0;next()};
  }
  function next(){
    if(i>=qs.length)return end();
    const q=qs[i];left=T;state='q';
    body.innerHTML=`<div class="qz-top"><span class="pill">${I('quiz')}${score} punten</span><span class="muted">${i+1} / ${qs.length}</span>${streak>=2?`<span class="pill hot">${I('flame')}${streak}</span>`:'<span></span>'}</div>
    <div class="qz-time"><i id="qzBar"></i><b id="qzSec">${T}</b></div>
    <h2 class="qz-q">${esc(q.q)}</h2>
    <div class="qz-opts">${q.opts.map((o,k)=>`<button class="qz-opt c${k}" data-k="${k}"><svg viewBox="0 0 24 24" fill="currentColor">${SHAPES[k]}</svg><span>${esc(o)}</span></button>`).join('')}</div><div id="qzFb"></div>`;
    $$('.qz-opt',body).forEach(b=>b.onclick=()=>pick(+b.dataset.k));
    clearInterval(timer);
    timer=setInterval(()=>{left=Math.max(0,left-.1);const b=$('#qzBar');if(b)b.style.width=(left/T*100)+'%';const s=$('#qzSec');if(s)s.textContent=Math.ceil(left);if(left<=0)pick(-1)},100);
  }
  function pick(k){
    if(state!=='q')return;state='r';clearInterval(timer);
    const q=qs[i],ok=k===q.ans;let pts=0;
    if(ok){streak++;best=Math.max(best,streak);correct++;pts=Math.round(500+500*left/T)+Math.min(streak-1,5)*50;score+=pts}else streak=0;
    $$('.qz-opt',body).forEach((b,n)=>{b.disabled=true;if(n===q.ans)b.classList.add('right');else if(n===k)b.classList.add('wrong');else b.classList.add('dim')});
    $('#qzFb').innerHTML=`<div class="qz-fb ${ok?'good':'bad'}"><div class="between"><b>${ok?'Goed':k<0?'Tijd is om':'Fout'}</b>${ok?`<span class="pts">+${pts}</span>`:''}</div>${q.exp?`<p>${esc(q.exp)}</p>`:''}<button class="btn btn-primary btn-lg" id="qzNext">${i+1>=qs.length?'Resultaat':'Volgende vraag'}${I('right')}</button></div>`;
    $('#qzNext').onclick=()=>{i++;next()};$('#qzFb').scrollIntoView({behavior:'smooth',block:'end'});
  }
  function end(){
    const acc=Math.round(correct/qs.length*100),rank=acc>=90?'Meester':acc>=70?'Gevorderd':acc>=50?'Op weg':'Blijf oefenen';
    body.innerHTML=`<div class="center-col"><div class="badge-big gold">${I('trophy')}</div><h2>${rank}</h2><div class="stats"><div><b>${score}</b><small>punten</small></div><div><b>${correct}/${qs.length}</b><small>goed</small></div><div><b>${best}</b><small>beste reeks</small></div></div><button class="btn btn-primary btn-lg" id="qzAgain">${I('rotate')}Nog een keer</button><button class="btn btn-ghost btn-lg" id="qzDone">Sluiten</button></div>`;
    $('#qzAgain').onclick=()=>{qs=shuffle(mc).map(prep);i=0;score=0;streak=0;best=0;correct=0;next()};$('#qzDone').onclick=backOverlay;
  }
  intro();
}

/* ===== Afbeeldingen bekijken ===== */
function openLightbox(items,start=0){
  const host=$('#lightbox');let i=start,zoom=false;
  host.classList.remove('hidden');
  const draw=()=>{
    const it=items[i];
    host.innerHTML=`<div class="lb-bar"><span>${esc(it.name||'')} <small>${i+1}/${items.length}</small></span><button class="icon-btn" id="lbClose" aria-label="Sluiten">${I('x')}</button></div><div class="lb-stage ${zoom?'zoom':''}" id="lbStage"><img src="${it.url}" alt="${esc(it.name||'Afbeelding')}"></div>${items.length>1?`<button class="lb-nav l icon-btn" id="lbPrev" aria-label="Vorige">${I('back')}</button><button class="lb-nav r icon-btn" id="lbNext" aria-label="Volgende">${I('right')}</button>`:''}<div class="lb-hint">Tik op de afbeelding om in te zoomen</div>`;
    $('#lbClose').onclick=backOverlay;
    $('#lbStage').onclick=()=>{zoom=!zoom;$('#lbStage').classList.toggle('zoom',zoom)};
    if(items.length>1){$('#lbPrev').onclick=()=>{i=(i-1+items.length)%items.length;zoom=false;draw()};$('#lbNext').onclick=()=>{i=(i+1)%items.length;zoom=false;draw()}}
  };
  pushOverlay(()=>{host.classList.add('hidden');host.innerHTML=''});draw();
}
async function openPdf(url){try{const b=await (await fetch(url)).blob();window.open(URL.createObjectURL(b),'_blank')}catch{toast('Kon de PDF niet openen')}}
