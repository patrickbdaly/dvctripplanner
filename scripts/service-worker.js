/* global self, caches, fetch, URL, Response */
// Makes the site work offline. scripts/build-service-worker.js fills in the two constants. It must stay
// at /service-worker.js, because that is where the previous site's service worker looks for updates
const VERSION = '__VERSION__';
const FILES = __FILES__;
const CACHE = `dvct-site-${VERSION}`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  // This also removes the caches of the previous site
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

async function respond(request) {
  const cache = await caches.open(CACHE);
  const { pathname } = new URL(request.url);

  // These names change with their contents, so a cached copy is never out of date
  if (pathname.startsWith('/assets/')) {
    const cached = await cache.match(request);
    if (cached) return cached;
  }

  // Otherwise show the latest when online, and the cached copy when not
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const path = pathname.replace(/\/$/, '') || '/';
    const cached =
      (await cache.match(request, { ignoreSearch: true })) ??
      (request.mode === 'navigate' ? await cache.match(path) : undefined);
    if (cached) return cached;
    if (request.mode === 'navigate') return (await cache.match('/__spa-fallback.html')) ?? Response.error();
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(respond(request));
});
