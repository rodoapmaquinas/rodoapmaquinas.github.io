// Service worker: guarda o app para abrir sem internet. Dados e fotos ficam no IndexedDB (shim.js).
const CACHE="lovol-app-v84";
const ARQS=["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png","./icon-maskable.png","./apple-touch-icon.png","./logo-rodoap.png","./logo-lovol.png"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQS)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET") return;
  const url=new URL(req.url);
  if(url.hostname.endsWith("script.google.com")||url.hostname.endsWith("googleusercontent.com")) return;
  // app: rede primeiro (pega atualização), cai no cache sem internet
  if(url.origin===location.origin){
    e.respondWith(fetch(req).then(r=>{ const c=r.clone(); caches.open(CACHE).then(ca=>ca.put(req,c)); return r; }).catch(()=>caches.match(req).then(r=>r||caches.match("./index.html"))));
    return;
  }
  // fontes e bibliotecas: cache primeiro
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{ const c=res.clone(); caches.open(CACHE).then(ca=>ca.put(req,c)); return res; })));
});
