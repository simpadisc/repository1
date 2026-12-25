'use strict';

// Scope-specific cache: other apps on the same host are not affected.
const SCOPE = self.registration.scope;
const PREFIX = 'julisoduko:' + SCOPE + ':';
const CACHE = PREFIX + 'v4';
const ASSETS = [
  'index.html', 'style.css', 'app.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png',
  ...['buecher','erdbeere','haus','gedaechtnis','flugzeug','tanzen','eislaufen','tee','billard']
    .map(name => 'bilder/' + name + '.png')
].map(path => new URL(path, SCOPE).href);
const INDEX = new URL('index.html', SCOPE).href;
const ASSET_SET = new Set(ASSETS);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Only serve this app's entry page and bundled files.
  const path = url.origin + url.pathname;
  const key = request.mode === 'navigate' && (path === SCOPE || path === INDEX) ? INDEX : path;
  if (!ASSET_SET.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(key);
    return cached || fetch(request);
  })());
});
