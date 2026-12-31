/* Ad Studio offline support. Always asks the network first, so a new version shows at once;
   the saved copy is used only when there is no connection. */
const CACHE = 'adstudio-v2';
const CORE = ['./', 'offline.html', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => fetch(u, { cache: 'reload' }).then((res) => { if (!res.ok) throw new Error(u); return res.redirected ? res.blob().then((b) => c.put(u, new Response(b, { headers: res.headers }))) : c.put(u, res); })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('adstudio-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range') || new URL(r.url).origin !== location.origin) return;
  const live = fetch(r).then((res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(r, copy))); }
    return res;
  });
  const saved = () => caches.match(r, { ignoreSearch: r.mode === 'navigate' });
  const fallback = () => saved().then((hit) => hit || (r.mode === 'navigate' ? caches.match('offline.html') : Response.error()));
  if (r.mode !== 'navigate') { e.respondWith(live.catch(fallback)); return; }
  /* Pages: if the signal is so weak that nothing arrives in 4 seconds, show the saved page. */
  const slow = new Promise((ok) => setTimeout(ok, 4000)).then(saved).then((hit) => hit || live);
  e.respondWith(Promise.race([live, slow]).catch(fallback));
});
