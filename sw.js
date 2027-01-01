// Erst Netz, dann Zwischenspeicher: Updates kommen sofort an, ohne Internet läuft die App weiter.
// GitHub erlaubt dem Browser, Dateien zehn Minuten ungefragt wiederzuverwenden. „reload“ und „no-cache“ verhindern das.
const LAGER = 'pflanzendaddy-41';
const DATEIEN = ['./', 'index.html', 'stil.css', 'app.js', 'kern.js', 'arten.js', 'texte.js', 'speicher.js', 'geraet.js', 'themen.js', 'flaggen.js', 'thema-start.js', 'zeichnung.js', 'liste.js', 'ki.js', 'schrift/courier-prime-700.woff2', 'schrift/berkshire-swash-400.woff2', 'bilder/daddy-kopf.png', 'bilder/daddy-koerper.png', 'schrift/archivo-narrow-500.woff2', 'bilder/daddy-kopf-sw.png', 'bilder/daddy-koerper-sw.png', 'manifest.webmanifest', 'bilder/plant-daddy-3-180.png', 'bilder/plant-daddy-3-192.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(LAGER).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' }))))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((n) => Promise.all(n.filter((x) => x !== LAGER).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const kopie = r.clone(); e.waitUntil(caches.open(LAGER).then((c) => c.put(e.request, kopie))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
