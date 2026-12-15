const CACHE_NAME = 'michinowan-v26';
const ASSETS = [
  './',
  './index.html',
  './gunma.html',
  './tochigi.html',
  './ibaraki.html',
  './style.css?v=33',
  "./road.svg","./route.css?v=1",
  './travel.js?v=2',
  './journey-plus.js?v=2',
  './reviews.html',
  './nearby.js?v=2',
  './stations-map.json?v=1',
  './app.js?v=43',
  './data.js',
  './progress.js',
  './stamp_engine.js',
  './map.js',
  './dogrun_stations.js?v=2',
  './emergency_vets.js',
  './license_hashes.js?v=2',
  './privacy.html',
  './tokusho.html',
  './icon-192.png',
  './icon-180.png',
  './icon-512.png',
  './manifest.json'
];

self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE_NAME).then(function(c) { return c.addAll(ASSETS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k) { return k !== CACHE_NAME; }).map(function(k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET'||new URL(e.request.url).origin!==self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(function(res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var clone = res.clone();
        caches.open(CACHE_NAME).then(function(c) { c.put(e.request, clone); });
      }
      return res;
    }).catch(function() {
      return caches.match(e.request).then(function(cached) {
        if (cached) return cached;
        if (e.request.mode === 'navigate') return caches.match(new URL(e.request.url).pathname.endsWith('/reviews.html')?'./reviews.html':'./index.html');
        return Response.error();
      });
    })
  );
});
