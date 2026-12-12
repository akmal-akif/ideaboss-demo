/* Analitik MyJuara: Meta Pixel (ukur iklan) dan Microsoft Clarity (rakaman skrin tanpa nama untuk baiki app).
   PDPA:
   - Tiada skrip dimuat sebelum pengguna tekan Setuju pada jalur izin. Pilihan disimpan dalam telefon dan boleh ditukar
     di Akaun > Privasi dan tawaran.
   - Tiada nama, emel atau telefon dihantar. Clarity menyembunyikan semua teks borang secara lalai.
   - Hanya berjalan dalam apps sebenar (bukan mod demo atau salinan tempatan).
   ID dalam juara-tetapan.js: JT.metaPixel dan JT.clarity. Kosong = tidak dimuat. */
const AN = { muat: false };
// Apps iPhone (App Store): tiada Pixel atau Clarity, supaya tidak perlu izin penjejakan Apple (ATT)
const anIos = () => !!(window.Capacitor && typeof Capacitor.getPlatform === 'function' && Capacitor.getPlatform() === 'ios');
const anAktif = () => typeof JT !== 'undefined' && !!JT.apiJuara && !(typeof S !== 'undefined' && S.demo) && !anIos();
const anIzin = () => { try { return localStorage.getItem('juara-analitik'); } catch (e) { return null; } };

function anMuat() {
  if (AN.muat || !anAktif() || anIzin() !== 'ya') return;
  AN.muat = true;
  if (JT.metaPixel) {
    /* Kod asas Meta Pixel */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', JT.metaPixel);
    fbq('track', 'PageView');
  }
  if (JT.clarity) {
    (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, 'clarity', 'script', JT.clarity);
  }
}

// Dipanggil oleh gJejak (growth.js) untuk setiap tindakan pelanggan
function anEvent(t, o = {}) {
  if (!AN.muat || typeof fbq !== 'function') return;
  const id = o.p ? [String(o.p)] : undefined;
  try {
    if (t === 'pakej') fbq('track', 'ViewContent', { content_ids: id, content_type: 'product', content_name: o.n || '', content_category: o.kat || '' });
    else if (t === 'tarikh') fbq('trackCustom', 'PilihTarikh', { content_ids: id, bulan: o.b || '' });
    else if (t === 'tempah') fbq('track', 'InitiateCheckout', { content_ids: id, content_type: 'product', num_items: +o.o || 1 });
    else if (t === 'bayar') { try { localStorage.setItem('juara-an-bil', String(+o.o || 1)); } catch (e) { /* abaikan */ } fbq('track', 'AddPaymentInfo', { content_ids: id }); }
    else if (t === 'siap') {
      let bil = 1; try { bil = +localStorage.getItem('juara-an-bil') || 1; } catch (e) { /* abaikan */ }
      fbq('track', 'Purchase', { content_ids: id, content_type: 'product', currency: 'MYR', value: (JT.depositSeorang || 100) * bil });
    }
  } catch (e) { /* jangan ganggu apps */ }
}
window.addEventListener('hashchange', () => { if (AN.muat && typeof fbq === 'function') fbq('track', 'PageView'); });

function anTetap(nilai) {
  try { localStorage.setItem('juara-analitik', nilai); } catch (e) { /* abaikan */ }
  const j = document.getElementById('an-jalur'); if (j) j.remove();
  if (nilai === 'ya') anMuat();
  else if (AN.muat) location.reload(); // berhenti serta-merta: muat semula tanpa skrip
}
function anJalur() {
  if (!anAktif() || anIzin() || document.getElementById('an-jalur') || (!JT.metaPixel && !JT.clarity)) return;
  const d = document.createElement('div');
  d.id = 'an-jalur'; d.className = 'an-jalur'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Izin analitik');
  d.innerHTML = `<p>Kami guna cookies untuk ukur keberkesanan iklan dan baiki pengalaman apps. Tiada nama atau nombor telefon dikongsi. <a href="dasar-privasi.html" target="_blank" rel="noopener">Dasar privasi</a></p>
    <div><button type="button" class="btn garis kecil" data-an="tidak">Tolak</button><button type="button" class="btn kecil" data-an="ya">Setuju</button></div>`;
  d.addEventListener('click', ev => { const b = ev.target.closest('[data-an]'); if (b) anTetap(b.dataset.an); });
  document.body.appendChild(d);
}
document.addEventListener('click', ev => { const b = ev.target.closest('[data-aksi="an-tukar"]'); if (b) { anTetap(anIzin() === 'ya' ? 'tidak' : 'ya'); if (typeof render === 'function') render(false); toast('Pilihan analitik disimpan'); } });
setTimeout(() => { anMuat(); anJalur(); }, 2500);
