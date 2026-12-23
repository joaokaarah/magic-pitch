const V='magicpitch-v101';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const page=q.mode==='navigate'||q.url.endsWith('.html');
  if(page){
    // sempre tenta a versão mais nova; sem internet, usa a guardada
    e.respondWith(fetch(q,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(q,c));return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(h=>h||caches.match('./'))));
    return;
  }
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(q,{ignoreSearch:true});
    const net=fetch(q).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(q,r.clone());return r}).catch(()=>hit);
    return hit||net;
  }));
});
