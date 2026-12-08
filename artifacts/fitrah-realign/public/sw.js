/* Fitrah Realign — offline-first service worker. Nothing leaves the device. */
const CACHE = 'fitrah-realign-v1';
const scope = self.registration.scope;
const SHELL = ['', 'index.html', 'manifest.json', 'favicon.svg', 'icon-192.svg', 'icon-512.svg'].map((p) => scope + p);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Network first for pages so updates arrive; fall back to cached shell offline.
    e.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(scope, copy)); return res; })
        .catch(() => caches.match(req).then((r) => r || caches.match(scope) || caches.match(scope + 'index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});
