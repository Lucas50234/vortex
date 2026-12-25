// VØRTEX - Service Worker (SOMENTE ONLINE + AVISOS)
// Não guarda o app em cache: sem internet, mostra a tela "Sem conexão".
const CACHE = 'vortex-offline-v5';
const OFFLINE_FILES = ['offline.html', 'vx-192.png'];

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
    // no-store: sempre busca a página no servidor, sem usar a cópia guardada pelo navegador
    e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.match('offline.html')));
  }
});

// Ao tocar no aviso (ou nos botões Atender / Recusar de uma chamada)
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const hash = (e.notification.data && e.notification.data.hash) || '';
  const action = e.action || '';
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (action === 'decline') {            // recusar: não precisa abrir o app
      list.forEach((c) => c.postMessage({ call: 'decline' }));
      return;
    }
    if (list.length) {
      const c = list[0];
      if ('focus' in c) await c.focus();
      c.postMessage(action === 'accept' ? { call: 'accept' } : { hash });
      return;
    }
    await self.clients.openWindow(self.registration.scope + hash);
  })());
});
