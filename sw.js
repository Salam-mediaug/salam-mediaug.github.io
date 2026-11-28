// Salam Media app: always loads the newest page; keeps a copy for when there is no internet.
const CACHE = "salam-v1";
const FILES = ["./", "manifest.json", "icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const page = e.request.mode === "navigate";
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(page ? "./" : e.request, copy)); }
      return res;
    }).catch(() => caches.match(page ? "./" : e.request).then(r => r || Response.error()))
  );
});
