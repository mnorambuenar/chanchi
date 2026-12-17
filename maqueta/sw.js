// Service worker de Chanchi: red primero (siempre la versión nueva), caché como respaldo sin internet.
const CACHE = 'chanchi-v4';
const PRE = ['./', 'index.html', 'chanchi.glb', 'chanchi-vivo.js', './chanchi-look.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png',
  'vendor/three.module.js', 'vendor/three.core.js', 'vendor/RoomEnvironment.js',
  'vendor/loaders/GLTFLoader.js', 'vendor/utils/BufferGeometryUtils.js', 'vendor/utils/SkeletonUtils.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok && new URL(e.request.url).origin === location.origin) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const aviso = e.notification.body || '';
  e.waitUntil(clients.matchAll({ type: 'window' }).then(l => {
    if (l.length) { l[0].postMessage({ aviso }); return l[0].focus(); }
    return clients.openWindow(aviso ? './#aviso=' + encodeURIComponent(aviso) : './');
  }));
});
