/* =========================================================================
   SERVICE WORKER (sw.js) — Lightweight offline support & cache
   ========================================================================= */

var CACHE_NAME = 'vlsi-v25';

var PRECACHE_ASSETS = [
  './css/tailwind.min.css',
  './css/main.css',
  './css/spatial.css',
  './assets/images/department_logo.webp',
  './assets/images/college_logo.webp',
  './assets/images/department_logo.png',
  './assets/images/college_logo.png'
];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(PRECACHE_ASSETS);
    }).catch(function() {
      // Allow install even if an optional shell asset cannot be fetched immediately
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k.indexOf('vlsi-') === 0 && k !== CACHE_NAME; }).map(function(k) {
          return caches.delete(k);
        })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;

  // Let external CDN and API requests pass through directly
  var url = e.request.url;
  var pathname = new URL(url).pathname;
  if (/\/pages\/admin(?:-gallery|-login)?\.html$/i.test(pathname)) return;
  if (url.includes('supabase.co') || url.includes('googleapis.com') || url.includes('cdn.') || url.includes('cdnjs.')) {
    return;
  }

  // Network-first strategy with cache fallback
  e.respondWith(
    fetch(e.request)
      .then(function(response) {
        if (response && response.status === 200 && response.type === 'basic') {
          var responseToCache = response.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(e.request, responseToCache);
          });
        }
        return response;
      })
      .catch(function() {
        return caches.match(e.request);
      })
  );
});
