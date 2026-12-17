// Service worker for "Наш бюджет".
// Always goes to the network first, so new versions arrive right away;
// the last loaded page is kept only as a fallback when there is no internet.
const CACHE = 'budget-shell-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // Supabase etc. go straight through
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req, {cache: 'no-store'});
        if (res.ok) { const c = await caches.open(CACHE); c.put('./', res.clone()); }
        return res;
      } catch (err) {
        const hit = await caches.match('./');
        if (hit) return hit;
        throw err;
      }
    })());
    return;
  }
  e.respondWith(fetch(req).catch(() => caches.match(req)));
});
