/* myWorkTime Service Worker – offline caching */
const CACHE_PREFIX = 'myworktime-';
const CACHE = CACHE_PREFIX + 'v4';
const ASSETS = [
  './',
  './index.html',
  './info.html',
  './manifest.json',
  './icon.svg',
  './icon.png',
  './icon-180.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if(req.method !== 'GET') return;

  const url = new URL(req.url);
  if(url.origin !== self.location.origin) return;

  const accept = req.headers.get('accept') || '';
  const isDocument = req.mode === 'navigate' || req.destination === 'document' || accept.includes('text/html');

  if(isDocument){
    // Network-first for HTML documents so updates appear immediately; fallback to cache offline
    event.respondWith(
      fetch(req).then(resp => {
        if(resp && resp.status === 200 && resp.type === 'basic'){
          const clone = resp.clone();
          caches.open(CACHE).then(cache => cache.put(req, clone));
        }
        return resp;
      }).catch(() => caches.open(CACHE).then(cache => cache.match(req).then(cached => cached || cache.match('./index.html'))))
    );
    return;
  }

  // Stale-while-revalidate for static assets (scoped to this app's cache)
  event.respondWith(
    caches.open(CACHE).then(cache => cache.match(req).then(cached => {
      const netFetch = fetch(req).then(resp => {
        if(resp && resp.status === 200 && resp.type === 'basic'){
          const clone = resp.clone();
          cache.put(req, clone);
        }
        return resp;
      }).catch(() => cached);
      return cached || netFetch;
    }))
  );
});