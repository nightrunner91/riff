/* Riff service worker.
   Caches the app shell so the page opens without a network connection after
   the first visit. User code never runs here: it keeps running in its own
   Blob Web Worker. Only same-origin shell assets are cached; every other
   request, including a snippet's `fetch()`, goes straight to the network. */
'use strict';

const CACHE = 'riff-shell-v1';

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/apple-touch-icon.png'
];

const SHELL_PATHS = new Set(
  SHELL.map(function (path) { return new URL(path, self.location.href).pathname; })
);

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys
          .filter(function (key) { return key.indexOf('riff-shell-') === 0 && key !== CACHE; })
          .map(function (key) { return caches.delete(key); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

/* Navigation is network-first so a deploy shows up on the next online load,
   and falls back to the cached shell when the network is gone. */
async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    const shell = await cache.match('./index.html') || await cache.match('./');
    if (shell) return shell;
    throw error;
  }
}

/* Icons and the manifest are cache-first, refreshed in the background. */
async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) {
    fetch(request)
      .then(function (response) {
        if (response && response.ok) cache.put(request, response.clone());
      })
      .catch(function () { /* offline: keep the cached copy */ });
    return cached;
  }
  const response = await fetch(request);
  if (response && response.ok) await cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  if (SHELL_PATHS.has(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});
