// Remove a versão antiga guardada nos aparelhos.
addEventListener("install",()=>skipWaiting());
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))).then(()=>registration.unregister()).then(()=>clients.matchAll({type:"window"})).then(l=>l.forEach(c=>c.navigate(c.url)))));
