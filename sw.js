/* Sơn Study OS — service worker.
   Network-first cho file của chính site (luôn lấy bản mới khi có mạng, offline thì dùng bản đã lưu).
   Không đụng tới request sang domain khác (đồng bộ cloud, API, font). */
const CACHE = "study-os-2027-1230b";
const CORE = ["./", "./index.html", "./app.css", "./app.js", "./lo-trinh.js", "./ke-hoach.js", "./hoc/ielts/index.html", "./hoc/hsk4/index.html", "./hoc/cfa/index.html", "./hoc/hinh/may.js", "./hoc/hinh/hinh.css", "./hoc/hinh/vimo.js", "./hoc/hinh/cfa-1.js", "./hoc/hinh/cfa-2.js", "./hoc/hinh/cfa-3.js", "./kit.js", "./manifest.webmanifest", "./if-50.html", "./on-thi-if.html", "./study/bfn/BM_Final_Tat_ca_dang_bai.docx", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("study-os") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
