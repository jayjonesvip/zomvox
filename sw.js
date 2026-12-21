const CACHE_NAME = 'zomvox-pwa-2026-12-20-5';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=2026.12.20.5',
  './hud-theme.css?v=2026.12.20.5',
  './config.js?v=2026.12.20.5',
  './sound.js',
  './audio/audio-config.js',
  './audio/dsp.js',
  './audio/weapons.js',
  './audio/foley.js',
  './audio/voice.js',
  './audio/mixer-runtime.js',
  './audio/ambience.js',
  './audio/command.js?v=2026.12.20.5',
  './audio/index.js?v=2026.12.20.5',
  './notifications.js?v=2026.12.20.5',
  './analytics.js?v=2026.12.20.5',
  './guide.html',
  './skins.css?v=2026.12.20.5',
  './skins.js?v=2026.12.20.5',
  './skin-ui.js?v=2026.12.20.5',
  './hunts.css?v=2026.12.20.5',
  './progression.js?v=2026.12.20.5',
  './record-art.js?v=2026.12.20.5',
  './hunts.js?v=2026.12.20.5',
  './hunt-ui.js?v=2026.12.20.5',
  './weather.js?v=2026.12.20.5',
  './terminal.js?v=2026.12.20.5',
  './trailer.js?v=2026.12.20.5',
  './pickups.js?v=2026.12.20.5',
  './vegetation.js?v=2026.12.20.5',
  './terrain.js?v=2026.12.20.5',
  './landscape.js?v=2026.12.20.5',
  './remnants.js?v=2026.12.20.5',
  './canopy.js?v=2026.12.20.5',
  './islands.js?v=2026.12.20.5',
  './coast.js?v=2026.12.20.5',
  './sky.js?v=2026.12.20.5',
  './infected.js?v=2026.12.20.5',
  './field-support.js?v=2026.12.20.5',
  './cruise.js?v=2026.12.20.5',
  './script.js?v=2026.12.20.5',
  './manifest.webmanifest',
  './assets/favicon.ico',
  './assets/favicon-16.png',
  './assets/favicon-32.png',
  './assets/favicon-48.png',
  './assets/favicon-192.png',
  './assets/favicon-256.png',
  './assets/favicon-512.png',
  './assets/apple-touch-icon.png',
  './assets/favicon.png',
  './assets/bullet-icon.svg',
  './assets/command-radio.wav',
  './assets/island-wide.jpg',
  './assets/island-tall.jpg',
  './assets/title.svg',
  './blaster.js?v=2026.12.20.5',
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
  './assets/zombieMoan.mp3',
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
