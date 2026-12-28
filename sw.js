const V="mi-v1",A="mi-audio",F=["./","index.html","ponte.js","base.js","config.js","audios.js","manifest.webmanifest","icon-192.png","icon-512.png"];
addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==A).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 if(u.pathname.includes("/audio/")){ // guarda o arquivo inteiro e atende pedidos parciais (iPhone)
  e.respondWith((async()=>{const c=await caches.open(A);let r=await c.match(u.pathname);if(!r){const n=await fetch(u.pathname);if(!n.ok)return n;await c.put(u.pathname,n.clone());r=n}
   const g=e.request.headers.get("range");if(!g)return r;const b=await r.arrayBuffer(),m=/bytes=(\d+)-(\d*)/.exec(g),s=m?+m[1]:0,t=m&&m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;
   return new Response(b.slice(s,t+1),{status:206,headers:{"Content-Type":"audio/mpeg","Content-Range":`bytes ${s}-${t}/${b.byteLength}`,"Content-Length":String(t-s+1),"Accept-Ranges":"bytes"}})})());return}
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))))});
