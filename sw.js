/* =========================================================================
   SERVICE WORKER (sw.js) - Lightweight offline support & cache
   ========================================================================= */

var CACHE_NAME = 'vlsi-v74';

var PRECACHE_ASSETS = [
  './offline.html',
  './manifest.json',
  './assets/images/icon-192.png',
  './assets/images/icon-512.png',
  './assets/images/icon-512-maskable.png',
  './assets/images/department-hero-poster.svg',
  './assets/images/chairman.webp',
  './assets/images/hero-poster-desktop.webp',
  './assets/images/hero-poster-mobile.webp',
  './css/tailwind.min.css',
  './css/main.css',
  './css/spatial.css',
  './css/events-conducted.css',
  './assets/images/department_logo.png',
  './assets/images/college_logo.png',
  './assets/images/favicon-32x32.png',
  './assets/images/apple-touch-icon.png',
  './assets/images/achievements/badminton_team.webp',
  './assets/images/achievements/entrepreneur-new.webp',
  './assets/images/achievements/girl-medal-new.webp',
  './assets/images/achievements/iit-tirupati.webp',
  './assets/images/achievements/illusion_crew.webp',
  './assets/images/achievements/karate_vijay.webp',
  './assets/images/achievements/khokho-new.webp',
  './assets/images/achievements/lost-silicon-quiz.webp',
  './assets/images/achievements/lost_silicon.webp',
  './assets/images/achievements/ncc_cadets_camp.webp',
  './assets/images/achievements/ncc_cadets_rdc.webp',
  './assets/images/achievements/neuromorphic-ieee-neuro26.webp',
  './assets/images/achievements/neuromorphic_varsha.webp',
  './assets/images/achievements/nptel-drones-elite-scorers.webp',
  './assets/images/achievements/nptel-drones-participants.webp',
  './assets/images/achievements/nptel-tcad-mohamed-jaim.webp',
  './assets/images/achievements/roleup_hackathon.webp',
  './assets/images/achievements/samsung_fellowship.webp',
  './assets/images/achievements/samsung_fellowship_cropped.webp',
  './assets/images/achievements/sanjey_throwing.webp',
  './assets/images/achievements/semicon_india.webp',
  './assets/images/achievements/vdat_2026.webp',
  './assets/images/achievements/veltraxx26.webp',
  './assets/images/achievements/volleyball-boy-new.webp',
  './assets/images/college_logo.webp',
  './assets/images/department_logo.webp',
  './assets/images/events/altera-fpga/altera-fpga-session.webp',
  './assets/images/events/backend-cadence/backend-cadence-lab.webp',
  './assets/images/events/cadence-rtl-gds/cadence-rtl-gds-lab.webp',
  './assets/images/events/chip-design/chip-design-training.webp',
  './assets/images/events/frontend-cadence/frontend-cadence-session.webp',
  './assets/images/events/synopsys-workshop/synopsys-workshop-session.webp',
  './assets/images/events/tecktors-kalam26/tecktors-kalam26-session.webp',
  './assets/images/events/veltraxx2/veltraxx2-certificates.webp',
  './assets/images/events/veltraxx2/veltraxx2-hackathon-hall.webp',
  './assets/images/events/veltraxx2/veltraxx2-hardware-team.webp',
  './assets/images/events/veltraxx2/veltraxx2-judging.webp',
  './assets/images/events/veltraxx26/veltraxx26-team.webp',
  './assets/images/events/veltraxx26/veltraxx26-workshop.webp',
  './assets/images/faculty/dhilipkumar.webp',
  './assets/images/faculty/prema.webp',
  './assets/images/faculty/priscillasophia.webp',
  './assets/images/faculty/renita.webp',
  './assets/images/faculty/vasanthi.webp',
  './assets/images/students/gokul.jpg',
  './js/animations.js',
  './js/api.js',
  './js/calendar.js',
  './js/contact.js',
  './js/event-detail.js',
  './js/events-conducted.js',
  './js/events-manager.js',
  './js/faculty.js',
  './js/gallery.js',
  './js/hod.js',
  './js/leaderboard.js',
  './js/main.js',
  './js/modal.js',
  './js/scoring.js',
  './js/search.js',
  './js/spatial.js',
  './js/stats.js',
  './js/student-achievements-api.js',
  './js/student-detail.js',
  './js/students.js',
  './js/supabase-config.js',
  './data/events-conducted.js',
  './data/events-data.js',
  './data/fallback-data.js',
  './data/gallery-static.js',
  './data/site-data.js'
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

  var reqUrl;
  try {
    reqUrl = new URL(e.request.url);
  } catch (err) {
    return;
  }

  // Only handle same-origin HTTP(S) GET requests; never intercept CDNs, Supabase, or Turnstile.
  if (reqUrl.protocol !== 'http:' && reqUrl.protocol !== 'https:') return;
  if (reqUrl.origin !== self.location.origin) return;

  // Bypass streaming video and Range requests so the browser handles 206 playback directly.
  if (e.request.headers.has('range')) return;
  if (e.request.destination === 'video' || /\.(?:mp4|webm|mov|m4v)$/i.test(reqUrl.pathname)) return;

  // Never cache admin pages, proxied API paths, authenticated requests, or signed/token URLs.
  if (/\/pages\/admin(?:[-_][^/]*)?\.html$/i.test(reqUrl.pathname)) return;
  if (/\/(?:auth|rest|functions|storage)\/v1\//i.test(reqUrl.pathname)) return;
  if (e.request.headers.has('authorization') || e.request.headers.has('apikey')) return;
  var sensitiveParams = ['token', 'access_token', 'refresh_token', 'code', 'signature', 'X-Amz-Signature'];
  for (var i = 0; i < sensitiveParams.length; i++) {
    if (reqUrl.searchParams.has(sensitiveParams[i])) return;
  }

  // Network-first strategy with cache & offline fallback
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(function(response) {
        var cacheControl = (response && response.headers && response.headers.get('cache-control')) || '';
        var canCache = response &&
          response.status === 200 &&
          response.type === 'basic' &&
          !/(?:no-store|private)/i.test(cacheControl) &&
          !(response.headers && response.headers.has('set-cookie'));
        if (canCache) {
          var responseToCache = response.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(e.request, responseToCache);
          });
        }
        return response;
      })
      .catch(function() {
        return caches.match(e.request).then(function(cached) {
          if (cached) return cached;
          if (e.request.mode === 'navigate') {
            return caches.match('./offline.html');
          }
          return undefined;
        });
      })
  );
});
