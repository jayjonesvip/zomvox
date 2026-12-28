const CACHE_NAME = 'zomvox-pwa-2026-12-20-12';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=2026.12.20.6',
  './hud-theme.css?v=2026.12.20.6',
  './config.js?v=2026.12.20.12',
  './sound.js',
  './audio/audio-config.js?v=2026.12.20.9',
  './audio/dsp.js',
  './audio/weapons.js',
  './audio/foley.js',
  './audio/voice.js?v=2026.12.20.9',
  './audio/mixer-runtime.js?v=2026.12.20.9',
  './audio/ambience.js',
  './audio/command-clips.js?v=2026.12.20.6',
  './audio/command.js?v=2026.12.20.6',
  './audio/index.js?v=2026.12.20.9',
  './notifications.js?v=2026.12.20.6',
  './analytics.js?v=2026.12.20.6',
  './guide.html',
  './skins.css?v=2026.12.20.6',
  './skins.js?v=2026.12.20.6',
  './skin-ui.js?v=2026.12.20.6',
  './hunts.css?v=2026.12.20.6',
  './progression.js?v=2026.12.20.6',
  './record-art.js?v=2026.12.20.6',
  './hunts.js?v=2026.12.20.8',
  './hunt-ui.js?v=2026.12.20.6',
  './weather.js?v=2026.12.20.6',
  './terminal.js?v=2026.12.20.6',
  './trailer.js?v=2026.12.20.6',
  './pickups.js?v=2026.12.20.6',
  './vegetation.js?v=2026.12.20.6',
  './terrain.js?v=2026.12.20.6',
  './graphics.js?v=2026.12.20.6',
  './landscape.js?v=2026.12.20.6',
  './remnants.js?v=2026.12.20.6',
  './canopy.js?v=2026.12.20.6',
  './islands.js?v=2026.12.20.6',
  './coast.js?v=2026.12.20.6',
  './sky.js?v=2026.12.20.6',
  './shambler.js?v=2026.12.20.12',
  './infected.js?v=2026.12.20.12',
  './field-support.js?v=2026.12.20.6',
  './script.js?v=2026.12.20.12',
  './manifest.webmanifest?v=2026.12.20.10',
  './assets/favicon.ico?v=2026.12.20.10',
  './assets/favicon-16.png?v=2026.12.20.10',
  './assets/favicon-32.png?v=2026.12.20.10',
  './assets/favicon-48.png?v=2026.12.20.10',
  './assets/favicon-192.png?v=2026.12.20.10',
  './assets/favicon-256.png?v=2026.12.20.10',
  './assets/favicon-512.png?v=2026.12.20.10',
  './assets/apple-touch-icon.png?v=2026.12.20.10',
  './favicon.ico',
  './assets/bullet-icon.svg',
  './assets/command-voice.mp3',
  './assets/island-wide.jpg',
  './assets/island-tall.jpg',
  './assets/title.svg',
  './blaster.js?v=2026.12.20.6',
  './assets/ambientAshlands.mp3',
  './assets/ambientDunes.mp3',
  './assets/ambientForest.mp3',
  './assets/ambientMenu.mp3',
  './assets/ambientRocky.mp3',
  './assets/ambientSwamp.mp3',
  './assets/empty.mp3',
  './assets/explosion.mp3',
  './assets/head.mp3',
  './assets/hit.mp3',
  './assets/hurt.mp3',
  './assets/land.mp3',
  './assets/moan.mp3',
  './assets/infected-voices.mp3',
  './assets/objectiveClear.mp3',
  './assets/pickup.mp3',
  './assets/pickupAmmo.mp3',
  './assets/pickupC4.mp3',
  './assets/perkEquip.mp3',
  './assets/reloadDone.mp3',
  './assets/reloadStart.mp3',
  './assets/shoot.mp3',
  './assets/toxin.mp3',
  './assets/zombiemoan.wav'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    // Never replace the offline game with the guide or a missing page.
    const page = ['./', './index.html', './guide.html'].find(path =>
      new URL(path, self.registration.scope).pathname === url.pathname);
    if (!page) return;
    const key = page === './' ? './index.html' : page;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(key, response.clone()).catch(() => {});
        return response;
      } catch {
        return cache.match(key);
      }
    })());
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
