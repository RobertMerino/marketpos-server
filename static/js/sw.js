/* Tito Restaurant · service worker
   - Archivos de diseño (static): se guardan para abrir rápido.
   - Páginas: siempre del servidor; si no hay conexión, aviso de "sin conexión".
   - API: nunca se guarda (pedidos y ventas siempre al día). */
const VERSION = 'tito-v1';
const BASE = ['/static/css/tito.css', '/static/js/tito.js', '/static/img/logo.png', '/static/app/icon-192.png', '/offline'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).catch(() => caches.match('/offline')));
    return;
  }
  if (url.pathname.startsWith('/static/')) {
    // Primero lo guardado (rápido) y en segundo plano se actualiza
    e.respondWith(caches.open(VERSION).then(async c => {
      const guardado = await c.match(r);
      const red = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => guardado);
      return guardado || red;
    }));
  }
});
