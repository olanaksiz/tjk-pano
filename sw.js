// TJK Detay service worker: içerik önbelleğe alınmaz (günlük veri hep taze); bağlantı yoksa çevrimdışı sayfası gösterilir.
const C='tjk-cevrimdisi-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['/cevrimdisi.html','/assets/icon-192.png'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('/cevrimdisi.html')));}});
