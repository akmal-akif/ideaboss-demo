// Service worker apps Juara Travel: rangkaian dahulu, simpanan bila tiada internet.
// Data dari /api (pakej, seat, jemaah) tidak disimpan oleh service worker.
const C = 'juara-travel-v44';
const FILES = ['./', './index.html', './app.css', './skrin.css', './tambah.css', './app.js', './katalog.js', './tempat.js', './skrin.js', './pustaka-awam.js', './jshop.js', './panduan.js', './kedai.js', './bahasa.js', './solat.js', './kredit.js', './haji.js', './juara-tetapan.js', './pakej-sebenar.js', './manifest.json', './logo-juara.png', './icon-192.png', './qr.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin && (u.pathname.startsWith('/api/') || u.pathname.includes('/video/'))) return;
  if (e.request.headers.has('range')) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r && r.ok && (r.type === 'basic' || r.type === 'cors')) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html'))));
});
