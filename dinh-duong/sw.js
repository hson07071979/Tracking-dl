/* Sổ Gout: có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu. Chỉ đụng cache của chính app này. */
const TEN = "so-gout-", CACHE = TEN + "01ad4c9d", CORE = ["./", "./manifest.webmanifest", "./icons/192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(TEN) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url), chu = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (q.method !== "GET" || (u.origin !== location.origin && !chu)) return;
  const luu = r => { if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(k => k.put(q, c)); } return r; };
  e.respondWith(chu ? caches.match(q).then(r => r || fetch(q).then(luu)) : fetch(q).then(luu).catch(() => caches.open(CACHE).then(k => k.match(q, { ignoreSearch: true })).then(r => r || (q.mode === "navigate" ? caches.open(CACHE).then(k => k.match("./")) : Response.error()))));
});
