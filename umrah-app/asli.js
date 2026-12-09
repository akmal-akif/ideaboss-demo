/* Fungsi telefon apps Juara: simpanan tanpa internet, notifikasi push, log masuk Apple, kongsi dan getaran.
   Dimuat sebelum app.js. Semua fungsi di sini hanya dipanggil selepas app.js siap dimuat. */
const ASLI = !!(window.Capacitor && typeof Capacitor.isNativePlatform === 'function' && Capacitor.isNativePlatform());
const PLATFORM_ASLI = ASLI ? Capacitor.getPlatform() : 'web';
// Dalam apps telefon, capacitor-core.js (dimuat sebelum fail ini) menyediakan registerPlugin
const PLUGIN_ASLI = {};
function pluginAsli(n) {
  if (!ASLI) return null;
  if (!(n in PLUGIN_ASLI)) PLUGIN_ASLI[n] = (window.capacitorExports && capacitorExports.registerPlugin ? capacitorExports.registerPlugin(n) : (Capacitor.Plugins && Capacitor.Plugins[n])) || null;
  return PLUGIN_ASLI[n];
}

/* ===== Simpanan tanpa internet (ikut akaun, dipadam bila log keluar) ===== */
const luarKunci = k => 'luar.' + (S.user ? S.user.uid : '') + '.' + k;
function luarSimpan(k, d) { if (S.user && d != null) store.set(luarKunci(k), { d, masa: Date.now() }); }
function luarBaca(k) { const x = S.user ? store.get(luarKunci(k), null) : null; return x && x.d != null ? x : null; }
function luarPadam(uid) {
  try { Object.keys(localStorage).filter(k => k.startsWith('jt.luar.' + uid + '.')).forEach(k => localStorage.removeItem(k)); } catch (e) { /* storan tidak tersedia */ }
}
// Ralat rangkaian (tiada internet), bukan ralat dari server
const tiadaTalian = e => !navigator.onLine || !!(e && (e.name === 'TypeError' || e.code === 'auth/network-request-failed' || /failed to fetch|load failed|networkerror/i.test(e.message || '')));

function jalurLuar() {
  let el = document.getElementById('jalur-luar');
  if (!el) {
    el = document.createElement('div'); el.id = 'jalur-luar'; el.className = 'jalur-luar'; el.setAttribute('role', 'status');
    el.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4-2.5M19 13a10 10 0 0 0-5-2.8M2 9a15 15 0 0 1 4.5-3M22 9a15 15 0 0 0-10-4"/><circle cx="12" cy="20" r="1"/></svg><span>Tiada internet. Papar maklumat tersimpan.</span>';
    document.body.appendChild(el);
  }
  el.hidden = navigator.onLine;
  document.body.classList.toggle('luar-talian', !navigator.onLine);
}
window.addEventListener('offline', jalurLuar);
window.addEventListener('online', () => {
  jalurLuar();
  if (S.user) { muatSaya(); muatTempahanApps(); if (S.dok) muatDok(); }
});
window.addEventListener('DOMContentLoaded', jalurLuar);

/* ===== Getaran halus dan kongsi ===== */
function getar() {
  const H = pluginAsli('Haptics');
  if (H) { H.impact({ style: 'LIGHT' }).catch(() => {}); return; }
  if (navigator.vibrate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) { try { navigator.vibrate(8); } catch (e) { /* tidak disokong */ } }
}
async function kongsi(tajuk, teks, url) {
  getar();
  try {
    const K = pluginAsli('Share');
    if (K) return void await K.share({ title: tajuk, text: teks, url });
    if (navigator.share) return void await navigator.share({ title: tajuk, text: teks, url });
    await navigator.clipboard.writeText(teks + ' ' + url); toast('Pautan disalin');
  } catch (e) { if (e && e.name !== 'AbortError' && !/cancel/i.test(e.message || '')) toast('Tidak dapat kongsi sekarang.'); }
}

