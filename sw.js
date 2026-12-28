// Erst Netz, dann Zwischenspeicher: Updates kommen sofort an, ohne Internet läuft die App weiter.
const LAGER = 'pflanzendaddy-10';
<<<<<<< HEAD
const DATEIEN = ['./', 'index.html', 'stil.css', 'app.js', 'kern.js', 'arten.js', 'texte.js', 'speicher.js', 'themen.js', 'thema-start.js', 'zeichnung.js', 'schrift/courier-prime-700.woff2', 'bilder/daddy-kopf.png', 'bilder/daddy-koerper.png', 'schrift/archivo-narrow-500.woff2', 'bilder/daddy-kopf-sw.png', 'bilder/daddy-koerper-sw.png', 'manifest.webmanifest', 'bilder/plant-daddy-2-180.png', 'bilder/plant-daddy-2-192.png'];
=======
const DATEIEN = ['./', 'index.html', 'stil.css', 'app.js', 'kern.js', 'arten.js', 'texte.js', 'speicher.js', 'themen.js', 'thema-start.js', 'zeichnung.js', 'schrift/courier-prime-700.woff2', 'bilder/daddy-kopf.png', 'bilder/daddy-koerper.png', 'manifest.webmanifest', 'bilder/plant-daddy-2-180.png', 'bilder/plant-daddy-2-192.png'];
>>>>>>> main
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(LAGER).then((c) => c.addAll(DATEIEN))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((n) => Promise.all(n.filter((x) => x !== LAGER).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const kopie = r.clone(); e.waitUntil(caches.open(LAGER).then((c) => c.put(e.request, kopie))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
