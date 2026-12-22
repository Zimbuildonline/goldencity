const C="gch-v5",F=["./","index.html","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(f=>fetch(f,{cache:"reload"}).then(r=>r.ok&&c.put(f,clean(r))).catch(()=>{})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// iPhone refuses pages that a service worker returns after a redirect, so rebuild them as plain responses
function clean(r){if(!r.redirected)return r;return new Response(r.body,{status:r.status,statusText:r.statusText,headers:r.headers})}
self.addEventListener("fetch",e=>{
 const req=e.request;if(req.method!=="GET"||new URL(req.url).origin!==location.origin)return;
 if(req.mode==="navigate"){
  e.respondWith(fetch(req).then(r=>{const ok=clean(r);if(r.ok){const cp=ok.clone();caches.open(C).then(c=>c.put("index.html",cp))}return ok})
   .catch(()=>caches.match("index.html").then(r=>r||caches.match("./"))));
  return;
 }
 e.respondWith(fetch(req).then(r=>{if(r.ok&&!r.redirected){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}return clean(r)}).catch(()=>caches.match(req,{ignoreSearch:true})));
});
