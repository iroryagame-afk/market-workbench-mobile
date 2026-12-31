// Lightweight network-first service worker for iOS standalone PWA
const CACHE_PREFIX = "mw-pwa-";
const CACHE_NAME = CACHE_PREFIX + "202612311559";
const SHELL_URLS = ["./", "./index.html", "./a/index.html", "./us/index.html", "./manifest.webmanifest"];

function canonicalRequest(req) {
  const u = new URL(req.url);
  u.searchParams.delete("_t");
  return u.toString();
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)).catch(() => undefined)
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const cacheKey = canonicalRequest(event.request);
  event.respondWith(
    fetch(event.request, { cache: "no-cache" })
      .then((resp) => {
        if (resp && resp.ok && resp.type === "basic") {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy)).catch(() => undefined);
        }
        return resp;
      })
      .catch(() => caches.match(cacheKey))
  );
});
