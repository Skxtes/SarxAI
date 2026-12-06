const CACHE='sarxai-v12';
const FILES=['./','./index.html','./config.js','./lib.js','./app.js','./manifest.webmanifest','./icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png','./icons/badge-96.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Netwerk eerst (altijd de nieuwste versie), cache als je offline bent
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
// Echte pushmeldingen: komen binnen via de server, ook als de app dicht is (zoals WhatsApp)
self.addEventListener('push',e=>{
  let d={};
  try{d=e.data?e.data.json():{}}catch{d={body:e.data?e.data.text():''}}
  const title=d.title||'SarxAI',body=d.body||'',tag=d.tag||('sarx-'+Date.now());
  e.waitUntil((async()=>{
    // App open en zichtbaar: laat de app zelf een popup bovenin tonen
    const list=await clients.matchAll({type:'window',includeUncontrolled:true});
    const vis=list.filter(c=>c.visibilityState==='visible');
    if(vis.length){vis.forEach(c=>c.postMessage({type:'push',title,body,tag}));return}
    // App dicht of op de achtergrond: systeemmelding die bovenin als banner opspringt
    await self.registration.showNotification(title,{
      body,icon:'icons/icon-192.png',badge:'icons/badge-96.png',tag,renotify:true,
      requireInteraction:true,silent:false,vibrate:[250,120,250,120,250],timestamp:Date.now(),
      data:{url:d.url||'./'}
    });
  })());
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
