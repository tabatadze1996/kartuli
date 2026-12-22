/* Офлайн: оболочка хранится целиком, озвучку кладёт в кэш сама страница. */
const V='kartuli-4349878683',F=["./", "app.js", "data.js", "style.css", "manifest.webmanifest", "fonts/golos-cyr.woff2", "fonts/golos-lat.woff2", "fonts/sans-ka.woff2", "fonts/serif-ka.woff2", "icons/180.png", "icons/192.png", "icons/512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kartuli-')&&x!==V&&x!=='kartuli-audio').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.url.includes('/audio/'))return;
  e.respondWith(caches.open(V).then(c=>c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true})).then(m=>m||fetch(r)));});
