/* ¡Que Quepa! — funciona sin conexión. Primero la red (así siempre llega la última versión) y, si no hay internet, la copia guardada. */
const CACHE='que-quepa-v1';
const FILES=['./','index.html','maestros.html','manifest.webmanifest','img/icon-192.png','img/icon-512.png','img/cover.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const r=e.request, u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.mp4')) return; /* los vídeos no se guardan */
  e.respondWith(fetch(r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); } return res; })
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html')))); });
