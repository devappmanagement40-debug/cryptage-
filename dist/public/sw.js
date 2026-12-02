const CACHE_NAME = "bit-capital-assets-v2";
const STATIC_ASSETS = [
  "/",
  "/manifest.json?v=bit-capital-1",
  "/bit-capital-favicon-16.png?v=bit-capital-1",
  "/bit-capital-favicon-32.png?v=bit-capital-1",
  "/bit-capital-favicon-192.png?v=bit-capital-1",
  "/bit-capital-favicon-512.png?v=bit-capital-1",
  "/favicon.ico?v=bit-capital-1",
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
