// BVM ONE shell service worker: keeps the small wrapper page opening even on a bad signal.
// It only touches this site's own files; the app itself (script.google.com) is never cached here.
var CACHE = 'bvm-one-shell-v8';   // v8: session token kept for Launch (sess-get/sess-set);   // v7: Launch icon contrast + message one-home from Launch (3 Des umumA-shell); v6: Housekeeping + Pool and Garden demo tiles (2 Des); v5: Launch back inside the page (2 Dec, top-level failed on multi-account phones);   // v4: Launch opens top-level (2 Dec); v3: Launch tile active (2 Dec); v2: shield icons (19 Nov)
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'favicon.png', 'apple-touch-icon.png', 'demo/housekeeping.html', 'demo/pool-garden.html'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;   // network as usual
  // Network first (new wrapper versions show up at once), cache when offline.
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); }); }));
});
