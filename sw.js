// VØRTEX - Service Worker (SOMENTE ONLINE)
// Não guarda o app em cache: sem internet, mostra a tela "Sem conexão".
const CACHE = 'vortex-offline-v1';
const OFFLINE_FILES = ['offline.html', 'icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(OFFLINE_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Só interfere em abrir/navegar páginas; todo o resto (Firebase, scripts) vai direto para a rede
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() => caches.match('offline.html'))
    );
  }
});
