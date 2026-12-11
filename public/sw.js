/*
 * MediReach dashboard service worker (registered only by the login
 * dashboard: /account, /desk, /app). It never caches patient data or
 * pages: dashboard navigations always go to the network, and only when the
 * device is offline does it show a small "You're offline" page. Everything
 * else (the public website) passes straight through untouched.
 */
const CACHE = "mr-dashboard-v1";
const OFFLINE = "/offline.html";
const DASHBOARD = /^\/(account|desk|app)(\/|$)/;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll([OFFLINE, "/icon-192.png"]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.mode !== "navigate" || req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !DASHBOARD.test(url.pathname)) return;
  event.respondWith(fetch(req).catch(() => caches.match(OFFLINE).then((r) => r || new Response("You're offline.", { status: 503, headers: { "Content-Type": "text/plain" } }))));
});
