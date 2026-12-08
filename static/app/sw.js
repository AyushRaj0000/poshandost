/* PoshanSetu service worker: app shell works fully offline. API calls are never cached here
   (the app keeps its own offline data + op queue in localStorage). */
const VERSION = "ps-v1";
const SHELL = [
  "/", "/manifest.webmanifest",
  "/static/app/css/app.css", "/static/app/js/i18n.js", "/static/app/js/store.js", "/static/app/js/app.js",
  "/static/app/icons/icon.svg", "/static/app/icons/icon-192.png", "/static/app/icons/icon-512.png"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin/")) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put("/", cp)); return r; }).catch(() => caches.match("/")));
    return;
  }
  // static + fonts: stale-while-revalidate
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((r) => { if (r && (r.ok || r.type === "opaque")) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
