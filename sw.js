'use strict';
/* Service Worker — ネットワーク優先+キャッシュfallback(オフライン対応) */
const CACHE = 'aipos-v1.0.0';
const SHELL = [
  './', './index.html', './manifest.json', './assets/icon.svg', './css/main.css',
  './js/core/models.js', './js/core/storage.js', './js/core/store.js',
  './js/ai/providers.js', './js/ai/agents.js', './js/ai/orchestrator.js',
  './js/features/export.js',
  './js/ui/components.js', './js/ui/views_dashboard.js', './js/ui/views_bible.js',
  './js/ui/views_episode.js', './js/ui/views_misc.js', './js/app.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request)));
});
