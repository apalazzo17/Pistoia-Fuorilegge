// tiene il gioco sul telefono: dopo la prima apertura parte anche senza rete
const V='fuorilegge-27';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('fuorilegge-')&&n!=V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||q.headers.has('range'))return;
 const salva=r=>{if(r.status==200){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(q,c)))}return r};
 // pagina e codice: prima la rete, cosi' gli aggiornamenti arrivano; il resto: prima la copia
 if(q.mode=='navigate'||/\.(js|html|webmanifest)$/.test(u.pathname))e.respondWith(fetch(q).then(salva).catch(()=>caches.match(q)));
 else e.respondWith(caches.open(V).then(k=>k.match(q)).then(r=>r||fetch(q).then(salva)))});
