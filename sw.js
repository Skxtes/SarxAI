const CACHE='sarxai-v11';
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
  e.waitUntil(self.registration.showNotification(d.title||'SarxAI',{
    body:d.body||'',icon:'icons/icon-192.png',badge:'icons/badge-96.png',
    tag:d.tag||undefined,vibrate:[120,70,120],data:{url:d.url||'./'}
  }));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
