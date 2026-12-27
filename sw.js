/* myWorkTime Service Worker – offline caching */
const CACHE_PREFIX = 'myworktime-';
const CACHE = CACHE_PREFIX + 'v14';
const ASSETS = [
  './',
  './index.html',
  './app.js',
  './info.html',
  './info.js',
  './manifest.json',
  './icon.svg',
  './icon.png',
  './icon-180.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(
        ASSETS.map(url =>
          fetch(url, { cache: 'no-cache', credentials: 'same-origin' })
            .then(resp => (resp && resp.status === 200 && resp.type === 'basic') ? cache.put(url, resp) : null)
            .catch(() => {})
        )
      ))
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
  const isScript = req.destination === 'script' || url.pathname.endsWith('.js');

  if(isDocument || isScript){
    // Network-first with HTTP cache revalidation so GitHub Pages updates appear immediately; fallback to cache offline
    event.respondWith(
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(resp => {
        if(resp && resp.status === 200 && resp.type === 'basic'){
          const clone = resp.clone();
          caches.open(CACHE).then(cache => cache.put(req, clone));
        }
        return resp;
      }).catch(() => caches.open(CACHE).then(cache => cache.match(req).then(cached => cached || (isDocument ? cache.match('./index.html') : undefined))))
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