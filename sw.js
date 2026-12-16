// Koopjes service worker: app snel en offline openen. Prijzen/AI-verzoeken worden NIET opgeslagen.
const CACHE = "koopjes-1797455055";
const BESTANDEN = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BESTANDEN); })); self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== CACHE && n.indexOf("koopjes-") === 0; }).map(function (n) { return caches.delete(n); })); })); self.clients.claim(); });
self.addEventListener("fetch", function (e) {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (!r.ok) return caches.match(e.request).then(function (c) { return c || r; });
    const kopie = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, kopie); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (c) { return c || (e.request.mode === "navigate" ? caches.match("./index.html") : undefined); }); }));
});
