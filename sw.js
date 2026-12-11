/* Najpierw sieć, potem pamięć: przy każdym uruchomieniu z internetem aplikacja bierze najnowszą wersję z serwera,
   a bez internetu pokazuje ostatnią zapisaną. */
const CACHE = 'planer-v11';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: 'no-store' });
      if (res.ok && new URL(req.url).origin === location.origin) {
        const c = await caches.open(CACHE); c.put(req, res.clone());
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') return caches.match('./index.html') || caches.match('./');
      throw err;
    }
  })());
});
