const CACHE_NAME = 'noor-offline-v7';
const STATIC_DATA_ASSETS = [
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/data/quran-full.json',
  '/data/surahs-meta.json',
  '/data/reciters.json',
  '/data/adhkar.json',
  '/data/hadiths.json',
  '/assets/aistudio/hero-mosque_b2626689.jpg',
  '/assets/aistudio/wudu-step-1_e748d7cb.webp',
  '/assets/aistudio/wudu-step-2_dec95ae2.webp',
  '/assets/aistudio/wudu-step-3_65d95812.webp',
  '/assets/aistudio/wudu-step-4_91caf46c.webp',
  '/assets/aistudio/wudu-step-5_ff8f866f.webp',
  '/assets/aistudio/wudu-step-6_9ff0aa6c.webp',
  '/assets/aistudio/wudu-step-7_ad80339b.webp',
  '/assets/aistudio/wudu-step-8_8238e842.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_DATA_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== 'noor-quran-audio')
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept Vite dev modules or source files
  if (
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/node_modules/')
  ) {
    return;
  }

  // Only cache-first for heavy static offline datasets & local illustrations (keep reciters.json network-first)
  if (
    (url.pathname.startsWith('/data/') && url.pathname !== '/data/reciters.json') ||
    url.pathname.startsWith('/assets/aistudio/')
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-first for HTML & built JS/CSS bundles so app updates always appear immediately
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && event.request.mode === 'navigate') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
