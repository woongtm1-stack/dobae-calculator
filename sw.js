const PREFIX = 'dobae-pwa-' + self.registration.scope + '-';
const CACHE = PREFIX + 'room-rolls-dimensions-v18';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './manifest.webmanifest?v=orange-share-5', './icon-192.png', './icon-512.png', './icon-192.png?v=orange-share-5', './icon-512.png?v=orange-share-5'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(async response => {
      if (response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put('./index.html', response.clone());
      }
      return response;
    }).catch(async () => (await caches.open(CACHE)).match('./index.html')));
  } else {
    event.respondWith(caches.open(CACHE).then(async cache => {
      const saved = await cache.match(request);
      return saved || fetch(request);
    }));
  }
});
