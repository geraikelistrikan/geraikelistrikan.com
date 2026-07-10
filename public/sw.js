/* Minimal service worker — enables PWA install (home-screen shortcut) + a basic
   offline fallback. Network-first so online users always get fresh content. */
const CACHE = "gk-v1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add("/")));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  e.respondWith(
    fetch(req).catch(() => {
      if (req.mode === "navigate") return caches.match("/");
      return caches.match(req);
    }),
  );
});
