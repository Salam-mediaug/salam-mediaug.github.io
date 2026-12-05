// Salam Media app: always loads the newest page; keeps a copy for when there is no internet.
const CACHE = "salam-v3";
const FILES = ["./", "quran.html", "qaida.html", "manifest.json", "icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {}))))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.match(e.request.url).then(hit => hit || fetch(e.request)));
    return;
  }
  if (url.origin !== location.origin) return;
  const key = url.origin + url.pathname.replace(/index\.html$/, "");
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
      return res;
    }).catch(() => caches.match(key).then(r => r || Response.error()))
  );
});