/* ===== Notifikasi push ===== */
const pushSokong = () => ASLI ? !!pluginAsli('FirebaseMessaging') : ('Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window && !!(JT.firebase && JT.firebase.messagingSenderId));
const pushAktif = () => !!store.get('push', '');
function muatSkrip(src) {
  return new Promise((ok, gagal) => {
    if (document.querySelector('script[data-src="' + src + '"]')) return ok();
    const s = document.createElement('script'); s.src = src; s.dataset.src = src; s.onload = ok; s.onerror = () => { s.remove(); gagal(new Error('Tiada internet. Cuba lagi.')); };
    document.head.appendChild(s);
  });
}
async function pushToken() {
  if (ASLI) {
    const P = pluginAsli('FirebaseMessaging');
    const izin = await P.requestPermissions();
    if (izin.receive !== 'granted') throw new Error('Notifikasi disekat. Benarkan dalam tetapan telefon.');
    return (await P.getToken()).token;
  }
  const izin = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (izin !== 'granted') throw new Error('Notifikasi disekat. Benarkan dalam tetapan pelayar atau telefon.');
  await muatSkrip('pustaka-fb/firebase-messaging-compat.js');
  const reg = await navigator.serviceWorker.ready;
  return firebase.messaging().getToken({ serviceWorkerRegistration: reg, ...(JT.pushKunci ? { vapidKey: JT.pushKunci } : {}) });
}
async function pushHidup(senyap) {
  if (!S.user || !pushSokong()) { if (!senyap) toast('Telefon ini tidak menyokong notifikasi.'); return false; }
  try {
    const token = await pushToken();
    if (!token) throw new Error('Notifikasi tidak dapat dihidupkan.');
    await apiDok('/push/daftar', { method: 'POST', body: JSON.stringify({ token, platform: PLATFORM_ASLI }) });
    store.set('push', token);
    if (!senyap) toast('Notifikasi dihidupkan');
    return true;
  } catch (e) { if (!senyap) toast(tiadaTalian(e) ? 'Tiada internet. Cuba lagi.' : (e.message && e.message.length < 90 ? e.message : 'Notifikasi tidak dapat dihidupkan.')); return false; }
}
async function pushMati(senyap) {
  const token = store.get('push', '');
  store.set('push', '');
  if (token && S.user) { try { await apiDok('/push/buang', { method: 'POST', body: JSON.stringify({ token }) }); } catch (e) { /* token akan luput sendiri */ } }
  if (!senyap) toast('Notifikasi dimatikan');
}
// Token boleh bertukar: daftar semula secara senyap bila apps dibuka dan pengguna sudah hidupkan notifikasi
function pushSegar() {
  if (!pushAktif() || !pushSokong() || !navigator.onLine) return;
  if (!ASLI && Notification.permission !== 'granted') { store.set('push', ''); return; }
  pushHidup(true);
}
function kadPush() {
  if (!pushSokong() || S.demo) return '';
  return `<label class="pilih-setuju kad pad" style="max-width:560px"><input type="checkbox" data-pilih="push"${pushAktif() ? ' checked' : ''}><span><b>Notifikasi ke telefon</b><br><span class="kecil redup">Terima peringatan bila dokumen disemak, bayaran direkodkan dan hari berlepas semakin hampir.</span></span></label>
  ${pushAktif() ? '<button class="btn garis kecil" type="button" data-aksi="push-uji" style="max-width:560px">Hantar notifikasi ujian</button>' : ''}`;
}
// Bila pengguna tekan notifikasi, service worker minta apps buka halaman berkaitan
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
  const d = e.data || {};
  if (d.jenis === 'buka' && /^#\//.test(d.pautan || '')) location.hash = d.pautan;
});
if (ASLI && pluginAsli('FirebaseMessaging')) {
  pluginAsli('FirebaseMessaging').addListener('notificationActionPerformed', e => {
    const p = e && e.notification && e.notification.data && e.notification.data.pautan;
    if (/^#\//.test(p || '')) location.hash = p;
  });
  pluginAsli('FirebaseMessaging').addListener('notificationReceived', e => { const n = e && e.notification; if (n && n.title) toast(n.title); });
}

/* ===== Log masuk dalam apps iPhone (Apple dan Google melalui telefon, bukan tetingkap web) ===== */
const appleSedia = () => !!(JT.masukApple || (ASLI && PLATFORM_ASLI === 'ios'));
async function masukApple() {
  if (!AUTH) return toast('Log masuk belum tersedia.');
  try {
    const A = pluginAsli('FirebaseAuthentication');
    if (A) {
      const r = await A.signInWithApple({ skipNativeAuth: true }), c = r && r.credential;
      if (!c || !c.idToken) throw new Error('batal');
      return void await AUTH.signInWithCredential(new firebase.auth.OAuthProvider('apple.com').credential({ idToken: c.idToken, rawNonce: c.nonce }));
    }
    const p = new firebase.auth.OAuthProvider('apple.com'); p.addScope('email'); p.addScope('name');
    await AUTH.signInWithPopup(p);
  } catch (e) {
    if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return AUTH.signInWithRedirect(new firebase.auth.OAuthProvider('apple.com'));
    if (e && (e.message === 'batal' || /cancel/i.test(e.message || ''))) return toast('Log masuk dibatalkan.');
    toast(mesejAuth(e));
  }
}
// Dalam apps telefon, Google dibuka melalui akaun telefon. Pulang false jika bukan dalam apps (guna cara web).
async function masukGoogleAsli() {
  const A = pluginAsli('FirebaseAuthentication');
  if (!A) return false;
  try {
    const r = await A.signInWithGoogle({ skipNativeAuth: true }), c = r && r.credential;
    if (c && c.idToken) await AUTH.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(c.idToken, c.accessToken || null));
  } catch (e) { toast(/cancel/i.test((e && e.message) || '') ? 'Log masuk dibatalkan.' : mesejAuth(e)); }
  return true;
}
const butangApple = () => appleSedia() ? `<button class="btn penuh btn-apple" type="button" data-aksi="masuk-apple"${AUTH ? '' : ' disabled'}><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.6c0-2.2 1.8-3.2 1.9-3.3-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.6.8-3.3.8-.7 0-1.7-.8-2.8-.8-1.4 0-2.8.9-3.5 2.2-1.5 2.6-.4 6.500 1.100 8.600.7 1 1.600 2.200 2.700 2.100 1.100 0 1.500-.7 2.800-.7s1.700.7 2.800.7c1.200 0 1.900-1 2.600-2.100.8-1.200 1.200-2.400 1.200-2.400s-2.300-.9-2.300-3.400zM14.300 6.200c.6-.7 1-1.700.9-2.700-.9 0-1.900.6-2.500 1.300-.6.6-1.100 1.600-.9 2.600 1 .1 1.900-.5 2.500-1.200z" fill="#fff" stroke="none"/></svg>Log masuk dengan Apple</button>` : '';

// Dalam apps telefon, pautan ke halaman apps sendiri dibuka dalam apps, bukan di pelayar luar
if (ASLI) document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[target="_blank"]');
  if (a && a.getAttribute('href') && !/^[a-z]+:/i.test(a.getAttribute('href'))) { e.preventDefault(); location.href = a.getAttribute('href'); }
}, true);
