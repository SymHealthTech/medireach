/*
 * MediReach dashboard service worker (registered only by the login
 * dashboard: /account, /desk, /app). It never caches patient data or
 * pages: dashboard navigations always go to the network, and only when the
 * network can't be reached does it show a small "Internet is slow or not working" page. Everything
 * else (the public website) passes straight through untouched.
 */
const CACHE = "mr-dashboard-v2";
const OFFLINE = "/offline.html";
// The installed app's start page (a loader that then opens /app): served from the cache so the app opens at once.
const START = "/app-start.html";
const DASHBOARD = /^\/(account|desk|app)(\/|$)/;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll([OFFLINE, START, "/icon-192.png"]))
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
  if (url.origin !== self.location.origin) return;
  if (url.pathname === START) {
    // Cached copy first (instant), refreshed in the background for next time.
    const fresh = fetch(req).then((res) => {
      const saved = res.ok ? caches.open(CACHE).then((c) => c.put(START, res.clone())) : Promise.resolve();
      return { res, saved };
    });
    event.respondWith(caches.match(START).then((r) => r || fresh.then((f) => f.res).catch(() => caches.match(OFFLINE))));
    event.waitUntil(fresh.then((f) => f.saved).catch(() => undefined));
    return;
  }
  if (!DASHBOARD.test(url.pathname)) return;
  event.respondWith(fetch(req).catch(() => caches.match(OFFLINE).then((r) => r || new Response("Internet is slow or not working. Check your connection and try again.", { status: 503, headers: { "Content-Type": "text/plain" } }))));
});
