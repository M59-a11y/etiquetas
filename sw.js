const CACHE_NAME = 'cedc-etiquetas-v3';

const ARQUIVOS = [
  './index.html',
  './menu.html',
  './etiquetas_colacril_126.html',
  './etiquetas_patologia.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Instalação — cacheia todos os arquivos
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ARQUIVOS))
      .then(() => self.skipWaiting())
  );
});

// Ativação — limpa caches antigos
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith('cedc-etiquetas-') && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// HTML atualizado pela rede; cache disponível para uso offline.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(fetch(req).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {}));
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(CACHE_NAME);
    return await cache.match(req) || (req.mode === 'navigate' && await cache.match('./index.html')) || Response.error();
  }));
});
