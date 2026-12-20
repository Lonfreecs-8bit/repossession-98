// Service worker : hors-ligne + mises à jour fiables.
// Le nom du cache dépend de la version : changer version.js force une nouvelle installation.
importScripts('./version.js');
const CACHE = 'repo98-' + self.APP_VERSION;
const FILES = [
  './', './index.html', './version.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png',
  './vendor/three.module.min.js',
  './src/main.js', './src/ps1.js', './src/textures.js', './src/corridor.js',
  './src/player.js', './src/audio.js', './src/collide.js', './src/config.js',
  './src/apartment.js', './src/aptTextures.js', './src/viewmodel.js',
  './src/story.js', './src/paint.js', './src/objects.js', './src/furniture.js', './src/henri.js', './src/cinema.js', './src/flow.js', './src/meta.js', './src/npc.js', './src/dictaphone.js', './src/dialogue.js', './src/report.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request))
  );
});
