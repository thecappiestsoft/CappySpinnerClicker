// Gra bez internetu: najpierw sieć (zawsze świeża wersja), a gdy jej nie ma, ostatnia zapamiętana kopia.
const NAME = 'cappyspinner';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const own = e.request.url.startsWith(self.registration.scope);
  const font = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(e.request.url);
  if (e.request.method !== 'GET' || !(own || font)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(NAME).then((c) => c.put(e.request, copy)));
        }
        return r;
      })
      .catch(async () => (await caches.match(e.request, { ignoreSearch: own })) || Response.error()),
  );
});
