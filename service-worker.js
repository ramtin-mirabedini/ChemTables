const CACHE_NAME = 'chemtables-v3.7'
const ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './manifest.webmanifest',
  './data/core.js',
  './data/manifest.js',
  './data/chunks/g0.js',
  './data/chunks/g1.js',
  './data/chunks/g2.js',
  './data/chunks/g3.js',
  './data/chunks/g4.js',
  './data/chunks/g5.js',
  './data/chunks/g6.js',
  './js/models.js',
  './js/v3.js',
  './js/engine.js',
  './js/catalog.js',
  './js/release.js',
  './js/app.js',
  './js/chart.js',
  './assets/mark.svg',
  './assets/vessel.svg',
  './assets/subjects/thermodynamics.webp',
  './assets/subjects/fluid-mechanics.webp',
  './assets/subjects/mass-transfer.webp',
  './assets/subjects/material-energy-balances.webp',
  './assets/subjects/unit-operations.webp',
  './assets/subjects/reaction-engineering.webp',
  './assets/subjects/process-control.webp',
  './assets/files/inter-latin-wght-normal.woff2',
  './assets/icon-192.png',
  './assets/icon-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith('chemtables-') && k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy))
        }
        return res
      })
      .catch(() => caches.match(req)),
  )
})
