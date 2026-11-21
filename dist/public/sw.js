const CACHE_NAME = "axiom-group-favicon-v4";
const STATIC_ASSETS = [
  "/",
  "/manifest.json",
  "/axiom-group-favicon-16.png",
  "/axiom-group-favicon-32.png",
  "/axiom-group-favicon-192.png",
  "/axiom-group-favicon-512.png",
  "/favicon.ico?v=axiom-group",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith("/api/")) return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
