// Guarda la app entera la primera vez. Después se abre siempre desde el móvil, sin internet.
const V='amigo-37267ef52db8',F=["./", "app.css", "app.js", "cifra.js", "datos.js", "fonts.css", "icono-180.png", "icono-192.png", "icono-512.png", "index.html", "manifest.webmanifest", "nacl.js", "sorteo.js", "temas.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('amigo-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('./'):null)||fetch(e.request))))});
