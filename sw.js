// VØRTEX - Service Worker (SOMENTE ONLINE + AVISOS)
// Não guarda o app em cache: sem internet, mostra a tela "Sem conexão".
const CACHE = 'vortex-offline-v2';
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
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('offline.html')));
  }
});

// Ao tocar no aviso: abre/foca o app e vai para a conversa certa
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const hash = (e.notification.data && e.notification.data.hash) || '';
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if ('focus' in c) {
        await c.focus();
        c.postMessage({ hash });
        return;
      }
    }
    await self.clients.openWindow(self.registration.scope + hash);
  })());
});
