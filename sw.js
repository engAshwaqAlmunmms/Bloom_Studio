// Keeps the studio open offline. Network first, so updates arrive as soon as there is a connection.
const CACHE = 'bloom-v3';
const FILES = ['./', 'index.html', 'css/styles.css', 'manifest.webmanifest',
  ...['app', 'stage', 'bouquet', 'flowers', 'garden', 'vessels', 'shapes', 'lean', 'phone', 'paint', 'house', 'store', 'sound'].map((f) => `js/${f}.js`),
  ...['bodoni-moda', 'instrument-sans', 'la-belle-aurore', 'aref-ruqaa'].map((f) => `assets/fonts/${f}.woff2`),
  'assets/icons/icon-180.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
