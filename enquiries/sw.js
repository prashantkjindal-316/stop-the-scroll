/* Newest version when online, saved copy when not. */
var C = 'enquiry-5', F = ['./', 'style.css', 'words.js', 'logic.js', 'engine.js', 'scene.js', 'app.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(F); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('enquiry-') === 0 && n !== C; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  /* Ad Studio's fonts come from Google Fonts: keep a copy once loaded, so they also work offline. */
  if (e.request.method === 'GET' && /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(e.request.url)) {
    e.respondWith(caches.match(e.request).then(function (m) { return m || fetch(e.request).then(function (r) { if (r.ok) { var k = r.clone(); caches.open(C).then(function (c) { c.put(e.request, k); }); } return r; }); })); return;
  }
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var k = r.clone(); caches.open(C).then(function (c) { c.put(e.request, k); }); } return r; })
    .catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
