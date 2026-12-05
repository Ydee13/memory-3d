// Le « service worker » garde une copie du jeu dans le téléphone,
// pour qu'il marche même sans internet.
// Si tu modifies les icônes, change le numéro de version ci-dessous.
const CACHE = "memory-v12";
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./confidentialite.html",
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET") { return; }
  // Les comptes (Firebase) passent directement par internet
  if (new URL(request.url).origin !== self.location.origin) { return; }
  // La page du jeu : d'abord internet (pour voir tes dernières modifications),
  // et la copie gardée seulement si internet ne répond pas.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(function (cache) { cache.put("./index.html", copy); });
          }
          return response;
        })
        .catch(function () { return caches.match("./index.html"); })
    );
    return;
  }
  // Le reste (icônes, manifeste) : la copie gardée d'abord.
  event.respondWith(
    caches.match(request).then(function (hit) {
      return hit || fetch(request).then(function (response) {
        if (response.ok && new URL(request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      });
    })
  );
});
