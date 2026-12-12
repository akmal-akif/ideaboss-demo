// Service worker apps Juara Travel: rangkaian dahulu, simpanan bila tiada internet.
// Data dari /api (pakej, seat, jemaah) tidak disimpan oleh service worker.
const C = 'juara-travel-v73';
const FILES = ['./', './index.html', './app.css', './skrin.css', './tambah.css', './revamp.css', './app.js', './growth.js', './studio.js', './trip.js', './analitik.js', './katalog.js', './tempat.js', './skrin.js', './pustaka-awam.js', './jshop.js', './panduan.js', './kedai.js', './ota.js', './bahasa.js', './solat.js', './kredit.js', './haji.js', './juara-tetapan.js', './pakej-sebenar.js', './manifest.json', './logo-myjuara.svg', './logo-sail.svg', './logo-kata.svg', './icon-192.png', './qr.js', './asli.js', './pustaka-fb/firebase-app-compat.js', './pustaka-fb/firebase-auth-compat.js'];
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

// Notifikasi push dari server Juara (Firebase Cloud Messaging)
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = {}; }
  const n = d.notification || {}, x = d.data || {};
  const tajuk = n.title || x.tajuk || 'Juara Travel';
  const penting = x.penting === '1';
  // Pengumuman kumpulan: beritahu apps yang sedang dibuka supaya pop-up dan bunyi dipapar terus
  const maklum = /^trip-/.test(x.tag || '') ? self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => L.forEach(c => c.postMessage({ jenis: 'trip' }))) : Promise.resolve();
  e.waitUntil(Promise.all([maklum, self.registration.showNotification(tajuk, { body: n.body || x.isi || '', icon: './icon-192.png', badge: './icon-192.png', tag: x.tag || undefined, data: { pautan: x.pautan || '' }, ...(penting ? { requireInteraction: true, renotify: true, vibrate: [300, 120, 300, 120, 300] } : {}) })]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const pautan = (e.notification.data && e.notification.data.pautan) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const c = L.find(k => new URL(k.url).origin === self.location.origin);
    if (c) { c.postMessage({ jenis: 'buka', pautan }); return c.focus(); }
    return self.clients.openWindow('./' + (/^#\//.test(pautan) ? pautan : ''));
  }));
});
