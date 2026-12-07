// Igloo Defense — Lightweight App Shell Service Worker (same-origin only)
const CACHE_NAME = "igloo-shell-9p7";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=9p7",
  "./game.js?v=9p7",
  "./data.js?v=9p7",
  "./i18n.js?v=9p7",
  "./ads.js?v=9p7",
  "./audio.js?v=9p7",
  "./vfx.js?v=9p7",
  "./manifest.json",
  "./manifest.en.json",
  "./assets/icon-192.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  const isAssetImg = /\.(webp|png|jpg|jpeg|svg)(\?|$)/i.test(url.pathname);
  if (isAssetImg) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
      )
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
