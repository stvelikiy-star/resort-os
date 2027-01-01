const CACHE_PREFIX = "marina-smart-staff-";
const CACHE = CACHE_PREFIX + "shell-v3";
const SHELL = ["/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];

async function fetchShell(request) {
  const cache = await caches.open(CACHE);
  let response;
  try {
    response = await fetch(request, { credentials: "omit", cache: "no-store" });
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }

  const cacheControl = response.headers.get("Cache-Control") || "";
  if (response.status === 200 && !response.redirected && !/\b(private|no-store|no-cache)\b/i.test(cacheControl)) {
    await cache.put(request, response.clone()).catch(() => undefined);
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(Promise.allSettled(SHELL.map(fetchShell)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.search || !SHELL.includes(url.pathname)) return;
  event.respondWith(fetchShell(request));
});
