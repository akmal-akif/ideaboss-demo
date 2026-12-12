'use strict';
/* Apps Juara Travel (revamp Fasa 1).
   Tetamu: pakej, seat, butiran, tempah (WhatsApp), kursus, cawangan, waktu solat.
   Jemaah: log masuk belum dibuka; "Paparan contoh" menunjukkan rupa skrin jemaah dengan data contoh bertanda. */

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rm = n => n == null ? '–' : 'RM' + Number(n).toLocaleString('en-MY');
const BLN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
const BLN_P = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const HARI = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
const tkh = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const fTkh = (s, tahun) => { const t = tkh(s); return `${t.getUTCDate()} ${BLN[t.getUTCMonth()]}${tahun ? ' ' + t.getUTCFullYear() : ''}`; };
const fHari = s => HARI[tkh(s).getUTCDay()];
const fBulan = ym => { const [y, m] = ym.split('-').map(Number); return `${BLN_P[m - 1]} ${y}`; };
const hariIni = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const wa = t => `https://wa.me/${JT.waJuara}?text=${encodeURIComponent(t)}`;
const store = {
  get(k, d) { try { const v = localStorage.getItem('jt.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('jt.' + k, JSON.stringify(v)); } catch (e) { /* storan tidak tersedia */ } }
};

/* Ikon garis (stroke 1.75) */
const IKON = {
  kamera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  imej: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9.5" r="1.8"/><path d="m21 16-5-5-9 9"/>',
  pensel: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
  tambah: '<path d="M12 5v14M5 12h14"/>',
  tolak: '<path d="M5 12h14"/>',
  mata: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  mataTutup: '<path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.7 3.6M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/>',
  cetak: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  pautan: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  bas: '<rect x="4" y="3" width="16" height="15" rx="2"/><path d="M4 11h16M8 18v3M16 18v3"/><circle cx="8" cy="14.5" r=".8"/><circle cx="16" cy="14.5" r=".8"/>',
  pesawat: '<path d="M10 3.5a2 2 0 0 1 4 0V9l7 4v2l-7-2v4.5l2.5 2V21L12 20l-4.5 1v-1.5l2.5-2V13l-7 2v-2l7-4z"/>',
  kunci: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  rumah: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  cari: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  buku: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  kalendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  dompet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
  telefon: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  kembali: '<path d="m15 6-6 6 6 6"/>',
  kongsi: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>',
  betul: '<path d="m5 12 5 5 9-10"/>',
  loceng: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  bulan: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  kapal: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  bintang: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  kanan: '<path d="m9 6 6 6-6 6"/>',
  tutup: '<path d="M6 6l12 12M18 6 6 18"/>',
  hadiah: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  jam: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  resit: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  beg: '<rect x="5" y="7" width="14" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v5M15 11v5"/>',
  bantuan: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>',
  salin: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  emel: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  perisai: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  fail: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  loceng: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  main: '<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',
  tren: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l-2-3M15 21l2-3M8.5 14.5h.01M15.5 14.5h.01"/>',
  katil: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>'
};
Object.assign(IKON, typeof IKON_TAMBAH !== 'undefined' ? IKON_TAMBAH : {});
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IKON[n] || ''}</svg>`;

/* ===== Keadaan ===== */
const S = {
  data: null, sumber: '', ralat: '', dimuat: 0,
  f: { bulan: '', bajet: '', kat: 'Semua', seat: true, orang: 1 },
  pilih: {}, bilik: {}, bil: {}, semua: {},
  demo: store.get('demo', false),
  lokasi: store.get('lokasi', 'kl'),
  tempahSiap: null,
  user: null, authSedia: false, saya: null, sayaRalat: '', sayaMuat: false
};

async function muat() {
  const api = (JT.apiJuara || '').replace(/\/$/, '');
  if (api) {
    try {
      const r = await fetch(api + '/pakej', { headers: { Accept: 'application/json' } });
      const j = await r.json();
      if (!r.ok || !j.data) throw new Error(j.ralat || 'Ralat');
      S.data = j.data; S.sumber = 'langsung'; S.ralat = '';
    } catch (e) {
      if (typeof PAKEJ_SEBENAR !== 'undefined') { S.data = PAKEJ_SEBENAR; S.sumber = 'simpanan'; }
      else S.ralat = 'Sistem Juara tidak dapat dihubungi. Cuba lagi sebentar.';
    }
  } else if (typeof PAKEJ_SEBENAR !== 'undefined') { S.data = PAKEJ_SEBENAR; S.sumber = 'simpanan'; }
  else S.ralat = 'Data pakej belum tersedia.';
  S.dimuat = Date.now();
  render(false);
}

/* ===== Data pakej ===== */
function pakejAktif() {
  if (!S.data) return [];
  const h = hariIni();
  return S.data.pakej.map(p => ({ ...p, tarikh: p.tarikh.filter(t => t.d >= h) })).filter(p => p.tarikh.length);
}
const semuaTarikh = () => pakejAktif().flatMap(p => p.tarikh.map(t => ({ p, t }))).sort((a, b) => a.t.d.localeCompare(b.t.d) || b.t.k - a.t.k);
const senaraiBulan = () => [...new Set(semuaTarikh().map(x => x.t.d.slice(0, 7)))].sort();
const senaraiKat = () => {
  const ada = new Set(pakejAktif().map(p => p.kat));
  const k = ['Ekonomi', 'Menara Jam', 'Plus Turki', 'Ramadhan', 'Syaaban', 'Syawal', 'Umrah'].filter(x => ada.has(x));
  // Jenis baharu dari TravelDesk muncul sendiri dalam penapis
  k.push(...[...ada].filter(x => x && !k.includes(x)).sort());
  if (pakejAktif().some(p => p.tarikh.some(t => t.cuti))) k.splice(1, 0, 'Cuti sekolah');
  return ['Semua', ...k];
};
const BAJET = [['', 'Semua bajet'], ['6000', 'Bawah RM6,000'], ['8000', 'Bawah RM8,000'], ['10000', 'Bawah RM10,000'], ['15000', 'Bawah RM15,000']];
function tapis(f) {
  return pakejAktif().map(p => ({
    ...p,
    tarikh: p.tarikh.filter(t => (!f.bulan || t.d.slice(0, 7) === f.bulan) && (!f.bajet || t.harga <= +f.bajet) && (!f.seat || t.k >= Math.max(1, +f.orang || 1)) && (f.kat !== 'Cuti sekolah' || t.cuti))
  })).filter(p => p.tarikh.length && (f.kat === 'Semua' || f.kat === 'Cuti sekolah' || p.kat === f.kat));
}
// Satu tarikh boleh ada beberapa kumpulan (kod berbeza). Kira dan papar ikut tarikh, bukan ikut kumpulan.
// Cadangan bila carian kosong: harga terendah bulan itu, atau bulan lain dalam bajet
function cadanganCarian(f) {
  const n = orangCari(), muat = t => !f.seat || t.k >= n;
  const semua = pakejAktif().flatMap(p => p.tarikh.filter(muat).map(t => ({ p, t })));
  const out = [];
  if (f.bajet && f.bulan) {
    const bulanIni = semua.filter(x => x.t.d.slice(0, 7) === f.bulan);
    if (bulanIni.length) { const min = Math.min(...bulanIni.map(x => x.t.harga)); out.push({ teks: `Pada ${fBulan(f.bulan)}, pakej bermula dari ${rm(min)} seorang (${new Set(bulanIni.map(x => x.p.id + x.t.d)).size} tarikh).`, aksi: 'buang-bajet', butang: `Lihat pakej ${fBulan(f.bulan)}` }); }
    const lain = semua.filter(x => x.t.harga <= +f.bajet).map(x => x.t.d.slice(0, 7)).sort();
    if (lain.length) out.push({ teks: `Dalam bajet anda, tarikh terdekat ialah pada ${fBulan(lain[0])}.`, aksi: 'bulan-lain', butang: `Lihat bulan lain bawah ${rm(+f.bajet)}` });
  } else if (f.bajet) {
    const min = semua.length ? Math.min(...semua.map(x => x.t.harga)) : 0;
    if (min) out.push({ teks: `Pakej paling murah sekarang dari ${rm(min)} seorang.`, aksi: 'buang-bajet', butang: 'Lihat semua harga' });
  } else if (f.bulan) {
    out.push({ teks: n > 1 ? `Tiada tarikh pada ${fBulan(f.bulan)} yang muat ${n} orang.` : `Tiada tarikh pada ${fBulan(f.bulan)}.`, aksi: 'bulan-lain', butang: 'Lihat bulan lain' });
  }
  return out;
}
const bilTarikh = senarai => senarai.reduce((a, p) => a + new Set(p.tarikh.map(t => t.d)).size, 0);
const orangCari = () => Math.max(1, +S.f.orang || 1);
function ikutTarikh(tarikh) {
  const m = new Map();
  for (const t of tarikh) { if (!m.has(t.d)) m.set(t.d, []); m.get(t.d).push(t); }
  return [...m.values()];
}
// Kumpulan terbaik untuk n jemaah: yang muat dahulu, kemudian paling banyak baki
const terbaik = (kumpulan, n) => [...kumpulan].sort((a, b) => ((b.k >= n) - (a.k >= n)) || b.k - a.k)[0];
const ORANG = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const pilihOrang = (nama, nilai, maks = 10, data = '') => `<select class="input" ${nama}${data}>${ORANG.filter(n => n <= Math.max(1, maks)).map(n => `<option value="${n}"${nilai === n ? ' selected' : ''}>${n} orang</option>`).join('')}</select>`;
function seatTeks(k) { return k <= 0 ? ['Penuh', 'seat-penuh'] : [`Baki ${k} tempat`, k <= 5 ? 'seat-sikit' : 'seat-ok']; }
const jarak = h => { const j = ((h && h.b) || []).find(x => /±/.test(x)); return j ? ' ' + j : ''; };
const BILIK = [['quad', 'Quad', 4], ['triple', 'Triple', 3], ['double', 'Double', 2], ['quint', 'Quint', 5]];

/* Gambar: kod ikut brief gambar. Jika JT.gambar ada fail, papar gambar sebenar. */
function kodPakej(p) {
  const n = (p.nama || '').toLowerCase();
  // Setiap pakej dapat foto jemaah yang berbeza (JT.poolPakej), ikut susunan id pakej yang tetap
  const poolJ = (JT.poolPakej || []).filter(gbAda);
  if (poolJ.length && S.data && p.id) {
    if (!kodPakej.susun || kodPakej.data !== S.data) { kodPakej.data = S.data; kodPakej.susun = S.data.pakej.map(x => x.id).sort(); }
    const i = kodPakej.susun.indexOf(p.id);
    if (i >= 0) return [poolJ[i % poolJ.length], p.kat || 'Umrah'];
  }
  const khas = ({ 'Menara Jam': ['PK-02', 'Menara Jam'], 'Plus Turki': ['PK-03', 'Plus Turki'], 'Ramadhan': ['PK-04', 'Ramadhan'], 'Syawal': ['PK-05', 'Syawal'], 'Syaaban': ['PK-05', 'Syaaban'] })[p.kat];
  if (khas) return khas;
  // Pakej umum: gambar suasana Haram/Nabawi bergilir supaya senarai tidak berulang
  const pool = ['PK-01', 'PK-01b', 'PK-01c', 'PK-01d'];
  let h = 0; for (const c of (p.id || n)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return [pool[h % pool.length], 'Umrah'];
}
const gbAda = kod => !!(JT.gambar && JT.gambar[kod]);
const LABEL_IT = { 'JR-kaabah-siang': 'Masjidil Haram', 'JR-kaabah-malam': 'Masjidil Haram, malam', 'JR-nabawi-payung': 'Masjid Nabawi', 'JR-tren': 'Tren Haramain', 'JR-ziarah-makkah': 'Ziarah Makkah', 'JR-kumpulan-quba': 'Masjid Quba', 'IT-03': 'Masjid Nabawi', 'IT-09': 'Masjidil Haram', 'IT-15': 'Taif', 'IT-16': 'Badar', 'IT-17': 'Jeddah', 'IT-18': 'Kereta api Haramain', 'IT-20': 'Istanbul', 'IT-05': 'Masjid Quba', 'IT-06': 'Jabal Uhud' };
// Gambar galeri pakej: hanya gambar yang benar-benar ada, ikut destinasi dalam nama pakej
function galeriPakej(p, sel) {
  const n = p.nama.toLowerCase(), kod = [kodPakej(p)[0]];
  if (/taif/.test(n)) kod.push('IT-15');
  if (/badar/.test(n)) kod.push('IT-16');
  if (/train/.test(n)) kod.push('JR-tren');
  if (/turki|istanbul/.test(p.kat.toLowerCase() + n)) kod.push('IT-20');
  const s = x => slug(x && x.nama);
  if (sel.makkah) kod.push(`HT-${s(sel.makkah)}-1`);
  kod.push('JR-kaabah-siang', 'JR-nabawi-payung');
  if (sel.madinah) kod.push(`HT-${s(sel.madinah)}-1`);
  kod.push('JR-kumpulan-quba', 'JR-kaabah-malam', 'IT-05', 'IT-06');
  return [...new Set(kod)].filter(gbAda).slice(0, 5);
}
// Set gambar hotel: gambar sebenar (HT-<slug>-1..3) jika ada, jika tiada gambar hiasan hotel di bandar itu
function gambarHotel(bandar, slugH) {
  if (gbAda(`HT-${slugH}-1`)) return { hiasan: false, set: [1, 2, 3].map(n => gbAda(`HT-${slugH}-${n}`) ? `HT-${slugH}-${n}` : (bandar === 'Makkah' ? ['HT-makkah-1', 'JP-07', 'IT-09p'] : ['HT-madinah-1', 'HT-madinah-2', 'HT-madinah-3'])[n - 1]) };
  return { hiasan: true, set: bandar === 'Makkah' ? ['HT-makkah-1', 'JP-07', 'IT-09p'] : ['HT-madinah-1', 'HT-madinah-2', 'HT-madinah-3'] };
}
function gb(kod, label, kelas = 'r169', alt = '') {
  const src = JT.gambar && JT.gambar[kod];
  if (src) return `<div class="gb ${kelas}"><img src="${esc(src)}" alt="${esc(alt || label)}" loading="lazy"></div>`;
  return `<div class="gb ${kelas}" aria-hidden="true">${esc(kod)}${label ? ' · ' + esc(label) : ''}</div>`;
}

function sumberTeks() {
  if (!S.data) return '';
  const d = new Date(S.data.dikemas);
  const masa = `${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}, ${d.toLocaleTimeString('ms-MY', { hour: 'numeric', minute: '2-digit' })}`;
  return S.sumber === 'langsung'
    ? `Harga dan seat terus dari sistem tempahan Juara. Dikemas kini ${masa}.`
    : `Salinan data pada ${masa}. Sahkan seat dengan kami sebelum tempah.`;
}

/* Video jemaah (dimampatkan dari folder RAW - UMRAH). Tajuk neutral sehingga audio disemak staf. */
const VIDEO_JEMAAH = [
  { src: 'video/cerita-jemaah-1.mp4', poster: 'JR-cerita-poster', masa: '0:41', tajuk: 'Jemaah Juara berkongsi' },
  { src: 'video/suasana-madinah.mp4', poster: 'JR-madinah-poster', masa: '0:10', tajuk: 'Suasana di Madinah' }
];
function mainVideo(i) {
  const v = VIDEO_JEMAAH[i]; if (!v) return;
  const d = document.createElement('dialog'); d.className = 'dialog-video';
  d.innerHTML = `<video src="${esc(v.src)}" controls autoplay playsinline poster="${esc(JT.gambar[v.poster] || '')}"></video><button type="button" class="btn garis kecil" data-tutup>Tutup</button>`;
  document.body.appendChild(d);
  const tutup = () => { d.querySelector('video').pause(); d.close(); d.remove(); };
  d.addEventListener('click', e => { if (e.target === d || e.target.hasAttribute('data-tutup')) tutup(); });
  d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  d.showModal();
}

/* ===== Komponen ===== */
function kadPakej(p) {
  const [kod, lbl] = kodPakej(p), n = orangCari();
  // Tarikh paling awal yang muat untuk bilangan jemaah dicari menjadi wakil kad
  const tarikhK = ikutTarikh(p.tarikh), wakil = tarikhK.find(g => g.some(t => t.k >= n)) || tarikhK[0];
  const t0 = terbaik(wakil, n), lain = tarikhK.length - 1, [st] = seatTeks(t0.k);
  const bilikMurah = BILIK.filter(([k]) => t0.bilik && t0.bilik[k]).sort((x, y) => t0.bilik[x[0]] - t0.bilik[y[0]])[0];
  const harga = bilikMurah ? t0.bilik[bilikMurah[0]] : t0.harga;
  return `<article class="pk">
    <a class="pk-pautan" href="#/pakej/${esc(p.id)}" aria-label="${esc(p.nama)}"></a>
    <div class="pk-gambar">${gb(kod, lbl)}${t0.k <= 0 ? '<span class="pk-label">Penuh</span>' : t0.k <= 9 ? `<span class="pk-label${t0.k <= 3 ? ' segera' : ''}">${t0.k} seat lagi</span>` : ''}</div>
    <div class="isi">
      <span class="kat">${esc(p.kat)}${p.tarikh.some(t => t.cuti) ? ' · Cuti sekolah' : ''}</span>
      <b class="nama">${esc(p.nama)}</b>
      <span class="pk-baris">${fTkh(t0.d)} – ${fTkh(t0.p, 1)} · ${esc(p.hari)}</span>
      <span class="pk-baris">${esc([t0.syarikat, t0.makkah && (t0.makkah.nama + (jarak(t0.makkah).trim() ? ', ' + jarak(t0.makkah).trim() + ' ke Haram' : ''))].filter(Boolean).join(' · '))}</span>
      <div class="pk-harga"><span><b class="num">${rm(harga)}</b> <span class="redup">seorang${bilikMurah ? ', ' + ({ quad: 'bilik berempat', triple: 'bilik bertiga', double: 'bilik berdua', quint: 'bilik berlima' })[bilikMurah[0]] : ''}</span></span>${lain > 0 ? `<span class="redup">+${lain} tarikh</span>` : ''}</div>
      <span class="sr">${esc(st)}</span>
    </div>
  </article>`;
}
function barisRingkas({ p, t, bil = 1 }) {
  const [kod] = kodPakej(p), [s0, c0] = seatTeks(t.k);
  const s = bil > 1 ? `${bil} kumpulan tersedia` : s0, c = bil > 1 ? 'seat-ok' : c0;
  return `<a class="kad ringkas" href="#/pakej/${esc(p.id)}" data-aksi="pilih-dari-senarai" data-id="${esc(p.id)}" data-kod="${esc(t.kod)}">
    ${gb(kod, '', '')}
    <span class="t">
      <span class="kecil redup">${fHari(t.d)}, ${fTkh(t.d)} · ${esc(p.hari)}</span>
      <b>${esc(p.nama)}</b>
      <span style="margin-top:auto;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap"><b class="num">${rm(t.harga)}</b><span class="kecil ${c}">${s}</span></span>
    </span>
  </a>`;
}
function kadSolat() {
  const loc = PRESET[S.lokasi] || PRESET.kl, np = nextPrayer(loc);
  if (!np) return '';
  return `<a class="solat-kad" href="#/solat"><span style="display:flex;flex-direction:column"><span>Solat seterusnya · ${esc(loc.n)}</span><b style="font-size:18px">${np.n} ${fmtWaktu(np.at, loc)}</b></span><span>dalam ${lagiMasa(np.at - Date.now())}</span></a>`;
}
const rangka = (n, h) => Array.from({ length: n }, () => `<div class="rangka" style="height:${h}px"></div>`).join('');
function kosong(kod, label, tajuk, teks, butang) {
  return `<div class="kad kosong"><span class="kr-ikon kosong-ikon">${ic(({ 'IL-07': 'kalendar', 'IL-08': 'info', 'IL-09': 'info', 'IL-14': 'fail' })[kod] || 'info')}</span><h2>${tajuk}</h2><p class="redup" style="max-width:420px">${teks}</p>${butang || ''}</div>`;
}

/* Akses pantas (ikon besar, mesra warga emas) */
const aksesPantas = (senarai) => `<nav class="akses-pantas" aria-label="Akses pantas">${senarai.map(([h, n, i]) => `<a href="#/${h}"><span class="ikon-akses">${ic(i)}</span><span>${n}</span></a>`).join('')}</nav>`;
const AKSES_AKAUN = () => `<div class="senarai-pautan">${[['dokumen', 'Dokumen umrah (pasport, gambar, vaksin)', 'buku'], ['bayaran', 'Bayaran dan resit', 'dompet'], ['persediaan', 'Persediaan', 'buku'], ['mata', 'Point Juara dan kod rujukan', 'bintang'], ['cawangan', 'Cawangan Juara', 'pin'], ['pakej', 'Pakej umrah', 'cari']].map(([h, n, i]) => `<a class="kad pad" href="#/${h}">${ic(i)}<span>${n}</span>${ic('kanan')}</a>`).join('')}</div>`;
const corak = '<div class="corak" aria-hidden="true"></div>';

/* ===== Skrin tetamu ===== */
/* ===== Pelancongan (data TravelCRM melalui /api/lawatan) ===== */
async function muatLawatan() {
  if (muatLawatan.sedang) return; muatLawatan.sedang = true;
  try {
    const api = (JT.apiJuara || '').replace(/\/$/, '');
    if (!api) throw new Error('Senarai pelancongan belum tersedia dalam paparan ini.');
    const r = await fetch(api + '/lawatan', { signal: AbortSignal.timeout(7000) }), j = await r.json().catch(() => ({}));
    if (!r.ok || !j.data) throw new Error(j.ralat || 'Senarai pelancongan tidak dapat dimuat.');
    S.lawatan = j.data.lawatan; S.lawatanDemo = false; S.lawatanRalat = '';
  } catch (e) {
    // TravelCRM tidak dapat dihubungi: guna senarai contoh (tarikh tentatif) supaya halaman tidak kosong
    try { await muatSkrip('lawatan-demo.js'); S.lawatan = window.LAWATAN_DEMO.lawatan; S.lawatanDemo = true; S.lawatanRalat = ''; }
    catch { S.lawatanRalat = e.message; }
  }
  muatLawatan.sedang = false; render(false);
}
function muatSkrip(src) {
  if (window.LAWATAN_DEMO) return Promise.resolve();
  return new Promise((ok, gagal) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = gagal; document.head.appendChild(el); });
}
// Gambar dari URL luar (TravelCRM). Jika tiada, kotak bercorak dengan nama negara.
const gbUrl = (src, alt, kelas = 'r169', label = '') => src
  ? `<div class="gb ${kelas}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer"></div>`
  : `<div class="gb ${kelas} gb-kosong" aria-hidden="true"><span>${esc(label || alt)}</span></div>`;
const cariLawatan = id => (S.lawatan || []).find(x => x.id === id);
const tarikhPendek = d => { const [y, m, h] = d.split('-').map(Number); return `${h} ${BLN[m - 1]}`; };

function kadLawatan(t) {
  const dekat = t.tarikh.find(x => x.baki > 0) || t.tarikh[0];
  return `<article class="kad pk lawatan-kad">
    <a class="pk-gambar" href="#/lawatan/${esc(t.id)}" tabindex="-1" aria-hidden="true">${gbUrl(t.gambar[0], t.tajuk, 'r169', t.negara)}<span class="pk-lihat">Lihat butiran ${ic('kanan')}</span>${t.promo ? '<span class="lencana amber pk-lencana">Promosi</span>' : ''}</a>
    <div class="isi">
      <span class="kat">${esc(t.negara)}</span>
      <a class="nama" href="#/lawatan/${esc(t.id)}">${esc(t.tajuk)}</a>
      <ul class="ciri">
        ${t.tempoh ? `<li>${ic('kalendar')}<span>${esc(t.tempoh)} <span class="redup">· ${t.tarikhAda} tarikh ada tempat</span></span></li>` : `<li>${ic('kalendar')}<span>${t.tarikhAda} tarikh ada tempat</span></li>`}
        <li>${ic('kapal')}<span>Terdekat ${tarikhPendek(dekat.d)}</span></li>
      </ul>
      <div class="harga"><span><span class="kecil redup">Dari, seorang dewasa</span><br><b class="num">${rm(t.hargaMin)}</b></span><span class="kecil ${dekat.baki <= 0 ? 'redup' : dekat.baki <= 5 ? 'seat-sikit' : 'seat-ok'}">${dekat.baki > 0 ? `Baki ${dekat.baki} tempat` : 'Penuh'}</span></div>
    </div>
  </article>`;
}

function vLawatan() {
  if (!S.lawatan && !S.lawatanRalat) muatLawatan();
  if (S.lawatanRalat) return kosong('IL-09', 'Ralat', 'Senarai pelancongan tidak dapat dimuat', esc(S.lawatanRalat), `<button class="btn" type="button" data-aksi="lawatan-semula">Cuba lagi</button>`);
  if (!S.lawatan) return `<div class="stack" style="gap:6px"><h1>Pelancongan</h1></div>` + rangka(3, 300);
  const negara = [...new Set(S.lawatan.map(t => t.negara))];
  const n = S.lawatanNegara && negara.includes(S.lawatanNegara) ? S.lawatanNegara : '';
  const senarai = S.lawatan.filter(t => !n || t.negara === n);
  return `
  <div class="stack" style="gap:6px"><h1>Pelancongan</h1><p class="redup">Percutian dalam dan luar negara bersama Juara. ${S.lawatanDemo ? '' : 'Tarikh, harga dan tempat kosong terus dari sistem tempahan.'}</p>${S.lawatanDemo ? '<p class="kecil redup">Tarikh dan baki tempat dalam senarai ini tentatif. Sahkan dengan staf Juara sebelum tempah.</p>' : ''}</div>
  <section class="panel penapis"><div class="penapis-bawah" style="border:0;padding:0"><label class="medan" style="flex:1 1 240px;max-width:360px">Destinasi<select class="input" data-pilih="lawatan-negara">${['', ...negara].map(v => `<option value="${esc(v)}"${n === v ? ' selected' : ''}>${v ? esc(v) : 'Semua destinasi'}</option>`).join('')}</select></label><b class="kecil">${senarai.length} destinasi</b></div></section>
  <div class="grid-pakej">${senarai.map(kadLawatan).join('')}</div>`;
}

function vLawatanButiran(id) {
  if (!S.lawatan && !S.lawatanRalat) muatLawatan();
  if (!S.lawatan) return S.lawatanRalat ? vLawatan() : rangka(1, 260) + rangka(3, 120);
  const t = cariLawatan(id);
  if (!t) return kosong('IL-07', 'Tiada', 'Pakej ini tiada lagi', 'Mungkin tarikh sudah penuh atau tamat. Lihat destinasi lain.', `<a class="btn" href="#/lawatan">Semua pelancongan</a>`);
  const sel = t.tarikh.find(x => x.id === S.lawatanPilih) || t.tarikh.find(x => x.baki > 0) || t.tarikh[0];
  S.lawatanPilih = sel.id;
  const h = sel.harga, tunjuk = S.lawatanSemua === id || t.tarikh.length <= 12 ? t.tarikh : t.tarikh.slice(0, 12).concat(t.tarikh.slice(12).filter(x => x.id === sel.id));
  const g = t.gambar.slice(0, 5);
  const tanya = wa(`Assalamualaikum Juara Travel. Saya nak tanya pakej pelancongan ${t.negara}: ${t.tajuk}, ${sel.label}.`);
  const harga = [['Dewasa (12 tahun ke atas)', h.dewasa], ['Kanak-kanak, dengan katil', h.kanak], ['Kanak-kanak, tanpa katil', h.kanakTanpaKatil], ['Bilik seorang (single)', h.bujang], ['Bayi (bawah 2 tahun)', h.bayi]].filter(([, v]) => v);
  const pautTempah = `#/tempah-lawatan/${encodeURIComponent(t.id)}/${encodeURIComponent(sel.id)}`;
  const butangTempah = sel.baki > 0 ? `<a class="btn penuh" href="${pautTempah}">Tempah ${tarikhPendek(sel.d)}</a>` : `<button class="btn penuh" type="button" disabled>Tarikh ini penuh</button>`;
  return `
  <a href="#/lawatan" class="kecil" style="font-weight:600;display:inline-flex;align-items:center;gap:4px;margin-bottom:-12px">${ic('kembali')}Semua pelancongan</a>
  ${g.length ? `<div class="galeri n${g.length}">${g.map((src, i) => `<figure class="gal">${gbUrl(src, `${t.tajuk} ${i + 1}`, 'r169')}</figure>`).join('')}</div>` : `<div class="galeri n1"><figure class="gal">${gbUrl('', t.tajuk, 'r169', t.negara)}</figure></div>`}
  <div class="dua-lajur">
    <div class="kiri">
      <div class="stack" style="gap:6px">
        <span class="kecil redup" style="font-weight:600">${esc(t.negara)}${t.domestik ? ' · Dalam negara' : ''}</span>
        <h1 style="font-size:clamp(1.5rem,3vw,2.2rem)">${esc(t.tajuk)}</h1>
        <span class="redup">${esc([t.tempoh, sel.syarikat && 'Penerbangan ' + sel.syarikat].filter(Boolean).join(' · '))}</span>
      </div>
      <section class="stack">
        <h2>Pilih tarikh</h2>
        <label class="medan">Tarikh berlepas<select class="input" data-pilih="lawatan-tarikh">${t.tarikh.map(x => `<option value="${esc(x.id)}"${x.id === sel.id ? ' selected' : ''}${x.baki <= 0 ? ' disabled' : ''}>${fHari(x.d)}, ${fTkh(x.d, 1)} · ${x.baki > 0 ? 'Baki ' + x.baki : 'Penuh'} · ${rm(x.harga.dewasa)}</option>`).join('')}</select></label>
        <span class="kecil redup">${esc(sel.label)} · ${esc(sel.kod)}</span>
      </section>
      <section class="stack">
        <h2>Harga seorang</h2>
        <div class="kad jadual-harga">${harga.map(([n, v]) => `<div><span>${n}</span><b class="num">${rm(v)}</b></div>`).join('')}</div>
        ${t.deposit ? `<span class="kecil redup">Deposit ${rm(t.deposit)} seorang untuk simpan tempat.</span>` : ''}
      </section>
      ${sel.itinerari ? `<a class="kad pad tindakan" href="${esc(sel.itinerari)}" target="_blank" rel="noopener" style="color:var(--dakwat)"><span><b>Itinerari penuh (PDF)</b><br><span class="kecil redup">Aktiviti harian, hotel dan makanan</span></span><span class="btn garis kecil">Buka</span></a>` : ''}
    </div>
    <aside class="kanan" aria-label="Ringkasan tempahan">
      <div class="kad ringkasan">
        <div><span class="kecil redup">Seorang dewasa, ${tarikhPendek(sel.d)}</span><br><b class="num" style="font-size:30px;line-height:1.1">${rm(h.dewasa)}</b></div>
        <span class="kecil ${sel.baki <= 5 ? 'seat-sikit' : 'seat-ok'}">${sel.baki > 0 ? `Baki ${sel.baki} tempat` : 'Penuh'}</span>
        ${butangTempah}
        <a class="btn garis penuh" href="${tanya}" target="_blank" rel="noopener">Tanya melalui WhatsApp</a>
        <span class="kecil redup">Bayar deposit dalam apps. Selepas itu, anda hanya perlu imbas pasport.</span>
      </div>
    </aside>
  </div>
  <div class="bar-tempah">
    <span style="display:flex;flex-direction:column;flex:1"><span class="kecil redup">Dewasa, ${tarikhPendek(sel.d)}</span><b class="num" style="font-size:20px">${rm(h.dewasa)}</b></span>
    <a class="btn garis kecil" href="${tanya}" target="_blank" rel="noopener" aria-label="Tanya melalui WhatsApp">${ic('telefon')}</a>
    ${sel.baki > 0 ? `<a class="btn kecil" href="${pautTempah}">Tempah</a>` : `<button class="btn kecil" type="button" disabled>Penuh</button>`}
  </div>`;
}

/* ===== Tempah pakej pelancongan: bilangan peserta, insurans perjalanan, deposit dalam apps ===== */
function simpanDrafTl() {
  const f = $('borang-tl'); if (!f) return;
  const fd = new FormData(f); S.draf = { ...(S.draf || {}), nama: fd.get('nama'), tel: fd.get('tel'), emel: fd.get('emel'), nota: fd.get('nota') };
}
function hargaInsurans(t) {
  const I = JT.insurans; if (!I || !I.harga) return 0;
  return t.domestik ? I.harga.domestik : (I.jauh || []).includes(t.negara) ? I.harga.jauh : I.harga.asia;
}
/* ===== Senarai jemaah untuk tempahan berkumpulan =====
   Pembayar isi maklumat hubungan sekali. Setiap jemaah ada baris sendiri: nama (boleh isi kemudian,
   diisi automatik bila pasport diimbas) dan tambahan yang dipilih untuk orang itu sahaja. */
function jmSenarai(kunci, bil) {
  if (!S.jm || S.jm.kunci !== kunci) S.jm = { kunci, L: [] };
  const L = S.jm.L;
  while (L.length < bil) L.push({ nama: '', ins: false, tren: false });
  L.length = bil;
  return L;
}
function jmSimpan() {
  document.querySelectorAll('[data-jm-nama]').forEach(i => { const x = S.jm && S.jm.L[+i.dataset.jmNama]; if (x) x.nama = i.value; });
}
const jmBil = (L, k) => L.filter(x => x[k]).length;
const jmBersih = (L, ada) => L.map(x => ({ nama: String(x.nama || '').trim().replace(/\s+/g, ' ').toUpperCase(), ins: !!(ada.ins && x.ins), tren: !!(ada.tren && x.tren) }));
function lukisJemaah(L, label) {
  const l = label.toLowerCase();
  return `<section class="stack" style="gap:10px">
    <div class="tajuk-seksyen" style="margin:0"><h2>Senarai ${l}</h2><span class="kecil redup">${L.length} orang</span></div>
    <p class="nota" style="margin:0">${ic('info')}<span>Nama boleh diisi sekarang atau kemudian. Selepas bayar, imbas pasport setiap ${l} dan nama diisi automatik.</span></p>
    <ol class="jm-senarai">${L.map((x, i) => `<li class="kad jm">
      <div class="jm-atas"><span class="jm-no num">${i + 1}</span><label class="jm-nama"><span class="kecil redup">${label} ${i + 1}${i === 0 ? ', boleh nama anda sendiri' : ''}</span><input class="input" data-jm-nama="${i}" value="${esc(x.nama)}" placeholder="Nama seperti pasport" autocomplete="off" autocapitalize="characters"></label></div>
    </li>`).join('')}</ol>
  </section>`;
}
/* Kad tambahan bergambar: soalan ringkas, penerangan, dan pilih untuk berapa orang (bukan tanda setiap nama).
   Bilangan disimpan sebagai tanda pada n jemaah pertama supaya rekod dan resit kekal serasi. */
function kadTambahan(k, bil, n, harga) {
  const tren = k === 'tren', I = JT.insurans || {}, T = JT.tren || {};
  const ya = n > 0;
  const isi = tren ? `<div class="banding" aria-label="Perbandingan masa perjalanan Makkah ke Madinah">
      <div class="banding-baris laju"><span class="banding-ikon">${ic('tren')}</span><span class="banding-teks"><b>Tren laju Haramain</b><span>${esc(T.masaTren || '')}</span></span><span class="banding-bar"><i style="width:42%"></i></span></div>
      <div class="banding-baris"><span class="banding-ikon">${ic('bas')}</span><span class="banding-teks"><b>Bas</b><span>${esc(T.masaBas || '')}</span></span><span class="banding-bar"><i style="width:100%"></i></span></div>
      <span class="kecil redup">Makkah ke Madinah, ${esc((T.jarak || '').toLowerCase())}. Masa ialah anggaran dan bergantung pada jadual serta trafik.</span>
    </div>`
    : `<ul class="tambahan-senarai">${(I.perkara || []).map(x => `<li>${ic('betul')}<span>${esc(x)}</span></li>`).join('')}</ul><span class="kecil redup">Terma dan had perlindungan ikut polisi penyedia takaful.</span>`;
  return `<section class="tambahan-kad${ya ? ' dipilih' : ''}" aria-label="${tren ? 'Tiket tren laju Haramain' : esc(I.nama || 'Takaful perjalanan')}">
    <figure class="tambahan-gambar">${gb(tren ? 'IT-18' : 'IT-19', '', 'r169', tren ? 'Tren laju Haramain di stesen' : 'Pesawat di landasan')}<figcaption>${ic(tren ? 'tren' : 'perisai')}${tren ? 'Makkah ke Madinah' : 'Perlindungan perjalanan'}</figcaption></figure>
    <div class="tambahan-isi">
      <span class="tambahan-label">Tambahan pilihan</span>
      <h3>${tren ? 'Nak naik tren laju dari Makkah ke Madinah?' : 'Nak lindungi perjalanan dengan takaful?'}</h3>
      <p class="redup">${tren ? 'Ganti perjalanan bas dengan tren laju Haramain. Lebih singkat, kerusi selesa, dan lebih banyak masa untuk rehat dan ibadah di Madinah.' : 'Kalau jatuh sakit di Tanah Suci atau perjalanan terpaksa dibatalkan, kos besar boleh dituntut. Satu bayaran kecil untuk ketenangan seluruh keluarga.'}</p>
      ${isi}
      <div class="tambahan-pilih" role="radiogroup" aria-label="${tren ? 'Tambah tiket tren' : 'Tambah takaful'}">
        <button type="button" role="radio" aria-checked="${!ya}" class="tp${!ya ? ' on' : ''}" data-aksi="tb-set" data-k="${k}" data-n="0">Tidak perlu</button>
        <button type="button" role="radio" aria-checked="${ya}" class="tp${ya ? ' on' : ''}" data-aksi="tb-set" data-k="${k}" data-n="${ya ? n : bil}">${ic('betul')}Ya, tambah</button>
      </div>
      ${ya && bil > 1 ? `<div class="tambahan-bil"><span>Untuk berapa orang?</span><span class="stepper"><button type="button" data-aksi="tb-set" data-k="${k}" data-n="${n - 1}" aria-label="Kurang">−</button><b class="num">${n}</b><button type="button" data-aksi="tb-set" data-k="${k}" data-n="${Math.min(bil, n + 1)}" aria-label="Tambah"${n >= bil ? ' disabled' : ''}>+</button></span><span class="kecil redup">daripada ${bil} orang</span></div>` : ''}
      <div class="tambahan-harga"><span><b class="num">${rm(harga)}</b> <span class="redup">seorang</span></span>${ya ? `<span class="num">Jumlah <b>${rm(harga * n)}</b></span>` : ''}</div>
    </div>
  </section>`;
}
function setTambahan(k, n) {
  const L = S.jm ? S.jm.L : []; n = Math.max(0, Math.min(L.length, n));
  L.forEach((x, i) => { x[k] = i < n; });
}
// nIns = bilangan peserta yang ambil insurans
function kiraLawatan(t, sel, bil, nIns) {
  const seorang = sel.harga.dewasa, dep = t.deposit || JT.depositSeorang, ins = hargaInsurans(t) * (nIns || 0);
  return { seorang, pakej: seorang * bil, insurans: ins, nIns: nIns || 0, deposit: dep * bil, bayar: dep * bil + ins, jumlah: seorang * bil + ins };
}
function vTempahLawatan(id, tid) {
  if (!S.lawatan && !S.lawatanRalat) muatLawatan();
  if (!S.lawatan) return S.lawatanRalat ? vLawatan() : rangka(1, 400);
  const t = cariLawatan(id), sel = t && t.tarikh.find(x => x.id === tid);
  if (!t || !sel || sel.baki <= 0) return kosong('IL-07', 'Tiada', 'Tarikh tidak dijumpai', 'Mungkin tarikh sudah penuh. Pilih tarikh lain.', `<a class="btn" href="#/lawatan${t ? '/' + esc(t.id) : ''}">Pilih tarikh</a>`);
  const maks = Math.min(sel.baki, 10), bil = Math.min(S.lawatanBil || 1, maks), hi = hargaInsurans(t);
  const L = jmSenarai('tl:' + t.id + ':' + sel.id, bil), k = kiraLawatan(t, sel, bil, hi ? jmBil(L, 'ins') : 0);
  const draf = S.draf || {};
  return `
  <a href="#/lawatan/${esc(t.id)}" class="kecil" style="font-weight:600;display:inline-flex;align-items:center;gap:4px;margin-bottom:-12px">${ic('kembali')}Kembali</a>
  <div class="dua-lajur">
    <form class="kiri" id="borang-tl" data-borang="tempah-lawatan" data-id="${esc(t.id)}" data-tid="${esc(sel.id)}" novalidate>
      <h1 style="font-size:clamp(1.5rem,3vw,2.2rem)">Tempah pakej ini</h1>
      <div class="kad ringkasan-tempah">
        <div class="tl-kepala">${gbUrl(t.gambar[0], t.tajuk, 'r169', t.negara)}<div class="stack" style="gap:2px"><span class="kecil redup">${esc(t.negara)}</span><b>${esc(t.tajuk)}</b><span class="redup">${fHari(sel.d)}, ${fTkh(sel.d, 1)} · ${esc(t.tempoh)}</span><span class="kecil ${sel.baki <= 5 ? 'seat-sikit' : 'seat-ok'}">Baki ${sel.baki} tempat</span></div></div>
        <label class="medan">Bilangan peserta<select class="input" name="bil" data-pilih="lawatan-bil">${Array.from({ length: maks }, (_, i) => i + 1).map(n => `<option value="${n}"${n === bil ? ' selected' : ''}>${n} orang</option>`).join('')}</select></label>
        <a class="kecil" href="#/lawatan/${esc(t.id)}" style="font-weight:600">Ubah tarikh</a>
      </div>
      ${hi ? `<section class="stack" style="gap:10px"><div class="tajuk-seksyen" style="margin:0"><h2>Tambahan untuk perjalanan anda</h2><span class="kecil redup">Pilihan</span></div>${kadTambahan('ins', bil, k.nIns, hi)}</section>` : ''}
      ${lukisJemaah(L, 'Peserta')}
      <h2 style="margin-top:8px">Maklumat pembayar</h2>
      <p class="kecil redup" style="margin:-8px 0 0">Kami hubungi nombor ini untuk urusan tempahan dan hantar resit ke emel ini.</p>
      <label class="medan">Nama penuh<input class="input" name="nama" autocomplete="name" required value="${esc(draf.nama || (S.user && S.user.displayName) || '')}"></label>
      <label class="medan">Nombor telefon (WhatsApp)<input class="input" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="012-345 6789" required value="${esc(draf.tel || '')}"></label>
      <label class="medan">Emel (untuk resit)<input class="input" name="emel" type="email" inputmode="email" autocomplete="email" value="${esc(draf.emel || (S.user && S.user.email) || '')}"></label>
      <label class="medan">Nota (pilihan)<textarea class="input" name="nota" placeholder="Contoh: makanan vegetarian, perlu kerusi roda">${esc(draf.nota || '')}</textarea></label>
      ${kotakEjen()}
      ${modEjen() ? '' : kotakTerma()}
      <p class="kecil redup" id="ralat-tempah" role="alert"></p>
    </form>
    <aside class="kanan" aria-label="Ringkasan bayaran">
      <div class="kad ringkasan">
        <div class="jumlah" style="border:0;padding:0">
          <div class="baris"><span class="redup">${rm(k.seorang)} × ${bil} orang</span><span class="num">${rm(k.pakej)}</span></div>
          ${k.insurans ? `<div class="baris"><span class="redup">${esc(JT.insurans.nama)} × ${k.nIns}</span><span class="num">${rm(k.insurans)}</span></div>` : ''}
          ${barisJumlah('lawatan', k.pakej, bil, k.jumlah)}
        </div>
        ${barisVoucher('lawatan', k.pakej, bil)}
        <div class="baris-bayar-kini"><span>Bayar sekarang<br><span class="kecil redup">Deposit ${rm(k.deposit)}${k.insurans ? ` + insurans ${rm(k.insurans)}` : ''}</span></span><b class="num" style="font-size:26px">${rm(k.bayar)}</b></div>
        ${modEjen() ? `<button class="btn penuh" type="submit" form="borang-tl" name="cara" value="invois" data-hantar-tl>${ic('resit')}Buat invois dan pautan bayaran</button>
        <span class="kecil redup">Invois dengan pautan dan kod QR. Pelanggan bayar sendiri, atau terus di telefon ini.</span>`
        : `<button class="btn penuh" type="submit" form="borang-tl" name="cara" value="bayar" data-hantar-tl>Bayar ${rm(k.bayar)}</button>`}
        <a class="btn garis penuh" href="${wa(`Assalamualaikum Juara Travel. Saya nak tanya pakej pelancongan ${t.negara}: ${t.tajuk}, ${sel.label}.`)}" target="_blank" rel="noopener">Tanya melalui WhatsApp</a>
        <div class="langkah-mini">${[['dompet', 'Bayar deposit'], ['buku', 'Imbas pasport'], ['betul', 'Staf sahkan tempat']].map(([i, n], x) => `<span>${ic(i)}<b>${x + 1}</b> ${n}</span>`).join('')}</div>
      </div>
    </aside>
  </div>`;
}

/* ===== Video tempat: klip 6 saat tanpa audio daripada rakaman jemaah Juara ===== */
const VIDEO_TEMPAT = {
  'kaabah-malam': 'Masjidil Haram pada waktu malam', 'kaabah-siang': 'Masjidil Haram', nabawi: 'Masjid Nabawi',
  quba: 'Masjid Quba', 'quba-jemaah': 'Jemaah Juara di Masjid Quba', uhud: 'Jemaah Juara di Jabal Uhud',
  tren: 'Stesen kereta api Haramain', 'jabal-rahmah': 'Jabal Rahmah, Arafah', 'ladang-kurma': 'Ladang kurma, Madinah', klia: 'Berlepas dari KLIA'
};
// Video bila ada, jika tiada gambar. Video main sendiri bila kelihatan di skrin, senyap dan berulang.
function media(vid, gbr, alt, kelas = 'r169') {
  if (vid && VIDEO_TEMPAT[vid]) return `<div class="gb ${kelas} gb-video"><video muted loop playsinline preload="none" poster="gambar/VID/${vid}.jpg" data-auto aria-label="${esc(alt || VIDEO_TEMPAT[vid])}"><source src="video/tempat/${vid}.mp4" type="video/mp4"></video></div>`;
  return gbr ? gb(gbr, '', kelas, alt) : '';
}
const heroMedia = vid => `<video class="hero-media" muted loop playsinline preload="none" poster="gambar/VID/${vid}.jpg" data-auto aria-hidden="true"><source src="video/tempat/${vid}.mp4" type="video/mp4"></video>`;
// Jimat data: pengguna yang minta kurang animasi atau mod jimat data hanya nampak poster
const kurangGerak = () => !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (navigator.connection && navigator.connection.saveData));
let PEMERHATI = null;
function aturVideo() {
  if (PEMERHATI) PEMERHATI.disconnect();
  const vids = document.querySelectorAll('video[data-auto]');
  if (!vids.length || kurangGerak()) return;
  if (!('IntersectionObserver' in window)) { vids.forEach(v => v.play().catch(() => {})); return; }
  PEMERHATI = PEMERHATI || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.35 });
  vids.forEach(v => PEMERHATI.observe(v));
}
// Pilihan bilik sebagai kad harga yang boleh disentuh
const pilihBilik = (id, bilikAda, sel, bk) => `<div class="bilik-pilih" role="radiogroup" aria-label="Pilih bilik">${bilikAda.map(([k, n, o]) => { const on = !!bk && bk[0] === k; return `<button type="button" role="radio" aria-checked="${on}" class="bilik${on ? ' dipilih' : ''}" data-aksi="pilih-bilik" data-id="${esc(id)}" data-nilai="${k}"><span class="bilik-nama">${n}</span><span class="bilik-kecil">${o} orang sebilik</span><b class="num">${rm(sel.bilik[k])}</b><span class="bilik-kecil">seorang</span></button>`; }).join('')}</div>`;
const panel = (tajuk, isi, pautan = '', kelas = '') => `<section class="panel ${kelas}">${tajuk ? `<div class="panel-kepala"><h2>${tajuk}</h2>${pautan}</div>` : ''}${isi}</section>`;
const pilihBulan = f => `<label class="medan">Bulan berlepas<select class="input" data-f="bulan"><option value="">Semua bulan</option>${senaraiBulan().map(b => `<option value="${b}"${f.bulan === b ? ' selected' : ''}>${fBulan(b)}</option>`).join('')}</select></label>`;

/* ===== Utama ===== */
const TEMPAT_UTAMA = [['kaabah-siang', 'Masjidil Haram', 'Makkah'], ['nabawi', 'Masjid Nabawi', 'Madinah'], ['quba', 'Masjid Quba', 'Madinah'], ['uhud', 'Jabal Uhud', 'Madinah'], ['jabal-rahmah', 'Jabal Rahmah', 'Arafah'], ['ladang-kurma', 'Ladang kurma', 'Madinah'], ['tren', 'Tren Haramain', 'Madinah ke Makkah']];
// DIY Trip, dan badal di halaman utama
function panelOtaUtama() {
  const K = (typeof KATALOG !== 'undefined' && KATALOG.badal) || [];
  const jubin = [['#/rancang', 'JR-kaabah-malam', 'Tempah sendiri', 'DIY Trip', 'Hotel, flight, transport'], ...K.map(k => ['#/badal', k.id === 'haji' ? 'HJ-tawaf' : 'JR-kaabah-siang', 'Badal', k.nama, 'Dari ' + rm(k.harga) + (k.contoh ? ', harga contoh' : '')])];
  const pintas = [['hotel', 'Hotel', 'katil'], ['tiket', 'Flight', 'pesawat'], ['transport', 'Transport', 'bas'], ['visa', 'Visa', 'fail']];
  return panel('Umrah cara anda', `<nav class="ota-pintas" aria-label="DIY Trip">${pintas.map(([k, n, i]) => `<a href="#/rancang/${k}">${ic(i)}<span>${n}</span></a>`).join('')}</nav><div class="rel">${jubin.map(([h, g, kecil, t, sub]) => `<a class="kad-foto" href="${h}"${h === '#/badal' ? ` data-aksi="badal-jenis" data-nilai="${/Haji/.test(t) ? 'haji' : 'umrah'}"` : ''}>${gb(g, '', '', t)}<span class="kf-teks"><span class="kf-kecil">${kecil}</span><b>${t}</b><span>${sub}</span></span></a>`).join('')}</div>`, '<a href="#/rancang">DIY Trip</a>');
}
function vUtama() {
  if (!S.data) return S.ralat ? kosong('IL-09', 'Ralat sistem', 'Tidak dapat memuat pakej', esc(S.ralat), `<button class="btn" type="button" data-aksi="muat-semula">Cuba lagi</button>`) : rangka(1, 320) + rangka(2, 180);
  if (!S.lawatan && !S.lawatanRalat) muatLawatan();
  const f = S.f;
  const kat = senaraiKat().filter(k => k !== 'Semua' && k !== 'Cuti sekolah').map(k => {
    const ps = pakejAktif().filter(p => p.kat === k);
    return { k, min: Math.min(...ps.flatMap(p => p.tarikh.map(t => t.harga))), kod: kodPakej(ps[0])[0], bil: ps.length };
  });
  const tours = (S.lawatan || []).filter(t => t.tarikhAda && t.gambar.length);
  const pilihTour = [...tours.filter(t => t.domestik).slice(0, 1), ...tours.filter(t => !t.domestik)].slice(0, 8);
  return `
  <nav class="tab-kat" aria-label="Kategori">${[['pakej', 'Umrah', 'rumah'], ['rancang', 'DIY Trip', 'pesawat'], ['haji', 'Haji', 'ihram'], ['badal', 'Badal', 'hati'], ['lawatan', 'Percutian', 'kapal'], ['kursus', 'Kursus', 'kalendar'], ['kedai', 'JShop', 'troli'], ['panduan', 'Panduan', 'buku'], ['voucher', 'Voucher', 'tiket']].map(([k, n, i]) => `<a href="#/${k}">${ic(i)}<span>${n}</span></a>`).join('')}</nav>
  <form class="cari-pantas" data-borang="cari" aria-label="Cari pakej umrah">
    ${pilihBulan(f)}
    <label class="medan">Berapa orang?${pilihOrang('data-f="orang"', orangCari())}</label>
    <button class="btn" type="submit">${ic('cari')}Cari pakej</button>
  </form>
  ${kadAcara()}
  ${typeof gUntukAnda === 'function' ? gUntukAnda() : ''}
  ${typeof panelPromosi === 'function' ? panelPromosi() : ''}
  ${jalurVoucher()}
  ${panel('Pakej umrah', `<div class="rel">${kat.map(x => `<a class="kad-foto" href="#/pakej" data-aksi="kat" data-nilai="${esc(x.k)}">${gb(x.kod, '', '', x.k)}<span class="kf-teks"><span class="kf-kecil">${x.bil} pakej</span><b>${esc(x.k)}</b><span>Dari ${rm(x.min)}</span></span></a>`).join('')}${jubinLagi(kat.length, '#/pakej', 'Semua pakej umrah', `${pakejAktif().length} pakej, tarikh dan harga terkini`)}</div>`, `<a href="#/pakej">Semua</a>`)}
  ${panelTempahSendiri()}
  ${panelTempat()}
  ${typeof HAJI !== 'undefined' ? panel(`Haji ${HAJI.musim}`, `<p class="kecil redup" style="margin:-6px 0 0">Belum pasti giliran haji anda? <a href="#/haji" style="font-weight:600">Semak bersama konsultan haji Juara</a>.</p><div class="rel">${HAJI.pakej.map(h => `<a class="kad-foto" href="#/haji/${esc(h.id)}">${gb(h.gambar, '', '', h.nama)}<span class="kf-teks"><span class="kf-kecil">${esc(h.lencana)}</span><b>${esc(h.nama)}</b><span>Dari ${rm(hajiMin(h))}</span></span></a>`).join('')}</div>`, `<a href="#/haji">Semua</a>`) : ''}
  ${panel('Percutian bersama Juara', pilihTour.length ? `<div class="rel">${pilihTour.map(t => `<a class="kad-foto" href="#/lawatan/${esc(t.id)}">${gbUrl(t.gambar[0], t.tajuk, '')}<span class="kf-teks"><span class="kf-kecil">${esc(t.negara)}</span><b>${esc(t.tajuk)}</b><span>Dari ${rm(t.hargaMin)}</span></span></a>`).join('')}${jubinLagi(pilihTour.length, '#/lawatan', 'Semua pakej percutian', 'Dalam dan luar negara bersama Juara')}</div>`
    : S.lawatanRalat ? `<a class="btn garis" href="#/lawatan">Lihat pakej pelancongan</a>` : `<div class="rel">${rangka(3, 260)}</div>`, `<a href="#/lawatan">Semua</a>`)}
  <a class="promo-kursus" href="#/kursus">
    ${gb('JR-ziarah-makkah', '', '', 'Kursus umrah bersama Juara')}
    <span class="pk-teks"><span class="kf-kecil">Terbuka kepada semua</span><b>Kursus umrah percuma</b><span>Belajar cara buat umrah sebelum berangkat. Ada sesi di negeri anda.</span><span class="btn putih kecil">Lihat jadual ${ic('kanan')}</span></span>
  </a>
  ${panelCerita()}
  ${panelKedai()}
  <section class="panel jemaah-juara">
    <figure class="jj-utama">${gb('JR-melambai', '', '', 'Jemaah Juara melambai ke kamera')}</figure>
    <div class="stack" style="gap:12px">
      <img src="gambar/BR/25-tahun.webp" alt="25 tahun berpengalaman" class="lencana-25" width="200">
      <h2>Bersama jemaah Juara</h2>
      <p class="redup">Petugas Juara ada bersama anda dari kaunter KLIA sampai pulang. Setiap kumpulan ada mutawwif sendiri sepanjang di Tanah Suci.</p>
      <a class="btn garis" href="#/cawangan" style="align-self:flex-start">${ic('pin')}Cari cawangan terdekat</a>
    </div>
  </section>`;
}

/* ===== Senarai pakej ===== */
function vPakej() {
  if (!S.data) return S.ralat ? kosong('IL-09', 'Ralat sistem', 'Tidak dapat memuat pakej', esc(S.ralat), `<button class="btn" type="button" data-aksi="muat-semula">Cuba lagi</button>`) : rangka(1, 160) + rangka(3, 380);
  const f = S.f, hasil = tapis(f), n = orangCari();
  return `
  <div class="stack" style="gap:4px"><h1>Pakej umrah</h1><p class="kecil redup">${esc(sumberTeks())}</p></div>
  <section class="panel penapis" aria-label="Tapis pakej">
    <div class="penapis-grid">
      ${pilihBulan(f)}
      <label class="medan">Jenis pakej<select class="input" data-f="kat">${senaraiKat().map(k => `<option value="${esc(k)}"${f.kat === k ? ' selected' : ''}>${k === 'Semua' ? 'Semua jenis' : esc(k)}</option>`).join('')}</select></label>
      <label class="medan">Berapa orang?${pilihOrang('data-f="orang"', n)}</label>
      <label class="medan">Bajet seorang<select class="input" data-f="bajet">${BAJET.map(([v, nm]) => `<option value="${v}"${f.bajet === v ? ' selected' : ''}>${nm}</option>`).join('')}</select></label>
    </div>
    <div class="penapis-bawah">
      <label class="suis"><input type="checkbox" data-aksi="seat"${f.seat ? ' checked' : ''}><span>${n > 1 ? `Hanya tarikh yang muat ${n} orang` : 'Hanya tarikh yang ada tempat'}</span></label>
      <b class="kecil">${bilTarikh(hasil)} tarikh · ${hasil.length} pakej</b>
    </div>
  </section>
  ${hasil.length ? `<div class="grid-pakej">${hasil.map(kadPakej).join('')}</div>` : vTiada(f)}`;
}

// Carian kosong: tunjuk tarikh sebenar yang paling hampir, bukan sekadar mesej
function vTiada(f) {
  const n = orangCari(), muat = t => !f.seat || t.k >= n, ada = t => t.k > 0;
  const semua = pakejAktif().flatMap(p => p.tarikh.map(t => ({ p, t }))).filter(x => ada(x.t));
  const dipakai = new Set();
  const ambil = (L, maks = 3) => { const out = []; for (const x of L) { const k = x.p.id + x.t.d; if (dipakai.has(k)) continue; dipakai.add(k); out.push(x); if (out.length >= maks) break; } return out; };
  const ikutHarga = (a, b) => a.t.harga - b.t.harga || a.t.d.localeCompare(b.t.d), ikutTkh = (a, b) => a.t.d.localeCompare(b.t.d) || a.t.harga - b.t.harga;
  const katSama = x => f.kat === 'Cuti sekolah' ? x.t.cuti : x.p.kat === f.kat;
  const kumpulan = [];
  if (f.bulan) {
    const L = semua.filter(x => x.t.d.slice(0, 7) === f.bulan && muat(x.t)).sort(ikutHarga);
    if (L.length) kumpulan.push({ tajuk: `Pakej lain pada ${fBulan(f.bulan)}`, nota: `Bermula ${rm(L[0].t.harga)} seorang`, L: ambil(L) });
  }
  if (f.bajet) {
    const L = semua.filter(x => x.t.harga <= +f.bajet && muat(x.t)).sort(ikutTkh);
    if (L.length) kumpulan.push({ tajuk: `Dalam bajet ${rm(+f.bajet)}`, nota: 'Tarikh paling awal', L: ambil(L) });
  }
  if (f.kat !== 'Semua') {
    const L = semua.filter(x => katSama(x) && muat(x.t)).sort(ikutTkh);
    if (L.length) kumpulan.push({ tajuk: `${f.kat}, bulan lain`, nota: 'Tarikh paling awal', L: ambil(L) });
  }
  if (n > 1 && f.seat) {
    const L = semua.filter(x => (!f.bulan || x.t.d.slice(0, 7) === f.bulan) && x.t.k < n).sort(ikutTkh);
    if (L.length) kumpulan.push({ tajuk: `Tempat kurang daripada ${n}`, nota: 'Keluarga boleh dibahagi ke kumpulan sebelah', L: ambil(L, 2) });
  }
  if (!kumpulan.some(k => k.L.length)) { const L = semua.filter(x => muat(x.t)).sort(ikutTkh); kumpulan.push({ tajuk: 'Tarikh paling awal', nota: '', L: ambil(L) }); }
  const syarat = [f.kat !== 'Semua' && f.kat, f.bajet && 'bawah ' + rm(+f.bajet), f.bulan && 'pada ' + fBulan(f.bulan), n > 1 && f.seat && `untuk ${n} orang`].filter(Boolean);
  const tapisan = [f.bulan && [fBulan(f.bulan), 'bulan-lain'], f.kat !== 'Semua' && [f.kat, 'kat-semua'], f.bajet && ['Bawah ' + rm(+f.bajet), 'buang-bajet'], n > 1 && f.seat && [`Muat ${n} orang`, 'seat']].filter(Boolean);
  const barisAlt = ({ p, t }) => { const [kod] = kodPakej(p), [s, c] = seatTeks(t.k); return `<a class="alt" href="#/pakej/${esc(p.id)}" data-aksi="pilih-dari-senarai" data-id="${esc(p.id)}" data-kod="${esc(t.kod)}">${gb(kod, '', 'alt-gb', p.nama)}<span class="alt-isi"><span class="kecil redup">${fHari(t.d)}, ${fTkh(t.d, 1)}</span><b>${esc(p.nama)}</b><span class="kecil ${c}">${s}</span></span><span class="alt-harga"><b class="num">${rm(t.harga)}</b><span class="kecil redup">seorang</span></span></a>`; };
  return `
  <section class="panel tiada" aria-live="polite">
    <div class="tiada-kepala"><span class="tiada-ikon">${ic('cari')}</span><div><h2>Tiada pakej ${esc(syarat.join(' ') || 'yang sepadan')}</h2><p class="kecil redup" style="margin:0">Ini tarikh sebenar yang paling hampir dengan carian anda.</p></div></div>
    ${tapisan.length ? `<div class="tapisan"><span class="kecil redup">Buang tapisan:</span>${tapisan.map(([t, a]) => `<button type="button" class="tapis-x" data-aksi="${a}">${esc(t)}${ic('tutup')}</button>`).join('')}</div>` : ''}
    ${kumpulan.filter(k => k.L.length).map(k => `<div class="alt-kumpulan"><div class="alt-kepala"><b>${esc(k.tajuk)}</b>${k.nota ? `<span class="kecil redup">${esc(k.nota)}</span>` : ''}</div><div class="alt-senarai">${k.L.map(barisAlt).join('')}</div></div>`).join('')}
    <div class="tiada-kaki"><span>Tak jumpa yang sesuai? Staf Juara boleh cadangkan tarikh untuk keluarga anda.</span><a class="btn garis kecil" href="${wa(`Assalamualaikum Juara Travel. Saya cari pakej umrah untuk ${n} orang${f.bulan ? ' pada ' + fBulan(f.bulan) : ''}${f.bajet ? ', bajet ' + rm(+f.bajet) + ' seorang' : ''}.`)}" target="_blank" rel="noopener">${ic('telefon')}WhatsApp Juara</a></div>
  </section>`;
}

/* ===== Butiran pakej: hero video, tarikh dropdown, laluan perjalanan bervideo ===== */
/* ===== Itinerari hari demi hari =====
   Jadual contoh dijana dari pakej (tempoh, laluan penerbangan, hotel, Taif, Badar, tren, Turki).
   Masa ditulis ikut waktu (Subuh, Pagi, Petang) sahaja kerana jam sebenar ikut jadual kumpulan. */
const MAKAN3 = 'Sarapan, makan tengah hari dan makan malam';
function janaItinerari(p, sel) {
  const n = (p.nama || '').toLowerCase(), N = Math.max(7, parseInt(p.hari, 10) || 12);
  const makkahDulu = /^\s*JED/i.test(sel.laluan || ''), pulangJed = /ke JED\s*$/i.test(sel.laluan || '') || !sel.laluan;
  const taif = /taif/.test(n), bermalamTaif = /malam di taif|bermalam/.test(n), badar = /badar/.test(n), tren = /train|tren/.test(n), turki = /turki|istanbul/.test(((p.kat || '') + ' ' + n).toLowerCase());
  const mk = (sel.makkah && sel.makkah.nama) || 'Hotel di Makkah', md = (sel.madinah && sel.madinah.nama) || 'Hotel di Madinah';
  const syk = sel.syarikat || 'Penerbangan';
  const hTurki = turki ? 3 : 0, baki = Math.max(4, N - 3 - hTurki);
  const hMd = Math.max(2, Math.round(baki * 0.42)), hMk = Math.max(2, baki - hMd);
  const MD = [
    { tajuk: 'Masjid Nabawi dan Raudhah', ringkas: 'Hari penuh pertama di Madinah. Solat berjemaah di Masjid Nabawi dan ziarah Raudhah ikut giliran permit Nusuk.', gambar: 'IT-03', akt: [['Subuh', 'IT-03', 'Subuh berjemaah', 'Berkumpul di lobi hotel sebelum Subuh'], ['Pagi', 'IT-04', 'Taklimat adab di Masjid Nabawi', 'Bersama mutawwif kumpulan'], ['Malam', 'IT-04', 'Ziarah Raudhah', 'Ikut giliran permit Nusuk, lelaki dan wanita berasingan']] },
    { tajuk: 'Ziarah luar Madinah', ringkas: 'Lawatan ke tempat bersejarah di sekitar Madinah dengan bas bersama mutawwif.', gambar: 'IT-05', akt: [['Pagi', 'IT-05', 'Masjid Quba', 'Solat sunat dua rakaat, pahala seperti umrah'], ['Pagi', 'IT-06', 'Jabal Uhud dan Makam Syuhada', 'Imbas kisah Perang Uhud'], ['Tengah hari', 'IT-08', 'Ladang kurma', 'Masa membeli kurma dan buah tangan']] },
    { tajuk: 'Ziarah dalam Madinah', ringkas: 'Ziarah masjid bersejarah dalam kota dan kuliah sirah bersama mutawwif.', gambar: 'IT-07', akt: [['Pagi', 'IT-07', 'Masjid Qiblatain', 'Masjid dua kiblat'], ['Petang', 'JR-madinah-poster', 'Kuliah sirah Nabi', 'Di hotel bersama mutawwif'], ['Malam', 'IT-03', 'Ibadah di Masjid Nabawi', 'Masa bebas untuk beribadah']] },
    { tajuk: 'Ibadah di Masjid Nabawi', ringkas: 'Hari bebas untuk memperbanyak ibadah di Masjid Nabawi.', gambar: 'JR-nabawi-payung', akt: [['Subuh', 'IT-03', 'Subuh berjemaah', 'Masjid Nabawi'], ['Pagi', 'JR-nabawi-payung', 'Masa bebas', 'Beribadah atau berehat'], ['Malam', 'IT-04', 'Ziarah makam Rasulullah', 'Selepas Isyak, ikut keadaan']] }
  ];
  const MK = [
    { tajuk: 'Ziarah luar Makkah', ringkas: "Lawatan ke tempat bersejarah di sekitar Makkah dan niat umrah kedua dari Ji'ranah.", gambar: 'IT-11', akt: [['Pagi', 'IT-22', 'Jabal Thawr', 'Gua tempat Rasulullah berlindung semasa hijrah'], ['Pagi', 'IT-11', 'Padang Arafah dan Jabal Rahmah', 'Tempat wukuf jemaah haji'], ['Pagi', 'IT-12', 'Mina dan Muzdalifah', 'Dilihat dari dalam bas'], ['Tengah hari', 'JR-ziarah-makkah', "Miqat Ji'ranah", 'Niat umrah kedua, kemudian tawaf dan saie']] },
    taif && { tajuk: bermalamTaif ? 'Ke Taif dan bermalam' : 'Ziarah Taif', ringkas: 'Perjalanan ke Taif, bandar tanah tinggi yang sejuk, melalui jalan pergunungan Al Hada.', gambar: 'IT-21', akt: [['Pagi', 'IT-21', 'Jalan pergunungan Al Hada', 'Pemandangan dari atas bukit'], ['Tengah hari', 'IT-15', 'Bandar Taif dan ladang ros', 'Ikut musim'], ['Petang', 'IT-02', 'Miqat Qarnul Manazil', 'Niat umrah, kemudian pulang ke Makkah']], tidur: bermalamTaif ? 'Hotel di Taif' : '' },
    { tajuk: "Umrah sunat dari Tan'im", ringkas: "Niat umrah sunat di Masjid Tan'im (Masjid Aisyah) dan melihat Jabal Nur.", gambar: 'IT-14', akt: [['Pagi', 'IT-13', 'Jabal Nur, Gua Hira', 'Dilihat dari kaki bukit'], ['Pagi', 'IT-14', "Masjid Tan'im", 'Niat umrah sunat'], ['Tengah hari', 'IT-09', 'Tawaf dan saie', 'Bersama mutawwif']] },
    { tajuk: 'Ibadah di Masjidil Haram', ringkas: 'Hari bebas untuk tawaf sunat dan beribadah di Masjidil Haram.', gambar: 'JR-kaabah-malam', akt: [['Subuh', 'JR-kaabah-siang', 'Subuh berjemaah', 'Masjidil Haram'], ['Pagi', 'JR-ziarah-makkah', 'Kuliah agama', 'Di hotel bersama mutawwif'], ['Malam', 'JR-kaabah-malam', 'Tawaf sunat', 'Masa bebas']] }
  ].filter(Boolean);
  const isi = (L, k) => Array.from({ length: k }, (_, i) => ({ ...(L[i] || L[L.length - 1]) }));
  const blokMd = isi(MD, hMd).map(d => ({ ...d, tempat: 'Madinah', tidur: d.tidur || md, makan: MAKAN3 }));
  const blokMk = isi(MK, hMk).map(d => ({ ...d, tempat: d.gambar === 'IT-21' ? 'Taif' : 'Makkah', tidur: d.tidur || mk, makan: MAKAN3 }));
  const D = [];
  if (makkahDulu) D.push({ tempat: 'Kuala Lumpur ke Makkah', tajuk: 'Berlepas ke Jeddah', ringkas: 'Berkumpul di kaunter Juara KLIA dan terbang ke Jeddah, kemudian bas ke Makkah untuk umrah pertama.', gambar: 'IT-01', akt: [['Pagi', 'IT-01', 'Berkumpul di KLIA', 'Kaunter Juara. Bawa pasport, pakai ihram sebelum naik pesawat'], ['Tengah hari', 'IT-19', 'Penerbangan ke Jeddah', `${syk} · lebih kurang 9 jam. Niat ihram sebelum miqat`], ['Malam', 'IT-09', 'Umrah pertama', 'Tawaf, saie dan tahallul bersama mutawwif']], tidur: mk, makan: 'Dalam penerbangan dan makan malam' });
  else D.push({ tempat: 'Kuala Lumpur ke Madinah', tajuk: 'Berlepas ke Madinah', ringkas: 'Berkumpul di kaunter Juara KLIA dan terbang ke Madinah, kemudian daftar masuk hotel.', gambar: 'IT-01', akt: [['Pagi', 'IT-01', 'Berkumpul di KLIA', 'Kaunter Juara. Bawa pasport'], ['Tengah hari', 'IT-19', 'Penerbangan ke Madinah', `${syk} · lebih kurang 9 jam`], ['Malam', 'HT-madinah-1', 'Daftar masuk hotel', md]], tidur: md, makan: 'Dalam penerbangan dan makan malam' });
  const pindahKeMakkah = () => tren
    ? { tempat: 'Madinah ke Makkah', tajuk: 'Tren laju Haramain ke Makkah', ringkas: 'Pakai ihram di hotel. Perjalanan dengan tren laju Haramain, kemudian umrah di Makkah.', gambar: 'IT-23', akt: [['Pagi', 'IT-23', 'Stesen Haramain Madinah', 'Pakai ihram sebelum bertolak'], ['Pagi', 'JR-tren', 'Tren ke Makkah', 'Niat ihram ketika melalui miqat'], ['Malam', 'IT-09', 'Umrah', 'Tawaf, saie dan tahallul bersama mutawwif']], tidur: mk, makan: MAKAN3 }
    : { tempat: 'Madinah ke Makkah', tajuk: badar ? 'Ziarah Badar dan ke Makkah' : 'Bertolak ke Makkah', ringkas: `Bas ke Makkah${badar ? ', singgah di Badar' : ''}. Niat ihram di Bir Ali, kemudian umrah setiba di Makkah.`, gambar: badar ? 'IT-16' : 'IT-02', akt: [['Pagi', 'IT-02', 'Miqat Bir Ali', 'Solat sunat ihram dan niat umrah'], badar && ['Tengah hari', 'IT-16', 'Ziarah Badar', 'Tapak Perang Badar'], ['Malam', 'IT-09', 'Umrah', 'Tawaf, saie dan tahallul bersama mutawwif']].filter(Boolean), tidur: mk, makan: MAKAN3 };
  const pindahKeMadinah = () => ({ tempat: 'Makkah ke Madinah', tajuk: tren ? 'Tren laju Haramain ke Madinah' : badar ? 'Ziarah Badar dan ke Madinah' : 'Bertolak ke Madinah', ringkas: `Tawaf wida' sebelum meninggalkan Makkah, kemudian ${tren ? 'tren' : 'bas'} ke Madinah.`, gambar: tren ? 'IT-18' : badar ? 'IT-16' : 'JR-nabawi-payung', akt: [['Pagi', 'IT-09p', "Tawaf wida'", 'Tawaf selamat tinggal'], tren ? ['Tengah hari', 'JR-tren', 'Tren ke Madinah', 'Tren laju Haramain'] : badar ? ['Tengah hari', 'IT-16', 'Ziarah Badar', 'Tapak Perang Badar'] : ['Tengah hari', 'JR-nabawi-payung', 'Perjalanan bas', 'Bersama petugas Juara'], ['Malam', 'HT-madinah-1', 'Daftar masuk hotel', md]], tidur: md, makan: MAKAN3 });
  if (makkahDulu) { D.push(...blokMk, pindahKeMadinah(), ...blokMd); }
  else { D.push(...blokMd, pindahKeMakkah(), ...blokMk); }
  if (turki) D.push(
    { tempat: 'Ke Istanbul', tajuk: 'Terbang ke Istanbul', ringkas: 'Penerbangan dari Arab Saudi ke Istanbul dan daftar masuk hotel.', gambar: 'IT-20', akt: [['Pagi', 'IT-19', 'Penerbangan ke Istanbul', 'Lebih kurang 4 jam'], ['Malam', 'IT-20', 'Daftar masuk hotel', 'Istanbul']], tidur: 'Hotel di Istanbul', makan: MAKAN3 },
    { tempat: 'Istanbul', tajuk: 'Ziarah Istanbul', ringkas: 'Ziarah masjid dan tempat bersejarah di Istanbul.', gambar: 'IT-20', akt: [['Pagi', 'IT-20', 'Masjid Biru dan Hagia Sophia', 'Kawasan Sultanahmet'], ['Petang', 'IT-20', 'Selat Bosphorus', 'Ikut jadual kumpulan']], tidur: 'Hotel di Istanbul', makan: MAKAN3 },
    { tempat: 'Istanbul', tajuk: 'Masa bebas di Istanbul', ringkas: 'Masa bebas dan membeli-belah sebelum pulang.', gambar: 'IT-20', akt: [['Pagi', 'IT-20', 'Grand Bazaar', 'Masa membeli-belah']], tidur: 'Hotel di Istanbul', makan: MAKAN3 });
  const dariMd = !turki && !pulangJed;
  D.push({ tempat: 'Pulang ke Malaysia', tajuk: 'Pulang ke tanah air', ringkas: turki ? 'Penerbangan pulang dari Istanbul ke Kuala Lumpur.' : dariMd ? "Ziarah wida' di Masjid Nabawi, kemudian ke lapangan terbang Madinah untuk pulang." : "Tawaf wida', kemudian bas ke Jeddah untuk penerbangan pulang.", gambar: turki ? 'IT-19' : dariMd ? 'IT-03' : 'IT-17',
    akt: (turki ? [['Pagi', 'IT-19', 'Penerbangan pulang', 'Istanbul ke Kuala Lumpur']] : dariMd ? [['Pagi', 'IT-04', "Ziarah wida'", 'Masjid Nabawi'], ['Petang', 'IT-19', 'Penerbangan pulang', 'Madinah ke Kuala Lumpur']] : [['Pagi', 'IT-09p', "Tawaf wida'", 'Masjidil Haram'], ['Tengah hari', 'IT-17', 'Ke Jeddah', 'Singgah di Masjid Terapung jika masa mengizinkan'], ['Malam', 'IT-19', 'Penerbangan pulang', 'Jeddah ke Kuala Lumpur']]).concat([['Tiba', 'IT-01', 'Tiba di KLIA', 'Petugas Juara bantu urusan bagasi']]), tidur: '', makan: 'Sarapan dan dalam penerbangan' });
  // Laraskan bilangan hari dengan tempoh pakej
  while (D.length > N) { const i = D.findIndex((d, j) => j > 0 && /^Ibadah di/.test(d.tajuk)); D.splice(i > 0 ? i : D.length - 2, 1); }
  while (D.length < N) { const i = D.findIndex(d => /^Pulang ke tanah/.test(d.tajuk)); D.splice(i, 0, { ...MK[MK.length - 1], tempat: 'Makkah', tidur: mk, makan: MAKAN3 }); }
  const out = D.map((d, i) => ({ ...d, no: i + 1, tarikh: sel.d ? tambahHari(sel.d, i) : '' }));
  out.malam = parseInt(String(p.hari || '').split(/hari/i)[1], 10) || 0;
  return out;
}
function lukisItinerari(D, buka = 2) {
  const kota = [];
  D.slice(0, -1).forEach(d => {
    const k = /Istanbul/.test(d.tempat) ? 'Istanbul' : /Taif/.test(d.tempat) || /ke Makkah$|^Makkah/.test(d.tempat) ? 'Makkah' : /ke Madinah$|^Madinah/.test(d.tempat) ? 'Madinah' : '';
    if (!k) return; const x = kota[kota.length - 1]; if (x && x[0] === k) x[1]++; else kota.push([k, 1]);
  });
  // Malam terakhir biasanya dalam penerbangan pulang: ikut bilangan malam pakej
  let lebih = kota.reduce((a, x) => a + x[1], 0) - (D.malam || 99);
  for (let i = kota.length - 1; i >= 0 && lebih > 0; i--) { const t = Math.min(lebih, kota[i][1] - 1); kota[i][1] -= t; lebih -= t; }
  return `<div class="itin-laluan">${['Kuala Lumpur', ...kota.map(([k, m]) => `${k} <span class="redup">${m} malam</span>`), 'Kuala Lumpur'].map(x => `<span>${x}</span>`).join(ic('kanan'))}</div>
  <div class="itin">${D.reduce((G, d) => { const x = G[G.length - 1]; if (x && /^Ibadah di/.test(d.tajuk) && x.tajuk === d.tajuk) x.akhir = d; else G.push({ ...d }); return G; }, []).map((d, i) => `
    <details class="itin-hari"${i < buka ? ' open' : ''}>
      <summary>
        <span class="itin-no"><span>Hari</span><b class="num">${d.no}${d.akhir ? `<small>hingga ${d.akhir.no}</small>` : ""}</b></span>
        <span class="itin-tajuk"><b>${esc(d.tajuk)}</b><span class="kecil redup">${d.tarikh ? (d.akhir ? `${fTkh(d.tarikh)} hingga ${fTkh(d.akhir.tarikh)} · ` : `${fHari(d.tarikh)}, ${fTkh(d.tarikh)} · `) : ''}${esc(d.tempat)}${d.akhir ? ` · ${d.akhir.no - d.no + 1} hari` : ''}</span></span>
        <span class="itin-panah">${ic('kanan')}</span>
      </summary>
      <div class="itin-isi">
        <figure class="itin-gambar">${gb(d.gambar, '', 'r169', LABEL_IT[d.gambar] || d.tajuk)}</figure>
        <div class="itin-teks">
          <p>${esc(d.ringkas)}</p>
          <ol class="itin-akt">${d.akt.map(([m, k, t, nt]) => `<li>${gb(k, '', 'r11', t)}<span><span class="itin-masa">${esc(m)}</span><b>${esc(t)}</b>${nt ? `<span class="kecil redup">${esc(nt)}</span>` : ''}</span></li>`).join('')}</ol>
          <div class="itin-meta">${d.tidur ? `<span>${ic('katil')}<span><span class="kecil redup">Penginapan</span><b>${esc(d.tidur)}</b></span></span>` : ''}${d.makan ? `<span>${ic('betul')}<span><span class="kecil redup">Makan</span><b>${esc(d.makan)}</b></span></span>` : ''}</div>
        </div>
      </div>
    </details>`).join('')}</div>`;
}

/* ===== Haji (pakej swasta 1448H, data dari haji.js) ===== */
const cariHaji = id => typeof HAJI !== 'undefined' && HAJI.pakej.find(x => x.id === id);
const hajiMin = h => Math.min(...h.harga.map(x => x[3]));
const MANASIK_GB = [[/tiba/i, 'IT-19'], [/arafah/i, 'IT-11'], [/muzdalifah/i, 'HJ-muzdalifah'], [/jamrat|jamarat/i, 'HJ-jamrah'], [/khemah|mina/i, 'HJ-mina'], [/tawaf/i, 'HJ-tawaf'], [/saie/i, 'IT-10'], [/aziziyah/i, 'HJ-mina-malam'], [/hotel|makkah|haram/i, 'IT-09p']];
const gbManasik = t => (MANASIK_GB.find(([r]) => r.test(t)) || [0, ''])[1];
const PERJALANAN_HAJI = [
  ['IT-19', 'Tiba di Tanah Suci', 'Penerbangan sewa khas ke Jeddah atau Madinah, tarikh ikut ketentuan TH.'],
  ['IT-03', 'Madinah', 'Solat di Masjid Nabawi, ziarah Raudhah dan tempat bersejarah.'],
  ['IT-09', 'Makkah', 'Umrah bersama pembimbing dan ibadah di Masjidil Haram sementara menunggu hari wukuf.'],
  ['HJ-mina', '8 Zulhijjah · Mina', 'Hari Tarwiyah. Jemaah bergerak ke khemah di Mina (ikut pakej).'],
  ['IT-11', '9 Zulhijjah · Arafah', 'Wukuf di Arafah, rukun haji yang paling utama.'],
  ['HJ-muzdalifah', 'Malam 10 Zulhijjah · Muzdalifah', 'Mabit atau murur dan mengutip batu untuk melontar.'],
  ['HJ-jamrah', '10 hingga 13 Zulhijjah · Jamrat', 'Melontar Jamrat Kubra, bercukur, kemudian mabit di Mina pada hari tasyrik.'],
  ['HJ-tawaf', 'Tawaf dan saie haji', 'Menyempurnakan rukun haji di Masjidil Haram, kemudian tawaf wida sebelum pulang.']
];
const hajiTutup = () => typeof HAJI !== 'undefined' && hariIni() > HAJI.tutup;
function kadHaji(h) {
  const hk = h.hotel.map(k => HAJI.hotel[k]).filter(x => x.kota === 'Makkah' || x.kota === 'Madinah');
  return `<article class="kad pk haji-kad">
    <a class="pk-gambar" href="#/haji/${esc(h.id)}" tabindex="-1" aria-hidden="true">${gb(h.gambar, '', 'r169', h.nama)}<span class="pk-lihat">Lihat butiran ${ic('kanan')}</span><span class="lencana pk-lencana haji-lencana">${esc(h.lencana)}</span></a>
    <div class="isi">
      <span class="kat">Haji ${esc(HAJI.musim)}</span>
      <a class="nama" href="#/haji/${esc(h.id)}">${esc(h.nama)}</a>
      <ul class="ciri">
        ${hk.map(x => `<li>${ic('katil')}<span>${esc(x.nama)} <span class="redup">· ${esc(x.kota)}, ${esc(x.jarak.replace(/ ke dataran.*/, ''))}</span></span></li>`).join('')}
        <li>${ic('kalendar')}<span>±40 hari <span class="redup">· penerbangan sewa khas</span></span></li>
      </ul>
      <div class="harga-bilik">${h.harga.map(([, n, , hr]) => `<span><span class="redup">${esc(n.replace('Bilik ber-', ''))} sebilik</span><b class="num">${rm(hr)}</b></span>`).join('')}</div>
      <div class="harga"><span><span class="kecil redup">Dari, seorang</span><br><b class="num">${rm(hajiMin(h))}</b></span></div>
      <div class="pk-butang">
        <a class="btn garis kecil" href="#/haji/${esc(h.id)}">Butiran</a>
        <a class="btn kecil" href="#/haji/${esc(h.id)}" data-aksi="haji-daftar">Daftar minat</a>
      </div>
    </div>
  </article>`;
}
const heroGambar = kod => `<img class="hero-media" src="${esc((JT.gambar && JT.gambar[kod]) || '')}" alt="" aria-hidden="true">`;
function vHaji() {
  if (typeof HAJI === 'undefined') return kosong('IL-09', 'Ralat', 'Data haji tidak dapat dimuat', 'Cuba muat semula halaman.', '');
  return `
  <section class="hero hero-pakej">
    ${heroGambar('HJ-tawaf')}
    <div class="hero-teks">
      <span class="hero-label">Haji ${esc(HAJI.musim)}</span>
      <h1>Tunaikan haji dengan selesa</h1>
      <p>Pakej swasta untuk jemaah yang menerima surat tawaran haji daripada Tabung Haji.</p>
    </div>
  </section>
  <div class="haji-fakta">
    <div>${ic('perisai')}<span><b>${esc(HAJI.lesen)}</b><span class="kecil redup">Lesen pengelola haji Tabung Haji</span></span></div>
    <div>${ic('kalendar')}<span><b>±40 hari</b><span class="kecil redup">Penerbangan sewa khas, makan 3 kali sehari</span></span></div>
    <div>${ic('dompet')}<span><b>Termasuk bayaran PJH ${rm(HAJI.pjh)}</b><span class="kecil redup">Didebit dari akaun Tabung Haji anda</span></span></div>
  </div>
  ${hajiTutup() ? `<p class="nota">${ic('info')}<span>Tarikh tutup pendaftaran pakej swasta ${esc(HAJI.musim)} ialah ${fTkh(HAJI.tutup, 1)}. Hantar maklumat anda, konsultan haji Juara akan semak kekosongan.</span></p>` : ''}
  ${panel('Pilih pakej haji', `<p class="kecil redup" style="margin:-6px 0 0">Harga seorang, ikut bilangan penghuni bilik. Semua pakej sah di bawah Tabung Haji.</p><div class="grid-pakej">${HAJI.pakej.map(kadHaji).join('')}</div>`)}
  ${panel('Perjalanan haji anda', `<ol class="haji-laluan">${PERJALANAN_HAJI.map(([g, t, d], i) => `<li><figure>${gb(g, '', 'r169', t)}<span class="haji-no num">${i + 1}</span></figure><b>${esc(t)}</b><span class="kecil redup">${esc(d)}</span></li>`).join('')}</ol>`)}
  ${panel('Dalam setiap pakej', `<ul class="senarai-semak">${HAJI.semua.map(x => `<li>${ic('betul')}<span>${esc(x)}</span></li>`).join('')}</ul>`)}
  ${panel('Perkhidmatan pilihan', `<p class="kecil redup" style="margin:-6px 0 0">Caj tambahan, boleh ditambah selepas mendaftar.</p><div class="haji-pilihan">${HAJI.pilihan.map(([n, d]) => `<div><b>${esc(n)}</b><span class="kecil redup">${esc(d)}</span></div>`).join('')}</div>`)}
  <a class="promo-kursus" href="#/haji/${esc(HAJI.pakej[2].id)}" data-aksi="haji-daftar">
    ${gb('HJ-mina-malam', '', '', 'Khemah Mina')}
    <span class="pk-teks"><span class="kf-kecil">Dah terima surat tawaran?</span><b>Bincang dengan konsultan haji Juara</b><span>Kami bantu pilih pakej ikut bajet dan keperluan anda.</span><span class="btn putih kecil">Daftar minat ${ic('kanan')}</span></span>
  </a>`;
}
function vHajiButiran(id) {
  const h = cariHaji(id);
  if (!h) return kosong('IL-07', 'Tiada', 'Pakej haji tidak dijumpai', 'Lihat senarai pakej haji.', `<a class="btn" href="#/haji">Pakej haji</a>`);
  if (S.hajiSiap === id) return `
    <div class="kad kosong">
      <span class="lencana hijau">${ic('betul')}Maklumat diterima</span>
      <h1 style="font-size:1.6rem">Terima kasih. Konsultan haji Juara akan hubungi anda.</h1>
      <p class="redup" style="max-width:460px">Kami akan semak kekosongan pakej ${esc(h.nama)} dan terangkan langkah seterusnya melalui WhatsApp atau panggilan telefon.</p>
      <a class="btn" href="${wa(`Assalamualaikum Juara Travel. Saya baru daftar minat pakej Haji ${HAJI.musim} ${h.nama}.`)}" target="_blank" rel="noopener">${ic('telefon')}WhatsApp konsultan</a>
      <a href="#/haji">Lihat pakej haji lain</a>
    </div>`;
  if (S.hajiLompat) { S.hajiLompat = false; setTimeout(() => { const f = document.querySelector('.id-daftar-haji'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); }
  const draf = S.draf || {};
  const hotel = h.hotel.map(k => HAJI.hotel[k]);
  return `
  <a href="#/haji" class="kecil" style="font-weight:600;display:inline-flex;align-items:center;gap:4px;margin-bottom:-14px">${ic('kembali')}Semua pakej haji</a>
  <section class="hero hero-pakej">
    ${heroGambar(h.gambar)}
    <div class="hero-teks">
      <span class="hero-label">Haji ${esc(HAJI.musim)} · ${esc(h.lencana)}</span>
      <h1>${esc(h.nama)}</h1>
      <p>±40 hari · penerbangan sewa khas · dari ${rm(hajiMin(h))} seorang</p>
    </div>
  </section>
  <div class="dua-lajur">
    <div class="kiri">
      ${panel('Sekilas pakej', `<ul class="senarai-semak">${h.ringkas.map(x => `<li>${ic('betul')}<span>${esc(x)}</span></li>`).join('')}</ul>`)}
      ${panel('Harga seorang', `<div class="bilik-pilih haji-harga">${h.harga.map(([kd, n, o, hr]) => `<div class="bilik"><span class="bilik-nama">${esc(n)}</span><span class="bilik-kecil">${o} orang sebilik · ${esc(kd)}</span><b class="num">${rm(hr)}</b><span class="bilik-kecil">seorang</span></div>`).join('')}</div>
        ${h.nota ? `<p class="kecil redup" style="margin:0">${esc(h.nota)}</p>` : ''}
        <p class="kecil redup" style="margin:0">Harga termasuk bayaran haji PJH ${rm(HAJI.pjh)} yang didebit dari akaun Tabung Haji anda.</p>`)}
      ${panel('Hotel dan khemah', `<div class="grid-pakej">${hotel.map(x => `<div class="kad hotel" style="overflow:hidden">${gb(x.gambar, '', 'r169', x.nama)}<div class="pad stack" style="gap:2px"><span class="kecil redup">${esc(x.kota)}${x.kelas ? ' · ' + esc(x.kelas) : ''}</span><b>${esc(x.nama)}</b><span class="kecil" style="color:var(--dakwat2)">${esc(x.jarak)}</span></div></div>`).join('')}</div><p class="kecil redup" style="margin:0">Gambar hiasan. Gambar sebenar hotel dalam poster rasmi di bawah.</p>`)}
      ${panel('Manasik haji pakej ini', `<ol class="manasik">${h.manasik.map((m, i) => { const g = gbManasik(m); return `<li><span class="titik">${i + 1}</span>${g ? gb(g, '', 'r11', m) : '<span class="manasik-kosong"></span>'}<span>${esc(m)}</span></li>`; }).join('')}</ol>`)}
      ${h.kelebihan.map(([t, L]) => panel(esc(t), `<ul class="senarai-semak dua">${L.map(x => `<li>${ic('betul')}<span>${esc(x)}</span></li>`).join('')}</ul>`)).join('')}
      ${panel('Poster rasmi', `<a href="${esc(h.poster)}" target="_blank" rel="noopener" class="poster-haji"><img src="${esc(h.poster)}" alt="Poster harga pakej haji ${esc(h.nama)}" loading="lazy"><span class="kecil">Tekan untuk besarkan</span></a>`)}
    </div>
    <aside class="kanan" aria-label="Daftar minat">
      <form class="kad ringkasan id-daftar-haji" id="daftar-haji" data-borang="haji" data-id="${esc(h.id)}" novalidate>
        <div><span class="kecil redup">Dari, seorang</span><br><b class="num" style="font-size:30px;line-height:1.1">${rm(hajiMin(h))}</b></div>
        <b>Daftar minat untuk pakej ini</b>
        <label class="medan">Nama penuh<input class="input" name="nama" autocomplete="name" required value="${esc(draf.nama || (S.user && S.user.displayName) || '')}"></label>
        <label class="medan">Nombor telefon (WhatsApp)<input class="input" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="012-345 6789" required value="${esc(draf.tel || '')}"></label>
        <label class="medan">Bilik<select class="input" name="bilik">${h.harga.map(([kd, n, , hr]) => `<option value="${esc(kd)}">${esc(n)} · ${rm(hr)}</option>`).join('')}</select></label>
        <label class="medan">Bilangan jemaah${pilihOrang('name="bil"', 1, 10)}</label>
        <label class="medan">Surat tawaran haji ${esc(HAJI.musim.split(' ')[0])}<select class="input" name="tawaran"><option value="">Pilih status</option><option>Sudah terima (giliran)</option><option>Sudah terima (selepas rayuan)</option><option>Belum terima</option></select></label>
        <label style="display:flex;gap:12px;align-items:flex-start;font-size:13px;color:var(--dakwat2)"><input type="checkbox" name="setuju" style="width:22px;height:22px;flex:none;accent-color:var(--merah);margin-top:1px"><span>Saya bersetuju maklumat ini digunakan oleh Juara Travel untuk menghubungi saya tentang pakej haji, mengikut Akta Perlindungan Data Peribadi 2010.</span></label>
        ${kotakEjen()}
        <p class="kecil redup" id="ralat-haji" role="alert" style="margin:0"></p>
        <button class="btn penuh" type="submit">Hantar maklumat</button>
        <a class="btn garis penuh" href="${wa(`Assalamualaikum Juara Travel. Saya nak tanya pakej Haji ${HAJI.musim} ${h.nama}.`)}" target="_blank" rel="noopener">${ic('telefon')}Tanya melalui WhatsApp</a>
        <span class="kecil redup">Tiada bayaran dalam apps untuk haji. Konsultan akan terangkan bayaran dan dokumen Tabung Haji.</span>
      </form>
    </aside>
  </div>
  <div class="bar-tempah">
    <span style="display:flex;flex-direction:column;flex:1"><span class="kecil redup">Dari, seorang</span><b class="num" style="font-size:20px">${rm(hajiMin(h))}</b></span>
    <a class="btn kecil" href="#/haji/${esc(h.id)}" data-aksi="lompat" data-nilai="daftar-haji">Daftar minat</a>
  </div>`;
}

/* ===== Pusat bantuan: panduan apps dan aduan terus ke HQ =====
   Panduan menjawab soalan biasa dari senarai di bawah (padanan kata kunci) dan membawa pengguna terus ke skrin
   yang berkaitan. Soalan yang tidak dapat dijawab dihantar ke HQ melalui borang aduan. */
const PANDUAN = [
  { t: 'Cara tempah pakej umrah', k: ['tempah', 'booking', 'book', 'daftar pakej', 'beli pakej', 'pakej umrah', 'cara tempah', 'nak pergi umrah'], j: ['Tekan Umrah di menu bawah dan pilih pakej.', 'Pilih tarikh berlepas dan jenis bilik.', 'Tekan Tempah, pilih bilangan jemaah dan isi maklumat pembayar.', 'Bayar deposit RM100 seorang. Staf Juara akan hubungi anda untuk sahkan tempat.'], p: ['#/pakej', 'Lihat pakej umrah'] },
  { t: 'Daftar ramai orang dalam satu tempahan', k: ['ramai', 'keluarga', 'jemaah lain', 'tambah jemaah', 'nama jemaah', 'isi nama', 'orang lain', 'mak', 'ayah', 'isteri', 'suami', 'anak', 'kumpulan'], j: ['Semasa tempah, pilih bilangan jemaah. Setiap jemaah ada baris sendiri.', 'Nama boleh diisi sekarang atau kemudian.', 'Takaful dan tiket tren ditanda untuk orang yang perlukannya sahaja.', 'Selepas bayar, imbas pasport setiap jemaah. Nama diisi automatik.'], p: ['#/pakej', 'Mula tempah'] },
  { t: 'Kaedah bayaran', k: ['bayar', 'bayaran', 'fpx', 'qr', 'duitnow', 'kad', 'online banking', 'maybank', 'cimb', 'transfer', 'payment'], j: ['Apps terima FPX (perbankan internet), DuitNow QR dan kad debit atau kredit.', 'Resit dipaparkan selepas bayar dan salinannya dihantar ke emel anda.'], p: ['#/sejarah', 'Lihat sejarah bayaran'] },
  { t: 'Semak baki bayaran', k: ['baki', 'berapa lagi', 'hutang', 'tunggakan', 'jadual bayaran', 'balance', 'bayar lagi', 'ansuran'], j: ['Log masuk, kemudian buka Akaun dan pilih Baki dan pecahan harga.', 'Baki dipaparkan selepas tempahan anda disahkan dalam sistem Juara.'], p: ['#/bayaran', 'Lihat baki'] },
  { t: 'Resit bayaran', k: ['resit', 'receipt', 'bukti bayar', 'invois', 'pdf'], j: ['Buka Akaun, kemudian Sejarah bayaran.', 'Tekan resit untuk lihat, simpan sebagai PDF atau hantar ke emel.'], p: ['#/sejarah', 'Buka sejarah bayaran'] },
  { t: 'Imbas pasport', k: ['pasport', 'passport', 'imbas', 'scan', 'kamera', 'camera', 'dokumen', 'muat naik', 'upload', 'gambar pasport', 'vaksin'], j: ['Buka Akaun, kemudian Dokumen umrah.', 'Tekan Imbas pasport dan halakan kamera ke muka surat berfoto.', 'Pastikan baris huruf di bahagian bawah pasport jelas. Nama, nombor dan tarikh luput dibaca automatik.', 'Kalau kamera tak boleh dibuka, tekan Galeri dan pilih gambar pasport.'], p: ['#/dokumen', 'Buka Dokumen'] },
  { t: 'Cara log masuk', k: ['log masuk', 'login', 'masuk', 'otp', 'kod', 'tak dapat kod', 'sign in', 'google', 'akaun'], j: ['Tekan Log masuk di bahagian atas.', 'Pilih Google, atau masukkan nombor telefon dan kod yang dihantar.', 'Kalau kod tak sampai dalam 1 minit, tekan Hantar semula. Pastikan nombor betul.'], p: ['#/masuk', 'Log masuk'] },
  { t: 'Tempahan saya tak muncul', k: ['tak muncul', 'tiada tempahan', 'tak nampak', 'hilang', 'tak keluar', 'sync', 'hubungkan', 'ic'], j: ['Tempahan dari apps muncul di Utama selepas anda log masuk dengan akaun yang sama.', 'Tempahan melalui ejen atau cawangan: hubungkan nombor IC anda di skrin Utama.', 'Kalau masih tiada, hantar aduan di bawah dengan nombor resit atau kod tempahan.'], p: ['#/saya', 'Buka Utama jemaah'] },
  { t: 'Takaful dan tiket tren', k: ['takaful', 'insurans', 'insurance', 'tren', 'train', 'keretapi', 'haramain'], j: ['Semasa tempah, tanda Takaful atau Tren pada baris setiap jemaah yang mahu.', 'Bayaran tambahan dikira ikut bilangan orang yang ditanda dan dibayar bersama deposit.'], p: ['#/pakej', 'Lihat pakej'] },
  { t: 'Tukar tarikh atau batal tempahan', k: ['tukar tarikh', 'ubah tarikh', 'batal', 'cancel', 'refund', 'pulang duit', 'tangguh', 'postpone'], j: ['Tukar tarikh dan pembatalan diuruskan oleh staf Juara mengikut terma tempahan.', 'Hantar permintaan melalui borang di bawah. HQ akan hubungi anda.'], aduan: 'Tempahan dan tarikh' },
  { t: 'Kursus umrah percuma', k: ['kursus', 'kelas', 'belajar', 'manasik', 'ceramah'], j: ['Buka Kursus untuk lihat jadual mengikut negeri dan daftar sesi.', 'Peringatan dihantar sebelum kursus bermula.'], p: ['#/kursus', 'Lihat jadual kursus'] },
  { t: 'Pakej haji', k: ['haji', 'hajj', 'tabung haji', 'surat tawaran', 'muassasah'], j: ['Buka Haji untuk lihat 4 pakej swasta 1448H.', 'Isi Daftar minat. Konsultan haji Juara akan hubungi anda.'], p: ['#/haji', 'Lihat pakej haji'] },
  { t: 'Percutian dan pelancongan', k: ['percutian', 'pelancongan', 'tour', 'holiday', 'melancong', 'jepun', 'korea', 'turki', 'vietnam'], j: ['Tekan Percutian di menu bawah.', 'Pilih pakej dan tarikh, bayar deposit, kemudian imbas pasport setiap peserta.'], p: ['#/lawatan', 'Lihat percutian'] },
  { t: 'Point Juara dan ganjaran', k: ['mata', 'point', 'ganjaran', 'reward', 'rujukan', 'referral', 'kod rujukan', 'ahli'], j: ['Buka Ganjaran untuk lihat Point, tahap ahli dan kod rujukan anda.', 'Kongsi kod rujukan dengan keluarga dan kawan untuk dapat Point tambahan.'], p: ['#/mata', 'Buka Ganjaran'] },
  { t: 'Cawangan dan nombor telefon', k: ['cawangan', 'pejabat', 'alamat', 'branch', 'telefon', 'call', 'hubungi', 'whatsapp', 'staf'], j: ['Buka Cawangan untuk alamat dan peta cawangan terdekat.', 'Untuk bercakap dengan staf, tekan WhatsApp HQ di bawah.'], p: ['#/cawangan', 'Cari cawangan'] },
  { t: 'Tukar bahasa', k: ['bahasa', 'english', 'language', 'inggeris', 'melayu'], j: ['Tekan butang EN di bahagian atas untuk English, atau BM untuk Bahasa Melayu.'] },
  { t: 'Waktu solat', k: ['solat', 'waktu', 'azan', 'kiblat', 'prayer'], j: ['Buka Waktu solat dan pilih lokasi: Kuala Lumpur, Makkah atau Madinah.'], p: ['#/solat', 'Buka waktu solat'] }
];
const KATEGORI_ADUAN = ['Cara guna apps', 'Bayaran', 'Dokumen dan pasport', 'Tempahan dan tarikh', 'Layanan staf atau petugas', 'Cadangan', 'Lain-lain'];
function cariPanduan(soalan) {
  const q = ' ' + String(soalan || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  let terbaik = null, skor = 0;
  for (const p of PANDUAN) {
    const s = p.k.reduce((a, k) => a + (q.includes(' ' + k + ' ') || (k.length > 4 && q.includes(k)) ? k.split(' ').length + 1 : 0), 0);
    if (s > skor) { skor = s; terbaik = p; }
  }
  return terbaik;
}
function jawabPanduan(p) {
  if (!p) return { dari: 'juara', teks: 'Maaf, saya belum pasti jawapannya. Hantar soalan ini kepada HQ, staf Juara akan balas.', tanyaHq: true };
  return { dari: 'juara', tajuk: p.t, langkah: p.j, pautan: p.p, aduan: p.aduan };
}
function vBantuan() {
  if (!S.bual) S.bual = [{ dari: 'juara', teks: 'Assalamualaikum. Saya Panduan Juara. Tanya apa-apa tentang cara guna apps ini, atau pilih topik di bawah.' }];
  if (S.user && !S.aduanSaya && !S.aduanMuat) muatAduanSaya();
  const d = S.draf || {}, siap = S.aduanSiap;
  const bual = S.bual.map(m => m.dari === 'saya'
    ? `<div class="bual saya"><span>${esc(m.teks)}</span></div>`
    : `<div class="bual juara"><span class="bual-ikon">${ic('bantuan')}</span><div class="bual-isi">${m.teks ? `<p>${esc(m.teks)}</p>` : ''}${m.tajuk ? `<b>${esc(m.tajuk)}</b>` : ''}${m.langkah ? `<ol>${m.langkah.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}${m.pautan ? `<a class="btn kecil" href="${esc(m.pautan[0])}">${esc(m.pautan[1])} ${ic('kanan')}</a>` : ''}${m.aduan || m.tanyaHq ? `<button type="button" class="btn garis kecil" data-aksi="ke-aduan" data-nilai="${esc(m.aduan || 'Cara guna apps')}">Hantar kepada HQ</button>` : ''}</div></div>`).join('');
  const senaraiSaya = (S.aduanSaya || []).length ? panel('Aduan saya', `<div class="stack" style="gap:10px">${S.aduanSaya.map(a => `<div class="kad pad aduan-saya">
      <div class="baris" style="align-items:flex-start"><span class="stack" style="gap:2px"><b class="num">${esc(a.no)}</b><span class="kecil redup">${esc(a.kategori)} · ${new Date(a.masa).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })}</span></span><span class="lencana ${a.status === 'selesai' ? 'hijau' : a.status === 'diproses' ? 'amber' : ''}">${{ baru: 'Diterima', diproses: 'Sedang diuruskan', selesai: 'Selesai' }[a.status] || esc(a.status)}</span></div>
      <p class="kecil" style="margin:0;color:var(--dakwat2)">${esc(a.mesej)}</p>
      ${a.balasan ? `<div class="balasan-hq"><span class="kecil" style="font-weight:600">Balasan HQ</span><p style="margin:0">${esc(a.balasan)}</p></div>` : ''}
    </div>`).join('')}</div>`) : '';
  return `
  <div class="stack" style="gap:4px"><h1>Pusat bantuan</h1><p class="redup">Tanya cara guna apps, atau hantar aduan terus ke HQ Juara.</p></div>
  <div class="dua-lajur">
    <div class="kiri">
      <section class="panel panduan">
        <div class="panel-kepala"><h2>Panduan Juara</h2><span class="kecil redup">Jawapan segera</span></div>
        <div class="bual-senarai" id="bual-senarai" aria-live="polite">${bual}</div>
        <div class="cips topik" role="group" aria-label="Topik">${PANDUAN.slice(0, 9).map((p, i) => `<button type="button" class="cip" data-aksi="topik" data-nilai="${i}">${esc(p.t)}</button>`).join('')}</div>
        <form class="tanya" data-borang="tanya"><input class="input" name="q" placeholder="Contoh: macam mana nak imbas pasport?" autocomplete="off" aria-label="Soalan anda"><button class="btn" type="submit" aria-label="Tanya">${ic('kanan')}</button></form>
      </section>
      ${senaraiSaya}
    </div>
    <aside class="kanan id-aduan" aria-label="Hantar aduan">
      ${siap ? `<div class="kad ringkasan">
        <span class="lencana hijau" style="align-self:flex-start">${ic('betul')}Diterima oleh HQ</span>
        <b style="font-size:18px">No aduan: <span class="num">${esc(siap)}</span></b>
        <span class="redup">Staf HQ Juara akan semak dan hubungi anda dalam 1 hari bekerja.${S.user ? ' Status dan balasan dipaparkan dalam Aduan saya.' : ' Simpan nombor ini untuk rujukan.'}</span>
        <button type="button" class="btn garis penuh" data-aksi="aduan-baru">Hantar aduan lain</button>
      </div>` : `<form class="kad ringkasan" data-borang="aduan" novalidate>
        <b style="font-size:17px">Hantar aduan atau pertanyaan ke HQ</b>
        <span class="kecil redup">Terus kepada pasukan HQ Juara, bukan chatbot.</span>
        <label class="medan">Perkara<select class="input" name="kategori">${KATEGORI_ADUAN.map(k => `<option${(S.aduanKat || 'Cara guna apps') === k ? ' selected' : ''}>${k}</option>`).join('')}</select></label>
        <label class="medan">Terangkan masalah anda<textarea class="input" name="mesej" rows="5" placeholder="Contoh: saya tak dapat imbas pasport ibu saya, kamera tak terbuka.">${esc(S.aduanTeks || '')}</textarea></label>
        <label class="medan">Nama<input class="input" name="nama" autocomplete="name" value="${esc(d.nama || (S.user && S.user.displayName) || '')}"></label>
        <label class="medan">Nombor telefon (WhatsApp)<input class="input" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="012-345 6789" value="${esc(d.tel || (S.user && S.user.phoneNumber) || '')}"></label>
        <label class="medan">No resit atau kod tempahan (pilihan)<input class="input" name="rujukan" placeholder="Contoh: JT261129-RWHTJ"></label>
        <p class="kecil redup" id="ralat-aduan" role="alert" style="margin:0"></p>
        <button class="btn penuh" type="submit">Hantar ke HQ</button>
        <a class="btn garis penuh" href="${wa('Assalamualaikum Juara Travel. Saya perlukan bantuan tentang apps Juara.')}" target="_blank" rel="noopener">${ic('telefon')}WhatsApp HQ</a>
      </form>`}
    </aside>
  </div>`;
}
// Pembantu AI (server /bantuan/tanya). 503 = belum dihidupkan: guna jawapan Panduan biasa.
async function tanyaAi(q) {
  const sejarah = S.bual.slice(-6).map(m => ({ dari: m.dari, teks: m.teks || [m.tajuk, ...(m.langkah || [])].filter(Boolean).join('. ') }));
  S.bual.push({ dari: 'saya', teks: q }, { dari: 'juara', teks: 'Sedang menaip...', menaip: true });
  render(false); setTimeout(() => { const b = $('bual-senarai'); if (b) b.scrollTop = b.scrollHeight; }, 0);
  let m;
  try {
    const r = await fetch(apiUrl('/bantuan/tanya'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, sejarah }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 503) S.aiTutup = true;
    m = r.ok ? { dari: 'juara', teks: j.data.teks, pautan: j.data.pautan ? [j.data.pautan, j.data.label || 'Buka'] : null, tanyaHq: j.data.hq } : jawabPanduan(null);
  } catch (e) { m = jawabPanduan(null); }
  if (m.tanyaHq) S.aduanTeks = q;
  S.bual = S.bual.filter(x => !x.menaip); S.bual.push(m);
  if (laluan().nama === 'bantuan') render(false);
  setTimeout(() => { const b = $('bual-senarai'); if (b) b.scrollTop = b.scrollHeight; }, 0);
}
async function muatAduanSaya() {
  const api = (JT.apiJuara || '').replace(/\/$/, ''); if (!api || !S.user) return;
  S.aduanMuat = true;
  try { const r = await fetch(api + '/bantuan/aduan-saya', { headers: { Authorization: 'Bearer ' + await S.user.getIdToken() } }); const j = await r.json(); if (r.ok) S.aduanSaya = j.data || []; }
  catch (e) { /* senarai aduan tidak dapat dimuat */ }
  S.aduanMuat = false; if (laluan().nama === 'bantuan') render(false);
}
function tanyaPanduan(q, p) {
  const padan = p === undefined ? cariPanduan(q) : p;
  if (!padan && p === undefined && JT.apiJuara && !S.demo && S.aiTutup !== true) return tanyaAi(q);
  S.bual.push({ dari: 'saya', teks: q });
  S.bual.push(jawabPanduan(padan));
  if (!(p || cariPanduan(q))) S.aduanTeks = q;
  render(false);
  setTimeout(() => { const b = $('bual-senarai'); if (b) b.scrollTop = b.scrollHeight; }, 0);
}
async function muatAduanAdmin() {
  const api = (JT.apiJuara || '').replace(/\/$/, '');
  try { const r = await fetch(api + '/admin/aduan', { headers: { Authorization: 'Bearer ' + await S.user.getIdToken() } }); const j = await r.json(); S.adminAduan = r.ok ? j.data : { ralat: j.ralat || 'Tidak dapat dimuat' }; }
  catch (e) { S.adminAduan = { ralat: 'Tidak dapat dimuat' }; }
  render(false);
}
function vAdminAduan() {
  if (!S.adminAduan) { muatAduanAdmin(); return rangka(4, 60); }
  if (S.adminAduan.ralat) return `<p class="nota">${ic('info')}<span>${esc(S.adminAduan.ralat)}</span></p>`;
  const L = S.adminAduan.filter(a => !S.aduanTapis || a.status === S.aduanTapis);
  return `
  <div class="cips" role="group" aria-label="Status">${[['', 'Semua'], ['baru', 'Baru'], ['diproses', 'Diproses'], ['selesai', 'Selesai']].map(([k, n]) => `<button type="button" class="cip" aria-pressed="${(S.aduanTapis || '') === k}" data-aksi="aduan-tapis" data-nilai="${k}">${n} (${k ? S.adminAduan.filter(a => a.status === k).length : S.adminAduan.length})</button>`).join('')}</div>
  <div class="stack" style="gap:10px">${L.map(a => `<form class="kad pad stack" style="gap:8px" data-borang="aduan-kemas" data-id="${esc(a.id)}">
    <div class="baris" style="flex-wrap:wrap;align-items:flex-start"><span class="stack" style="gap:2px"><b>${esc(a.nama)} · <a href="https://wa.me/${esc(String(a.tel).replace(/\D/g, '').replace(/^0/, '60'))}" target="_blank" rel="noopener">${esc(a.tel)}</a></b><span class="kecil redup">${esc(a.no)} · ${esc(a.kategori)} · ${new Date(a.masa).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' })}${a.rujukan ? ' · ruj. ' + esc(a.rujukan) : ''}${a.emel ? ' · ' + esc(a.emel) : ''}</span></span>
      <select class="input" name="status" style="width:auto">${['baru', 'diproses', 'selesai'].map(s => `<option value="${s}"${a.status === s ? ' selected' : ''}>${{ baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai' }[s]}</option>`).join('')}</select></div>
    <p style="margin:0;white-space:pre-wrap">${esc(a.mesej)}</p>
    <textarea class="input" name="balasan" rows="2" placeholder="Balasan kepada jemaah (dipaparkan dalam apps jika dia log masuk)">${esc(a.balasan || '')}</textarea>
    <button class="btn kecil" type="submit" style="align-self:flex-start">Simpan</button>
  </form>`).join('') || '<p class="redup">Tiada aduan.</p>'}</div>`;
}

function cariPakej(id) { return S.data && S.data.pakej.find(p => p.id === id); }
// Hentian perjalanan disusun ikut nama pakej dan laluan penerbangan (JED dahulu = Makkah dahulu)
function hentian(p, sel) {
  const n = p.nama.toLowerCase(), mk = sel.makkah, md = sel.madinah;
  const makkahDulu = /^\s*JED/i.test(sel.laluan || '');
  const taif = /taif/.test(n), badar = /badar/.test(n), train = /train/.test(n), turki = /turki/.test((p.kat + ' ' + n).toLowerCase());
  const madinah = { v: 'nabawi', t: 'Madinah', sub: md ? `${md.nama}${jarak(md) ? ',' + jarak(md) + ' ke Masjid Nabawi' : ''}` : '', d: 'Solat berjemaah di Masjid Nabawi dan ziarah Raudhah mengikut giliran permit.', ekstra: [['quba', 'Masjid Quba'], ['uhud', 'Jabal Uhud'], ['ladang-kurma', 'Ladang kurma']] };
  const makkah = { v: 'kaabah-siang', t: 'Makkah', sub: mk ? `${mk.nama}${jarak(mk) ? ',' + jarak(mk) + ' ke Masjidil Haram' : ''}` : '', d: 'Umrah bersama mutawwif, kemudian ibadah di Masjidil Haram sepanjang di Makkah.', ekstra: [['jabal-rahmah', 'Jabal Rahmah']] };
  const tren = train && { v: 'tren', t: 'Kereta api laju Haramain', d: 'Perjalanan antara Madinah dan Makkah dengan tren Haramain.' };
  const hBadar = badar && { g: 'IT-16', t: 'Ziarah Badar', d: 'Tapak Perang Badar, di laluan antara Madinah dan Makkah.' };
  const hTaif = taif && { g: 'IT-15', t: /malam di taif|bermalam/.test(n) ? (/bermalam/.test(n) ? 'Bermalam di Taif' : '1 malam di Taif') : 'Ziarah Taif', d: 'Bandar tanah tinggi berhampiran Makkah.' };
  const tengah = makkahDulu ? [makkah, hTaif, hBadar, tren, madinah] : [madinah, hBadar, tren, makkah, hTaif];
  return [
    { v: 'klia', t: 'Berlepas dari KLIA', sub: `${fHari(sel.d)}, ${fTkh(sel.d, 1)}`, d: `Berkumpul di kaunter Juara.${sel.syarikat ? ' Penerbangan ' + sel.syarikat + (sel.laluan ? ' (' + sel.laluan + ')' : '') + '.' : ''}` },
    ...tengah, turki && { g: 'IT-20', t: 'Istanbul, Turki', d: 'Ziarah di Istanbul sebelum pulang.' },
    { t: 'Pulang ke Malaysia', sub: `${fHari(sel.p)}, ${fTkh(sel.p, 1)}`, d: '' }
  ].filter(Boolean);
}
function vButiran(id) {
  if (!S.data) return rangka(1, 320) + rangka(3, 120);
  const asal = cariPakej(id), h = hariIni();
  const p = asal && { ...asal, tarikh: asal.tarikh.filter(t => t.d >= h) };
  if (!p || !p.tarikh.length) return kosong('IL-07', 'Tiada pakej', 'Pakej ini tiada tarikh akan datang', 'Tarikh mungkin sudah penuh atau tamat. Lihat pakej lain.', `<a class="btn" href="#/pakej">Lihat semua pakej</a>`);
  const nCari = S.bil[id] || orangCari();
  const sel = p.tarikh.find(t => t.kod === S.pilih[id]) || terbaik((ikutTarikh(p.tarikh).find(g => g.some(t => t.k >= nCari)) || [p.tarikh[0]]), nCari);
  const kumpulanSel = p.tarikh.filter(t => t.d === sel.d);
  S.pilih[id] = sel.kod;
  const mk = sel.makkah, md = sel.madinah, sm = slug(mk && mk.nama), sd = slug(md && md.nama);
  const bilikAda = BILIK.filter(([k]) => sel.bilik && sel.bilik[k]);
  const bk = bilikAda.find(([k]) => k === S.bilik[id]) || bilikAda[0];
  const bil = Math.min(nCari, Math.max(1, sel.k));
  const hargaBilik = bk ? sel.bilik[bk[0]] : sel.harga;
  const penuh = sel.k <= 0;
  const tanya = wa(`Assalamualaikum Juara Travel. Saya ingin bertanya tentang ${p.nama}, berlepas ${fTkh(sel.d, 1)} (${sel.kod}).`);
  const hotelKad = (bandar, ho, s, masjid) => {
    if (!ho) return '';
    const g = gambarHotel(bandar, s), peta = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ho.nama} hotel ${bandar}`)}`;
    return `<div class="kad hotel" style="overflow:hidden">
      <div class="gambar3">${gb(g.set[0], '', '', ho.nama)}<div>${gb(g.set[1], '', '', 'Kawasan hotel')}${gb(g.set[2], '', '', `Laluan ke ${masjid}`)}</div>${g.hiasan ? '<span class="tag-hiasan">Gambar hiasan</span>' : ''}</div>
      <div class="pad" style="display:flex;flex-direction:column;gap:2px"><span class="kecil redup">${bandar}</span><b>${esc(ho.nama)}</b><span class="kecil" style="color:var(--dakwat2)">${esc((ho.b || []).join(' · '))}</span>
      <a class="kecil" href="${esc(peta)}" target="_blank" rel="noopener" style="font-weight:600;margin-top:6px">Lihat hotel di peta</a></div>
    </div>`;
  };
  // Tarikh: satu dropdown (tarikh sama dengan beberapa kumpulan digabung), kumpulan dropdown kedua jika perlu
  const hari = ikutTarikh(p.tarikh);
  const pilihTarikh = `<label class="medan">Tarikh berlepas<select class="input" data-pilih="tarikh" data-id="${esc(id)}">${hari.map(g => {
    const t = terbaik(g, nCari), kosongS = g.every(x => x.k <= 0), muat = g.some(x => x.k >= nCari), maks = Math.max(...g.map(x => x.k));
    const teks = kosongS ? 'Penuh' : g.length > 1 ? `${g.filter(x => x.k > 0).length} kumpulan` : `Baki ${maks}`;
    return `<option value="${esc(t.kod)}"${g[0].d === sel.d ? ' selected' : ''}${kosongS ? ' disabled' : ''}>${fHari(t.d)}, ${fTkh(t.d, 1)} · ${teks}${!kosongS && !muat ? `, tak muat ${nCari}` : ''} · ${rm(Math.min(...g.map(x => x.harga)))}</option>`;
  }).join('')}</select></label>`;
  const pilihKumpulan = kumpulanSel.length > 1 ? `<label class="medan">Kumpulan (${kumpulanSel.length} kumpulan berlepas tarikh ini)<select class="input" data-pilih="kumpulan" data-id="${esc(id)}">${kumpulanSel.map(t => `<option value="${esc(t.kod)}"${t.kod === sel.kod ? ' selected' : ''}${t.k <= 0 ? ' disabled' : ''}>${esc(t.kod)} · ${esc([t.syarikat, t.laluan].filter(Boolean).join(', '))} · ${t.k <= 0 ? 'Penuh' : `Baki ${t.k}${t.k < nCari ? ', tak muat ' + nCari : ''}`}</option>`).join('')}</select></label>` : '';
  const [st, sc] = seatTeks(sel.k);
  const H = hentian(p, sel);
  const g = galeriPakej(p, sel);
  const ringkasan = `
    <div class="kad ringkasan">
      <div><span class="kecil redup">Seorang, bilik ${bk ? bk[1].toLowerCase() : ''}</span><br><b class="num" style="font-size:30px;line-height:1.1">${rm(hargaBilik)}</b></div>
      <label class="medan">Bilik<select class="input" data-pilih="bilik" data-id="${esc(id)}">${bilikAda.map(([k, n, o]) => `<option value="${k}"${bk && bk[0] === k ? ' selected' : ''}>${n} · ${o} sebilik · ${rm(sel.bilik[k])}</option>`).join('')}</select></label>
      <label class="medan">Bilangan jemaah${pilihOrang('data-pilih="bil"', bil, sel.k, ` data-id="${esc(id)}"`)}</label>
      ${nCari > sel.k && sel.k > 0 ? `<p class="kecil seat-sikit" style="margin:-6px 0 0">Kumpulan ini berbaki ${sel.k} tempat sahaja. Pilih tarikh lain untuk ${nCari} orang.</p>` : ''}
      <div class="baris" style="border-top:1px solid var(--garis);padding-top:12px"><span>Jumlah anggaran</span><b class="num">${rm(hargaBilik * bil)}</b></div>
      <div class="baris kecil redup" style="margin-top:-8px"><span>Deposit</span><span class="num">${rm(JT.depositSeorang * bil)}</span></div>
      ${penuh ? `<button class="btn penuh" type="button" disabled>Tarikh ini penuh</button>` : `<a class="btn penuh" href="#/tempah/${esc(id)}/${esc(sel.kod)}">Tempah ${fTkh(sel.d)}</a>`}
      <a class="btn garis penuh" href="${tanya}" target="_blank" rel="noopener">Tanya melalui WhatsApp</a>
    </div>`;
  return `
  <a href="#/pakej" class="kecil" style="font-weight:600;display:inline-flex;align-items:center;gap:4px;margin-bottom:-14px">${ic('kembali')}Semua pakej</a>
  <section class="hero hero-pakej">
    ${heroMedia(/ramadhan|syawal/i.test(p.kat) ? 'kaabah-malam' : 'kaabah-siang')}
    <div class="hero-teks">
      <span class="hero-label">${esc(p.kat)}${sel.cuti ? ' · Cuti sekolah' : ''}</span>
      <h1>${esc(p.nama)}</h1>
      <p>${esc([p.hari, sel.syarikat].filter(Boolean).join(' · '))}</p>
      <button type="button" class="btn-kongsi" data-aksi="kongsi" data-tajuk="${esc(p.nama)}" data-teks="${esc(p.nama + ', berlepas ' + fTkh(sel.d, 1) + ' bersama Juara Travel.')}" data-nilai="${esc(JT.pautanAsas || location.origin + location.pathname)}#/pakej/${esc(id)}">${ic('kongsi')}Kongsi</button>
    </div>
  </section>
  <div class="dua-lajur">
    <div class="kiri">
      ${panel('Sekilas pakej', `<ul class="fakta">
        ${mk ? `<li class="fakta-hotel">${gb(gambarHotel('Makkah', sm).set[0], '', '', mk.nama)}<span><b>${esc(jarak(mk).trim() || 'Makkah')} ke Masjidil Haram</b><span class="kecil redup">${esc(mk.nama)}, Makkah</span></span></li>` : ''}
        ${md ? `<li class="fakta-hotel">${gb(gambarHotel('Madinah', sd).set[0], '', '', md.nama)}<span><b>${esc(jarak(md).trim() || 'Madinah')} ke Masjid Nabawi</b><span class="kecil redup">${esc(md.nama)}, Madinah</span></span></li>` : ''}
        ${(mk && mk.b || []).find(x => /sajian/.test(x)) ? `<li>${ic('betul')}<span><b>${esc((mk.b.find(x => /sajian/.test(x))))}</b><span class="kecil redup">${(mk.b || []).includes('menu Malaysia') ? 'menu Malaysia' : 'setiap hari'}</span></span></li>` : ''}
        ${sel.syarikat ? `<li>${ic('kapal')}<span><b>${esc(sel.syarikat)}</b><span class="kecil redup">${esc(sel.laluan || 'penerbangan terus')}</span></span></li>` : ''}
        <li>${ic('kalendar')}<span><b>${esc(p.hari)}</b><span class="kecil redup">${hari.length} tarikh berlepas</span></span></li>
      </ul>`)}
      ${panel('Tarikh dan harga', `
        <div class="penapis-grid dua">${pilihTarikh}${pilihKumpulan}</div>
        <div class="tarikh-info">
          <div><span>Berlepas</span><b>${fHari(sel.d)}, ${fTkh(sel.d)}</b></div>
          <div><span>Pulang</span><b>${fHari(sel.p)}, ${fTkh(sel.p)}</b></div>
          <div><span>Tempat</span><b class="${sc}">${st}</b></div>
          <div><span>Kod kumpulan</span><b>${esc(sel.kod)}</b></div>
        </div>
        ${pilihBilik(id, bilikAda, sel, bk)}
        <span class="kecil redup">Harga seorang. Sentuh bilik untuk kira jumlah. Deposit ${rm(JT.depositSeorang)} seorang untuk simpan tempat.</span>`)}
      ${panel('Perjalanan anda', `
        <ol class="laluan">${H.map((x, i) => { const m = media(x.v, x.g, x.t); return `<li class="hentian${m ? '' : ' tanpa-media'}"><span class="titik">${i + 1}</span><div class="hentian-isi">${m ? `<div class="hentian-media">${m}</div>` : ''}<div class="hentian-teks"><b>${esc(x.t)}</b>${x.sub ? `<span class="kecil" style="color:var(--dakwat2)">${esc(x.sub)}</span>` : ''}${x.d ? `<p class="kecil redup">${esc(x.d)}</p>` : ''}${x.ekstra ? `<div class="ekstra">${x.ekstra.map(([v, nm]) => `<figure>${media(v, '', nm, 'r45')}<figcaption>${nm}</figcaption></figure>`).join('')}</div>` : ''}</div></div></li>`; }).join('')}</ol>
        <p class="kecil redup" style="margin:0">Video daripada rakaman jemaah Juara. Senarai ziarah dan jadual harian yang tepat ada dalam itinerari kumpulan anda.</p>`)}
      ${panel('Itinerari hari demi hari', `<p class="kecil redup" style="margin:-6px 0 0">Jadual am untuk ${esc(p.hari)}, berlepas ${fTkh(sel.d, 1)}. Jadual rasmi kumpulan diberi selepas tempahan disahkan.</p>${lukisItinerari(janaItinerari(p, sel))}`, '', 'panel-itin')}
      ${mk || md ? panel('Hotel', `<div class="grid-pakej">${hotelKad('Makkah', mk, sm, 'Haram')}${hotelKad('Madinah', md, sd, 'Nabawi')}</div>`) : ''}
      ${g.length > 1 ? panel('Gambar', `<div class="galeri n${g.length}">${g.map((k, i) => `<figure class="gal">${gb(k, '', 'r169', LABEL_IT[k] || p.nama)}${i && LABEL_IT[k] ? `<figcaption>${esc(LABEL_IT[k])}</figcaption>` : ''}</figure>`).join('')}</div>`) : ''}
    </div>
    <aside class="kanan" aria-label="Ringkasan tempahan">${ringkasan}</aside>
  </div>
  <div class="bar-tempah">
    <span style="display:flex;flex-direction:column;flex:1"><span class="kecil redup">Seorang, ${fTkh(sel.d)}</span><b class="num" style="font-size:20px">${rm(hargaBilik)}</b></span>
    <a class="btn garis kecil" href="${tanya}" target="_blank" rel="noopener" aria-label="Tanya melalui WhatsApp">${ic('telefon')}</a>
    ${penuh ? `<button class="btn kecil" type="button" disabled>Penuh</button>` : `<a class="btn kecil" href="#/tempah/${esc(id)}/${esc(sel.kod)}">Tempah</a>`}
  </div>`;
}

// Tambahan pilihan semasa tempah umrah: takaful perjalanan dan tiket tren Haramain (harga dalam juara-tetapan.js)
const trenTermasuk = p => /train|tren/i.test(p.nama || '');
// nIns dan nTren = bilangan jemaah yang ambil tambahan itu
// Bilik bercampur: senarai [{ bilik, bil }] yang sah untuk tarikh ini (2 jenis atau lebih), atau null
const pecahSah = (t, o) => { const L = o ? BILIK.map(([k]) => ({ bilik: k, bil: Math.max(0, Math.round(+o[k] || 0)) })).filter(x => x.bil > 0 && t.bilik && t.bilik[x.bilik]) : []; return L.length ? L.sort((a, b) => b.bil - a.bil) : null; };
const namaBilik = k => (BILIK.find(x => x[0] === k) || [k, k])[1];
const bilikTeks = v => Array.isArray(v.bilikPecah) && v.bilikPecah.length > 1 ? v.bilikPecah.map(x => `${x.bil} orang ${namaBilik(x.bilik)}`).join(' + ') : v.bilik ? namaBilik(v.bilik) : '';
function kiraUmrah(t, bk, bil, nIns, nTren, pecah) {
  if (pecah && pecah.length > 1) { const k0 = kiraUmrah(t, pecah[0].bilik, bil, nIns, nTren), pakej = pecah.reduce((s, x) => s + t.bilik[x.bilik] * x.bil, 0); return { ...k0, pakej, jumlah: pakej + k0.insurans + k0.tren, pecah }; }
  const seorang = (t.bilik && t.bilik[bk]) || t.harga, hi = (JT.insurans && JT.insurans.umrah) || 0, ht = (JT.tren && JT.tren.harga) || 0;
  const insurans = hi * (nIns || 0), trenJ = ht * (nTren || 0), deposit = JT.depositSeorang * bil;
  return { seorang, pakej: seorang * bil, insurans, tren: trenJ, nIns: nIns || 0, nTren: nTren || 0, tambahan: insurans + trenJ, deposit, bayar: deposit + insurans + trenJ, jumlah: seorang * bil + insurans + trenJ };
}
const adaTambahUmrah = p => ({ ins: !!(JT.insurans && JT.insurans.umrah), tren: !trenTermasuk(p) && !!JT.tren });
function simpanDrafTu() {
  const fm = $('borang-tu'); if (!fm) return;
  const fd = new FormData(fm); S.draf = { ...(S.draf || {}), nama: fd.get('nama'), tel: fd.get('tel'), emel: fd.get('emel'), nota: fd.get('nota'), ruj: fd.get('ruj'), ic: fd.get('ic') };
}
// Kotak setuju terma sebelum bayar. Tanda diingat (S.terma) supaya tidak hilang bila skrin dilukis semula.
const kotakTerma = (borang) => `<label class="setuju-kecil"><input type="checkbox" name="terma" id="terma-setuju"${borang ? ` form="${borang}"` : ''}${S.terma ? ' checked' : ''}><span>Saya telah baca dan setuju dengan <button type="button" class="pautan-teks" data-aksi="terma-buka">terma dan syarat tempahan</button> Juara Travel.</span></label>`;
function bukaTerma() {
  const lama = document.getElementById('dialog-terma'); if (lama) lama.remove();
  const d = document.createElement('dialog'); d.id = 'dialog-terma'; d.className = 'dialog-vc';
  d.innerHTML = `<div class="dvc-kepala"><b>Terma dan syarat tempahan</b><button type="button" class="vc-buang" data-tutup aria-label="Tutup">${ic('tutup')}</button></div>
    <ol class="terma-senarai">${(JT.terma || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="terma-kaki"><button type="button" class="btn penuh" data-tutup data-setuju>Saya setuju</button></div>`;
  document.body.appendChild(d);
  const tutup = () => { d.close(); d.remove(); };
  d.addEventListener('click', e => { const b = e.target.closest('[data-tutup]'); if (b && b.dataset.setuju !== undefined) { S.terma = true; const c = document.getElementById('terma-setuju'); if (c) c.checked = true; } if (e.target === d || b) tutup(); });
  d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  d.showModal();
}
document.addEventListener('change', e => { if (e.target && e.target.name === 'terma') S.terma = e.target.checked; });
function vTempah(id, kod) {
  if (!S.data) return rangka(1, 400);
  const p = cariPakej(id), t = p && p.tarikh.find(x => x.kod === kod);
  if (!p || !t) return kosong('IL-07', 'Tiada', 'Tarikh tidak dijumpai', 'Pilih semula tarikh dari senarai pakej.', `<a class="btn" href="#/pakej">Senarai pakej</a>`);
  if (S.tempahSiap === kod) return `
    <div class="kad kosong">
      <span class="lencana hijau">${ic('betul')}Mesej disediakan</span>
      <h1 style="font-size:1.6rem">Hantar mesej WhatsApp untuk lengkapkan tempahan</h1>
      <p class="redup" style="max-width:460px">WhatsApp dibuka dengan butiran tempahan anda. Tekan Hantar di WhatsApp. Staf Juara akan semak tempat dan sahkan tempahan selepas deposit diterima.</p>
      <a class="btn" href="${esc(S.tempahWa || '#')}" target="_blank" rel="noopener">Buka WhatsApp semula</a>
      <a href="#/pakej/${esc(id)}">Kembali ke pakej</a>
    </div>`;
  const bilikAda = BILIK.filter(([k]) => t.bilik && t.bilik[k]);
  const pcO = S.pecah && S.pecah[id], pcL = pcO ? pecahSah(t, pcO) : null, pc = pcL && pcL.length > 1 ? pcL : null;
  const bk = pcL ? pcL[0].bilik : S.bilik[id] && t.bilik[S.bilik[id]] ? S.bilik[id] : (bilikAda[0] && bilikAda[0][0]);
  const bil = pcL ? pcL.reduce((s, x) => s + x.bil, 0) : Math.min(S.bil[id] || orangCari(), Math.max(1, t.k));
  const bkI = BILIK.find(([k]) => k === bk), draf = S.draf || {};
  const ada = adaTambahUmrah(p), L = jmSenarai('u:' + id + ':' + kod, bil), ejen = modEjen();
  const k = kiraUmrah(t, bk, bil, ada.ins ? jmBil(L, 'ins') : 0, ada.tren ? jmBil(L, 'tren') : 0, pc), [st, sc] = seatTeks(t.k);
  return `
  <a href="#/pakej/${esc(id)}" class="kecil" style="font-weight:600;display:inline-flex;align-items:center;gap:4px;margin-bottom:-12px">${ic('kembali')}Kembali</a>
  <div class="dua-lajur">
    <form class="kiri" id="borang-tu" data-borang="tempah" data-id="${esc(id)}" data-kod="${esc(kod)}" novalidate>
      <h1 style="font-size:clamp(1.5rem,3vw,2.2rem)">${ejen ? 'Daftar jemaah untuk pelanggan' : 'Tempah tarikh ini'}</h1>
      <div class="kad ringkasan-tempah">
        <div class="tl-kepala">${gb(kodPakej(p)[0], '', 'r169', p.nama)}<div class="stack" style="gap:2px"><span class="kecil redup">${esc(p.kat)} · ${esc(p.hari)}</span><b>${esc(p.nama)}</b><span class="redup">${fHari(t.d)}, ${fTkh(t.d)} hingga ${fTkh(t.p, 1)}</span><span class="kecil"><span class="${sc}">${st}</span> <span class="redup">· ${esc(t.kod)}</span></span></div></div>
        ${pcO ? `<div class="stack" style="gap:8px"><span class="label-medan">Berapa orang setiap jenis bilik</span>
          <div class="bilik-pecah">${bilikAda.map(([kd, n, o]) => { const q = Math.max(0, +pcO[kd] || 0); return `<div class="bp-baris"><span class="bp-teks"><b>${n}</b><span class="kecil redup">${o} orang sebilik · ${rm(t.bilik[kd])} seorang</span></span><span class="bp-kira"><button type="button" class="bp-btn" data-aksi="pecah-ubah" data-id="${esc(id)}" data-nilai="${kd}" data-d="-1" aria-label="Kurangkan ${n}"${q < 1 || bil <= 1 ? ' disabled' : ''}>${ic('tolak')}</button><b class="num" aria-live="polite">${q}</b><button type="button" class="bp-btn" data-aksi="pecah-ubah" data-id="${esc(id)}" data-nilai="${kd}" data-d="1" aria-label="Tambah ${n}"${bil >= t.k ? ' disabled' : ''}>${ic('tambah')}</button></span></div>`; }).join('')}</div>
          <span class="kecil"><b>Jumlah ${bil} jemaah</b><span class="redup"> · ${esc(bilikTeks({ bilikPecah: pcL, bilik: bk }))}</span></span>
          <input type="hidden" name="bilik" value="${esc(bk)}"><input type="hidden" name="bil" value="${bil}">
          <button type="button" class="pautan-teks" data-aksi="pecah-tutup" data-id="${esc(id)}">Semua jemaah guna jenis bilik yang sama</button></div>`
        : `<div class="stack" style="gap:8px"><span class="label-medan">Pilih bilik</span>${pilihBilik(id, bilikAda, t, bkI)}<input type="hidden" name="bilik" value="${esc(bk)}"></div>
        <label class="medan">Bilangan jemaah${pilihOrang('name="bil" data-pilih="bil"', bil, t.k, ` data-id="${esc(id)}"`)}</label>
        ${bilikAda.length > 1 && bil > 1 ? `<button type="button" class="pautan-teks" data-aksi="pecah-buka" data-id="${esc(id)}" data-nilai="${esc(bk)}" data-bil="${bil}">${ic('tambah')}Nak lebih satu jenis bilik? Contoh 3 orang Triple, 2 orang Double</button>` : ''}`}
        <a class="kecil" href="#/pakej/${esc(id)}" style="font-weight:600">Ubah tarikh atau pakej</a>
      </div>
      <section class="stack" style="gap:10px">
        <div class="tajuk-seksyen" style="margin:0"><h2>Tambahan untuk perjalanan anda</h2><span class="kecil redup">Pilihan</span></div>
        ${ada.tren ? kadTambahan('tren', bil, k.nTren, JT.tren.harga) : `<p class="semak">${ic('betul')}Tiket tren laju Haramain sudah termasuk dalam pakej ini</p>`}
        ${ada.ins ? kadTambahan('ins', bil, k.nIns, JT.insurans.umrah) : ''}
      </section>
      ${lukisJemaah(L, 'Jemaah')}
      <h2 style="margin-top:8px">${ejen ? 'Maklumat pelanggan' : 'Maklumat pembayar'}</h2>
      <p class="kecil redup" style="margin:-8px 0 0">${ejen ? 'Invois dan pautan bayaran dihantar ke WhatsApp ini. Pelanggan log masuk apps dengan nombor yang sama untuk ikut status tempahan.' : 'Kami hubungi nombor ini untuk urusan tempahan dan hantar resit ke emel ini.'}</p>
      <label class="medan">Nama penuh${ejen ? ' pelanggan' : ''}<input class="input" name="nama" autocomplete="${ejen ? 'off' : 'name'}" required value="${esc(draf.nama || (!ejen && S.user && S.user.displayName) || '')}"></label>
      <label class="medan">Nombor telefon (WhatsApp)<input class="input" name="tel" type="tel" inputmode="tel" autocomplete="${ejen ? 'off' : 'tel'}" placeholder="012-345 6789" required value="${esc(draf.tel || '')}"></label>
      <label class="medan">No kad pengenalan${ejen ? ' pelanggan (pilihan)' : ''}<input class="input num" name="ic" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="000000-00-0000" value="${esc(draf.ic || (!ejen && store.get(icKunci(), '')) || '')}"><span class="kecil redup">Untuk padankan tempahan dengan rekod Juara. Tidak dikongsi dengan pihak lain.</span></label>
      <label class="medan">Emel (untuk resit)<input class="input" name="emel" type="email" inputmode="email" autocomplete="${ejen ? 'off' : 'email'}" value="${esc(draf.emel || (!ejen && S.user && S.user.email) || '')}"></label>
      ${ejen ? '' : `<label class="medan">Kod rujukan (pilihan)<input class="input" name="ruj" autocapitalize="characters" placeholder="Contoh: JT4K9Q2A" value="${esc(draf.ruj || store.get('ruj', ''))}"></label>`}
      <label class="medan">Nota (pilihan)<textarea class="input" name="nota" placeholder="Contoh: warga emas, perlu kerusi roda">${esc(draf.nota || '')}</textarea></label>
      ${ejen ? '' : kotakEjen()}
      ${ejen ? '' : kotakTerma()}
      <p class="kecil redup" id="ralat-tempah" role="alert"></p>
    </form>
    <aside class="kanan" aria-label="Ringkasan bayaran">
      <div class="kad ringkasan">
        <b style="font-size:17px">Ringkasan bayaran</b>
        <div class="jumlah" style="border:0;padding:0">
          ${pc ? pc.map(x => `<div class="baris"><span><span class="redup">Harga pakej, ${esc(namaBilik(x.bilik))}</span><br><span class="kecil redup">${rm(t.bilik[x.bilik])} × ${x.bil} orang</span></span><span class="num">${rm(t.bilik[x.bilik] * x.bil)}</span></div>`).join('')
          : `<div class="baris"><span><span class="redup">Harga pakej</span><br><span class="kecil redup">${rm(k.seorang)} × ${bil} orang${bkI ? ` · ${esc(bkI[1])}` : ''}</span></span><span class="num">${rm(k.pakej)}</span></div>`}
          ${k.insurans ? `<div class="baris"><span class="redup">${esc(JT.insurans.nama)} × ${k.nIns}</span><span class="num">${rm(k.insurans)}</span></div>` : ''}
          ${k.tren ? `<div class="baris"><span class="redup">Tiket tren Haramain × ${k.nTren}</span><span class="num">${rm(k.tren)}</span></div>` : ''}
          ${barisJumlah(ejen ? '' : 'umrah', k.pakej, bil, k.jumlah)}
        </div>
        ${ejen ? '' : barisVoucher('umrah', k.pakej, bil)}
        <div class="baris-bayar-kini"><span>Bayar sekarang<br><span class="kecil redup">Deposit ${rm(k.deposit)}${k.tambahan ? ` + tambahan ${rm(k.tambahan)}` : ''}</span></span><b class="num" style="font-size:26px">${rm(k.bayar)}</b></div>
        <span class="kecil redup">Baki ${rm(k.jumlah - k.bayar - vcDiskaun(ejen ? '' : 'umrah', k.pakej, bil))} dibayar sebelum berlepas. Jadual bayaran dalam apps selepas tempahan disahkan.</span>
        ${ejen ? `<button class="btn penuh" type="submit" form="borang-tu" name="cara" value="invois">${ic('resit')}Buat invois dan pautan bayaran</button>
        <button class="pautan-wa" type="submit" form="borang-tu" name="cara" value="bayar">Pelanggan nak bayar terus di telefon ini</button>
        <div class="langkah-mini">${[['resit', 'Buat invois'], ['qr', 'Hantar pautan atau QR'], ['dompet', 'Pelanggan bayar']].map(([i, n], x) => `<span>${ic(i)}<b>${x + 1}</b> ${n}</span>`).join('')}</div>`
        : `<button class="btn penuh" type="submit" form="borang-tu" name="cara" value="bayar">Bayar ${rm(k.bayar)}</button>
        <button class="pautan-wa" type="submit" form="borang-tu" name="cara" value="wa">Atau tempah melalui WhatsApp tanpa bayar dahulu</button>
        <div class="langkah-mini">${[['dompet', 'Bayar deposit'], ['buku', 'Hantar dokumen dalam apps'], ['betul', 'Staf sahkan tempat']].map(([i, n], x) => `<span>${ic(i)}<b>${x + 1}</b> ${n}</span>`).join('')}</div>`}
      </div>
    </aside>
  </div>
  <div class="bar-tempah">
    <span style="display:flex;flex-direction:column;flex:1"><span class="kecil redup">Bayar sekarang</span><b class="num" style="font-size:20px">${rm(k.bayar)}</b></span>
    <button class="btn kecil" type="submit" form="borang-tu" name="cara" value="${ejen ? 'invois' : 'bayar'}">${ejen ? 'Buat invois' : 'Bayar'}</button>
  </div>`;
}

const BANK_FPX = [['maybank', 'Maybank2u', 'gambar/BANK/maybank.png'], ['cimb', 'CIMB Clicks', 'gambar/BANK/cimb.png'], ['bimb', 'Bank Islam', 'gambar/BANK/bimb.png'], ['rakyat', 'Bank Rakyat', 'gambar/BANK/rakyat.png'], ['rhb', 'RHB Now', 'gambar/BANK/rhb.png'], ['pbb', 'Public Bank', 'gambar/BANK/pbb.png'], ['hlb', 'Hong Leong Connect', 'gambar/BANK/hlb.png'], ['ambank', 'AmOnline', 'gambar/BANK/ambank.png'], ['affin', 'Affin Bank', 'gambar/BANK/affin.png'], ['muamalat', 'Bank Muamalat', 'gambar/BANK/muamalat.png'], ['bsn', 'myBSN', 'gambar/BANK/bsn.png'], ['agro', 'Agronet', 'gambar/BANK/agro.png']];
// Pustaka QR (qr.js, qrcode-generator MIT, disimpan dalam apps) dimuat bila perlu sahaja
function muatQr() {
  if (window.qrcode) return Promise.resolve();
  if (!muatQr.p) muatQr.p = new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = 'qr.js'; s.onload = ok; s.onerror = () => { muatQr.p = null; gagal(); }; document.head.appendChild(s); });
  return muatQr.p;
}
// Kod QR sebagai SVG (tajam bila dicetak)
function svgQr(teks) { const q = qrcode(0, 'M'); q.addData(teks); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: 'Kod QR' }); }
function lukisQr() {
  const el = $('qr-ujian'); if (!el || !S.bayar) return;
  muatQr().then(() => { el.innerHTML = svgQr(`UJIAN-JUARA|DEPOSIT|${S.bayar.kod}|RM${S.bayar.jumlah}|TIDAK-SAH-UNTUK-BAYARAN`); }).catch(() => { el.textContent = 'Kod QR tidak dapat dipaparkan.'; });
}
/* ===== Gerbang bayaran CHIP (pelancongan sahaja) =====
   Hidup bila JT.bayaran.penyedia = 'chip'. Umrah, percutian dan invois ejen dibayar di halaman CHIP (FPX, DuitNow QR, kad).
   Server kira jumlah dan sahkan bayaran melalui panggilan balik CHIP. JShop dan Juara Kasih kekal dengan skrin lama (ditahan).
   Badal dan DIY Trip dihantar sebagai permintaan; staf sahkan harga sebelum kutip bayaran. */
const chipHidup = () => (JT.bayaran || {}).penyedia === 'chip' && !!JT.apiJuara && !S.demo;
function vBayarChip(b) {
  if (b.ota) {
    if (b.permintaan) return `
    <div class="kad pad stack" style="gap:14px;max-width:560px;margin:0 auto">
      <span class="lencana hijau" style="align-self:flex-start">${ic('betul')}Permintaan dihantar</span>
      <h1 style="font-size:1.3rem;margin:0">${esc(b.ringkas ? b.ringkas.tajuk : 'Permintaan anda')}</h1>
      <p class="redup" style="margin:0">Staf Juara akan sahkan harga dan ketersediaan, kemudian hubungi anda melalui WhatsApp untuk cara bayaran. Tiada bayaran dikutip dalam apps untuk permintaan ini.</p>
      <a class="btn" href="${esc((b.ringkas && b.ringkas.seterusnya && b.ringkas.seterusnya[0]) || '#/')}">${esc((b.ringkas && b.ringkas.seterusnya && b.ringkas.seterusnya[1]) || 'Ke Utama')}</a>
    </div>`;
    return `
    <div class="stack" style="gap:16px;max-width:560px;margin:0 auto">
      <div class="kad pad stack" style="gap:6px">
        <span class="kecil redup">Anggaran</span>
        <b class="num" style="font-size:32px">${rm(b.jumlah)}</b>
        <span class="redup">${esc(b.perihal || '')}</span>
      </div>
      <div class="nota">${ic('info')}<span>Untuk ${b.ota === 'badal' ? 'badal' : 'DIY Trip'}, staf Juara sahkan harga dahulu dan hubungi anda melalui WhatsApp untuk bayaran. Tiada bayaran sekarang.</span></div>
      ${b.ralatChip ? `<p class="vc-ralat" role="alert">${esc(b.ralatChip)}</p>` : ''}
      <button class="btn penuh" type="button" data-aksi="bayar-chip"${b.proses ? ' disabled' : ''}>${b.proses ? 'Sedang menghantar…' : 'Hantar permintaan'}</button>
      <a href="${esc(b.balik || '#/')}" style="text-align:center">${esc(b.labelBalik || 'Kembali')}</a>
    </div>`;
  }
  // Emel resit pelanggan. Di telefon ejen, emel akaun ejen tidak dipakai untuk resit pelanggan.
  const perluEmel = !b.emel && !b.adaEmel && !(S.user && S.user.email && !modEjen());
  statusGerbang();
  if (b.gangguan || (S.gerbang && S.gerbang.keadaan === 'gangguan')) return vGangguan(b);
  return `
  <div class="stack" style="gap:16px;max-width:560px;margin:0 auto">
    ${(JT.bayaran || {}).mod === 'ujian' ? `<div class="jalur-ujian">${ic('info')}<span><b>Mod ujian.</b> Halaman CHIP dalam mod ujian. Guna kad ujian 4444 3333 2222 1111, tiada wang sebenar ditolak.</span></div>` : ''}
    <div class="kad pad stack" style="gap:6px">
      <span class="kecil redup">Bayar kepada Juara Travel & Tours Sdn Bhd</span>
      <b class="num" style="font-size:32px">${rm(b.jumlah)}</b>
      <span class="redup">${b.lawatan ? `Deposit ${b.bil} peserta${b.insurans ? ' + insurans perjalanan' : ''}` : `Deposit ${b.bil} jemaah${b.insurans || b.tren ? ' + tambahan' : ''}`} · ${esc(b.pakej)}${b.d ? ` · ${fTkh(b.d, 1)}` : ''}${b.kod ? ` (${esc(b.kod)})` : ''}</span>
    </div>
    <div class="nota">${ic('perisai')}<span>Anda akan dibawa ke halaman bayaran selamat CHIP. Pilih FPX perbankan internet, DuitNow QR atau kad di sana. Apps Juara tidak menyimpan maklumat bank atau kad anda.</span></div>
    ${perluEmel ? `<label class="medan">Emel untuk resit<input class="input" id="emel-chip" type="email" inputmode="email" autocomplete="email" value="${esc(b.emelChip || '')}"></label>` : ''}
    ${b.ralatChip ? `<p class="vc-ralat" role="alert">${esc(b.ralatChip)}</p>` : ''}
    <button class="btn penuh" type="button" data-aksi="bayar-chip"${b.proses ? ' disabled' : ''}>${b.proses ? 'Membuka halaman bayaran…' : `${ic('dompet')}Teruskan bayar ${rm(b.jumlah)}`}</button>
    <a href="${esc(b.balik || `#/tempah/${b.id}/${b.kod}`)}" style="text-align:center">${esc(b.labelBalik || 'Kembali ke tempahan')}</a>
  </div>`;
}
async function bayarChip() {
  const b = S.bayar; if (!b || b.proses) return;
  const eIn = $('emel-chip'); if (eIn) b.emelChip = eIn.value.trim();
  if (eIn && !/^\S+@\S+\.\S+$/.test(b.emelChip)) { b.ralatChip = 'Isi emel untuk terima resit bayaran.'; render(false); return; }
  b.proses = true; b.ralatChip = ''; render(false);
  try {
    if (b.ota) {
      await hantarDaftar({ ...b.muatan });
      if (b.ota === 'diy') { S.diy = null; store.set('diy', null); S.drafDiy = null; }
      if (b.ota === 'badal') S.drafBadal = null;
      b.permintaan = true;
    } else {
      let url;
      if (!b.invois) {
        // Rekod tempahan disimpan dahulu (menunggu bayaran), kemudian server beri pautan CHIP
        const r = simpanTuntut(await hantarDaftar({ jenis: b.lawatan ? 'lawatan' : 'tempah', ic: b.ic || '', bilikPecah: b.bilikPecah || undefined, jemaah: b.jemaah || [], insurans: b.insurans || 0, tren: b.tren || 0, tarikhId: b.tarikhId || '', nama: b.nama, tel: b.tel, emel: b.emel || b.emelChip || '', bil: b.bil, pakej: b.pakej, tarikh: b.d, kod: b.kod, bilik: b.bilik, nota: b.nota || '', voucher: b.voucher || '', setuju: true, cara: 'chip' }));
        if (S.vc) { delete S.vc.umrah; delete S.vc.lawatan; }
        if (r && r.id && r.t) { b.invois = { id: r.id, t: r.t }; b.balik = '#/invois/' + encodeURIComponent(r.id) + '/' + r.t; b.labelBalik = 'Lihat tempahan'; }
        if (r && r.invois) b.noInvois = r.invois;
        if (r && r.gangguan) { b.gangguan = true; S.gerbang = { keadaan: 'gangguan', t: Date.now() }; b.proses = false; render(false); return; }
        if (r && r.ralatBayar) throw new Error(r.ralatBayar + ' Tempahan anda sudah disimpan, tekan butang sekali lagi.');
        url = r && r.url;
      } else {
        const rr = await fetch(apiUrl('/bayar/mula'), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...b.invois, emel: b.emelChip || b.emel || '' }) });
        const j = await rr.json().catch(() => ({}));
        if (j.data && j.data.gangguan) { b.gangguan = true; if (j.data.invois) b.noInvois = j.data.invois; S.gerbang = { keadaan: 'gangguan', t: Date.now() }; b.proses = false; render(false); return; }
        if (!rr.ok) throw new Error(j.ralat || 'Pautan bayaran tidak dapat dibuat. Cuba lagi.');
        url = j.data && j.data.url;
      }
      if (!/^https:\/\//.test(url || '')) throw new Error('Pautan bayaran tidak diterima. Cuba lagi.');
      location.href = url; return;
    }
  } catch (e) { b.ralatChip = e.message; }
  b.proses = false; render(false);
}
/* Status gerbang bayaran (server semak CHIP setiap 10 minit). Disimpan 60 saat. */
async function statusGerbang(paksa) {
  if (!chipHidup() || statusGerbang.sedang || (!paksa && S.gerbang && Date.now() - S.gerbang.t < 60e3)) return S.gerbang;
  statusGerbang.sedang = true;
  try {
    const j = await (await fetch(apiUrl('/bayar/status'), { headers: { Accept: 'application/json' } })).json();
    const lama = S.gerbang && S.gerbang.keadaan;
    S.gerbang = { keadaan: (j.data && j.data.keadaan) || 'ok', sejak: j.data && j.data.sejak, t: Date.now() };
    if (lama && lama !== S.gerbang.keadaan) { if (S.bayar && S.gerbang.keadaan === 'ok') S.bayar.gangguan = false; render(false); }
  } catch (e) { S.gerbang = { keadaan: (S.gerbang && S.gerbang.keadaan) || 'ok', t: Date.now() }; }
  statusGerbang.sedang = false;
  return S.gerbang;
}
// Gerbang ada gangguan: tempahan sudah disimpan (atau belum dibuat), beri pilihan lain
function vGangguan(b) {
  const bk = (JT.bayaran || {}).bank || {}, adaBank = bk.akaun && bk.bank;
  const inv = b.noInvois || (b.invoisNo) || '';
  const mesej = `Assalamualaikum Juara Travel. Gerbang bayaran dalam apps ada gangguan. Saya ingin bayar deposit ${rm(b.jumlah)} untuk ${b.pakej || 'tempahan'}${b.d ? ' (' + fTkh(b.d, 1) + ')' : ''}${inv ? ', invois ' + inv : ''}, atas nama ${b.nama || ''}.`;
  return `
  <div class="stack" style="gap:16px;max-width:560px;margin:0 auto">
    <div class="kad pad stack" style="gap:8px">
      <span class="lencana" style="align-self:flex-start">${ic('info')}Gangguan bayaran dalam talian</span>
      <b class="num" style="font-size:28px">${rm(b.jumlah)}</b>
      <span class="redup">${esc(b.pakej || '')}${b.d ? ' · ' + fTkh(b.d, 1) : ''}</span>
      <p style="margin:0">Halaman bayaran kami tidak dapat dihubungi buat masa ini. ${b.invois ? 'Tempahan anda sudah disimpan dan tempat anda dipegang selama 3 hari.' : 'Tiada wang ditolak.'}</p>
    </div>
    <section class="kad pad stack" style="gap:10px">
      <h2 style="margin:0;font-size:1.05rem">Pilihan 1: Tunggu dan bayar dalam apps</h2>
      <p class="redup" style="margin:0">Sistem semak setiap 10 minit. ${b.invois ? 'Bila sudah pulih, kami hantar notifikasi dan anda boleh bayar dari halaman tempahan.' : 'Simpan tempahan dahulu supaya tempat anda dipegang 3 hari. Bila pulih, kami hantar notifikasi untuk bayar.'}</p>
      ${b.invois ? '' : `<button class="btn penuh" type="button" data-aksi="bayar-chip"${b.proses ? ' disabled' : ''}>${b.proses ? 'Menyimpan…' : 'Simpan tempahan dan pegang tempat'}</button>`}
      ${b.ralatChip ? `<p class="vc-ralat" role="alert">${esc(b.ralatChip)}</p>` : ''}
      <button class="btn garis penuh" type="button" data-aksi="gerbang-cuba">Cuba semula sekarang</button>
    </section>
    <section class="kad pad stack" style="gap:10px">
      <h2 style="margin:0;font-size:1.05rem">Pilihan 2: Pindahan bank</h2>
      ${adaBank ? `<dl class="py-pecahan"><div><dt>Bank</dt><dd>${esc(bk.bank)}</dd></div><div><dt>No akaun</dt><dd class="num">${esc(bk.akaun)}</dd></div><div><dt>Nama akaun</dt><dd>${esc(bk.nama || 'Juara Travel & Tours Sdn Bhd')}</dd></div>${inv ? `<div><dt>Rujukan</dt><dd class="num">${esc(inv)}</dd></div>` : ''}</dl>
      <p class="redup kecil" style="margin:0">Selepas pindahan, hantar resit bank melalui WhatsApp. Staf Juara sahkan dan resit rasmi masuk dalam apps.</p>` : `<p class="redup" style="margin:0">Staf Juara akan beri butiran akaun bank dan sahkan bayaran anda. Resit rasmi akan masuk dalam apps.</p>`}
      <a class="btn penuh" href="${wa(mesej)}" target="_blank" rel="noopener">${adaBank ? 'Hantar resit bank melalui WhatsApp' : 'WhatsApp Juara untuk butiran bank'}</a>
    </section>
    <a href="${esc(b.balik || '#/')}" style="text-align:center">${esc(b.labelBalik || 'Kembali')}</a>
  </div>`;
}
function vBayar() {
  const b = S.bayar;
  if (!b) return kosong('IL-07', 'Tiada', 'Tiada bayaran untuk diproses', 'Mulakan dari halaman pakej.', `<a class="btn" href="#/pakej">Senarai pakej</a>`);
  if (b.ota && (b.resit || b.menunggu)) return resitOta(b);
  if (b.jenis && (b.resit || b.menunggu || b.hasil || b.ralatNiaga)) return resitNiaga(b);
  if (b.resit) return vResit(b);
  if (chipHidup() && !b.jenis) return vBayarChip(b);
  // JShop dan Juara Kasih ditahan: tiada skrin bayaran contoh bila bayaran sebenar (CHIP) hidup
  if (chipHidup() && b.jenis) return `
  <div class="kad pad stack" style="gap:12px;max-width:520px;margin:0 auto">
    <span class="lencana amber" style="align-self:flex-start">${ic('jam')}Akan dibuka</span>
    <h1 style="font-size:1.3rem;margin:0">Bayaran ${b.jenis === 'kasih' ? 'Juara Kasih' : 'JShop'} belum dibuka</h1>
    <p class="redup" style="margin:0">Bayaran dalam talian untuk ${b.jenis === 'kasih' ? 'Juara Kasih' : 'JShop'} sedang disediakan. Tiada bayaran diambil. Hubungi Juara melalui WhatsApp jika anda mahu membeli sekarang.</p>
    <a class="btn garis" href="${esc(b.balik || '#/kedai')}">${esc(b.labelBalik || 'Kembali')}</a>
  </div>`;
  if (b.alih) return `
  <div class="kad kosong" style="max-width:480px;margin:0 auto">
    ${b.bankLogo ? `<img src="${esc(b.bankLogo)}" alt="${esc(b.bankNama)}" style="height:56px;object-fit:contain">` : `<b style="font-size:22px">${esc(b.bankNama)}</b>`}
    <h1 style="font-size:1.4rem">Membawa anda ke ${esc(b.bankNama)}…</h1>
    <p class="redup">Mod ujian: dalam mod sebenar, anda log masuk ke perbankan internet ${esc(b.bankNama)} dan sahkan bayaran ${rm(b.jumlah)} kepada Juara Travel & Tours Sdn Bhd.</p>
    <div class="pemutar" aria-hidden="true"></div>
  </div>`;
  const k = S.kaedah || 'fpx', bank = S.bankPilih || 'maybank';
  const kaedahIsi = k === 'fpx'
    ? `<div class="senarai-bank" role="radiogroup" aria-label="Pilih bank">${BANK_FPX.map(([id, n, logo]) => `<button type="button" role="radio" aria-checked="${bank === id}" class="bank${bank === id ? ' dipilih' : ''}" data-aksi="pilih-bank" data-nilai="${id}">${logo ? `<img src="${logo}" alt="" loading="lazy">` : ''}<span>${esc(n)}</span></button>`).join('')}</div>`
    : k === 'kad' ? `<div class="nota">${ic('info')}<span>Dalam mod sebenar, anda dibawa ke halaman selamat penyedia pembayaran untuk isi butiran kad. Apps Juara tidak menyimpan nombor kad.</span></div>`
    : `<div class="qr-kotak"><span class="qr-label">DuitNow QR · Mod ujian</span><div id="qr-ujian" class="qr" aria-label="Kod QR ujian"></div><b class="num" style="font-size:22px">${rm(b.jumlah)}</b><span class="kecil redup">Imbas dengan Touch 'n Go, Boost, GrabPay, MAE atau apps bank.<br><b>Kod ini untuk ujian dan tidak boleh digunakan untuk bayar.</b></span></div>`;
  if (k === 'qr') setTimeout(lukisQr, 0);
  const bankN = (BANK_FPX.find(x => x[0] === bank) || BANK_FPX[0])[1];
  return `
  <div class="stack" style="gap:16px;max-width:560px;margin:0 auto">
    <div class="jalur-ujian">${ic('info')}<span><b>Mod ujian.</b> Gerbang pembayaran sedang disambungkan. Tiada wang sebenar ditolak dan tiada maklumat bank diminta.</span></div>
    <div class="kad pad stack" style="gap:6px">
      <span class="kecil redup">Bayar kepada Juara Travel & Tours Sdn Bhd</span>
      <b class="num" style="font-size:32px">${rm(b.jumlah)}</b>
      <span class="redup">${b.perihal ? esc(b.perihal) : `${b.lawatan ? `Deposit ${b.bil} peserta${b.insurans ? ' + insurans perjalanan' : ''}` : `Deposit ${b.bil} jemaah${b.insurans || b.tren ? ' + tambahan' : ''}`} · ${esc(b.pakej)} · ${fTkh(b.d, 1)} (${esc(b.kod)})`}</span>
    </div>
    <h2>Kaedah bayaran</h2>
    <div class="cips" role="group" aria-label="Kaedah bayaran">${[['fpx', 'FPX perbankan internet'], ['qr', 'DuitNow QR'], ['kad', 'Kad debit / kredit']].map(([v, n]) => `<button type="button" class="cip" aria-pressed="${k === v}" data-aksi="kaedah" data-nilai="${v}">${n}</button>`).join('')}</div>
    ${kaedahIsi}
    <button class="btn penuh" type="button" data-aksi="bayar-ujian"${b.proses ? ' disabled' : ''}>${b.proses ? 'Sedang memproses…' : k === 'qr' ? 'Saya dah imbas dan bayar (ujian)' : k === 'fpx' ? `Bayar ${rm(b.jumlah)} dengan ${esc(bankN)} (ujian)` : `Bayar ${rm(b.jumlah)} (ujian)`}</button>
    <a href="${esc(b.balik || `#/tempah/${b.id}/${b.kod}`)}" style="text-align:center">${esc(b.labelBalik || 'Kembali ke tempahan')}</a>
  </div>`;
}
function bayarUjian() {
  const b = S.bayar; if (!b || b.proses) return;
  const k = S.kaedah || 'fpx', bank = BANK_FPX.find(x => x[0] === (S.bankPilih || 'maybank')) || BANK_FPX[0];
  b.kaedah = k === 'kad' ? 'Kad debit / kredit' : k === 'qr' ? 'DuitNow QR' : 'FPX · ' + bank[1];
  b.proses = true;
  if (k === 'fpx') { b.alih = true; b.bankNama = bank[1]; b.bankLogo = bank[2]; }
  render(false);
  setTimeout(() => {
    const d = new Date(Date.now() + 8 * 3600e3);
    b.resit = 'JT' + d.toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    b.masa = new Date().toISOString(); b.proses = false; b.alih = false;
    if (b.ota) { selesaiOta(b); return; }
    if (b.jenis) { selesaiNiaga(b); return; }
    if (b.invois) {
      const { id, t } = b.invois;
      if (S.demo && S.invoisDemo && S.invoisDemo[id]) Object.assign(S.invoisDemo[id].data, { status: 'baru', resit: b.resit, kaedah: b.kaedah, dibayar: b.jumlah, dibayarPada: b.masa });
      else fetch(apiUrl('/invois/bayar'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, t, resit: b.resit, kaedah: b.kaedah }), keepalive: true }).then(() => { if (S.invois) delete S.invois[id]; muatTempahanApps(); }).catch(() => {});
      render(); return;
    }
    hantarDaftar({ jenis: b.lawatan ? 'lawatan' : 'tempah', ic: b.ic || '', bilikPecah: b.bilikPecah || undefined, dibayar: b.jumlah, jemaah: b.jemaah || [], insurans: b.insurans || 0, tren: b.tren || 0, tarikhId: b.tarikhId || '', nama: b.nama, tel: b.tel, emel: b.emel, bil: b.bil, pakej: b.pakej, tarikh: b.d, kod: b.kod, bilik: b.bilik, nota: [b.nota, `Deposit UJIAN ${rm(b.jumlah)} · ${b.kaedah} · resit ${b.resit}`].filter(Boolean).join(' | '), resit: b.resit, kaedah: b.kaedah, voucher: b.voucher || '', setuju: true }, true).then(simpanTuntut).then(() => muatTempahanApps()).catch(() => {});
    if (S.vc) { delete S.vc.umrah; delete S.vc.lawatan; }
    render();
  }, k === 'fpx' ? 2600 : 1400);
}
function vResit(b) {
  const msg = ['Assalamualaikum Juara Travel. Saya telah membayar deposit (UJIAN):', `No resit: ${b.resit}`, `Jumlah: ${rm(b.jumlah)} (${b.kaedah})`, `Pakej: ${b.pakej}`, `Berlepas: ${fTkh(b.d, 1)} (${b.kod})`, (b.lawatan ? `Peserta: ${b.bil} orang` + (b.insurans ? ` · insurans ${rm(b.insurans)}` : '') : `Bilik: ${b.bilikN} · ${b.bil} orang` + (b.insurans ? ` · takaful ${rm(b.insurans)}` : '') + (b.tren ? ` · tren ${rm(b.tren)}` : '')), `Nama: ${b.nama}`, `Telefon: ${b.tel}`].join('\n');
  return `
  <div class="stack resit" style="gap:16px;max-width:560px;margin:0 auto">
    <div class="jalur-ujian">${ic('info')}<span><b>Resit ujian.</b> Tiada wang sebenar dibayar.</span></div>
    <div class="kad pad stack" style="gap:14px">
      <span class="lencana hijau" style="align-self:flex-start">${ic('betul')}Bayaran berjaya</span>
      <div><span class="kecil redup">No resit</span><br><b class="num" style="font-size:20px">${esc(b.resit)}</b></div>
      <div class="jadual-harga" style="border:1px solid var(--garis);border-radius:10px">
        <div><span>Pakej</span><b style="text-align:right">${esc(b.pakej)}</b></div>
        <div><span>Berlepas</span><b>${fTkh(b.d, 1)} · ${esc(b.kod)}</b></div>
        ${b.lawatan ? `<div><span>Peserta</span><b>${b.bil} orang</b></div>${b.insurans ? `<div><span>${esc(JT.insurans.nama)} × ${jmBil(b.jemaah || [], 'ins')}</span><b class="num">${rm(b.insurans)}</b></div>` : ''}` : `<div><span>Bilik</span><b>${esc(b.bilikN)} · ${b.bil} orang</b></div>${b.insurans ? `<div><span>${esc(JT.insurans.nama)} × ${jmBil(b.jemaah || [], 'ins')}</span><b class="num">${rm(b.insurans)}</b></div>` : ''}${b.tren ? `<div><span>Tiket tren Haramain × ${jmBil(b.jemaah || [], 'tren')}</span><b class="num">${rm(b.tren)}</b></div>` : ''}`}
        <div><span>Pembayar</span><b>${esc(b.nama)}</b></div>
        <div><span>Kaedah</span><b>${esc(b.kaedah)}</b></div>
        <div><span>Tarikh bayar</span><b>${new Date(b.masa).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' })}</b></div>
        <div><span>${b.lawatan && b.insurans ? 'Dibayar (deposit + insurans)' : b.insurans || b.tren ? 'Dibayar (deposit + tambahan)' : 'Deposit dibayar'}</span><b class="num">${rm(b.jumlah)}</b></div>
        ${b.diskaun ? `<div><span>Voucher ${esc(b.voucher)}</span><b class="num">- ${rm(b.diskaun)}</b></div>` : ''}
        <div><span class="redup">Baki anggaran</span><span class="num redup">${rm(b.jumlahPenuh - b.jumlah - (b.diskaun || 0))}</span></div>
      </div>
      ${b.emel ? `<p class="kecil" style="margin:0">${ic('betul')} Emel pengesahan dengan butiran penuh tempahan dihantar ke <b>${esc(b.emel)}</b>.</p>` : ''}
      ${b.lawatan ? '' : `<p class="redup kecil">Staf Juara akan hubungi anda dalam 1 hari bekerja untuk sahkan tempat dan senarai dokumen. ${S.user ? 'Status tempahan boleh disemak di Utama.' : 'Log masuk dengan Google untuk semak status tempahan ini kemudian.'}</p>
      ${S.user ? '' : '<a class="btn garis" href="#/masuk">Log masuk untuk semak status</a>'}`}
    </div>
    ${(b.jemaah || []).length ? `<div class="kad pad stack" style="gap:10px">
      <b>Senarai ${b.lawatan ? 'peserta' : 'jemaah'}</b>
      <ol class="jm-resit">${b.jemaah.map((x, i) => `<li><span class="jm-no num">${i + 1}</span><span class="stack" style="gap:0;min-width:0"><b>${x.nama ? esc(x.nama) : '<span class="seat-sikit">Nama belum diisi</span>'}</b></span></li>`).join('')}</ol>
    </div>` : ''}
    ${b.lawatan ? `<div class="kad pad stack langkah-pasport" style="gap:10px">
      <span class="kecil" style="font-weight:600;color:var(--merah)">Langkah terakhir</span>
      <b style="font-size:1.25rem">Imbas pasport setiap peserta</b>
      <span class="redup">Itu sahaja dokumen yang diperlukan. Halakan kamera ke muka surat berfoto, apps akan baca nama, nombor dan tarikh luput. Staf Juara sahkan tempat dalam 1 hari bekerja.</span>
      <a class="btn penuh" href="#/dokumen/pasport">${ic('buku')}Imbas pasport sekarang</a>
    </div>` : (b.jemaah || []).some(x => !x.nama) ? `<div class="kad pad stack langkah-pasport" style="gap:10px">
      <span class="kecil" style="font-weight:600;color:var(--merah)">Langkah seterusnya</span>
      <b style="font-size:1.25rem">Lengkapkan nama jemaah</b>
      <span class="redup">Imbas pasport setiap jemaah dalam apps. Nama, nombor pasport dan tarikh luput diisi automatik.</span>
      <a class="btn penuh" href="#/dokumen">${ic('buku')}Imbas pasport jemaah</a>
    </div>` : ''}
    ${b.invois ? `<a class="btn garis" href="${esc(b.balik)}">${ic('resit')}Lihat invois</a>` : ''}
    <div class="grid-2"><button class="btn garis" type="button" data-aksi="cetak">Simpan resit (PDF)</button><a class="btn" href="${esc(wa(msg))}" target="_blank" rel="noopener">${ic('telefon')}Hantar resit ke Juara</a></div>
    <a href="${b.lawatan ? '#/lawatan' : '#/pakej'}" style="text-align:center">Lihat pakej lain</a>
  </div>`;
}

/* Senarai bulan ke hadapan untuk pilihan "bila" */
function bulanDepan(n, mula = 0) {
  const d = new Date(Date.now() + 8 * 3600e3), out = [];
  for (let i = mula; i < mula + n; i++) { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + i, 1)); out.push(x.toISOString().slice(0, 7)); }
  return out;
}
const NOTIS_PDPA = 'Saya bersetuju maklumat ini digunakan oleh Juara Travel untuk menghubungi saya tentang kursus dan pakej umrah, mengikut Akta Perlindungan Data Peribadi 2010.';
function simpanTuntut(x) {
  if (x && x.id && x.tuntut) { const L = store.get('tuntut', []).filter(t => t.id !== x.id); L.push({ id: x.id, token: x.tuntut }); store.set('tuntut', L.slice(-10)); }
  return x;
}
async function muatTempahanApps() {
  if (!S.user || muatTempahanApps.sedang) return; muatTempahanApps.sedang = true;
  try {
    const api = (JT.apiJuara || '').replace(/\/$/, ''), h = { Authorization: 'Bearer ' + await S.user.getIdToken(), 'Content-Type': 'application/json', Accept: 'application/json' };
    const L = store.get('tuntut', []);
    if (L.length) { const r = await fetch(api + '/tempahan/tuntut', { method: 'POST', headers: h, body: JSON.stringify({ senarai: L }) }); if (r.ok) store.set('tuntut', []); }
    const r = await fetch(api + '/tempahan-saya', { headers: h }), j = await r.json().catch(() => ({}));
    S.tempahanApps = r.ok ? (j.data || []) : [];
    if (r.ok) luarSimpan('tempahan', S.tempahanApps);
  } catch (e) { const c = luarBaca('tempahan'); S.tempahanApps = S.tempahanApps || (c ? c.d : []); }
  muatTempahanApps.sedang = false; render(false);
}
async function hantarDaftar(d, keepalive) {
  const api = (JT.apiJuara || '').replace(/\/$/, '');
  if (!api) throw new Error('Pendaftaran belum tersedia dalam paparan ini.');
  const h = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (S.user) { try { h.Authorization = 'Bearer ' + await S.user.getIdToken(); } catch (e) { /* tanpa log masuk */ } }
  const ej = ejenAktif(); if (ej && !d.ejen) d = { ...d, ejen: ej.kod };
  const mt = d.jenis === 'tempah' && typeof mtwPilih === 'function' && mtwPilih(); if (mt && !mt.contoh && !d.mutawwif) d = { ...d, mutawwif: mt.kod };
  const r = await fetch(api + '/daftar', { method: 'POST', headers: h, body: JSON.stringify(typeof gTambahDaftar === 'function' ? { ...d, ...gTambahDaftar() } : d), keepalive: !!keepalive });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.ralat || 'Pendaftaran gagal. Cuba lagi.');
  return j.data;
}
/* ===== Kod jemaah: ketua beri setiap jemaah apps sendiri ===== */
const fKod = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^JT/, '').slice(0, 6);
function pautanKod(kod) { return location.origin + location.pathname + '#/masuk-kod/' + kod; }
function vMasukKod(kodArg) {
  const kod = fKod(kodArg || (S.drafKod && S.drafKod.kod) || '');
  return `
  <div class="panel masuk-bingkai">
    <div class="masuk-kepala"><span class="bulat-ikon">${ic('kunci')}</span><h1>Masuk guna kod</h1><p class="redup">Untuk jemaah yang didaftarkan oleh wakil atau ahli keluarga. Masukkan kod yang dihantar oleh pendaftar atau wakil anda, dan nombor IC anda.</p></div>
    <form class="stack" data-borang="masuk-kod" novalidate>
      <label class="medan">Kod dari pendaftar atau wakil anda<input class="input num kod-jemaah" name="kod" autocapitalize="characters" autocomplete="off" placeholder="JT-4K7P9Q" maxlength="9" required value="${kod ? 'JT-' + esc(kod) : ''}"></label>
      <label class="medan">No kad pengenalan anda<input class="input num" name="ic" inputmode="numeric" autocomplete="off" placeholder="000000-00-0000" maxlength="14" required></label>
      <p class="kecil" id="ralat-kod" role="alert" style="color:var(--merah)"></p>
      <button class="btn penuh" type="submit">Masuk</button>
    </form>
    <div class="nota">${ic('perisai')}<span>Kod hanya boleh diguna sekali. Selepas masuk, telefon ini kekal log masuk. Untuk guna telefon lain, sahkan nombor telefon anda dalam Akaun.</span></div>
    <div class="masuk-kaki"><a href="#/masuk">Cara log masuk lain</a><a href="#/bantuan">Perlukan bantuan?</a></div>
  </div>`;
}
async function masukKod(f) {
  const d = Object.fromEntries(new FormData(f)), salah = $('ralat-kod'), btn = f.querySelector('button[type=submit]');
  const kod = fKod(d.kod), icNo = String(d.ic || '').replace(/\D/g, '');
  S.drafKod = { kod };
  const ralat = kod.length !== 6 ? 'Kod tidak lengkap. Contoh: JT-4K7P9Q' : icNo.length !== 12 ? 'Nombor IC mesti 12 digit.' : '';
  if (ralat) { salah.textContent = ralat; return; }
  if (!JT.apiJuara || !AUTH) { salah.textContent = 'Masuk guna kod belum tersedia dalam paparan ini.'; return; }
  btn.disabled = true; btn.textContent = 'Sedang semak…'; salah.textContent = '';
  try {
    const h = { 'Content-Type': 'application/json' };
    if (S.user) h.Authorization = 'Bearer ' + await S.user.getIdToken();
    const r = await fetch(apiUrl('/jemputan/masuk'), { method: 'POST', headers: h, body: JSON.stringify({ kod, ic: icNo }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.ralat || 'Kod tidak dapat disahkan. Cuba lagi.');
    if (j.data.token) await AUTH.signInWithCustomToken(j.data.token);
    S.drafKod = null; S.tempahanApps = null; S.user = AUTH.currentUser;
    // IC yang baru disahkan dengan kod diingat pada akaun ini: borang Maklumat jemaah terisi, dan rekod Juara dicari sendiri
    if (S.user && !store.get(icKunci(), '')) store.set(icKunci(), icNo);
    toast(j.data.nama ? 'Selamat datang, ' + tajukKes(j.data.nama) : 'Tempahan disambung ke akaun anda');
    location.hash = '#/saya'; muatTempahanApps();
  } catch (e) { salah.textContent = e.message; btn.disabled = false; btn.textContent = 'Masuk'; }
}

// Panel ketua: kod untuk setiap jemaah dalam tempahan yang dia buat
function panelKodJemaah() {
  const L = (S.tempahanApps || []).filter(t => t.peranan === 'ketua' && t.status !== 'batal' && (t.jemaah || []).length > 1 && (!t.tarikh || t.tarikh >= hariIni()));
  if (!L.length) return '';
  return panel('Apps untuk setiap jemaah', `<p class="kecil redup" style="margin:0">Anda pendaftar tempahan ini. Beri setiap jemaah kod sendiri supaya masing-masing terima peringatan, nampak jadual dan dokumen sendiri, dan boleh baca buku panduan umrah dalam apps.</p>` + L.map(t => `
    <div class="kod-tempahan"><b>${esc(t.pakej || 'Pakej umrah')}</b><span class="kecil redup">${t.tarikh ? fTkh(t.tarikh, 1) : ''}${t.kod ? ' · ' + esc(t.kod) : ''}</span>
    <ol class="jm-kod">${t.jemaah.map((j, i) => {
      const k = t.id + ':' + i, baru = S.kodBaru && S.kodBaru.k === k ? S.kodBaru : null, buka = S.kodBuka === k;
      const status = j.apps ? `<span class="lencana hijau">${ic('betul')}Ada apps</span>` : baru || j.kod ? `<span class="lencana amber">Kod dihantar</span>` : '';
      const mesej = baru && `Assalamualaikum ${tajukKes(baru.nama || '')}. Ini kod apps Juara Travel anda untuk ${t.pakej || 'umrah'}${t.tarikh ? ' (' + fTkh(t.tarikh, 1) + ')' : ''}.\n\nKod: ${baru.kod}\nBuka: ${pautanKod(baru.kod)}\n\nMasukkan kod ini dan nombor IC anda. Kod sah hingga ${fTkh(baru.tamat.slice(0, 10), 1)} dan hanya boleh diguna sekali.`;
      return `<li><span class="jm-no num">${i + 1}</span><span class="jm-kod-isi">
        <span class="baris" style="align-items:center;gap:8px"><b>${j.nama ? esc(j.nama) : '<span class="seat-sikit">Nama belum diisi</span>'}</b>${status}</span>
        ${j.apps ? '' : baru ? `<span class="kod-besar num">${esc(baru.kod)}</span>
          <span class="grid-2"><a class="btn kecil" href="${esc('https://wa.me/?text=' + encodeURIComponent(mesej))}" target="_blank" rel="noopener">${ic('telefon')}Kongsi di WhatsApp</a><button class="btn garis kecil" type="button" data-aksi="salin" data-nilai="${esc(mesej)}">${ic('salin')}Salin mesej</button></span>`
        : buka ? `<form class="stack kod-borang" data-borang="buat-kod" data-id="${esc(t.id)}" data-indeks="${i}" novalidate style="gap:8px">
            ${j.nama ? '' : `<label class="medan">Nama seperti dalam pasport<input class="input" name="nama" autocomplete="off" required></label>`}
            <label class="medan">No IC jemaah ini<input class="input num" name="ic" inputmode="numeric" autocomplete="off" placeholder="000000-00-0000" maxlength="14" required></label>
            <span class="kecil redup">IC tidak disimpan. Ia hanya digunakan untuk sahkan jemaah semasa masuk.</span>
            <p class="kecil" id="ralat-buat-kod" role="alert" style="color:var(--merah);margin:0"></p>
            <span class="grid-2"><button class="btn kecil" type="submit">Buat kod</button><button class="btn garis kecil" type="button" data-aksi="kod-tutup">Batal</button></span>
          </form>`
        : `<button class="pautan-kecil" type="button" data-aksi="kod-buka" data-nilai="${esc(k)}">${j.kod ? 'Buat kod baru' : 'Beri kod apps'}</button>${j.kod ? `<span class="kecil redup">Kod sah hingga ${fTkh(j.kod, 1)}</span>` : ''}`}
      </span></li>`;
    }).join('')}</ol></div>`).join(''), '', 'panel-kod');
}
async function buatKod(f) {
  const d = Object.fromEntries(new FormData(f)), salah = $('ralat-buat-kod'), btn = f.querySelector('button[type=submit]');
  const icNo = String(d.ic || '').replace(/\D/g, '');
  if (d.nama !== undefined && String(d.nama).trim().length < 2) { salah.textContent = 'Sila isi nama jemaah.'; return; }
  if (icNo.length !== 12) { salah.textContent = 'Nombor IC mesti 12 digit.'; return; }
  if (S.demo) { S.kodBaru = { k: f.dataset.id + ':' + f.dataset.indeks, kod: 'JT-' + Math.random().toString(36).slice(2, 8).toUpperCase().replace(/[01ILO]/g, '7'), nama: d.nama || '', tamat: new Date(Date.now() + 30 * 864e5).toISOString() }; S.kodBuka = null; render(false); return; }
  btn.disabled = true; btn.textContent = 'Sedang buat…';
  try {
    const r = await fetch(apiUrl('/jemputan/buat'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await S.user.getIdToken() }, body: JSON.stringify({ id: f.dataset.id, indeks: +f.dataset.indeks, ic: icNo, nama: d.nama }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.ralat || 'Kod tidak dapat dibuat. Cuba lagi.');
    S.kodBaru = { k: f.dataset.id + ':' + f.dataset.indeks, ...j.data }; S.kodBuka = null;
    const t = (S.tempahanApps || []).find(x => x.id === f.dataset.id); if (t && t.jemaah[+f.dataset.indeks]) Object.assign(t.jemaah[+f.dataset.indeks], { nama: j.data.nama || t.jemaah[+f.dataset.indeks].nama, kod: j.data.tamat.slice(0, 10) });
    render(false);
  } catch (e) { salah.textContent = e.message; btn.disabled = false; btn.textContent = 'Buat kod'; }
}

/* ===== Ejen Juara: kod dan pautan rujukan ===== */
function ejenAktif() { const e = store.get('ejen', null); return e && e.kod ? e : null; }
async function semakEjen(kod, senyap) {
  kod = String(kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^AG\d{1,7}$/.test(kod)) { if (!senyap) toast('Kod ejen tidak sah. Contoh: AG1234'); return null; }
  if (!JT.apiJuara) { if (!senyap) toast('Kod ejen belum tersedia dalam paparan ini.'); return null; }
  try {
    const r = await fetch(apiUrl('/ejen/kod?k=' + kod)), j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.ralat || 'Kod ejen tidak dijumpai.');
    const e = { ...j.data, masa: Date.now() }; store.set('ejen', e);
    toast('Didaftarkan bersama ejen ' + e.nama); render(false); return e;
  } catch (x) { if (!senyap) toast(x.message); return null; }
}
function kotakEjen() {
  const e = ejenAktif();
  if (e) return `<div class="kotak-ejen"><span class="ke-ikon">${ic('orang')}</span><span class="ke-teks"><span class="kecil redup">Didaftarkan bersama ejen</span><b>${esc(e.nama)}</b><span class="kecil redup">${esc([e.cawangan, e.kod].filter(Boolean).join(' · '))}</span><span class="kecil redup">Ejen anda boleh lihat nama dan nombor telefon dalam pendaftaran ini untuk bantu urusan anda.</span></span><button type="button" class="pautan-kecil" data-aksi="ejen-buang">Buang</button></div>`;
  return `<details class="kotak-ejen tutup"><summary><span class="ke-ikon">${ic('orang')}</span>Ada kod ejen Juara? (pilihan)</summary><div class="ke-isi"><input class="input num" id="input-ejen" autocapitalize="characters" autocomplete="off" placeholder="Contoh: AG1234" maxlength="10"><button type="button" class="btn garis" data-aksi="ejen-semak">Guna kod</button></div></details>`;
}
const JENIS_RUJ = { tempah: 'Umrah', lawatan: 'Pelancongan', kursus: 'Kursus', haji: 'Haji', badal: 'Badal', diy: 'DIY Trip' };
const STATUS_RUJ = { invois: 'Menunggu bayaran', sebutharga: 'Menunggu sebut harga', baru: 'Baru', diproses: 'Disemak staf', disahkan: 'Disahkan', batal: 'Batal' };
function pautanEjen(kod) { return location.origin + location.pathname + '?ejen=' + kod; }
async function muatEjenSaya() {
  if (!S.user || muatEjenSaya.sedang) return; muatEjenSaya.sedang = true;
  try {
    const r = await fetch(apiUrl('/ejen/saya'), { headers: { Authorization: 'Bearer ' + await S.user.getIdToken() } }), j = await r.json().catch(() => ({}));
    S.ejenSaya = r.ok ? j.data : { tiada: true, ralat: r.status === 404 ? '' : (j.ralat || 'Panel ejen tidak dapat dibuka. Cuba lagi.') };
  } catch (e) { S.ejenSaya = { tiada: true, ralat: 'Tiada internet. Cuba lagi.' }; }
  muatEjenSaya.sedang = false; render(false);
}
const DEMO_EJEN = () => ({ kod: 'AG0', nama: 'Hafiz Rahman', cawangan: 'Ibu Pejabat, Ampang', rujukan: [
  ...Object.entries(demoInvois()).reverse().map(([id, x]) => ({ id, t: x.t, invois: x.data.invois, jenis: 'tempah', nama: x.data.nama.toUpperCase(), tel: '', pakej: x.data.pakej, bil: x.data.bil, status: x.data.status, masa: x.data.masa, deposit: x.data.dibayar ? x.data.depositPerlu : 0 })),
  { jenis: 'tempah', nama: 'SITI AISYAH BINTI KAMAL', tel: '', pakej: CONTOH.pakej, bil: 1, status: 'baru', deposit: 100, masa: new Date(Date.now() - 3600e3).toISOString() },
  { jenis: 'kursus', nama: 'MOHD AZLAN BIN RAZAK', tel: '', pakej: 'Kursus umrah percuma', bil: 2, status: 'baru', masa: new Date(Date.now() - 864e5).toISOString() },
  { jenis: 'tempah', nama: 'NORAINI BINTI ISMAIL', tel: '', pakej: CONTOH.pakej, bil: 4, status: 'disahkan', deposit: 400, masa: new Date(Date.now() - 2 * 864e5).toISOString() },
  { jenis: 'haji', nama: 'ROSLAN BIN OMAR', tel: '', pakej: 'Haji Al-Furqan', bil: 2, status: 'diproses', masa: new Date(Date.now() - 5 * 864e5).toISOString() },
  // Contoh jualan awal tahun supaya panel komisen menunjukkan kemajuan tier
  ...[['HASNAH BINTI YUSOF', 5, 40], ['ZULKIFLI BIN AHMAD', 6, 70], ['FAUZIAH BINTI MAT ISA', 3, 110], ['AHMAD FAIZAL BIN SALLEH', 4, 160], ['ROSNAH BINTI ABU BAKAR', 4, 220]]
    .map(([nama, bil, hari]) => ({ jenis: 'tempah', nama, tel: '', pakej: CONTOH.pakej, bil, status: 'disahkan', deposit: 100 * bil, masa: new Date(Date.now() - Math.min(hari, Math.floor((Date.now() - Date.UTC(tahunMY(), 0, 1)) / 864e5)) * 864e5).toISOString() }))] });
/* ===== Komisen ejen: berperingkat ikut bilangan pax tahun semasa (kadar dalam JT.komisen) ===== */
const tahunMY = () => new Date(Date.now() + 8 * 3600e3).getUTCFullYear();
function kadarPax(n, tier) { let t = tier[0]; for (const x of tier) if (n >= x.dari) t = x; return t; }
// Komisen untuk pax ke-(dari+1) hingga ke-(dari+bil), setiap pax ikut tier tempat dia jatuh
const komisenJulat = (dari, bil, tier) => { let s = 0; for (let n = dari + 1; n <= dari + bil; n++) s += kadarPax(n, tier).kadar; return s; };
function kiraKomisen(R) {
  const K = JT.komisen; if (!K || !K.tier || !K.tier.length) return null;
  const tier = [...K.tier].sort((p, q) => p.dari - q.dari), thn = tahunMY();
  const layak = x => (K.jenis || ['tempah']).includes(x.jenis) && String(x.masa || '').slice(0, 4) === String(thn) && x.status !== 'invois' && x.status !== 'batal' && (x.status === 'disahkan' || (x.deposit || 0) > 0);
  const L = R.filter(layak).sort((p, q) => String(p.masa).localeCompare(String(q.masa)));
  const sah = L.filter(x => x.status === 'disahkan'), tunggu = L.filter(x => x.status !== 'disahkan');
  const baris = {}; let n = 0, jumSah = 0, jumTunggu = 0;
  // Pax disahkan dikira dahulu (pasti), kemudian pax menunggu disambung selepasnya (anggaran)
  for (const x of sah) { const k = komisenJulat(n, x.bil || 1, tier); baris[x.id || x.masa] = k; jumSah += k; n += x.bil || 1; }
  const paxSah = n;
  for (const x of tunggu) { const k = komisenJulat(n, x.bil || 1, tier); baris[x.id || x.masa] = k; jumTunggu += k; n += x.bil || 1; }
  const kini = kadarPax(Math.max(1, paxSah), tier), i = tier.indexOf(kini), lepas = tier[i + 1] || null;
  return { tahun: thn, tier, paxSah, paxTunggu: n - paxSah, jumSah, jumTunggu, kini, lepas, lagi: lepas ? lepas.dari - paxSah : 0, mulaKini: kini.dari - 1, baris };
}
const sorokKomisen = () => !!store.get('sorokKomisen', false);
const rmKomisen = n => sorokKomisen() ? 'RM ••••' : rm(n);
function panelKomisen(k) {
  if (!k) return '';
  const tutup = sorokKomisen(), tier = k.tier;
  const julat = (t, j) => tier[j + 1] ? `${t.dari} hingga ${tier[j + 1].dari - 1} pax` : `${t.dari} pax ke atas`;
  const pcPeringkat = k.lepas ? Math.min(100, Math.round((k.paxSah - k.mulaKini) / (k.lepas.dari - 1 - k.mulaKini) * 100)) : 100;
  return `<section class="kad-komisen">
    <div class="kk-kepala"><span class="kecil redup">Komisen ${k.tahun}</span>
      <button type="button" class="kk-mata" data-aksi="komisen-mata" aria-pressed="${tutup}" aria-label="${tutup ? 'Tunjuk jumlah komisen' : 'Sorok jumlah komisen'}">${ic(tutup ? 'mataTutup' : 'mata')}<span>${tutup ? 'Tunjuk' : 'Sorok'}</span></button></div>
    <b class="kk-jumlah num">${rmKomisen(k.jumSah)}</b>
    <span class="kecil redup">Layak daripada ${k.paxSah} pax yang disahkan${k.paxTunggu ? ` · <span class="kk-tunggu">${rmKomisen(k.jumTunggu)} lagi menunggu pengesahan (${k.paxTunggu} pax)</span>` : ''}</span>
    <div class="kk-tier"><span class="kk-lencana">${ic('bintang')}Tier ${esc(k.kini.nama)}</span><span class="kecil">${rm(k.kini.kadar)} seorang untuk pax ${julat(k.kini, tier.indexOf(k.kini)).replace(' pax', '')}</span></div>
    ${k.lepas ? `<div class="kk-maju" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pcPeringkat}" aria-label="Kemajuan ke tier ${esc(k.lepas.nama)}"><span style="width:${pcPeringkat}%"></span></div>
    <span class="kecil">Lagi <b>${k.lagi} pax</b> disahkan untuk ke tier ${esc(k.lepas.nama)}: ${rm(k.lepas.kadar)} seorang bagi setiap pax seterusnya.</span>` : '<span class="kecil">Anda di tier tertinggi. Setiap pax seterusnya dapat kadar penuh.</span>'}
    <details class="kk-jadual"><summary>Jadual tier komisen</summary>
      <div class="kk-baris kk-head"><span>Tier</span><span>Pax ke</span><span>Seorang</span></div>
      ${tier.map((t, j) => `<div class="kk-baris${t === k.kini ? ' aktif' : ''}"><span>${esc(t.nama)}</span><span>${julat(t, j)}</span><b class="num">${rm(t.kadar)}</b></div>`).join('')}
      <p class="kecil redup" style="margin:8px 0 0">Dikira berperingkat. Contoh: 25 pax setahun = 20 × ${rm(tier[0].kadar)} + 5 × ${rm((tier[1] || tier[0]).kadar)} = ${rm(komisenJulat(0, 25, tier))}. Kiraan pax bermula semula setiap 1 Januari. Hanya tempahan umrah yang deposit sudah dibayar dikira.</p>
    </details>
  </section>`;
}

function vEjen() {
  if (S.demo && !DEMO_AKTIF) return denganDemo(() => { const lama = S.ejenSaya; S.ejenSaya = DEMO_EJEN(); try { return vEjen(); } finally { S.ejenSaya = lama; } });
  if (!S.user) return rangka(1, 200);
  if (!JT.apiJuara && !S.demo) return kosong('IL-07', 'Panel ejen', 'Panel ejen belum tersedia', 'Panel ejen hanya berfungsi dalam apps sebenar.', '<a class="btn" href="#/akaun">Kembali</a>');
  if (S.ejenSaya == null) { muatEjenSaya(); return '<h1>Panel ejen</h1>' + rangka(2, 120); }
  const e = S.ejenSaya;
  if (e.tiada) return `
  <div class="stack" style="gap:18px;max-width:560px">
    <div class="masuk-kepala"><h1>Panel ejen</h1><p class="redup">${e.ralat ? esc(e.ralat) : 'Akaun ini belum dikenali sebagai ejen aktif Juara.'}</p></div>
    ${e.ralat ? '<button class="btn" type="button" data-aksi="ejen-muat">Cuba lagi</button>' : `<div class="nota">${ic('info')}<span>Log masuk dengan emel atau nombor telefon yang sama seperti dalam rekod ejen Juara. Kalau rekod anda berbeza, minta cawangan anda kemas kini.</span></div>
    ${S.user.phoneNumber ? '' : '<a class="btn penuh" href="#/masuk-tel">Sahkan nombor telefon ejen</a>'}
    <a class="btn garis penuh" href="${wa('Assalamualaikum Juara Travel. Saya ejen Juara dan ingin buka panel ejen dalam apps.')}" target="_blank" rel="noopener">${ic('telefon')}Hubungi HQ Juara</a>`}
  </div>`;
  const link = pautanEjen(e.kod), R = e.rujukan || [];
  const mesej = `Assalamualaikum. Saya ${e.nama}, ejen Juara Travel${e.cawangan ? ' ' + e.cawangan : ''}. Lihat pakej umrah, haji dan kursus umrah percuma, dan daftar terus dalam apps Juara:\n${link}`;
  const kira = k => R.filter(x => x.jenis === k).length;
  const tunggu = R.filter(x => x.status === 'invois');
  const kom = kiraKomisen(R);
  const komBaris = x => kom && kom.baris[x.id || x.masa] != null ? ` · <span class="komisen-baris">komisen ${rmKomisen(kom.baris[x.id || x.masa])}${x.status === 'disahkan' ? '' : ' (menunggu)'}</span>` : '';
  return `
  <h1>Panel ejen</h1>
  <section class="daftar-ejen">
    <div class="stack" style="gap:6px"><b style="font-size:1.2rem">Daftar jemaah untuk pelanggan</b><span class="redup">Pilih pakej dan tarikh, isi nama dan WhatsApp pelanggan. Apps buat invois dengan pautan bayaran dan kod QR. Pelanggan bayar sendiri dan ikut status dalam apps.</span></div>
    <button class="btn" type="button" data-aksi="mod-ejen-mula">${ic('tambah')}Daftar jemaah baru</button>
  </section>
  ${tunggu.length ? panel('Invois menunggu bayaran', `<div class="senarai-baris">${tunggu.map(x => `<a class="baris-senarai" href="${x.t ? `#/invois/${esc(x.id)}/${esc(x.t)}` : '#/ejen'}"><span class="bs-ikon">${ic('resit')}</span><span class="bs-teks"><b>${esc(x.nama)}</b><span>${esc(x.pakej)} · ${x.bil} orang</span><span>${esc(x.invois || '')} · ${fTkh(String(x.masa).slice(0, 10), 1)}</span></span>${ic('kanan')}</a>`).join('')}</div>`) : ''}
  <section class="kad-ejen">
    <span class="kecil">Ejen Juara${e.mutawwif ? ' · Mutawwif' : ''}</span>
    <b class="ke-nama">${esc(e.nama)}</b>
    ${e.cawangan ? `<span class="kecil">${esc(e.cawangan)}</span>` : ''}
    <div class="ke-kod"><span><span class="kecil">Kod ejen</span><b class="num">${esc(e.kod)}</b></span><button type="button" data-aksi="salin" data-nilai="${esc(e.kod)}" aria-label="Salin kod ejen">${ic('salin')}</button></div>
  </section>
  ${e.mutawwif || e.kod === 'AG0' ? `<a class="kad-studio" href="#/kumpulan"><span class="ks-ikon">${ic('bas')}</span><span class="ks-teks"><b>Panel mutawwif</b><span>${e.kod === 'AG0' ? 'Lihat semua kumpulan trip dan hantar pengumuman sebagai HQ.' : 'Kumpulan yang HQ lantik untuk anda: senarai jemaah, pengumuman berbunyi dan status kumpulan.'}</span></span>${ic('kanan')}</a>` : ''}
  ${typeof vStudio === 'function' ? `<a class="kad-studio" href="#/ejen/studio"><span class="ks-ikon">${ic('kongsi')}</span><span class="ks-teks"><b>Studio Posting</b><span>Caption menarik, poster dengan kod QR, dan pautan ejen automatik. Kongsi ke WhatsApp, Facebook, Instagram, TikTok dan lain-lain.</span></span>${ic('kanan')}</a>` : ''}
  ${panelKomisen(kom)}
  ${panel('Pautan rujukan anda', `<p class="kecil redup" style="margin:0">Sesiapa yang buka pautan ini dan daftar kursus, tempah umrah atau daftar minat haji akan direkod di bawah nama anda. Pelanggan yang log masuk kekal di bawah nama anda untuk pendaftaran seterusnya.</p>
    <div class="pautan-ejen num">${esc(link)}</div>
    <div class="grid-2"><a class="btn" href="${esc('https://wa.me/?text=' + encodeURIComponent(mesej))}" target="_blank" rel="noopener">${ic('telefon')}Kongsi di WhatsApp</a><button class="btn garis" type="button" data-aksi="salin" data-nilai="${esc(link)}">${ic('salin')}Salin pautan</button></div>`)}
  <div class="statistik-ejen">${[['Semua', R.length], ['Umrah', kira('tempah')], ['Kursus', kira('kursus')], ['Haji', kira('haji')]].map(([n, v]) => `<span><b class="num">${v}</b>${n}</span>`).join('')}</div>
  ${panel('Pendaftaran di bawah nama anda', R.length ? `<div class="senarai-baris">${R.map(x => `<div class="baris-senarai statik"><span class="bs-ikon">${ic(x.jenis === 'kursus' ? 'buku' : x.jenis === 'haji' ? 'ihram' : x.jenis === 'lawatan' ? 'kapal' : 'kalendar')}</span><span class="bs-teks"><b>${esc(x.nama)}</b><span>${esc(JENIS_RUJ[x.jenis] || x.jenis)}${x.pakej ? ' · ' + esc(x.pakej) : ''}${x.bil > 1 ? ' · ' + x.bil + ' orang' : ''}</span><span>${esc(STATUS_RUJ[x.status] || x.status)} · ${fTkh(String(x.masa).slice(0, 10), 1)}${komBaris(x)}</span></span>${x.tel ? `<a class="btn garis kecil" href="https://wa.me/${esc(String(x.tel).replace(/\D/g, '').replace(/^0/, '60'))}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(x.nama)}">${ic('telefon')}</a>` : ''}</div>`).join('')}</div>` : '<p class="kecil redup" style="margin:0">Belum ada pendaftaran. Kongsi pautan anda dengan bakal jemaah.</p>')}
  <p class="kecil redup">Jumlah komisen dalam apps ialah anggaran. Bayaran komisen dan pengesahan jualan tetap mengikut rekod rasmi Juara.</p>`;
}

/* ===== Ejen: daftar jemaah untuk pelanggan, invois, pautan bayaran dan kod QR =====
   Mod ejen dihidupkan dari Panel ejen. Ejen pilih pakej seperti biasa, isi maklumat pelanggan, kemudian
   "Buat invois". Pelanggan buka pautan atau imbas QR, bayar, dan log masuk dengan nombor telefon yang sama
   untuk ikut status tempahan. */
const modEjen = () => {
  if (!S.modEjen) return false;
  if (S.demo) return true;
  if (S.ejenSaya == null && S.user && JT.apiJuara) muatEjenSaya();
  return !!(S.ejenSaya && S.ejenSaya.kod);
};
function jalurEjen() {
  return `<div class="jalur-ejen">${ic('orang')}<span><b>Mod ejen.</b> Anda sedang daftar jemaah untuk pelanggan. Pilih pakej dan tarikh, kemudian buat invois.</span><button type="button" class="pautan-kecil" data-aksi="mod-ejen-tamat">Keluar mod ejen</button></div>`;
}
const pautanInvois = (id, t) => location.origin + location.pathname + '#/invois/' + encodeURIComponent(id) + '/' + t;
const STATUS_INVOIS = { invois: ['Menunggu bayaran', 'amber'], baru: ['Dibayar', 'hijau'], diproses: ['Dibayar, disemak staf', 'hijau'], disahkan: ['Disahkan', 'hijau'], batal: ['Dibatalkan', 'merah'] };
// Contoh invois untuk paparan contoh (tiada server)
function demoInvois() {
  S.invoisDemo = S.invoisDemo || {};
  if (!S.invoisDemo['contoh-inv'] && CONTOH.pakej) {
    const h = CONTOH.harga || 0;
    S.invoisDemo['contoh-inv'] = { t: 'c'.repeat(32), data: { invois: 'INV' + hariIni().slice(2).replace(/-/g, '') + '-C0A1B2', masa: new Date().toISOString(), status: 'invois', jenis: 'tempah', nama: 'Siti Aisyah binti Kamal', tel: '••••••5678', emel: 1, pakej: CONTOH.pakej, tarikh: CONTOH.berlepas, pulang: CONTOH.pulang, kod: CONTOH.kod, bilik: 'quad', bil: 2, harga: h, insurans: 90, tren: JT.tren ? JT.tren.harga * 2 : 0, jemaah: [{ nama: 'SITI AISYAH BINTI KAMAL', ins: true, tren: true }, { nama: 'KAMAL BIN OSMAN', ins: true, tren: true }], jumlah: h * 2 + 90 + (JT.tren ? JT.tren.harga * 2 : 0), depositPerlu: JT.depositSeorang * 2, dibayar: 0, ejen: { nama: 'Hafiz Rahman', cawangan: 'Ibu Pejabat, Ampang', kod: 'AG0' } } };
  }
  return S.invoisDemo;
}
async function muatInvois(id, t) {
  S.invois = S.invois || {};
  if (S.invois[id] && S.invois[id].muat) return; S.invois[id] = { muat: true };
  try {
    const r = await fetch(apiUrl(`/invois?id=${encodeURIComponent(id)}&t=${encodeURIComponent(t)}`), { headers: { Accept: 'application/json' } }), j = await r.json().catch(() => ({}));
    S.invois[id] = r.ok ? { data: j.data } : { ralat: j.ralat || 'Invois tidak dapat dibuka.' };
    if (r.ok) luarSimpan('inv.' + id, j.data);
  } catch (e) { const c = luarBaca('inv.' + id); S.invois[id] = c ? { data: c.d } : { ralat: 'Tiada internet. Cuba lagi.' }; }
  if (laluan().nama === 'invois') render(false);
}
function lukisQrInvois(teks) {
  const el = $('qr-invois'); if (!el) return;
  muatQr().then(() => { el.innerHTML = svgQr(teks); }).catch(() => { el.textContent = 'Kod QR tidak dapat dipaparkan. Guna pautan di bawah.'; });
}
function vInvois(id, t) {
  if (!id || !/^[a-f0-9]{32}$/.test(t || '')) return kosong('IL-07', 'Invois', 'Pautan invois tidak lengkap', 'Minta ejen anda hantar semula pautan invois.', `<a class="btn" href="#/">Ke Utama</a>`);
  let x;
  if (S.demo && demoInvois()[id]) x = { data: demoInvois()[id].data };
  else { if (!JT.apiJuara) return kosong('IL-07', 'Invois', 'Invois belum tersedia', 'Invois hanya dibuka dalam apps sebenar.', `<a class="btn" href="#/">Ke Utama</a>`); x = (S.invois || {})[id]; if (!x) { muatInvois(id, t); return rangka(1, 520); } }
  if (x.muat) return rangka(1, 520);
  if (x.ralat) return kosong('IL-09', 'Invois', 'Invois tidak dapat dibuka', esc(x.ralat), `<button class="btn" type="button" data-aksi="invois-muat" data-nilai="${esc(id)}">Cuba lagi</button>`);
  const v = x.data, [st, w] = STATUS_INVOIS[v.status] || STATUS_INVOIS.baru, belum = v.status === 'invois';
  const J = v.jemaah || [], nIns = J.filter(j => j.ins).length || (v.insurans ? 1 : 0), nTren = J.filter(j => j.tren).length || (v.tren ? 1 : 0);
  const bk = BILIK.find(([k]) => k === v.bilik), lawatan = v.jenis === 'lawatan';
  const perlu = (v.depositPerlu || 0) + (v.insurans || 0) + (v.tren || 0), baki = Math.max(0, (v.jumlah || 0) - (belum ? perlu : v.dibayar || perlu));
  const link = pautanInvois(id, t);
  const telPenuh = (S.invoisTel || {})[id] || '';
  const mesej = `Assalamualaikum ${v.nama}. Ini invois tempahan ${lawatan ? 'pelancongan' : 'umrah'} anda dengan Juara Travel.\n\n${v.pakej}\nBerlepas ${fTkh(v.tarikh, 1)} · ${v.bil} orang\nPerlu dibayar sekarang: ${rm(perlu)}\n\nBayar di pautan ini (FPX, DuitNow QR atau kad):\n${link}\n\nSelepas bayar, log masuk apps Juara dengan nombor telefon anda untuk lihat status tempahan.`;
  const waUrl = telPenuh ? `https://wa.me/${telPenuh.replace(/\D/g, '').replace(/^0/, '60')}?text=${encodeURIComponent(mesej)}` : `https://wa.me/?text=${encodeURIComponent(mesej)}`;
  if (belum) setTimeout(() => lukisQrInvois(link), 0);
  const kembali = new URLSearchParams(location.search).get('bayar');
  if (kembali && !belum) history.replaceState(null, '', location.pathname + location.hash);
  if (kembali === 'selesai' && belum && !S.demo) {
    S.semakChip = (S.semakChip || 0) + 1;
    if (S.semakChip <= 10) setTimeout(() => { if (laluan().nama === 'invois' && S.invois) { delete S.invois[id]; muatInvois(id, t); } }, 3000);
  }
  const notaChip = !belum && kembali ? '' : kembali === 'selesai' ? (S.semakChip <= 10 ? `<div class="nota">${ic('jam')}<span>Menyemak bayaran anda dengan CHIP. Halaman ini dikemas kini sendiri.</span></div>` : `<div class="nota">${ic('info')}<span>Bayaran belum disahkan lagi. Jika wang sudah ditolak, status akan bertukar sendiri dalam beberapa minit. Hubungi Juara jika perlu bantuan.</span></div>`)
    : kembali === 'gagal' || kembali === 'batal' ? `<div class="nota">${ic('info')}<span>Bayaran belum selesai. Anda boleh cuba bayar sekali lagi.</span></div>` : '';
  const item = [
    ...(Array.isArray(v.bilikPecah) && v.bilikPecah.length > 1 ? v.bilikPecah.map(x => [`Pakej, bilik ${namaBilik(x.bilik)}`, `${rm(x.harga)} × ${x.bil} orang`, x.harga * x.bil]) : [[`Pakej${bk ? ', bilik ' + bk[1] : ''}`, v.harga ? `${rm(v.harga)} × ${v.bil} orang` : `${v.bil} orang`, v.harga * v.bil]]),
    v.tren ? ['Tiket tren laju Haramain', `${rm(v.tren / nTren)} × ${nTren} orang`, v.tren] : null,
    v.insurans ? [lawatan ? 'Insurans perjalanan' : 'Takaful perjalanan', `${rm(v.insurans / nIns)} × ${nIns} orang`, v.insurans] : null
  ].filter(Boolean);
  return `
  ${modEjen() && belum ? `<div class="nota hijau-nota">${ic('betul')}<span>Invois siap. Hantar pautan atau tunjuk kod QR kepada pelanggan. Status bertukar sendiri selepas pelanggan bayar.</span></div>` : ''}
  ${notaChip}
  <div class="invois-susun">
    <article class="kad invois" id="invois-cetak">
      <header class="invois-kepala">
        <img src="logo-myjuara.svg" alt="MyJuara" class="invois-logo">
        <div class="invois-no"><span class="kecil">Invois</span><b class="num">${esc(v.invois)}</b><span class="kecil">${fTkh(String(v.masa).slice(0, 10), 1)}</span></div>
      </header>
      <div class="invois-pihak">
        <div><span class="kecil redup">Kepada</span><b>${esc(v.nama)}</b>${v.tel ? `<span class="kecil redup num">${esc(v.tel)}</span>` : ''}</div>
        ${v.ejen ? `<div><span class="kecil redup">Ejen</span><b>${esc(v.ejen.nama)}</b><span class="kecil redup">${esc([v.ejen.cawangan, v.ejen.kod].filter(Boolean).join(' · '))}</span></div>` : ''}
        <div><span class="kecil redup">Status</span><span class="lencana ${w}">${st}</span>${v.resit ? `<span class="kecil redup">Resit ${esc(v.resit)}</span>` : ''}</div>
      </div>
      <div class="invois-pakej"><b>${esc(v.pakej)}</b><span class="redup">${fHari(v.tarikh)}, ${fTkh(v.tarikh, 1)}${v.pulang ? ' hingga ' + fTkh(v.pulang, 1) : ''}${v.kod ? ' · ' + esc(v.kod) : ''}</span></div>
      <table class="invois-jadual">
        <thead><tr><th>Perkara</th><th class="kanan-t">Jumlah</th></tr></thead>
        <tbody>${item.map(([n, k, j]) => `<tr><td>${esc(n)}<span class="kecil redup">${esc(k)}</span></td><td class="kanan-t num">${j ? rm(j) : '-'}</td></tr>`).join('')}</tbody>
        <tfoot>
          ${v.jumlah ? `<tr><td>Jumlah keseluruhan</td><td class="kanan-t num">${rm(v.jumlah)}</td></tr>` : ''}
          <tr class="invois-perlu"><td>${belum ? 'Perlu dibayar sekarang' : v.dibayar ? 'Telah dibayar' : 'Belum dibayar'}<span class="kecil">Deposit ${rm(v.depositPerlu)}${v.insurans || v.tren ? ' + tambahan ' + rm((v.insurans || 0) + (v.tren || 0)) : ''}</span></td><td class="kanan-t num">${rm(belum || !v.dibayar ? perlu : v.dibayar)}</td></tr>
          ${v.jumlah ? `<tr><td class="redup">Baki sebelum berlepas</td><td class="kanan-t num redup">${rm(baki)}</td></tr>` : ''}
        </tfoot>
      </table>
      ${J.length ? `<div class="invois-jemaah"><b class="kecil">Senarai ${lawatan ? 'peserta' : 'jemaah'}</b><ol>${J.map(j => `<li>${j.nama ? esc(j.nama) : '<span class="redup">Nama diisi bila pasport diimbas</span>'}</li>`).join('')}</ol></div>` : ''}
      <footer class="invois-kaki kecil redup">Juara Travel &amp; Tours Sdn Bhd (320807-M) · KPL 2819 · No 1-2-1, Blok 1, City Garden Commercial Centre, Taman Nirwana, 68000 Ampang, Selangor · 03-9226 7105</footer>
    </article>
    <aside class="invois-bayar">
      ${belum ? `<div class="kad pad stack" style="gap:12px;align-items:center;text-align:center">
        <b>Imbas untuk bayar</b>
        <div id="qr-invois" class="qr-invois" aria-label="Kod QR pautan bayaran"></div>
        <span class="kecil redup">Imbas dengan kamera telefon. Pautan dibuka terus ke invois ini.</span>
        <b class="num" style="font-size:26px">${rm(perlu)}</b>
        ${kotakTerma()}
        <button class="btn penuh" type="button" data-aksi="invois-bayar" data-nilai="${esc(id)}" data-t="${esc(t)}">${ic('dompet')}Bayar ${rm(perlu)}</button>
        <span class="kecil redup">FPX perbankan internet, DuitNow QR atau kad</span>
      </div>
      ${v.cara === 'chip' && !modEjen() ? '' : `<div class="kad pad stack" style="gap:10px">
        <b>Hantar kepada pelanggan</b>
        <div class="pautan-ejen num">${esc(link)}</div>
        <div class="grid-2"><a class="btn" href="${esc(waUrl)}" target="_blank" rel="noopener">${ic('telefon')}WhatsApp</a><button class="btn garis" type="button" data-aksi="salin" data-nilai="${esc(link)}">${ic('pautan')}Salin pautan</button></div>
        <button class="btn garis" type="button" data-aksi="cetak">${ic('cetak')}Cetak atau simpan PDF</button>
      </div>`}` : v.status === 'batal' ? `<div class="kad pad stack" style="gap:10px">
        <span class="lencana merah" style="align-self:flex-start">${ic('tutup')}Dibatalkan</span>
        <span class="redup">${v.batalAuto ? 'Tempahan ini dibatalkan kerana bayaran tidak dibuat dalam 3 hari.' : 'Tempahan ini telah dibatalkan.'} Sila buat tempahan baru, atau hubungi Juara jika anda sudah membayar.</span>
        <a class="btn" href="#/${lawatan ? 'lawatan' : 'pakej'}">${ic('cari')}Pilih pakej</a>
      </div>` : `<div class="kad pad stack" style="gap:10px">
        <span class="lencana hijau" style="align-self:flex-start">${ic('betul')}Bayaran diterima</span>
        ${v.ujian ? `<span class="kecil redup">Bayaran ujian CHIP, tiada wang sebenar.</span>` : ''}
        <span class="redup">Staf Juara akan hubungi pelanggan dalam 1 hari bekerja untuk sahkan tempat. Pelanggan boleh log masuk apps dengan nombor telefon yang sama untuk ikut status dan imbas pasport.</span>
        <a class="btn" href="#/dokumen">${ic('kamera')}Imbas pasport jemaah</a>
        <button class="btn garis" type="button" data-aksi="cetak">${ic('cetak')}Cetak atau simpan PDF</button>
      </div>`}
      ${modEjen() ? `<a class="btn garis penuh" href="#/pakej">${ic('tambah')}Daftar pelanggan lain</a><a href="#/ejen" style="text-align:center">Kembali ke Panel ejen</a>` : `<a href="#/masuk" class="kecil" style="text-align:center">${S.user ? '' : 'Log masuk untuk ikut status tempahan'}</a>`}
    </aside>
  </div>`;
}
// Bayar invois: guna skrin bayaran yang sama, kemudian tandakan invois sebagai dibayar
function bayarInvois(id, t) {
  const x = S.demo && demoInvois()[id] ? { data: demoInvois()[id].data } : (S.invois || {})[id]; if (!x || !x.data) return;
  const v = x.data, bk = BILIK.find(([k]) => k === v.bilik);
  S.bayar = { invois: { id, t }, noInvois: v.invois || "", jemaah: v.jemaah || [], id: '', kod: v.kod, d: v.tarikh, pakej: v.pakej, nama: v.nama, tel: '', emel: '', bil: v.bil, bilik: v.bilik, bilikN: bilikTeks(v) || v.bilik, insurans: v.insurans, tren: v.tren, lawatan: v.jenis === 'lawatan',
    jumlah: (v.depositPerlu || 0) + (v.insurans || 0) + (v.tren || 0), jumlahPenuh: v.jumlah || 0, adaEmel: !!v.emel, balik: '#/invois/' + encodeURIComponent(id) + '/' + t };
  location.hash = '#/bayar';
}

/* ===== Persetujuan PDPA dan tandatangan di skrin ===== */
const NOTIS_PRIVASI = [
  ['Maklumat yang kami guna', 'Nama, nombor telefon, emel, nombor kad pengenalan, butiran pasport dan dokumen perjalanan anda.'],
  ['Untuk apa', 'Supaya kami boleh uruskan tempahan, visa, penerbangan, hotel, takaful dan bayaran anda dengan lancar, dan maklumkan perkembangan perjalanan anda.'],
  ['Siapa yang terima', 'Hanya pihak yang terlibat dengan perjalanan anda: syarikat penerbangan, hotel, pihak visa Arab Saudi, penyedia takaful dan ejen Juara anda.'],
  ['Aktiviti dalam apps', 'Kami rekod pakej yang anda lihat dan tempah dalam apps, serta jenis peranti (contoh Android atau iPhone), untuk cadangkan pakej yang sesuai dan tambah baik apps. Rekod ini tanpa nama sehingga anda log masuk. Tawaran hanya dihantar jika anda bersetuju menerimanya.'],
  ['Kawalan di tangan anda', 'Anda boleh semak, betulkan atau tukar pilihan anda bila-bila masa di Akaun, atau hubungi Juara di 03-9226 7105.']
];
const SALURAN_PEMASARAN = [['whatsapp', 'WhatsApp dan SMS'], ['emel', 'Emel'], ['telefon', 'Panggilan telefon']];
async function muatSetuju() {
  if (!S.user || !JT.apiJuara || muatSetuju.sedang) return; muatSetuju.sedang = true;
  try { S.setuju = await apiDok('/persetujuan'); } catch (e) { S.setuju = { ralat: true }; }
  muatSetuju.sedang = false; render(false);
}
function lukisNotis() {
  return `<dl class="notis-privasi">${NOTIS_PRIVASI.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
}
function vPersetujuan() {
  if (!S.user) return rangka(1, 200);
  if (S.setuju == null) { muatSetuju(); return rangka(2, 160); }
  const nama = (S.user.displayName || '').trim();
  return `
  <form class="panel setuju-bingkai stack" data-borang="persetujuan" novalidate>
    <div class="masuk-kepala"><span class="bulat-ikon">${ic('perisai')}</span><h1>Privasi dan persetujuan</h1><p class="redup">Maklumat anda selamat bersama Juara. Baca ringkasan di bawah dan tandatangan untuk mula.</p></div>
    ${lukisNotis()}
    <label class="pilih-setuju"><input type="checkbox" name="notis" required><span>Saya faham dan setuju maklumat saya digunakan untuk urusan tempahan dan perjalanan saya.</span></label>
    <fieldset class="setuju-pemasaran">
      <legend>Jangan terlepas tawaran</legend>
      <label class="pilih-setuju"><input type="checkbox" name="pemasaran"><span>Ya, saya mahu terima tawaran istimewa dan info pakej terkini dari Juara</span></label>
      <span class="kecil redup">Harga promosi, tarikh baharu dan slot terhad umrah, haji serta percutian, sebelum dibuka kepada umum. Boleh berhenti bila-bila masa.</span>
    </fieldset>
    <label class="medan">Nama penuh<input class="input" name="nama" autocomplete="name" required value="${esc(nama)}"></label>
    <div class="medan"><span class="baris" style="justify-content:space-between;align-items:center">Tandatangan anda<button type="button" class="pautan-kecil" data-aksi="tt-padam">Padam</button></span>
      <canvas class="tt-kanvas" aria-label="Kotak tandatangan. Lukis tandatangan anda dengan jari." role="img"></canvas>
      <span class="kecil redup">Tandatangan dengan jari di dalam kotak.</span></div>
    <p class="kecil" id="ralat-setuju" role="alert" style="color:var(--merah);margin:0"></p>
    <button class="btn penuh" type="submit">Setuju dan teruskan</button>
    <p class="kecil redup" style="margin:0;text-align:center">Tarikh: ${fTkh(hariIni(), 1)}</p>
  </form>`;
}
function vPrivasi() {
  if (S.demo && !DEMO_AKTIF) return denganDemo(() => { const lama = S.setuju; S.setuju = S.setujuDemo || (S.setujuDemo = { ada: true, nama: DEMO_USER.displayName, masa: new Date().toISOString(), pemasaran: { whatsapp: true, emel: true, telefon: true } }); try { return vPrivasi(); } finally { S.setuju = lama; } });
  if (!S.user) return rangka(1, 200);
  if (S.setuju == null) { muatSetuju(); return rangka(2, 160); }
  const p = S.setuju;
  return `
  <a href="#/akaun" class="kecil" style="font-weight:600;display:inline-flex;align-items:center;gap:4px;margin-bottom:-12px">${ic('kembali')}Akaun</a>
  <h1>Privasi dan tawaran</h1>
  ${p.ada ? `<div class="nota">${ic('perisai')}<span>Ditandatangani oleh <b>${esc(p.nama)}</b> pada ${fTkh(String(p.masa).slice(0, 10), 1)}.</span></div>` : ''}
  <form class="panel stack" data-borang="pemasaran" novalidate>
    <b>Tawaran istimewa dan info pakej</b>
    <label class="pilih-setuju"><input type="checkbox" name="pemasaran"${p.pemasaran && Object.values(p.pemasaran).some(Boolean) ? ' checked' : ''}><span>Ya, saya mahu terima tawaran istimewa dan info pakej terkini dari Juara</span></label>
    <span class="kecil redup">Urusan tempahan anda tetap dimaklumkan seperti biasa.</span>
    <button class="btn" type="submit">Simpan pilihan</button>
  </form>
  ${typeof anAktif === 'function' && !anAktif() ? '' : `<div class="panel stack">
    <b>Analitik iklan dan apps</b>
    <span class="kecil redup">Membantu Juara ukur iklan dan baiki apps. Tiada nama atau nombor telefon dikongsi.</span>
    <button type="button" class="btn garis" data-aksi="an-tukar">${typeof anIzin === 'function' && anIzin() === 'ya' ? 'Hentikan analitik' : 'Benarkan analitik'}</button>
  </div>`}
  ${panel('Notis privasi', lukisNotis())}`;
}
// Kotak tandatangan: lukis dengan jari atau tetikus
const TT = { lukis: false, ada: false };
function aturTandatangan() {
  const c = document.querySelector('.tt-kanvas'); if (!c) return;
  const r = window.devicePixelRatio || 1; c.width = Math.round(c.clientWidth * r); c.height = Math.round(c.clientHeight * r);
  const x = c.getContext('2d'); x.scale(r, r); x.lineWidth = 2.4; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#1C1917';
  TT.ada = false;
}
function titikTt(c, e) { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
document.addEventListener('pointerdown', e => {
  const c = e.target.closest && e.target.closest('.tt-kanvas'); if (!c) return;
  e.preventDefault(); c.setPointerCapture(e.pointerId); TT.lukis = true;
  const x = c.getContext('2d'), [a, b] = titikTt(c, e); x.beginPath(); x.moveTo(a, b); x.lineTo(a + 0.1, b + 0.1); x.stroke();
});
document.addEventListener('pointermove', e => {
  if (!TT.lukis) return; const c = e.target.closest && e.target.closest('.tt-kanvas'); if (!c) return;
  const x = c.getContext('2d'), [a, b] = titikTt(c, e); x.lineTo(a, b); x.stroke(); TT.ada = true;
});
document.addEventListener('pointerup', () => { TT.lukis = false; });
document.addEventListener('pointercancel', () => { TT.lukis = false; });
async function hantarSetuju(f) {
  const fd = new FormData(f), salah = $('ralat-setuju'), btn = f.querySelector('button[type=submit]');
  const pemasaran = Object.fromEntries(SALURAN_PEMASARAN.map(([k]) => [k, fd.get('pemasaran') === 'on']));
  const ralat = fd.get('notis') !== 'on' ? 'Sila tandakan bahawa anda telah membaca notis privasi.' : String(fd.get('nama') || '').trim().length < 2 ? 'Sila isi nama penuh anda.' : !TT.ada ? 'Sila tandatangan di dalam kotak.' : '';
  if (ralat) { salah.textContent = ralat; return; }
  btn.disabled = true; btn.textContent = 'Menyimpan…'; salah.textContent = '';
  try {
    await apiDok('/persetujuan', { method: 'POST', body: JSON.stringify({ notis: true, nama: fd.get('nama'), pemasaran, tandatangan: f.querySelector('.tt-kanvas').toDataURL('image/png'), bahasa: window.JT_BAHASA || 'ms' }) });
    S.setuju = null; toast('Terima kasih. Persetujuan disimpan.');
    const ke = S.lepasSetuju || '#/saya'; S.lepasSetuju = null; location.hash = ke; muatSetuju();
  } catch (e) { salah.textContent = e.message; btn.disabled = false; btn.textContent = 'Setuju dan teruskan'; }
}

/* ===== Imbas kad pengenalan untuk hubungkan tempahan ===== */
async function imbasIc(el) {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return;
  toast('Membaca kad pengenalan…');
  try {
    const r = await apiDok('/dokumen/baca-ic', { method: 'POST', body: JSON.stringify({ data: await mampatGambar(f) }) });
    toast('IC dibaca: ' + icSamar(r.ic)); muatSaya(r.ic);
  } catch (e) { toast(e.message); }
}

function vKursus() {
  if (S.kursusSiap) return kursusSelesai();
  const data = S.kursusData;
  if (!data && !S.kursusRalat) { muatKursus(); }
  const semua = data ? data.kursus : [];
  const negeri = [...new Set(semua.map(k => k.negeri).filter(Boolean))].sort();
  const pilihN = S.kursusNegeri || '';
  const tapisan = semua.filter(k => !pilihN || k.negeri === pilihN);
  const ikutTarikh = {};
  tapisan.forEach(k => (ikutTarikh[k.tarikh] = ikutTarikh[k.tarikh] || []).push(k));
  const senaraiSesi = !data ? (S.kursusRalat ? `<div class="nota">${ic('info')}<span>${esc(S.kursusRalat)}</span></div>` : rangka(3, 90))
    : !tapisan.length ? `<div class="nota">${ic('info')}<span>Tiada sesi akan datang di negeri ini. Pilih "Hubungi saya" di bawah dan staf kami akan cadangkan sesi terdekat.</span></div>`
    : Object.entries(ikutTarikh).map(([t, L]) => `
      <div class="stack" style="gap:8px">
        <h3 style="font-size:15px;color:var(--kelabu)">${fHari(t)}, ${fTkh(t, 1)}</h3>
        ${L.map(k => `<label class="kad pad sesi-kursus" style="display:flex;gap:12px;align-items:flex-start;cursor:pointer">
          <input type="radio" name="kursusId" value="${esc(k.id)}"${S.kursusPilih === k.id ? ' checked' : ''} style="width:22px;height:22px;flex:none;accent-color:var(--merah);margin-top:2px">
          <span style="display:flex;flex-direction:column;gap:2px;min-width:0">
            <b>${esc(fJam(k.mula))}${k.tamat ? ' – ' + esc(fJam(k.tamat)) : ''} · ${esc(k.kawasan || k.negeri)}</b>
            <span>${esc(k.tempat)}</span>
            <span class="kecil redup">${esc(k.penceramah)}${k.negeri ? ' · ' + esc(k.negeri) : ''}</span>
            <a class="kecil" href="${esc(k.peta)}" target="_blank" rel="noopener" style="font-weight:600">Lihat peta</a>
          </span>
        </label>`).join('')}
      </div>`).join('');
  return `
  ${heroKursus(data, semua, negeri)}
  ${kadAcara(true)}
  <div class="dua-lajur">
    <form class="kiri" data-borang="kursus" novalidate>
      <section class="stack id-sesi-kursus">
        <div class="baris" style="flex-wrap:wrap;align-items:center"><h2>1. Pilih sesi kursus</h2>${data ? `<span class="kecil redup">${tapisan.length} sesi akan datang</span>` : ''}</div>
        <label class="medan">Negeri<select class="input" data-aksi-ubah="negeri-kursus"><option value="">Semua negeri</option>${negeri.map(n => `<option value="${esc(n)}"${pilihN === n ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
        <div class="stack senarai-sesi" style="max-height:560px;overflow:auto;padding-right:4px">${senaraiSesi}</div>
        <label class="kad pad" style="display:flex;gap:12px;align-items:flex-start;cursor:pointer"><input type="radio" name="kursusId" value=""${S.kursusPilih === '' ? ' checked' : ''} style="width:22px;height:22px;flex:none;accent-color:var(--merah);margin-top:2px"><span><b>Tiada sesi yang sesuai</b><br><span class="kecil redup">Hubungi saya untuk cadangan sesi terdekat</span></span></label>
      </section>
      <section class="stack">
${borangPeserta()}
      </section>
    </form>
    <aside class="kanan stack">
      ${gb('IT-09', 'Masjidil Haram', 'r169').replace('class="gb r169"', 'class="gb r169" style="border-radius:12px"')}
      <div class="kad pad stack" style="gap:8px">
        <b>Selepas mendaftar</b>
        <span class="semak">${ic('betul')}Pengesahan WhatsApp bersama lokasi, untuk setiap peserta</span>
        <span class="semak">${ic('betul')}Peringatan malam sebelum dan 2 jam sebelum kursus</span>
        <span class="semak">${ic('betul')}Buku panduan umrah digital dalam apps</span>
        <span class="semak">${ic('betul')}Kursus anda dipaparkan di halaman utama apps</span>
      </div>
      <div class="kad pad stack" style="gap:8px">
        <b>Apa yang anda pelajari</b>
        <span class="semak">${ic('betul')}Niat dan pakaian ihram</span>
        <span class="semak">${ic('betul')}Tawaf, saie dan tahallul</span>
        <span class="semak">${ic('betul')}Ziarah Makkah dan Madinah</span>
        <span class="semak">${ic('betul')}Persediaan dokumen dan barang</span>
      </div>
    </aside>
  </div>`;
}
function fJam(hm) { const [h, m] = String(hm || '0:0').split(':').map(Number); const ap = h < 12 ? 'pagi' : h < 14 ? 'tengah hari' : h < 19 ? 'petang' : 'malam'; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ap}`; }
async function muatKursus() {
  if (muatKursus.sedang) return; muatKursus.sedang = true;
  try {
    const api = (JT.apiJuara || '').replace(/\/$/, '');
    if (!api) throw new Error('Jadual kursus belum tersedia dalam paparan ini.');
    const r = await fetch(api + '/kursus', { headers: { Accept: 'application/json' } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.ralat || 'Jadual kursus tidak dapat dimuat. Cuba lagi.');
    S.kursusData = j.data; S.kursusRalat = '';
  } catch (e) { S.kursusRalat = e.message; S.kursusData = null; }
  muatKursus.sedang = false;
  if (laluan().nama === 'kursus') render(false);
}
function kalendarKursus(k) {
  const z = s => s.replace(/[-:]/g, '');
  const mula = new Date(Date.parse(`${k.tarikh}T${k.mula}:00+08:00`)).toISOString().replace(/\.\d+Z$/, 'Z');
  const tamat = new Date(Date.parse(`${k.tarikh}T${k.tamat || k.mula}:00+08:00`) + (k.tamat ? 0 : 3 * 3600e3)).toISOString().replace(/\.\d+Z$/, 'Z');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Juara Travel//Kursus Umrah//MS', 'BEGIN:VEVENT', `UID:kursus-${k.id}@juaratravel`, `DTSTAMP:${z(new Date().toISOString().replace(/\.\d+Z$/, 'Z'))}`, `DTSTART:${z(mula)}`, `DTEND:${z(tamat)}`, 'SUMMARY:Kursus Umrah Juara Travel', `LOCATION:${k.tempat.replace(/[,;]/g, '\\$&')}`, `DESCRIPTION:${(k.penceramah ? 'Penceramah: ' + k.penceramah + '\\n' : '') + k.peta}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Kursus umrah', 'TRIGGER:-PT2H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'kursus-umrah-juara.ics'; document.body.appendChild(a); a.click(); a.remove();
}

function vAdmin() {
  if (!S.user) return kosong('IL-09', 'Log masuk', 'Log masuk staf diperlukan', 'Log masuk dengan akaun Google staf Juara.', `<a class="btn" href="#/masuk">Log masuk</a>`);
  if (!S.admin) { muatAdmin(); return rangka(1, 60) + rangka(5, 44); }
  if (S.admin.ralat) return kosong('IL-09', 'Tiada akses', 'Tiada akses', esc(S.admin.ralat), '');
  const tabStaf = `<div class="cips tab-staf" role="tablist">${[['daftar', 'Pendaftaran'], ['bayaran', 'Bayaran'], ['dokumen', 'Dokumen jemaah'], ['aduan', 'Aduan'], ['pesanan', 'JShop'], ['trip', 'Operasi trip'], ...(typeof vAdminGrowth === 'function' ? [['pengguna', 'Pengguna'], ['growth', 'Laporan']] : [])].map(([k, n]) => `<button type="button" role="tab" class="cip" aria-pressed="${(S.adminTab || 'daftar') === k}" data-aksi="admin-tab" data-nilai="${k}">${n}</button>`).join('')}</div>`;
  if (S.adminTab === 'bayaran') return `<h1>Panel staf</h1>${tabStaf}${vAdminBayaran()}`;
  if (S.adminTab === 'dokumen') return `<h1>Panel staf</h1>${tabStaf}${vAdminDok()}`;
  if (S.adminTab === 'aduan') return `<h1>Panel staf</h1>${tabStaf}${vAdminAduan()}`;
  if (S.adminTab === 'pesanan') return `<h1>Panel staf</h1>${tabStaf}${vAdminPesanan()}`;
  if (S.adminTab === 'trip') return `<h1>Panel staf</h1>${tabStaf}${vAdminTrip()}`;
  if (S.adminTab === 'pengguna' && typeof vAdminPengguna === 'function') return `<h1>Panel staf</h1>${tabStaf}${vAdminPengguna()}`;
  if (S.adminTab === 'growth' && typeof vAdminGrowth === 'function') return `<h1>Panel staf</h1>${tabStaf}${vAdminGrowth()}`;
  const rows = S.admin.data.filter(r => !S.adminJenis || r.jenis === S.adminJenis);
  const tTkh = s => s ? new Date(s).toLocaleString('ms-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
  return `
  <h1>Panel staf</h1>${tabStaf}
  <div class="baris" style="flex-wrap:wrap"><h2>Pendaftaran</h2><button class="btn garis kecil" type="button" data-aksi="muat-csv">Muat turun Excel (CSV)</button></div>
  <div class="cips" role="group" aria-label="Jenis">${[['', 'Semua'], ['kursus', 'Kursus'], ['tempah', 'Tempahan'], ['lawatan', 'Pelancongan'], ['haji', 'Haji'], ['badal', 'Badal'], ['diy', 'DIY Trip']].map(([k, n]) => `<button type="button" class="cip" aria-pressed="${(S.adminJenis || '') === k}" data-aksi="admin-jenis" data-nilai="${k}">${n}</button>`).join('')}</div>
  <p class="kecil redup">${rows.length} rekod</p>
  <div class="kad" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px;min-width:760px">
    <thead><tr style="text-align:left;color:var(--kelabu)">${['Masa', 'Jenis', 'Nama', 'Telefon', 'Kursus / Pakej', 'Anggaran umrah', 'Bil.', 'Status tempahan'].map(h => `<th style="padding:10px 12px;border-bottom:1px solid var(--garis)">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => `<tr>${[tTkh(r.masa), r.jenis, r.nama, `<a href="https://wa.me/${esc(String(r.tel).replace(/\D/g, '').replace(/^0/, '60'))}" target="_blank" rel="noopener">${esc(r.tel)}</a>`, (r.jenis === 'kursus' && Array.isArray(r.peserta) && r.peserta.length ? esc(r.sesi) + `<div class="kecil redup" style="margin-top:4px">${r.peserta.map((p, i) => `${i + 2}. ${esc(p.nama)} · ${esc(p.tel)}`).join('<br>')}</div>` : '') || esc(r.jenis === 'kursus' ? r.sesi : [r.pakej, r.tarikh, r.bilik, r.tahunDaftar && 'Daftar TH: ' + r.tahunDaftar, r.simpananTH && 'Simpanan RM15,000: ' + r.simpananTH, r.voucher && r.voucher.kod && 'Voucher ' + r.voucher.kod + ' -RM' + r.voucher.diskaun, r.mutawwif && 'Mutawwif ' + r.mutawwif.nama].filter(Boolean).join(' · ')) + butirOta(r) + (Array.isArray(r.jemaah) && r.jemaah.length ? `<div class="kecil redup" style="margin-top:4px">${r.jemaah.map((j, i) => `${i + 1}. ${j.nama ? esc(j.nama) : '<i>nama belum diisi</i>'}${j.ins ? ' · takaful' : ''}${j.tren ? ' · tren' : ''}`).join('<br>')}</div>` : ''), esc(r.anggaran ? (/^\d{4}-\d{2}$/.test(r.anggaran) ? fBulan(r.anggaran) : r.anggaran) : ''), r.bil].map((c, i) => `<td style="padding:10px 12px;border-bottom:1px solid #F0EEEC">${i === 3 || i === 4 || i === 5 ? c : esc(c)}</td>`).join('')}<td style="padding:10px 12px;border-bottom:1px solid #F0EEEC">${r.jenis === 'tempah' ? `<select class="input kecil-input" data-tempah-status="${esc(r.id)}">${[['baru', 'Baru'], ['diproses', 'Sedang diproses'], ['disahkan', 'Disahkan (dalam TravelDesk)'], ['batal', 'Batal']].map(([k, n]) => `<option value="${k}"${(r.status || 'baru') === k ? ' selected' : ''}>${n}</option>`).join('')}</select>` : ''}</td></tr>`).join('')}</tbody>
  </table></div>`;
}
/* ===== Staf: buku rekod bayaran =====
   Setiap bayaran dalam apps (CHIP, pindahan bank disahkan staf, ujian). Tanda "Sudah direkod dalam Airis" selepas masukkan
   dalam akaun jemaah di Airis, supaya baki jemaah dalam apps tepat. */
function vAdminBayaran() {
  const A = S.adminBayar;
  if (!A) { muatAdminBayaran(); return rangka(3, 60); }
  if (A.ralat) return `<p class="vc-ralat">${esc(A.ralat)}</p>`;
  const tapis = S.adminBayarTapis || 'airis', g = A.gerbang || {};
  const rows = A.bayaran.filter(b => tapis === 'semua' ? true : tapis === 'ujian' ? b.ujian : !b.ujian && b.airis.status !== 'direkod');
  const sebenar = A.bayaran.filter(b => !b.ujian), belum = sebenar.filter(b => b.airis.status !== 'direkod');
  const jum = L => L.reduce((s, b) => s + (+b.jumlah || 0), 0);
  const tTkh = s => s ? new Date(s).toLocaleString('ms-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
  return `
  <div class="kad pad baris" style="flex-wrap:wrap;gap:12px;justify-content:space-between">
    <span><b>Gerbang bayaran CHIP:</b> ${g.keadaan === 'gangguan' ? `<span class="lencana">Gangguan sejak ${tTkh(g.sejak)}</span>` : g.keadaan === 'tutup' ? '<span class="lencana">Belum diaktifkan</span>' : '<span class="lencana hijau">Berjalan</span>'}${g.disemak ? `<span class="kecil redup"> · disemak ${tTkh(g.disemak)}</span>` : ''}</span>
    <button class="btn garis kecil" type="button" data-aksi="muat-csv-bayaran">Muat turun Excel (CSV)</button>
  </div>
  <div class="grid-2" style="margin:12px 0">
    <div class="kad pad"><span class="kecil redup">Belum direkod dalam Airis</span><br><b class="num" style="font-size:22px">${rm(jum(belum))}</b> <span class="kecil redup">(${belum.length} bayaran)</span></div>
    <div class="kad pad"><span class="kecil redup">Jumlah diterima dalam apps (${A.bayaran.length >= 300 ? '300 terkini' : 'semua'})</span><br><b class="num" style="font-size:22px">${rm(jum(sebenar))}</b></div>
  </div>
  ${A.semak.length ? `<section class="kad pad stack" style="gap:10px;border-left:4px solid var(--merah)"><h2 style="margin:0;font-size:1.05rem">Perlu tindakan staf (${A.semak.length})</h2>
    <p class="kecil redup" style="margin:0">Wang masuk tetapi tempahan tidak boleh ditanda dibayar (bayaran kedua, tempahan dibatalkan, atau jumlah tidak sama). Pulangkan wang atau laraskan dalam Airis.</p>
    ${A.semak.map(s => `<div class="baris" style="flex-wrap:wrap;gap:8px;justify-content:space-between;border-top:1px solid var(--garis);padding-top:8px"><span><b>${esc(s.nama)}</b> · ${esc(s.invois || s.pendaftaran)} · ${rm((s.jumlahSen || 0) / 100)}${s.ujian ? ' · ujian' : ''}<br><span class="kecil redup">${esc(s.sebab)} · ${tTkh(s.masa)} · CHIP ${esc(s.chipId)}</span></span><button class="btn garis kecil" type="button" data-aksi="bayaran-semak-selesai" data-nilai="${esc(s.id)}">Tanda selesai</button></div>`).join('')}
  </section>` : ''}
  <details class="kad pad" style="margin:12px 0"${A.bukaManual ? ' open' : ''}><summary><b>Sahkan pindahan bank atau tunai</b> <span class="kecil redup">(bila gerbang ada gangguan)</span></summary>
    <div class="stack" style="gap:10px;margin-top:12px;max-width:520px">
      <label class="medan">No invois (INV...)<input class="input" id="bm-id" placeholder="INV241210-ABC123"></label>
      <label class="medan">Jumlah diterima (RM)<input class="input" id="bm-jumlah" type="number" inputmode="decimal" step="0.01"></label>
      <label class="medan">Kaedah<select class="input" id="bm-kaedah"><option>Pindahan bank</option><option>DuitNow</option><option>Tunai di cawangan</option></select></label>
      <label class="medan">Rujukan bayaran (no rujukan bank)<input class="input" id="bm-rujukan"></label>
      ${A.ralatManual ? `<p class="vc-ralat" role="alert">${esc(A.ralatManual)}</p>` : ''}
      <button class="btn" type="button" data-aksi="bayaran-manual"${A.proses ? ' disabled' : ''}>${A.proses ? 'Menyimpan…' : 'Sahkan bayaran dan keluarkan resit'}</button>
      <p class="kecil redup" style="margin:0">Pastikan wang sudah masuk akaun bank Juara sebelum sahkan. Tempahan ditanda dibayar, resit masuk apps pelanggan, ejen dimaklumkan.</p>
    </div>
  </details>
  <div class="cips" role="group" aria-label="Tapis bayaran">${[['airis', 'Belum direkod dalam Airis'], ['semua', 'Semua'], ['ujian', 'Ujian']].map(([k, n]) => `<button type="button" class="cip" aria-pressed="${tapis === k}" data-aksi="bayaran-tapis" data-nilai="${k}">${n}</button>`).join('')}</div>
  <p class="kecil redup">${rows.length} bayaran</p>
  <div class="kad" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px;min-width:820px">
    <thead><tr style="text-align:left;color:var(--kelabu)">${['Masa', 'Resit', 'Nama', 'Pakej', 'Jumlah', 'Kaedah', 'Airis'].map(h => `<th style="padding:10px 12px;border-bottom:1px solid var(--garis)">${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(b => `<tr>${[tTkh(b.masa), esc(b.resit) + (b.invois ? `<br><span class="kecil redup">${esc(b.invois)}</span>` : ''), esc(b.nama) + `<br><span class="kecil redup">${esc(b.tel)}${b.ejen ? ' · ejen ' + esc(b.ejen) : ''}</span>`, esc(b.pakej) + (b.tarikh ? `<br><span class="kecil redup">${fTkh(b.tarikh, 1)}</span>` : ''), `<b class="num">${rm(b.jumlah)}</b>${b.ujian ? '<br><span class="kecil redup">ujian</span>' : ''}`, esc(b.kaedah) + `<br><span class="kecil redup">${b.sumber === 'manual' ? 'disahkan ' + esc(b.oleh) : esc(b.sumber)}${b.rujukan ? ' · ' + esc(b.rujukan) : ''}</span>`,
      b.airis.status === 'direkod' ? `<span class="lencana hijau">Direkod</span>${b.airis.trxId ? `<br><span class="kecil redup">${esc(b.airis.trxId)}</span>` : ''}` : b.ujian ? '<span class="kecil redup">Tidak perlu</span>' : `<button class="btn kecil" type="button" data-aksi="bayaran-airis" data-nilai="${esc(b.resit)}">Sudah direkod</button>`
    ].map(c => `<td style="padding:10px 12px;border-bottom:1px solid var(--garis);vertical-align:top">${c}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="7" style="padding:16px" class="redup">Tiada bayaran.</td></tr>`}</tbody>
  </table></div>`;
}
async function muatAdminBayaran() {
  if (muatAdminBayaran.sedang) return; muatAdminBayaran.sedang = true;
  try { const d = await apiDok('/admin/bayaran'); S.adminBayar = { ...d, bukaManual: S.adminBayar && S.adminBayar.bukaManual }; }
  catch (e) { S.adminBayar = { ralat: e.message }; }
  muatAdminBayaran.sedang = false; render(false);
}
async function aksiAdminBayaran(a, v) {
  const A = S.adminBayar || {};
  try {
    if (a === 'bayaran-tapis') { S.adminBayarTapis = v; render(false); return; }
    if (a === 'muat-csv-bayaran') {
      const blob = await apiDok('/admin/bayaran?format=csv', { blob: true });
      const el = document.createElement('a'); el.href = URL.createObjectURL(blob); el.download = `bayaran-juara-${hariIni()}.csv`; document.body.appendChild(el); el.click(); el.remove(); return;
    }
    if (a === 'bayaran-airis') {
      const trxId = prompt('No transaksi dalam Airis (boleh kosong):', '');
      if (trxId === null) return;
      await apiDok('/admin/bayaran/airis', { method: 'POST', body: JSON.stringify({ resit: v, trxId }) });
      toast('Ditanda sudah direkod dalam Airis');
    }
    if (a === 'bayaran-semak-selesai') {
      const tindakan = prompt('Tindakan yang diambil (contoh: wang dipulangkan, dilaras dalam Airis):', '');
      if (!tindakan) return;
      await apiDok('/admin/bayaran/semak', { method: 'POST', body: JSON.stringify({ id: v, tindakan }) });
      toast('Ditanda selesai');
    }
    if (a === 'bayaran-manual') {
      const id = ($('bm-id') || {}).value || '', jumlah = +(($('bm-jumlah') || {}).value || 0), kaedah = ($('bm-kaedah') || {}).value || '', rujukan = ($('bm-rujukan') || {}).value || '';
      A.bukaManual = true; A.ralatManual = '';
      if (!id.trim() || !(jumlah > 0) || !rujukan.trim()) { A.ralatManual = 'Isi no invois, jumlah dan rujukan bayaran.'; render(false); return; }
      if (!confirm(`Sahkan ${rm(jumlah)} untuk ${id.trim()}? Pastikan wang sudah masuk akaun bank Juara.`)) return;
      A.proses = true; render(false);
      try { const r = await apiDok('/admin/bayaran/manual', { method: 'POST', body: JSON.stringify({ id: id.trim(), jumlah, kaedah, rujukan: rujukan.trim() }) }); toast('Bayaran disahkan. Resit ' + r.resit); }
      catch (e) { A.ralatManual = e.message; A.proses = false; render(false); return; }
      A.proses = false;
    }
    S.adminBayar = null; render(false);
  } catch (e) { toast(e.message); }
}
async function muatAdmin() {
  if (muatAdmin.sedang) return; muatAdmin.sedang = true;
  try {
    const t = await S.user.getIdToken();
    const r = await fetch((JT.apiJuara || '').replace(/\/$/, '') + '/admin/pendaftaran', { headers: { Authorization: 'Bearer ' + t, Accept: 'application/json' } });
    const j = await r.json().catch(() => ({}));
    S.admin = r.ok ? { data: j.data || [] } : { ralat: j.ralat || 'Tiada akses.' };
  } catch (e) { S.admin = { ralat: 'Sistem tidak dapat dihubungi.' }; }
  muatAdmin.sedang = false; render(false);
}
async function muatCsv() {
  const t = await S.user.getIdToken();
  const r = await fetch((JT.apiJuara || '').replace(/\/$/, '') + '/admin/pendaftaran?format=csv' + (S.adminJenis ? '&jenis=' + S.adminJenis : ''), { headers: { Authorization: 'Bearer ' + t } });
  if (!r.ok) return toast('Muat turun gagal');
  const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob());
  a.download = `pendaftaran-juara-${hariIni()}.csv`; document.body.appendChild(a); a.click(); a.remove();
}

async function muatCawangan() {
  if (S.cawMuat) return; S.cawMuat = true;
  try {
    const api = (JT.apiJuara || '').replace(/\/$/, '');
    if (!api) throw new Error('Senarai cawangan belum tersedia dalam paparan ini.');
    const r = await fetch(api + '/cawangan'), j = await r.json();
    if (!r.ok || !j.data) throw new Error(j.ralat || 'Tidak dapat memuat cawangan.');
    S.cawangan = j.data.cawangan; S.cawRalat = '';
  } catch (e) { S.cawRalat = e.message; S.cawMuat = false; }
  if (laluan().nama === 'cawangan') render(false);
}
function vCawangan() {
  if (!S.cawangan && !S.cawRalat) muatCawangan();
  const c = S.cawangan || [], zon = [...new Set(c.map(x => x.zon).filter(Boolean))];
  const z = S.zon && zon.includes(S.zon) ? S.zon : '', senarai = c.filter(x => !z || x.zon === z);
  const telBersih = t => String(t || '').split('/')[0].replace(/[^\d+]/g, '');
  // Foto premis ikut id cawangan: yang diluluskan sahaja, atau semua dalam pratonton dalaman (bertanda)
  const fc = JT.fotoCawangan || {}, fotoCaw = x => { const f = (fc.senarai || {})[String(x.id)]; return f && f.fail && (f.sedia || fc.pratonton) ? `<figure class="caw-foto" style="--bg:url('${esc(f.fail)}')"><img src="${esc(f.fail)}" alt="${esc(f.alt || 'Premis Juara Travel ' + x.nama)}" loading="lazy">${f.sedia ? '' : '<span class="tag-hiasan">Foto semakan</span>'}</figure>` : ''; };
  const kad = x => `<article class="kad cawangan">${fotoCaw(x)}<div class="pad stack" style="gap:6px;flex:1">
      <span class="kecil redup" style="font-weight:600">${x.utama ? 'Ibu pejabat · ' : ''}${esc(x.negeri || x.zon)}</span>
      <b style="font-size:17px">Juara Travel ${esc(x.nama)}</b>
      <span class="redup">${esc(x.alamat)}</span>
      ${x.waktu ? `<span class="kecil">Buka ${esc(x.waktu.replace('-', ' hingga '))}</span>` : ''}
      ${x.pengurus ? `<span class="kecil redup">Pengurus: ${esc(x.pengurus)}${x.lesen ? ' · ' + esc(x.lesen) : ''}</span>` : ''}
      <div class="butang-caw">
        <a class="btn garis kecil" href="${esc(x.peta)}" target="_blank" rel="noopener">${ic('pin')}Arah</a>
        ${x.telefon ? `<a class="btn garis kecil" href="tel:${esc(telBersih(x.telefon))}">${ic('telefon')}Telefon</a>` : ''}
        ${x.wa ? `<a class="btn garis kecil" href="https://wa.me/${esc(x.wa)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
      </div>
    </div></article>`;
  const isi = S.cawRalat
    ? kosong('IL-09', 'Ralat', 'Tidak dapat memuat cawangan', esc(S.cawRalat), `<a class="btn" href="${wa('Assalamualaikum Juara Travel. Di mana cawangan Juara yang terdekat dengan saya?')}" target="_blank" rel="noopener">${ic('telefon')}Tanya cawangan terdekat</a>`)
    : !S.cawangan ? rangka(4, 170) : `<div class="grid-pakej">${senarai.map(kad).join('')}</div>`;
  return `
  <div class="stack" style="gap:6px"><h1>Cawangan</h1><p class="redup">${c.length ? c.length + ' cawangan Juara di seluruh Malaysia. ' : ''}Datang ke cawangan atau hubungi kami.</p></div>
  ${zon.length ? `<div class="cips" role="group" aria-label="Zon">${['', ...zon].map(v => `<button type="button" class="cip" aria-pressed="${z === v}" data-aksi="zon" data-nilai="${esc(v)}">${v ? esc(v) : 'Semua'}</button>`).join('')}</div>` : ''}
  ${isi}`;
}

function vSolat() {
  const loc = PRESET[S.lokasi] || PRESET.kl, t = prayerTimes(loc, ...locDay(loc)), np = nextPrayer(loc);
  return `
  <div class="stack" style="gap:6px"><h1>Waktu solat</h1><p class="redup">${esc(loc.n)} · ${inSaudi(loc.lat, loc.lng) ? 'kaedah Umm al-Qura' : 'kaedah JAKIM'}</p></div>
  <div class="cips" role="group" aria-label="Lokasi">${Object.entries(PRESET).map(([k, v]) => `<button type="button" class="cip" aria-pressed="${S.lokasi === k}" data-aksi="lokasi" data-nilai="${k}">${v.n}</button>`).join('')}</div>
  ${np ? `<div class="kad pad solat-seterus" style="max-width:560px"><span class="kecil redup">Solat seterusnya · ${esc(loc.n)}</span><b class="num">${esc(np.n)} · ${fmtWaktu(np.at, loc)}</b><span class="lencana hijau">Lagi ${lagiMasa(np.at.getTime() - Date.now())}</span></div>` : ''}
  <label class="pilih-setuju kad pad" style="max-width:560px"><input type="checkbox" data-pilih="ingat-solat"${store.get('ingatSolat', false) ? ' checked' : ''}><span><b>Peringatan masuk waktu solat</b><br><span class="kecil redup">Notifikasi bila masuk waktu, ikut lokasi yang dipilih. Berfungsi semasa apps dibuka.</span></span></label>
  <div class="kad waktu" style="max-width:560px">${SOL_NAMES.map(([k, n]) => `<div class="${np && np.k === k && np.at.getTime() === t[k].getTime() ? 'kini' : ''}"><span>${n}</span><span class="num">${fmtWaktu(t[k], loc)}</span></div>`).join('')}</div>
  <p class="kecil redup">Waktu dikira dalam apps. Rujuk jadual rasmi masjid tempatan jika berbeza.</p>`;
}

function vMasuk() {
  return `
  <div class="panel masuk-bingkai">
    <div class="masuk-kepala"><img src="logo-myjuara.svg" alt="MyJuara" class="logo-masuk"><h1>Log masuk jemaah</h1><p class="redup">Lihat tempahan, bayaran, dokumen dan jadual perjalanan anda.</p></div>
    <button class="btn penuh" type="button" data-aksi="masuk-google"${AUTH ? '' : ' disabled'}><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.1a4.4 4.4 0 0 1-1.9 2.9v2.4h3.1c1.8-1.7 2.7-4.1 2.7-7z" fill="#fff" stroke="none"/><path d="M12 21c2.6 0 4.7-.9 6.3-2.3l-3.1-2.4c-.9.6-2 .9-3.2.9-2.5 0-4.6-1.7-5.3-3.9H3.5v2.5A9.5 9.5 0 0 0 12 21z" fill="#fff" stroke="none" opacity=".85"/><path d="M6.7 13.3a5.7 5.7 0 0 1 0-3.6V7.2H3.5a9.5 9.5 0 0 0 0 8.6z" fill="#fff" stroke="none" opacity=".7"/><path d="M12 6.8c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.5 9.5 0 0 0 3.5 7.2l3.2 2.5C7.4 8.5 9.5 6.8 12 6.8z" fill="#fff" stroke="none" opacity=".55"/></svg>Log masuk dengan Google</button>
    ${butangApple()}
    <a class="btn garis penuh" href="#/masuk-tel">${ic('telefon')}Log masuk dengan telefon</a>
    <a class="btn garis penuh" href="#/masuk-kod">${ic('kunci')}Masuk guna kod dari pendaftar</a>
    <div class="nota">${ic('info')}<span>Tiada emel dalam rekod Juara? Guna nombor telefon yang anda beri semasa tempahan. Kod 6 digit akan dihantar ke telefon anda.</span></div>
    <div class="masuk-kaki"><a href="#/contoh">Cuba demo apps</a><a href="${wa('Assalamualaikum Juara Travel. Saya ingin semak status tempahan saya.')}" target="_blank" rel="noopener">Bantuan WhatsApp</a></div>
  </div>`;
}

function vKredit() {
  const k = typeof KREDIT !== 'undefined' ? KREDIT : [];
  return `
  <div class="stack" style="gap:6px"><h1>Kredit gambar</h1><p class="redup">Gambar lokasi di bawah daripada Wikimedia Commons dan digunakan mengikut lesen masing-masing. Ikon daripada Lucide (lesen ISC).</p></div>
  <div class="kad kredit-senarai">${k.map(x => `<div><div class="gb r169"><img src="${esc(x.fail)}" alt="" loading="lazy"></div><span><b>${esc(x.pencipta)}</b> · ${esc(x.lesen)}<br><a href="${esc(x.sumber)}" target="_blank" rel="noopener">Halaman sumber</a> · <span class="redup">${esc(x.nota)}</span></span></div>`).join('')}</div>`;
}

/* ===== Paparan contoh jemaah (data contoh, bertanda) ===== */
const CONTOH = {
  nama: 'Puan Aminah', pakej: 'Eko-Klasik Ziarah Taif dan Badar', berlepas: '2026-12-12', pulang: '2026-12-23',
  harga: 7990, dibayar: 7990, akhirBayar: '2026-12-05',
  hari: [
    { img: ['IT-01', 'KLIA T1, kaunter Juara'], label: 'Hari 1 · Kuala Lumpur ke Madinah', tajuk: 'Berlepas ke Madinah', akt: [['6:00', 'IT-01', 'Berkumpul di KLIA T1', 'Kaunter Juara. Bawa pasport.'], ['9:40', 'IT-19', 'Penerbangan ke Madinah', 'Lebih kurang 9 jam'], ['17:30', 'HT-kayan-international-1', 'Daftar masuk hotel', 'Kayan International atau setaraf']], nota: 'Pakaian selesa untuk penerbangan panjang. Kain ihram belum diperlukan.' },
    { img: ['IT-03', 'Masjid Nabawi'], label: 'Hari 2 · Madinah', tajuk: 'Masjid Nabawi & Raudhah', akt: [['4:30', 'IT-03', 'Subuh berjemaah', 'Berkumpul di lobi 4:15 pagi'], ['9:00', 'IT-04', 'Taklimat Raudhah', 'Giliran ikut permit Nusuk'], ['21:00', 'IT-04', 'Ziarah Raudhah (wanita)', 'Bersama mutawwifah']], nota: 'Permit Raudhah diuruskan oleh Juara. Jangan ambil gambar di dalam Raudhah.' },
    { img: ['IT-05', 'Masjid Quba'], label: 'Hari 3 · Madinah', tajuk: 'Ziarah luar Madinah', akt: [['8:00', 'IT-05', 'Masjid Quba', 'Solat sunat 2 rakaat'], ['9:30', 'IT-06', 'Jabal Uhud & Makam Syuhada', 'Dari luar pagar'], ['11:00', 'IT-08', 'Ladang kurma', 'Masa membeli 45 minit']], nota: 'Bawa topi atau payung dan air. Bas bertolak tepat 8:00 pagi.' }
  ],
  dokumen: [['Pasport (muka surat berfoto)', 'Diterima', 'hijau', false], ['Gambar berukuran pasport', 'Diterima', 'hijau', false], ['Sijil vaksin meningitis', 'Diterima', 'hijau', false], ['Visa umrah', 'Diluluskan', 'hijau', false]]
};
const hariLagi = d => Math.max(0, Math.round((tkh(d) - tkh(hariIni())) / 86400000));

function vSayaContoh() {
  const c = CONTOH, baki = c.harga - c.dibayar;
  return `
  <div class="baris"><span><span class="redup kecil">Assalamualaikum,</span><br><b style="font-size:20px">${c.nama}</b></span></div>
  ${aksesPantas([['pakej', 'Pakej', 'cari'], ['bayaran', 'Bayaran', 'dompet'], ['kursus', 'Kursus', 'buku'], ['cawangan', 'Cawangan', 'pin']])}
  <div class="grid-pakej" style="align-items:start">
    <a class="kad perjalanan" href="#/perjalanan" style="overflow:hidden;color:var(--dakwat);display:block">
      ${gb('JP-02', 'Kulit pakej yang ditempah', '')}
      <span class="pad baris" style="align-items:flex-end;display:flex">
        <span style="display:flex;flex-direction:column;min-width:0"><span class="kecil redup">Perjalanan anda</span><b style="font-size:17px">${c.pakej}</b><span class="kecil redup">${fHari(c.berlepas)}, ${fTkh(c.berlepas, 1)} · KLIA T1, 6:00 pagi</span></span>
        <span style="display:flex;flex-direction:column;align-items:flex-end;flex:none"><b class="num" style="font-size:36px;line-height:1">${hariLagi(c.berlepas)}</b><span class="kecil redup">hari lagi</span></span>
      </span>
    </a>
    <section class="stack">
      <div class="tajuk-seksyen" style="margin:0"><h2>Perlu tindakan</h2><span class="kecil redup">2 belum selesai</span></div>
      <div class="kad pad tindakan"><span><b>Bayar baki ${rm(baki)}</b><br><span class="kecil seat-sikit">Sebelum ${fTkh(c.akhirBayar)} · ${hariLagi(c.akhirBayar)} hari lagi</span></span><a class="btn kecil" href="#/bayaran">Bayar</a></div>
      <div class="kad pad tindakan"><span><b>Hantar gambar pasport</b><br><span class="kecil redup">Diperlukan untuk visa</span></span><a class="btn garis kecil" href="#/dokumen">Muat naik</a></div>
      <span class="semak">${ic('betul')}Deposit ${rm(JT.depositSeorang)} diterima</span>
      <span class="semak">${ic('betul')}Kursus umrah sesi 1 dihadiri</span>
    </section>
    <section class="stack">
      <div class="tajuk-seksyen" style="margin:0"><h2>Hari pertama</h2><a href="#/perjalanan">Itinerari penuh</a></div>
      ${kadMataRingkas({ mata: 1840, menunggu: 400, nilai: 180, tahap: TAHAP[1] })}
      <a class="kad ringkas" href="#/perjalanan">${gb('IT-01', '', '')}<span class="t"><b>Kuala Lumpur ke Madinah</b><span class="kecil"><b class="num">6:00</b> <span class="redup">Berkumpul, kaunter Juara KLIA T1</span></span><span class="kecil"><b class="num">9:40</b> <span class="redup">Penerbangan ke Madinah</span></span></span></a>
      <div class="kad pad" style="display:flex;gap:14px;align-items:center">${gb('OR-01', '', 'r11').replace('class="gb r11"', 'class="gb r11" style="width:56px;border-radius:999px;flex:none"')}<span style="flex:1"><span class="kecil redup">Mutawwif kumpulan anda</span><br><b>[Nama mutawwif]</b></span><a class="btn garis kecil" href="#" aria-label="WhatsApp mutawwif">${ic('telefon')}</a></div>
    </section>
  </div>`;
}

function vPerjalananContoh() {
  const pk = cariPakej(CONTOH.pakejId), sel = pk && pk.tarikh.find(t => t.kod === CONTOH.kod);
  const p = pk || { nama: CONTOH.pakej, hari: '12 hari 10 malam', kat: '' };
  const s = sel || { d: CONTOH.berlepas, p: CONTOH.pulang, laluan: 'JED ke MED', syarikat: 'Saudia', makkah: { nama: 'Mkarem Rose' }, madinah: { nama: 'Kayan International' } };
  const D = janaItinerari(p, s), hi = hariIni(), kini = D.findIndex(d => d.tarikh === hi);
  return `
  <div class="stack" style="gap:6px"><h1>Perjalanan</h1><p class="redup">${esc(CONTOH.pakej)} · ${fTkh(CONTOH.berlepas, 1)} hingga ${fTkh(CONTOH.pulang, 1)}</p></div>
  <div class="kad pad itin-ringkas">
    <div><span class="kecil redup">Berlepas</span><b>${fHari(CONTOH.berlepas)}, ${fTkh(CONTOH.berlepas, 1)}</b><span class="kecil redup">KLIA T1, kaunter Juara</span></div>
    <div><span class="kecil redup">${kini >= 0 ? 'Hari ini' : 'Lagi'}</span><b class="num">${kini >= 0 ? 'Hari ' + (kini + 1) : hariLagi(CONTOH.berlepas) + ' hari'}</b><span class="kecil redup">${D.length} hari perjalanan</span></div>
  </div>
  ${lukisItinerari(D, kini >= 0 ? kini + 1 : 2)}
  <p class="kecil redup">Mod demo. Jadual sebenar dikemas kini oleh Juara untuk kumpulan anda.</p>`;
}

function vBayaranContoh() {
  const c = CONTOH, baki = Math.max(0, c.harga - c.dibayar);
  const dep = 1000, kedua = Math.min(3000, c.harga - dep), akhir = Math.max(0, c.dibayar - dep - kedua);
  const sejarah = [['Bayaran akhir', tambahHari(hariIni(), -6), 'FPX · Maybank2u', akhir], ['Bayaran kedua', tambahHari(hariIni(), -40), 'FPX · CIMB Clicks', kedua], ['Deposit', tambahHari(hariIni(), -75), 'Kaunter cawangan', dep]].filter(x => x[3] > 0);
  return penyataBayaran({ pakej: c.pakej, berlepas: c.berlepas, jumlah: c.harga, dibayar: c.dibayar, baki, akhir: c.akhirBayar, sejarah,
    pecahan: [['Pakej, bilik quad', rm(c.harga)], ['Naik taraf bilik', 'RM0']],
    aksi: baki > 0 ? `<button class="btn penuh" type="button" data-aksi="toast" data-nilai="Bayaran baki dalam apps akan dibuka kemudian">Bayar ${rm(baki)}</button>` : '' });
}

function vPersediaanContoh() {
  return `
  <h1>Persediaan</h1>
  <div class="grid-pakej" style="align-items:start">
    <section class="stack">
      <h2>Dokumen</h2>
      <div class="kad jadual-harga">${CONTOH.dokumen.map(([n, s, w, b]) => `<div style="align-items:center"><span style="text-align:left"><b>${n}</b></span>${b ? `<a class="btn kecil" href="#/dokumen">Muat naik</a>` : `<span class="lencana ${w}">${s}</span>`}</div>`).join('')}</div>
      <div class="kad pad" style="display:flex;gap:14px"><img src="gambar/IL/contoh/contoh1-pasport.jpg" alt="Halaman pasport bergambar" style="width:120px;height:auto;flex:none;border-radius:8px;align-self:flex-start"><span class="kecil"><b style="font-size:15px">Gambar pasport yang diterima</b><br>Muka surat berfoto, rata, tiada silau, keempat-empat bucu kelihatan.</span></div>
    </section>
    <section class="stack">
      <h2>Kursus seterusnya</h2>
      <div class="kad pad stack" style="gap:4px"><span class="kecil redup">Sesi 2 daripada 2</span><b style="font-size:17px">Amali tawaf dan saie</b><span class="redup">Sab, 6 Dis · 9:00 pagi hingga 1:00 tengah hari</span><span class="redup">Juara Travel [cawangan]</span></div>
    </section>
  </div>`;
}

function vAkaunContoh() {
  return `
  <h1>Akaun</h1>
  <div class="kad jadual-harga" style="max-width:560px"><div><span class="redup">Nama</span><b>Aminah binti Yusof</b></div><div><span class="redup">Telefon</span><b>+60 12-345 6789</b></div><div><span class="redup">Ahli keluarga</span><b>Tiada</b></div><div><span class="redup">Bahasa</span><b>Bahasa Melayu</b></div></div>
  <div style="max-width:560px">${AKSES_AKAUN()}</div>
  <button class="btn garis" type="button" data-aksi="keluar-contoh" style="max-width:560px">Keluar dari mod demo</button>`;
}

/* ===== Log masuk (Google melalui Firebase Auth) dan data jemaah sebenar ===== */
let AUTH = null;
function mulaAuth() {
  if (!window.firebase || !JT.firebase) { S.authSedia = true; return; }
  const cfg = { ...JT.firebase };
  // Guna domain sendiri sebagai authDomain supaya log masuk redirect berfungsi di pelayar yang sekat kuki pihak ketiga
  // Hanya domain utama (berdaftar dalam klien OAuth). Saluran pratonton (nama--saluran.web.app) guna authDomain lalai.
  if (/\.(web\.app|firebaseapp\.com)$/.test(location.hostname) && !location.hostname.includes('--')) cfg.authDomain = location.hostname;
  firebase.initializeApp(cfg);
  AUTH = firebase.auth();
  AUTH.languageCode = window.JT_BAHASA === 'en' ? 'en' : 'ms'; // SMS OTP ikut bahasa apps
  AUTH.getRedirectResult().catch(e => toast(mesejAuth(e)));
  AUTH.onAuthStateChanged(u => {
    S.user = u; S.authSedia = true; S.ejenSaya = null; S.setuju = null;
    if (u) { if (S.demo) { S.demo = false; store.set('demo', false); } muatSaya(); muatTempahanApps(); pushSegar(); }
    else { S.saya = null; S.sayaRalat = ''; }
    const n = laluan().nama;
    if (u && (n === 'masuk' || n === '')) location.replace('#/saya'); else render(false);
  });
}
function mesejAuth(e) {
  const c = e && e.code;
  if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return 'Log masuk dibatalkan.';
  if (c === 'auth/network-request-failed') return 'Tiada internet. Cuba lagi.';
  if (c === 'auth/unauthorized-domain') return 'Alamat ini belum dibenarkan untuk log masuk.';
  return 'Log masuk gagal. Cuba lagi.';
}
async function masukGoogle() {
  if (!AUTH) return toast('Log masuk belum tersedia.');
  if (await masukGoogleAsli()) return;
  const p = new firebase.auth.GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  try { await AUTH.signInWithPopup(p); }
  catch (e) {
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') return AUTH.signInWithRedirect(p);
    toast(mesejAuth(e));
  }
}
const icKunci = () => 'ic.' + (S.user ? S.user.uid : '');
async function muatSaya(icBaru) {
  const ic = icBaru || store.get(icKunci(), '');
  if (!S.user || !ic) { S.saya = null; render(false); return; }
  S.sayaMuat = true; S.sayaRalat = ''; render(false);
  try {
    const t = await S.user.getIdToken();
    const r = await fetch((JT.apiJuara || '').replace(/\/$/, '') + '/saya?ic=' + encodeURIComponent(ic), { headers: { Authorization: 'Bearer ' + t, Accept: 'application/json' } });
    const j = await r.json().catch(() => ({}));
    S.sayaHubungi = (j.data && j.data.hubungi) || [];
    S.telPetunjuk = (j.data && j.data.telSamar) || []; S.icCuba = ic;
    if (!r.ok) throw new Error(j.ralat || 'Sistem Juara tidak dapat dihubungi. Cuba lagi.');
    S.saya = j.data; store.set(icKunci(), ic); luarSimpan('saya', j.data);
  } catch (e) {
    const c = !icBaru && tiadaTalian(e) && luarBaca('saya');
    if (c) { S.saya = c.d; S.sayaRalat = ''; } else { S.sayaRalat = tiadaTalian(e) ? 'Tiada internet. Cuba lagi.' : e.message; if (icBaru) S.saya = null; }
  }
  S.sayaMuat = false; render(false);
}
// Tempahan utama: yang akan datang paling dekat, jika tiada, yang terkini
function tempahanUtama() {
  if (!S.saya || !S.saya.length) return null;
  const h = hariIni(), akan = S.saya.filter(r => r.berlepas && r.berlepas >= h).sort((a, b) => a.berlepas.localeCompare(b.berlepas));
  return akan[0] || S.saya[0];
}
const icSamar = ic => ic ? String(ic).slice(0, 6) + '-**-' + String(ic).slice(-4) : '';
const namaPendek = n => { const w = String(n || '').trim().split(/\s+/); return w[0] ? w[0].charAt(0) + w[0].slice(1).toLowerCase() : ''; };
const tajukKes = s => String(s || '').toLowerCase().replace(/\b\p{L}/gu, c => c.toUpperCase());

function vHubung() {
  const emel = S.user && S.user.email, tel = S.user && S.user.phoneNumber;
  const bolehOtp = !tel && S.telPetunjuk && S.telPetunjuk.length && S.sayaRalat;
  return `
  <div class="stack" style="gap:18px;max-width:560px">
    <div class="masuk-kepala"><h1>Hubungkan tempahan anda</h1><p class="redup">Log masuk sebagai <b>${esc([emel, tel && fTel(tel)].filter(Boolean).join(' · '))}</b>. Masukkan nombor IC jemaah. Kami hanya papar tempahan yang didaftarkan dengan emel atau nombor telefon akaun ini dalam sistem Juara.</p></div>
    ${bolehOtp ? `<div class="kad pad stack" style="gap:10px;border:2px solid var(--dakwat)"><b>Sahkan dengan nombor telefon</b><span class="kecil">Rekod IC ini berdaftar dengan nombor <b class="num">${esc(S.telPetunjuk.join(' atau '))}</b>. Sahkan nombor itu dengan kod 6 digit dan tempahan anda terus dipaparkan.</span><button class="btn penuh" type="button" data-aksi="sahkan-tel">${ic('telefon')}Hantar kod ke nombor ini</button></div>` : ''}
    <form class="stack" data-borang="hubung" novalidate>
      <label class="medan">No kad pengenalan<input class="input num" name="ic" inputmode="numeric" autocomplete="off" placeholder="000000-00-0000" required></label>
      <p class="kecil" id="ralat-hubung" role="alert" style="color:var(--merah)">${esc(S.sayaRalat)}</p>
      <button class="btn penuh" type="submit"${S.sayaMuat ? ' disabled' : ''}>${S.sayaMuat ? 'Sedang semak…' : 'Cari tempahan saya'}</button>
    </form>
    ${(S.sayaHubungi || []).length ? `<div class="kad pad stack" style="gap:10px"><b>Hubungi untuk kemas kini emel</b>${S.sayaHubungi.map(h => `<div class="baris" style="align-items:center"><span><span class="kecil redup">${esc(h.peranan)}</span><br><b>${esc(h.nama || '-')}</b></span>${h.tel ? `<a class="btn garis kecil" href="https://wa.me/${esc(String(h.tel).split('/')[0].replace(/\D/g, '').replace(/^0/, '60'))}" target="_blank" rel="noopener">${ic('telefon')}${esc(h.tel)}</a>` : ''}</div>`).join('')}</div>` : ''}
    <div class="senarai-baris berbingkai">${`<label class="baris-senarai" style="cursor:pointer"><span class="bs-ikon">${ic('perisai')}</span><span class="bs-teks"><b>Imbas kad pengenalan</b><span>Ambil gambar depan IC, nombor dibaca automatik</span></span>${ic('kanan')}<input type="file" accept="image/*" capture="environment" data-imbas-ic hidden></label>` + baris('#/dokumen/pasport', 'buku', 'Imbas pasport anda', 'IC dibaca dari pasport, tak perlu taip') + baris('#/masuk-kod', 'kunci', 'Ada kod dari pendaftar atau wakil anda?', 'Masuk guna kod dan IC')}</div>
    <div class="nota">${ic('info')}<span>Apps memadankan emel atau nombor telefon akaun anda dengan rekod tempahan Juara. Jika kedua-duanya berbeza, minta ejen atau cawangan kemas kini rekod anda.</span></div>
    <a class="btn garis penuh" href="${wa('Assalamualaikum Juara Travel. Saya ingin kemas kini emel dalam rekod tempahan saya untuk apps Juara.')}" target="_blank" rel="noopener">${ic('telefon')}Hubungi Juara</a>
    <a href="#/pakej" style="text-align:center;font-weight:600">Belum tempah? Lihat pakej</a>
  </div>`;
}
function perluData(fn) {
  if (S.demo) return null;
  if (!S.authSedia || (S.sayaMuat && !S.saya)) return rangka(1, 200) + rangka(2, 100);
  if (!S.saya) return kadTempahanProses() + vHubung();
  return fn(tempahanUtama());
}
function vPerjalanan() {
  if (S.demo) return vPerjalananContoh();
  return perluData(() => `
    <h1>Perjalanan</h1>
    <div class="nota">${ic('info')}<span>Itinerari harian bergambar akan dipaparkan di sini selepas Juara mengemas kininya untuk kumpulan anda.</span></div>
    <div class="grid-pakej">${S.saya.map(r => { const [kod, lbl] = kodPakej({ nama: r.pakej || '', kat: '' }); return `<div class="kad" style="overflow:hidden">${gb(kod, lbl)}<div class="pad stack" style="gap:4px"><b>${esc(tajukKes(r.pakej))}</b><span class="redup">${r.berlepas ? `${fTkh(r.berlepas, 1)} hingga ${r.pulang ? fTkh(r.pulang, 1) : '–'}` : 'Tarikh belum ditetapkan'}</span>${r.bilik ? `<span class="kecil redup">Bilik ${esc(r.bilik)}</span>` : ''}</div></div>`; }).join('')}</div>`);
}
function vBayaran() {
  if (S.demo) return vBayaranContoh();
  return perluData(r => {
    const b = r.bayaran;
    // Bayaran dalam apps yang staf belum rekod dalam akaun Airis: dikira dalam baki supaya jemaah nampak angka terkini
    muatBayaranSaya();
    const belum = (S.bayaranSaya || []).filter(x => !x.ujian && !x.diAiris && (!r.berlepas || !x.tarikh || String(x.tarikh).slice(0, 10) === String(r.berlepas).slice(0, 10)));
    const tambah = belum.reduce((s, x) => s + (+x.jumlah || 0), 0), baki = Math.max(0, b.baki - tambah);
    return penyataBayaran({ pakej: tajukKes(r.pakej), berlepas: r.berlepas, jumlah: b.jumlah, dibayar: b.dibayar + tambah, baki,
      pecahan: [['Harga pakej', rm(b.harga)]].concat(b.upgrade ? [['Naik taraf', rm(b.upgrade)]] : [], b.tambahan ? [['Tambahan', rm(b.tambahan)]] : [], b.diskaun ? [['Diskaun', '- ' + rm(b.diskaun)]] : []),
      sejarah: belum.length ? belum.map(x => ['Bayaran dalam apps', x.masa, (x.kaedah || '') + ' · ' + x.resit, +x.jumlah || 0]) : undefined,
      aksi: baki > 0 ? `<a class="btn penuh" href="${wa(`Assalamualaikum Juara Travel. Saya ingin bayar baki ${rm(baki)} untuk ${tajukKes(r.pakej)}${r.berlepas ? ', berlepas ' + fTkh(r.berlepas, 1) : ''}.`)}" target="_blank" rel="noopener">Hubungi Juara untuk bayar baki</a>` : '',
      nota: [tambah > 0 ? `Termasuk ${rm(tambah)} yang anda bayar dalam apps. Staf Juara sedang kemas kini akaun anda.` : '', baki > 0 ? 'Bayaran baki terus dalam apps akan dibuka kemudian.' : ''].filter(Boolean).join(' ') });
  });
}
async function muatBayaranSaya() {
  if (!S.user || muatBayaranSaya.sedang || (S.bayaranSayaT && Date.now() - S.bayaranSayaT < 120e3)) return;
  muatBayaranSaya.sedang = true; S.bayaranSayaT = Date.now();
  try { const d = await apiDok('/bayaran-saya'); const lama = JSON.stringify(S.bayaranSaya || []); S.bayaranSaya = d || []; if (JSON.stringify(S.bayaranSaya) !== lama) render(false); }
  catch (e) { /* senyap: baki Airis tetap dipapar */ }
  muatBayaranSaya.sedang = false;
}
function vPersediaan() {
  if (S.demo) return vPersediaanContoh();
  return perluData(() => `
    <h1>Persediaan</h1>
    <a class="kad pad tindakan" href="#/dokumen" style="color:var(--dakwat);max-width:560px"><span><b>Dokumen umrah</b><br><span class="kecil redup">Imbas pasport, gambar dan sijil vaksin dari telefon</span></span><span class="btn kecil">Buka</span></a>
    <a class="kad pad" href="#/kursus" style="color:var(--dakwat);max-width:560px"><b>Kursus umrah</b><br><span class="kecil redup">Lihat jadual kursus dan daftar hadir</span></a>
  `);
}
/* ===== Log masuk dengan nombor telefon =====
   SMS melalui Firebase Phone Auth sekarang. Bila Wabot disambung (server /otp/saluran pulangkan whatsapp: true),
   kod dihantar melalui WhatsApp secara automatik tanpa ubah apps. */
const apiUrl = p => (JT.apiJuara || '').replace(/\/$/, '') + p;
const e164 = t => { let d = String(t || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '6' + d; else if (!d.startsWith('60')) d = '60' + d; return /^601\d{8,9}$/.test(d) ? '+' + d : null; };
const fTel = t => { const d = '0' + String(t || '').replace(/\D/g, '').slice(2); return d.length > 9 ? d.slice(0, 3) + '-' + d.slice(3, 6) + ' ' + d.slice(6) : t; };
async function saluranOtp() {
  if (S.otpWa !== undefined) return S.otpWa;
  try { const j = await (await fetch(apiUrl('/otp/saluran'))).json(); S.otpWa = !!(j.data && j.data.whatsapp); } catch (e) { S.otpWa = false; }
  return S.otpWa;
}
// reCAPTCHA tidak kelihatan, dalam bekas di luar #app supaya tidak hilang bila paparan dilukis semula
let PENGESAH = null;
function pengesahOtp() {
  if (PENGESAH) return PENGESAH;
  const lama = document.getElementById('recaptcha-otp'); if (lama) lama.remove();
  const el = document.createElement('div'); el.id = 'recaptcha-otp'; document.body.appendChild(el);
  PENGESAH = new firebase.auth.RecaptchaVerifier('recaptcha-otp', { size: 'invisible' });
  return PENGESAH;
}
function mesejOtp(e) {
  const m = {
    'auth/invalid-phone-number': 'Nombor telefon tidak sah. Contoh: 012 345 6789',
    'auth/missing-phone-number': 'Sila isi nombor telefon.',
    'auth/too-many-requests': 'Terlalu banyak cubaan. Cuba lagi dalam beberapa minit.',
    'auth/invalid-verification-code': 'Kod salah. Semak semula SMS.',
    'auth/code-expired': 'Kod sudah tamat tempoh. Minta kod baharu.',
    'auth/operation-not-allowed': 'Log masuk dengan telefon belum dibuka. Sila log masuk dengan Google.',
    'auth/quota-exceeded': 'Had SMS hari ini sudah penuh. Cuba lagi esok atau log masuk dengan Google.',
    'auth/captcha-check-failed': 'Semakan keselamatan gagal. Muat semula halaman dan cuba lagi.',
    'auth/provider-already-linked': 'Akaun ini sudah ada nombor telefon.'
  };
  return m[e.code] || mesejAuth(e);
}
async function hantarOtp(telInput) {
  const tel = e164(telInput);
  S.otp = { ...(S.otp || {}), langkah: 'tel', telInput, ralat: '' };
  if (!tel) { S.otp.ralat = 'Nombor telefon tidak sah. Contoh: 012 345 6789'; return render(false); }
  if (!AUTH) { S.otp.ralat = 'Log masuk belum tersedia.'; return render(false); }
  S.otp.muat = true; render(false);
  try {
    const wa = await saluranOtp();
    if (wa) {
      const r = await fetch(apiUrl('/otp/hantar'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tel, bahasa: window.JT_BAHASA }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.ralat || 'Kod tidak dapat dihantar. Cuba lagi.');
      S.otp.hasil = null;
    } else {
      // Sudah log masuk dengan Google: sambung nombor ke akaun yang sama
      S.otp.hasil = S.user && !S.user.phoneNumber ? await S.user.linkWithPhoneNumber(tel, pengesahOtp()) : await AUTH.signInWithPhoneNumber(tel, pengesahOtp());
    }
    Object.assign(S.otp, { langkah: 'kod', tel, saluran: wa ? 'whatsapp' : 'sms' });
  } catch (e) {
    S.otp.ralat = e.code ? mesejOtp(e) : e.message;
    if (PENGESAH) { try { PENGESAH.clear(); } catch (x) {} PENGESAH = null; }
  }
  S.otp.muat = false; render(false);
}
async function sahkanOtp(kod) {
  const o = S.otp; if (!o) return;
  kod = String(kod || '').replace(/\D/g, '');
  if (kod.length !== 6) { o.ralat = 'Masukkan kod 6 digit.'; return render(false); }
  o.muat = true; o.ralat = ''; render(false);
  try {
    if (o.saluran === 'whatsapp') {
      const h = { 'Content-Type': 'application/json' };
      if (S.user) h.Authorization = 'Bearer ' + await S.user.getIdToken();
      const r = await fetch(apiUrl('/otp/sahkan'), { method: 'POST', headers: h, body: JSON.stringify({ tel: o.tel, kod }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.ralat || 'Kod tidak dapat disahkan. Cuba lagi.');
      if (j.data.token) await AUTH.signInWithCustomToken(j.data.token);
      else { await AUTH.currentUser.reload(); await AUTH.currentUser.getIdToken(true); }
    } else {
      try { await o.hasil.confirm(kod); }
      catch (e) {
        // Nombor sudah dipakai akaun lain: log masuk terus ke akaun nombor itu
        const P = firebase.auth.PhoneAuthProvider, c = (P.credentialFromError && P.credentialFromError(e)) || e.credential;
        if (e.code === 'auth/credential-already-in-use' && c) await AUTH.signInWithCredential(c); else throw e;
      }
      if (AUTH.currentUser) await AUTH.currentUser.getIdToken(true);
    }
    const icNo = S.icTunggu;
    S.otp = null; S.icTunggu = ''; S.telPetunjuk = null; S.user = AUTH.currentUser;
    toast('Nombor telefon disahkan');
    location.hash = '#/saya';
    if (icNo) muatSaya(icNo); else render(false);
  } catch (e) { o.ralat = e.code ? mesejOtp(e) : e.message; o.muat = false; render(false); }
}
function vMasukTel() {
  const o = S.otp || { langkah: 'tel' };
  if (S.otpWa === undefined && !S.otpSemak) { S.otpSemak = true; saluranOtp().then(() => render(false)); }
  const n = (o.saluran || (S.otpWa ? 'whatsapp' : 'sms')) === 'whatsapp' ? 'WhatsApp' : 'SMS';
  if (o.langkah === 'kod') return `
  <div class="panel masuk-bingkai">
    <div class="masuk-kepala"><h1>Masukkan kod</h1><p class="redup">Kod 6 digit telah dihantar melalui ${n} ke <b class="num">${esc(fTel(o.tel))}</b>.</p></div>
    <form class="stack" data-borang="otp-kod" novalidate>
      <label class="medan">Kod pengesahan<input class="input num kod-otp" name="kod" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" required></label>
      <p class="kecil" role="alert" style="color:var(--merah)">${esc(o.ralat || '')}</p>
      <button class="btn penuh" type="submit"${o.muat ? ' disabled' : ''}>${o.muat ? 'Sedang sahkan…' : 'Sahkan'}</button>
    </form>
    <button class="btn garis penuh" type="button" data-aksi="otp-ulang">Tukar nombor atau hantar semula</button>
  </div>`;
  return `
  <div class="panel masuk-bingkai">
    <div class="masuk-kepala"><h1>${S.user ? 'Sahkan nombor telefon' : 'Log masuk dengan telefon'}</h1><p class="redup">Guna nombor telefon yang anda beri kepada Juara semasa tempahan. Kami hantar kod 6 digit melalui ${n}.</p></div>
    ${S.telPetunjuk && S.telPetunjuk.length ? `<div class="nota">${ic('info')}<span>Nombor dalam rekod Juara: <b class="num">${esc(S.telPetunjuk.join(' atau '))}</b></span></div>` : ''}
    <form class="stack" data-borang="otp-tel" novalidate>
      <label class="medan">Nombor telefon<input class="input num" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="012 345 6789" value="${esc(o.telInput || '')}" required></label>
      <p class="kecil" role="alert" style="color:var(--merah)">${esc(o.ralat || '')}</p>
      <button class="btn penuh" type="submit"${o.muat ? ' disabled' : ''}>${o.muat ? 'Sedang hantar…' : 'Hantar kod'}</button>
    </form>
    <p class="kecil redup">Kod hanya untuk log masuk. Staf Juara tidak akan minta kod ini.</p>
    ${S.user ? '' : `<a href="#/masuk" style="text-align:center;font-weight:600">Log masuk dengan Google</a>`}
  </div>`;
}

/* ===== Skrin jemaah (selepas log masuk): susunan ringkas seperti apps dompet harian ===== */
const ringkasNombor = n => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
const rm2 = n => 'RM' + Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const namaPenuh = () => tajukKes((S.saya && S.saya[0] && S.saya[0].nama) || (S.user && S.user.displayName) || (S.user && S.user.phoneNumber && fTel(S.user.phoneNumber)) || 'Jemaah');
const masaMY = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}, ${d.toLocaleTimeString('ms-MY', { hour: 'numeric', minute: '2-digit' })}`; };
// Baris senarai: ikon kiri, tajuk dan keterangan, anak panah kanan
const baris = (href, ikon, tajuk, sub = '', luar = false, kelas = '') => `<a class="baris-senarai ${kelas}" href="${esc(href)}"${luar ? ' target="_blank" rel="noopener"' : ''}><span class="bs-ikon">${ic(ikon)}</span><span class="bs-teks"><b>${esc(tajuk)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</span><span class="bs-anak">${ic('kanan')}</span></a>`;
const kumpulanSenarai = (tajuk, isi) => `<section class="kumpulan-senarai">${tajuk ? `<h2>${tajuk}</h2>` : ''}<div class="senarai-baris">${isi}</div></section>`;
const barisNotis = n => baris(n.pautan, n.ikon, n.tajuk, n.teks, false, 'notis-' + n.tahap + (n.tahap === 'merah' || n.tahap === 'amber' ? ' belum-baca' : ''));
const aksiBulat = senarai => `<nav class="aksi-bulat" aria-label="Akses pantas">${senarai.map(([h, n, i, aksi]) => aksi ? `<button type="button" data-aksi="${aksi[0]}" data-nilai="${esc(aksi[1])}"><span class="ab-ikon">${ic(i)}</span><span>${n}</span></button>` : `<a href="${h.startsWith('http') ? esc(h) : '#/' + h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><span class="ab-ikon">${ic(i)}</span><span>${n}</span></a>`).join('')}</nav>`;

/* Mod demo: skrin sebenar dengan data contoh (bukan reka berasingan) */
let DEMO_AKTIF = false;
// Pilih satu tarikh sebenar (50 hingga 160 hari lagi, ada tempat) untuk paparan contoh
function sediakanDemo() {
  if (!S.data || sediakanDemo.siap) return;
  const h = hariIni(), dari = tambahHari(h, 50), hingga = tambahHari(h, 160);
  const calon = pakejAktif().flatMap(p => p.tarikh.map(t => ({ p, t }))).filter(x => x.t.d >= dari && x.t.d <= hingga && x.t.k > 0 && x.t.makkah).sort((a, b) => a.t.d.localeCompare(b.t.d));
  const x = calon.find(c => /taif|badar/i.test(c.p.nama)) || calon[0];
  if (!x) return;
  const harga = (x.t.bilik && x.t.bilik.quad) || x.t.harga;
  Object.assign(CONTOH, { pakej: x.p.nama, berlepas: x.t.d, pulang: x.t.p, harga, dibayar: harga, akhirBayar: tambahHari(x.t.d, -45), kod: x.t.kod, pakejId: x.p.id });
  if (x.t.madinah && CONTOH.hari[0] && CONTOH.hari[0].akt[2]) CONTOH.hari[0].akt[2][3] = x.t.madinah.nama + ' atau setaraf';
  sediakanDemo.siap = true;
}
const demoApps = () => [{ id: 'contoh-resit', masa: new Date(Date.now() - 21 * 864e5).toISOString(), pakej: CONTOH.pakej, tarikh: CONTOH.berlepas, kod: CONTOH.kod || '', bilik: 'quad', bil: 3, jumlah: CONTOH.harga * 3, deposit: 300, peranan: 'ketua', jemaah: [{ nama: 'AMINAH BINTI YUSOF', apps: true }, { nama: 'YUSOF BIN HAMID', apps: true }, { nama: 'NUR SOFEA BINTI AHMAD', apps: true }], resit: 'JT261107-K4M2Q', kaedah: 'FPX · Maybank2u', nama: 'Aminah binti Yusof', status: 'disahkan' }];
const DEMO_USER = { uid: 'contoh', displayName: 'Aminah binti Yusof', email: '', phoneNumber: '+60123456789' };
const demoSaya = () => [{ nama: 'AMINAH BINTI YUSOF', pakej: CONTOH.pakej, berlepas: CONTOH.berlepas, pulang: CONTOH.pulang, bilik: 'Q12', bayaran: { harga: CONTOH.harga, upgrade: 0, tambahan: 0, diskaun: 0, jumlah: CONTOH.harga, dibayar: CONTOH.dibayar, baki: CONTOH.harga - CONTOH.dibayar },
  // Contoh sejarah transaksi dari sistem Juara (rekaan)
  transaksi: CONTOH.dibayar > 300 ? [
    { jenis: 'Bayaran', tarikh: new Date(Date.now() - 6 * 864e5).toISOString(), jumlah: CONTOH.dibayar - 300, kaedah: 'Pindahan bank', resit: 'JT-R-CONTOH-02' },
    { jenis: 'Deposit', tarikh: new Date(Date.now() - 40 * 864e5).toISOString(), jumlah: 300, kaedah: 'Tunai di cawangan', resit: 'JT-R-CONTOH-01' }] : [] }];
function denganDemo(fn) {
  if (DEMO_AKTIF) return fn();
  DEMO_AKTIF = true;
  const lama = [S.saya, S.user, S.tempahanApps, S.authSedia];
  sediakanDemo();
  Object.assign(S, { saya: demoSaya(), user: DEMO_USER, tempahanApps: demoApps(), authSedia: true });
  try { return fn(); } finally { [S.saya, S.user, S.tempahanApps, S.authSedia] = lama; DEMO_AKTIF = false; }
}
/* Tempahan dari apps yang belum masuk sistem Juara (TravelDesk) */
const LANGKAH_PENDEK = [['baru', 'Diterima'], ['diproses', 'Disemak staf'], ['disahkan', 'Disahkan']];
function kadTempahanProses() {
  const L = (S.tempahanApps || []).filter(t => t.status !== 'disahkan' || !(S.saya && S.saya.length));
  if (!L.length) return '';
  return panel('Tempahan dalam proses', L.map(t => {
    const i = Math.max(0, LANGKAH_PENDEK.findIndex(([k]) => k === t.status)), bk = BILIK.find(([k]) => k === t.bilik);
    const pk = S.data && S.data.pakej.find(p => p.nama === t.pakej), gbr = pk ? kodPakej(pk)[0] : 'JR-melambai';
    if (t.status === 'invois') return `<article class="kad-proses">
      <div class="kp-atas">${gb(gbr, '', 'kp-gb', t.pakej || 'Pakej umrah')}<div class="kp-teks"><span class="lencana amber">Menunggu bayaran</span><b>${esc(t.pakej || 'Pakej umrah')}</b><span class="kecil redup">${t.tarikh ? `${fHari(t.tarikh)}, ${fTkh(t.tarikh, 1)}` : ''} · ${t.bil} orang</span></div></div>
      <p class="kecil redup" style="margin:0">${t.cara === 'chip' ? 'Tempahan anda belum dibayar. Selesaikan bayaran deposit untuk simpan tempat.' : `Ejen Juara${t.ejen ? ' ' + esc(t.ejen.nama) : ''} telah sediakan invois ${esc(t.invois || '')} untuk anda.`}</p>
      ${t.t ? `<a class="btn" href="#/invois/${esc(t.id)}/${esc(t.t)}">${ic('dompet')}${t.cara === 'chip' ? 'Bayar sekarang' : 'Lihat invois dan bayar'}</a>` : ''}
    </article>`;
    return `<article class="kad-proses">
      <div class="kp-atas">${gb(gbr, '', 'kp-gb', t.pakej || 'Pakej umrah')}<div class="kp-teks"><span class="lencana ${i === 2 ? 'hijau' : 'amber'}">${i === 2 ? 'Disahkan' : 'Dalam proses'}</span><b>${esc(t.pakej || 'Pakej umrah')}</b><span class="kecil redup">${t.tarikh ? `${fHari(t.tarikh)}, ${fTkh(t.tarikh, 1)}` : ''}${t.kod ? ' · ' + esc(t.kod) : ''}</span></div></div>
      <ol class="langkah-h">${LANGKAH_PENDEK.map(([k, n], j) => `<li class="${j < i ? 'siap' : j === i ? 'kini' : ''}"><span class="lh-titik">${j < i ? ic('betul') : j + 1}</span><span>${n}</span></li>`).join('')}</ol>
      <dl class="kp-butiran">
        <div><dt>Bilik</dt><dd>${esc(bk ? bk[1] : t.bilik || '-')} · ${t.bil} orang</dd></div>
        ${t.peranan === 'ahli' ? `<div><dt>Didaftarkan oleh</dt><dd>${esc(tajukKes(t.ketua) || '-')}</dd></div>` : `<div><dt>Jumlah anggaran</dt><dd class="num">${t.jumlah ? rm(t.jumlah) : '-'}</dd></div>
        <div><dt>Deposit</dt><dd>${t.deposit ? `<span class="num">${rm(t.deposit)}</span> <a href="#/resit/${esc(t.id)}">Resit</a>` : 'Belum dibayar'}</dd></div>`}
      </dl>
      <p class="kecil redup" style="margin:0">${i === 2 ? 'Tempahan ini dah ada dalam sistem Juara. Hubungkan IC anda untuk lihat baki dan jadual.' : 'Staf Juara akan hubungi anda untuk sahkan tempat. Selepas disahkan, baki dan jadual akan muncul di sini.'}</p>
    </article>`;
  }).join(''), '', 'panel-proses');
}

/* ===== Utama jemaah ===== */
function kadPerjalanan(r) {
  const [kod] = kodPakej({ nama: r.pakej || '', kat: '' }), lagi = r.berlepas ? hariLagi(r.berlepas) : null, dahLepas = r.berlepas && r.berlepas < hariIni();
  return `<a class="kad-trip" href="#/perjalanan">${gb(kod, '', '', r.pakej || 'Perjalanan umrah')}
    <span class="kt-isi"><span class="kt-label">${dahLepas ? 'Perjalanan terakhir' : 'Perjalanan anda'}</span><b>${esc(tajukKes(r.pakej))}</b><span>${r.berlepas ? `${fHari(r.berlepas)}, ${fTkh(r.berlepas, 1)}` : 'Tarikh belum ditetapkan'}</span></span>
    ${r.berlepas && !dahLepas ? `<span class="kt-kira"><b class="num">${lagi}</b><span>hari lagi</span></span>` : ''}
  </a>`;
}
function vSaya() {
  if (S.demo && !DEMO_AKTIF) return denganDemo(vSaya);
  if (!S.authSedia || (S.sayaMuat && !S.saya)) return rangka(1, 150) + rangka(1, 200) + rangka(1, 160);
  if (S.tempahanApps == null) muatTempahanApps();
  // Tiada rekod TravelDesk lagi: guna tempahan apps terkini (baki = jumlah anggaran tolak deposit)
  const app = !(S.saya && S.saya.length) && (S.tempahanApps || []).filter(t => t.status !== 'batal' && (t.jumlah || t.peranan === 'ahli') && t.tarikh >= hariIni()).sort((p, q) => p.tarikh.localeCompare(q.tarikh))[0];
  const r = tempahanUtama() || (app && { pakej: app.pakej, berlepas: app.tarikh, bayaran: app.peranan === 'ahli' ? null : { baki: Math.max(0, app.jumlah - (app.deposit || 0)) }, anggaran: true });
  const b = r && r.bayaran, mata = S.demo ? { mata: pointSaya().baki } : S.saya ? kiraMata(S.saya, 0) : null;
  const dahLepas = r && r.berlepas && r.berlepas < hariIni();
  const notis = senaraiNotis();
  const stat = [
    [r && r.anggaran ? 'sejarah' : 'bayaran', r && r.anggaran ? 'Baki anggaran' : 'Baki bayaran', b ? rm(b.baki) : '-', b && b.baki > 0 ? 'Bayar' : 'Lihat'],
    ['perjalanan', 'Berlepas', r && r.berlepas && !dahLepas ? `${hariLagi(r.berlepas)} hari` : '-', 'Jadual'],
    ['mata', 'Point Juara', mata ? ringkasNombor(mata.mata) : '0', 'Guna']
  ];
  return `
  <section class="kepala-jemaah">
    <div class="salam"><span>Assalamualaikum,</span><b>${esc(namaPendek(namaPenuh()))}</b></div>
    <div class="statistik">${stat.map(([h, l, n, a]) => `<a href="#/${h}"><span class="st-label">${l}</span><b class="num">${n}</b><span class="st-aksi">${a}</span></a>`).join('')}</div>
  </section>
  ${typeof kadTrip === 'function' ? kadTrip() : ''}
  ${r ? kadPerjalanan(r) : ''}
  ${kadAcara()}
  ${typeof gUntukAnda === 'function' ? gUntukAnda() : ''}
  ${aksiBulat([['dokumen', 'Dokumen', 'fail'], ['sejarah', 'Resit', 'resit'], ['perjalanan', 'Jadual', 'kalendar'], ['senarai-barang', 'Barang', 'beg'], ['panduan', 'Panduan', 'buku'], ['kursus', 'Kursus', 'kalendar'], ['lawatan', 'Percutian', 'kapal'], ['haji', 'Haji', 'ihram'], ['pakej', 'Umrah', 'cari'], ['kedai', 'JShop', 'troli'], ['voucher', 'Voucher', 'tiket']])}
  ${notis.length ? panel('Perlu tindakan', `<div class="senarai-baris">${notis.slice(0, 3).map(barisNotis).join('')}</div>`, notis.length > 3 ? '<a href="#/notifikasi">Semua</a>' : '') : ''}
  ${kadTempahanProses()}
  ${panelKodJemaah()}
  ${S.saya ? '' : `<section class="panel">${vHubung()}</section>`}
  <a class="banner-rujuk" href="#/mata"><span class="br-teks"><b>Ajak keluarga ke Tanah Suci</b><span>Dapat ${JT.mata.bonusRujukan.toLocaleString('ms-MY')} Point bagi setiap rujukan yang berlepas.</span><span class="br-pautan">Kongsi kod ${ic('kanan')}</span></span>${gb('JR-kumpulan-quba', '', 'br-gb', 'Jemaah Juara di Masjid Quba')}</a>`;
}

/* ===== Peti masuk ===== */
function vNotifikasi() {
  if (!S.demo && !S.user) return kosong('IL-07', 'Notifikasi', 'Log masuk untuk lihat notifikasi', 'Peringatan bayaran, persediaan dan hari berlepas akan dipaparkan di sini.', `<a class="btn" href="#/masuk">Log masuk</a>`);
  if (!S.demo && !S.dok && !S.dokRalat) muatDok();
  const L = senaraiNotis(), belum = L.filter(n => n.tahap === 'merah' || n.tahap === 'amber').length;
  return `
  <div class="kepala-halaman"><h1>Peti masuk</h1>${belum ? `<span class="bil-merah">${belum}</span>` : ''}</div>
  ${kadPush()}
  ${L.length ? `<div class="senarai-baris berbingkai">${L.map(barisNotis).join('')}</div>`
    : `<div class="panel kosong-ringkas"><span class="kr-ikon">${ic('loceng')}</span><b>Tiada notifikasi baharu</b><span class="kecil redup">${S.saya ? 'Peringatan bayaran, persediaan dan hari berlepas akan muncul di sini.' : 'Hubungkan tempahan anda di Utama supaya peringatan bayaran dan perjalanan muncul di sini.'}</span></div>`}
  ${kumpulanSenarai('Persediaan', baris('#/senarai-barang', 'beg', 'Senarai barang umrah', `${kiraBarang()} daripada ${BARANG.flatMap(x => x[1]).length} sudah siap`) + baris('#/dokumen', 'fail', 'Dokumen umrah', 'Pasport, gambar dan sijil vaksin'))}`;
}

/* ===== Ganjaran (Point Juara) ===== */
function vMata() {
  const m = JT.mata, tetamu = !S.demo && !S.user;
  const sifar = { mata: 0, menunggu: 0, trip: 0, rujukan: 0, tahap: null, seterusnya: TAHAP[0], nilai: 0, sejarah: [] };
  const r0 = S.demo ? { mata: 1840, menunggu: 400, trip: 2, rujukan: 1, tahap: TAHAP[1], seterusnya: TAHAP[2], nilai: 180, sejarah: [{ tajuk: 'Umrah Syawal', tarikh: '2025-05-02', mata: 840 }, { tajuk: '1 rujukan berjaya', tarikh: '', mata: 1000 }] }
    : S.saya ? kiraMata(S.saya, 0) : sifar;
  const pg = tetamu ? 0 : pointSaya().guna || 0, mBaki = Math.max(0, r0.mata - pg);
  const r = pg ? { ...r0, mata: mBaki, nilai: Math.floor(mBaki / 100) * m.rmSe100, sejarah: [...r0.sejarah, { tajuk: 'Ditebus di JShop', tarikh: '', mata: -pg }] } : r0;
  const kod = tetamu ? '' : kodRujukan(S.demo ? 'contoh' : S.user.uid);
  // Baki yang boleh dibelanja: ikut rekod server bila ada, supaya sama dengan JShop
  const ptS = tetamu ? null : pointSaya();
  if (ptS && !S.demo && ptS.sedia && !ptS.sebab) { r.mata = ptS.baki; r.nilai = Math.floor(ptS.baki / 100) * m.rmSe100; }
  const adaKedai = typeof KATALOG !== 'undefined';
  const kadPt = p => { const pot = tetamu ? 0 : potongPoint(p.harga, r.mata), maks = potongPoint(p.harga, 1e9); return `<a class="kad-pt" href="#/kedai/${esc(p.id)}"><span class="kpt-gb"><img src="${esc(p.gambar)}" alt="${esc(p.nama)}" loading="lazy" width="240" height="240"></span><span class="kpt-isi"><b>${esc(p.nama)}</b><span class="kpt-harga"><span class="num kpt-baru">${rm(p.harga - pot)}</span>${pot ? `<s class="num">${rm(p.harga)}</s>` : ''}</span><span class="kpt-pt">${ic('hadiah')}${pot ? `Guna ${(pot / m.rmSe100 * 100).toLocaleString('ms-MY')} Point` : `Tolak sehingga ${rm(maks)}`}</span></span></a>`; };
  const barangPt = adaKedai ? [...KATALOG.produk].sort((p, q) => potongPoint(q.harga, r.mata || 1e9) - potongPoint(p.harga, r.mata || 1e9)).slice(0, 8) : [];
  const kongsi = wa(`Assalamualaikum. Saya pergi umrah dengan Juara Travel. Guna kod rujukan saya ${kod} semasa tempah: ${location.origin}/?ruj=${kod}`).replace(/^https:\/\/wa\.me\/\d+/, 'https://wa.me/');
  const baki = r.seterusnya ? Math.max(0, r.seterusnya.trip - r.trip) : 0;
  return `
  <section class="kad-ganjaran">
    <a class="kg-tahap" href="#/mata" data-aksi="lompat" data-nilai="tahap"><span class="kg-lencana">${ic('bintang')}${esc(r.tahap ? r.tahap.n : 'Ahli baru')}</span><span class="kg-maju">${tetamu ? 'Log masuk untuk mula kumpul Point' : r.seterusnya ? `${baki} kali umrah lagi ke ${esc(r.seterusnya.n)}` : 'Tahap tertinggi'}</span>${ic('kanan')}</a>
    <div class="kg-kad">
      <div class="kg-atas"><span class="kg-jenama"><span>Point</span><b>Juara</b></span><span class="kg-mata"><b class="num">${tetamu ? '-' : r.mata.toLocaleString('ms-MY')}</b> Point<small>${tetamu ? 'Log masuk untuk lihat' : `bernilai ${rm(r.nilai)}`}</small></span></div>
      ${tetamu ? `<a class="kg-ahli kg-masuk" href="#/masuk"><b>Log masuk</b>${ic('kanan')}</a>`
        : `<div class="kg-ahli"><span><span class="kecil">No ahli dan kod rujukan</span><b class="num">${kod}</b></span><button type="button" data-aksi="salin" data-nilai="${kod}" aria-label="Salin kod">${ic('salin')}</button></div>`}
    </div>
    <a class="kg-belanja" href="#/kedai"><span class="kg-b-ikon">${ic('troli')}</span><span class="kg-b-teks"><b>${!tetamu && r.nilai ? `Anda ada ${rm(r.nilai)} untuk dibelanja di JShop` : 'Belanja dengan Point di JShop'}</b><span>100 Point = ${rm(m.rmSe100)}, ditolak terus semasa bayar</span></span>${ic('kanan')}</a>
    ${!tetamu && r.menunggu ? `<p class="kg-nota">+${r.menunggu.toLocaleString('ms-MY')} Point akan masuk selepas umrah anda yang akan datang.</p>` : ''}
  </section>
  ${aksiBulat([['kedai', 'JShop', 'troli'], [kongsi, 'Kongsi kod', 'telefon'], ['voucher', 'Voucher', 'tiket'], ['', 'Sejarah', 'jam', ['lompat', 'sejarah-mata']]].map(x => tetamu && x[1] === 'Kongsi kod' ? ['masuk', 'Kongsi kod', 'telefon'] : x))}
  ${adaKedai ? panel('Belanja Point di JShop', `<p class="kecil redup" style="margin:-6px 0 0">${tetamu ? `Setiap 100 Point bernilai ${rm(m.rmSe100)}. Tolak sehingga ${KATALOG.kedai.pointMaksPeratus}% harga barang.` : r.nilai ? `Harga di bawah sudah ditolak dengan Point anda. Tanda "Guna Point" semasa bayar.` : `Setiap 100 Point bernilai ${rm(m.rmSe100)}. Tolak sehingga ${KATALOG.kedai.pointMaksPeratus}% harga barang.`}</p><div class="rel rel-pt">${barangPt.map(kadPt).join('')}</div><a class="btn penuh" href="#/kedai">${ic('troli')}Buka JShop</a>`, '<a href="#/kedai">Semua</a>', 'id-tebus') : ''}
  ${panel('Cara lain guna Point', `<div class="senarai-baris">${[[wa('Assalamualaikum Juara Travel. Saya ingin tebus Point Juara untuk potongan pakej.'), 'tiket', 'Potongan pakej umrah', 'Tolak daripada harga pakej seterusnya'], [wa('Assalamualaikum Juara Travel. Saya ingin tebus Point Juara untuk naik taraf bilik.'), 'katil', 'Naik taraf bilik', 'Tertakluk kekosongan']].map(([h, i, t, s]) => `<a class="baris-senarai" href="${esc(h)}" target="_blank" rel="noopener"><span class="bs-ikon">${ic(i)}</span><span class="bs-teks"><b>${t}</b><span>${s}</span></span>${ic('kanan')}</a>`).join('')}</div>`)}
  ${panel('Tahap ahli', `<div class="grid-tahap">${TAHAP.map(t => `<div class="kad-tahap${r.tahap && r.tahap.k === t.k ? ' kini' : ''}"><span class="kt-nama">${ic('bintang')}${t.n}</span><span class="kecil redup">${t.trip} kali umrah${t.ruj ? ` atau ${t.ruj} rujukan` : ''}</span><ul class="senarai-faedah">${t.faedah.map(f => `<li>${ic('betul')}${esc(f)}</li>`).join('')}</ul></div>`).join('')}</div><p class="kecil redup" style="margin:0">Nilai Point tetap, tiada cabutan bertuah. Point sah selama 3 tahun dan boleh dikongsi dengan keluarga. Terma penuh akan dimaklumkan oleh Juara.</p>`, '', 'id-tahap')}
  ${tetamu ? '' : panel('Sejarah Point', r.sejarah.length ? `<div class="senarai-baris">${r.sejarah.map(x => `<div class="baris-senarai statik"><span class="bs-ikon">${ic('hadiah')}</span><span class="bs-teks"><b>${esc(x.tajuk)}</b>${x.tarikh ? `<span>${fTkh(x.tarikh, 1)}</span>` : ''}</span><b class="num bs-nilai${x.mata < 0 ? '' : ' hijau'}">${x.mata < 0 ? '-' : '+'}${Math.abs(x.mata).toLocaleString('ms-MY')}</b></div>`).join('')}</div>` : `<p class="kecil redup" style="margin:0">${S.saya ? 'Point akan direkod selepas umrah pertama anda bersama Juara.' : 'Hubungkan tempahan anda di Utama supaya Point dikira daripada bayaran anda.'}</p>`, '', 'id-sejarah-mata')}`;
}

/* ===== Akaun ===== */
function vAkaun() {
  if (S.demo && !DEMO_AKTIF) return denganDemo(vAkaun);
  if (!S.user) return rangka(1, 200);
  const nama = namaPenuh(), kod = kodRujukan(S.user.uid), disahkan = !!(S.saya && S.saya.length);
  const inisial = nama.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const bantu = wa('Assalamualaikum Juara Travel. Saya perlukan bantuan tentang tempahan saya.');
  return `
  <section class="profil">
    <span class="avatar">${esc(inisial || 'J')}</span>
    <div class="profil-teks"><h1>${esc(nama)}</h1>
      <div class="cip-profil">
        <span class="cip-info${disahkan ? ' hijau' : ''}">${ic(disahkan ? 'perisai' : 'info')}${disahkan ? 'Tempahan dihubungkan' : 'Belum dihubungkan'}</span>
        <button type="button" class="cip-info" data-aksi="salin" data-nilai="${kod}" aria-label="Salin kod rujukan">${ic('hadiah')}<span class="num">${kod}</span>${ic('salin')}</button>
      </div>
    </div>
  </section>
  <div class="dua-kad">
    <a class="kad-warna ungu" href="#/mata"><b>Ajak keluarga, dapat ${JT.mata.bonusRujukan.toLocaleString('ms-MY')} Point</b><span class="kw-ikon">${ic('hadiah')}</span></a>
    <a class="kad-warna biru" href="${esc(bantu)}" target="_blank" rel="noopener"><b>Perlukan bantuan? WhatsApp Juara</b><span class="kw-ikon">${ic('bantuan')}</span></a>
  </div>
  ${kumpulanSenarai('Akaun', baris('#/profil', 'orang', 'Maklumat peribadi') + baris('#/privasi', 'perisai', 'Privasi dan tawaran', 'Tawaran istimewa dan maklumat anda') + baris('dasar-privasi.html', 'fail', 'Dasar privasi', 'Cara Juara simpan dan guna data anda', true) + baris('padam-akaun.html', 'tolak', 'Padam akaun', 'Minta akaun dan data anda dipadam', true) + baris('#/perjalanan', 'kalendar', 'Tempahan saya') + baris('#/dokumen', 'fail', 'Dokumen umrah', 'Pasport, gambar dan sijil vaksin') + (S.user.phoneNumber ? '' : baris('#/masuk-tel', 'telefon', 'Sahkan nombor telefon', 'Untuk padankan tempahan tanpa emel')))}
  ${kumpulanSenarai('Bayaran', baris('#/sejarah', 'jam', 'Sejarah bayaran', 'Resit deposit dan rekod bayaran') + baris('#/bayaran', 'dompet', 'Baki dan pecahan harga'))}
  ${kumpulanSenarai('Point Juara', baris('#/mata', 'hadiah', 'Ganjaran dan tahap ahli') + baris('#/voucher', 'tiket', 'Voucher saya') + baris('#/kedai/pesanan', 'troli', 'Pesanan JShop') + baris('#/notifikasi', 'loceng', 'Peti masuk'))}
  ${kumpulanSenarai('Persediaan', baris('#/kursus', 'buku', 'Kursus umrah') + baris('#/senarai-barang', 'beg', 'Senarai barang') + baris('#/cawangan', 'pin', 'Cawangan Juara'))}
  ${kumpulanSenarai('Bantuan', baris('#/bantuan', 'bantuan', 'Pusat bantuan', 'Panduan apps dan aduan ke HQ') + baris(bantu, 'telefon', 'Hubungi Juara', 'WhatsApp', true) + baris('#/kredit', 'info', 'Kredit gambar') + baris('#/ejen', 'orang', 'Panel ejen', 'Kod dan pautan rujukan ejen Juara') + baris('#/admin', 'perisai', 'Panel staf', 'Untuk staf Juara sahaja'))}
  ${S.demo ? '<button class="log-keluar" type="button" data-aksi="keluar-contoh">Keluar dari mod demo</button>' : '<button class="log-keluar" type="button" data-aksi="log-keluar">Log keluar</button>'}
  <p class="versi">MyJuara · versi 1.0.3</p>`;
}
function vProfil() {
  if (S.demo && !DEMO_AKTIF) return denganDemo(vProfil);
  if (!S.user) return rangka(1, 200);
  const icNo = store.get(icKunci(), '');
  return `
  <a href="#/akaun" class="kecil" style="font-weight:600;display:inline-flex;align-items:center;gap:4px;margin-bottom:-12px">${ic('kembali')}Akaun</a>
  <h1>Maklumat peribadi</h1>
  <div class="senarai-baris berbingkai">
    ${[['orang', 'Nama', namaPenuh()], ['emel', 'Emel', S.user.email || 'Tiada'], ['telefon', 'Telefon', S.user.phoneNumber ? fTel(S.user.phoneNumber) : 'Belum disahkan'], ['perisai', 'IC dihubungkan', icNo ? icSamar(icNo) : 'Belum']].map(([i, l, v]) => `<div class="baris-senarai statik"><span class="bs-ikon">${ic(i)}</span><span class="bs-teks"><span>${l}</span><b style="word-break:break-word">${esc(v)}</b></span></div>`).join('')}
  </div>
  <div class="stack" style="max-width:560px">
    ${S.user.phoneNumber ? '' : `<a class="btn garis" href="#/masuk-tel">Sahkan nombor telefon</a>`}
    ${icNo ? `<button class="btn garis" type="button" data-aksi="tukar-ic">Tukar IC</button>` : `<a class="btn garis" href="#/saya">Hubungkan tempahan dengan IC</a>`}
  </div>`;
}

/* ===== Sejarah bayaran dan resit ===== */
function vSejarah() {
  if (S.demo && !DEMO_AKTIF) return denganDemo(vSejarah);
  if (!S.user && !S.demo) return rangka(1, 200);
  if (S.user && S.tempahanApps == null) { muatTempahanApps(); return `<h1>Sejarah bayaran</h1>` + rangka(3, 72); }
  const dep = (S.tempahanApps || []).filter(t => t.deposit && t.resit).sort((a, b) => String(b.masa).localeCompare(String(a.masa)));
  const bulan = new Map();
  for (const t of dep) { const k = String(t.masa).slice(0, 7); if (!bulan.has(k)) bulan.set(k, []); bulan.get(k).push(t); }
  const td = (S.saya || []).filter(r => r.bayaran && r.bayaran.dibayar > 0);
  // Senarai setiap transaksi dari Airis (bila tersedia), terbaru dahulu
  const trx = (S.saya || []).flatMap(r => (r.transaksi || []).map(t => ({ r, t }))).sort((a, b) => String(b.t.tarikh).localeCompare(String(a.t.tarikh)));
  return `
  <div class="kepala-halaman"><h1>Sejarah bayaran</h1></div>
  ${dep.length ? [...bulan].map(([k, L]) => `<section class="kumpulan-senarai"><h2 class="tajuk-bulan">${esc(fBulan(k).toUpperCase())}</h2><div class="senarai-baris berbingkai">${L.map(t => `<a class="baris-bayar" href="#/resit/${esc(t.id)}"><span class="bb-teks"><b>Deposit · ${esc(t.pakej)}</b><span>${esc(masaMY(t.masa))}${t.kaedah ? ' · ' + esc(t.kaedah) : ''}</span></span><b class="num bb-jumlah">- ${rm2(t.deposit)}</b>${ic('kanan')}</a>`).join('')}</div></section>`).join('')
    : `<div class="panel kosong-ringkas"><span class="kr-ikon">${ic('resit')}</span><b>Tiada bayaran dalam apps lagi</b><span class="kecil redup">Resit deposit yang dibayar melalui apps akan disimpan di sini.</span></div>`}
  ${trx.length ? `<section class="kumpulan-senarai"><h2 class="tajuk-bulan">Bayaran dalam sistem Juara</h2><div class="senarai-baris berbingkai">${trx.map(({ r, t }) => `<div class="baris-bayar"><span class="bb-teks"><b>${esc(t.jenis)} · ${esc(tajukKes(r.pakej))}</b><span>${esc(t.tarikh ? masaMY(t.tarikh) : '')}${t.kaedah ? ' · ' + esc(t.kaedah) : ''}${t.resit ? ' · resit ' + esc(t.resit) : ''}</span></span><b class="num bb-jumlah">${t.bayarBalik ? '+ ' : '- '}${rm2(t.jumlah)}</b></div>`).join('')}</div></section>` : ''}
  ${td.length ? `<section class="kumpulan-senarai"><h2 class="tajuk-bulan">REKOD BAYARAN DALAM SISTEM JUARA</h2><div class="senarai-baris berbingkai">${td.map(r => `<a class="baris-bayar" href="#/bayaran"><span class="bb-teks"><b>${esc(tajukKes(r.pakej))}</b><span>Jumlah dibayar setakat ini${r.berlepas ? ' · berlepas ' + fTkh(r.berlepas, 1) : ''}${r.bayaran.baki > 0 ? ' · baki ' + rm(r.bayaran.baki) : ' · lunas'}</span></span><b class="num bb-jumlah">${rm2(r.bayaran.dibayar)}</b>${ic('kanan')}</a>`).join('')}</div><p class="kecil redup" style="margin:0">Resit bagi bayaran di cawangan atau melalui ejen dikeluarkan oleh cawangan tersebut.</p></section>` : ''}
  ${dep.length && S.user && S.user.email ? `<button class="btn butang-terapung" type="button" data-aksi="emel-resit" data-nilai="">${ic('emel')}Hantar ke emel</button>` : ''}`;
}
function vResitBayaran(id) {
  if (S.demo && !DEMO_AKTIF) return denganDemo(() => vResitBayaran(id));
  if (!S.user) return rangka(1, 300);
  if (S.tempahanApps == null) { muatTempahanApps(); return rangka(1, 420); }
  const t = (S.tempahanApps || []).find(x => x.id === id);
  if (!t || !t.resit) return kosong('IL-07', 'Tiada', 'Resit tidak dijumpai', 'Resit mungkin milik akaun lain.', `<a class="btn" href="#/sejarah">Sejarah bayaran</a>`);
  const bk = BILIK.find(([k]) => k === t.bilik), ujian = (JT.bayaran && JT.bayaran.mod) === 'ujian';
  const msg = ['Assalamualaikum Juara Travel. Resit deposit saya:', `No resit: ${t.resit}`, `Jumlah: ${rm2(t.deposit)}${t.kaedah ? ' (' + t.kaedah + ')' : ''}`, `Pakej: ${t.pakej}`, `Berlepas: ${fTkh(t.tarikh, 1)} (${t.kod})`].join('\n');
  return `
  <a href="#/sejarah" class="kecil" style="font-weight:600;display:inline-flex;align-items:center;gap:4px;margin-bottom:-12px">${ic('kembali')}Sejarah bayaran</a>
  <div class="resit-kertas">
    <div class="rk-kepala"><img src="logo-myjuara.svg" alt="MyJuara"><span>Juara Travel & Tours Sdn Bhd<br>320807-M · KPL 2819</span></div>
    <div class="rk-tengah">
      <span class="lencana hijau">${ic('betul')}Bayaran berjaya</span>
      <b class="num rk-jumlah">${rm2(t.deposit)}</b>
      <span class="kecil redup">Deposit ${t.bil} jemaah${ujian ? ' · mod ujian, tiada wang sebenar' : ''}</span>
    </div>
    <dl class="rk-butiran">
      ${[['No resit', t.resit], ['Tarikh bayar', masaMY(t.masa)], ['Kaedah', t.kaedah || '-'], ['Nama', t.nama || namaPenuh()], ['Pakej', t.pakej], ['Berlepas', `${fHari(t.tarikh)}, ${fTkh(t.tarikh, 1)}`], ['Kod kumpulan', t.kod], ['Bilik', `${bk ? bk[1] : t.bilik} · ${t.bil} orang`], ['Jumlah anggaran', t.jumlah ? rm2(t.jumlah) : '-'], ['Baki anggaran', t.jumlah ? rm2(t.jumlah - t.deposit) : '-']].map(([l, v]) => `<div><dt>${l}</dt><dd>${esc(v)}</dd></div>`).join('')}
    </dl>
    <p class="kecil redup" style="margin:0">Resit ini dijana oleh apps Juara Travel. Simpan untuk rujukan semasa bayaran baki.</p>
  </div>
  <div class="butang-resit">
    <button class="btn garis" type="button" data-aksi="cetak">${ic('fail')}Simpan PDF</button>
    ${S.user.email ? `<button class="btn garis" type="button" data-aksi="emel-resit" data-nilai="${esc(t.id)}">${ic('emel')}Hantar ke emel</button>` : ''}
    <a class="btn" href="${esc(wa(msg))}" target="_blank" rel="noopener">${ic('telefon')}Kongsi ke Juara</a>
  </div>`;
}
async function emelResit(id) {
  try {
    const r = await fetch(apiUrl('/tempahan/resit-emel'), { method: 'POST', headers: { Authorization: 'Bearer ' + await S.user.getIdToken(), 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id || '' }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.ralat || 'Resit tidak dapat dihantar. Cuba lagi.');
    toast(`Resit akan dihantar ke ${j.data.kepada}`);
  } catch (e) { toast(e.message); }
}

/* ===== Penghala ===== */
/* ===== Point Juara (loyalty) =====
   Peraturan dalam JT.mata. Mata dikira daripada bayaran sebenar TravelDesk untuk trip yang sudah pulang.
   Bonus rujukan, kursus dan testimoni direkod oleh staf (akan datang dalam Panel staf). */
const TAHAP = [
  { k: 'jemaah', n: 'Jemaah', trip: 1, ruj: 0, faedah: ['Dapat Point setiap kali umrah', 'Kod rujukan sendiri'] },
  { k: 'setia', n: 'Jemaah Setia', trip: 2, ruj: 0, faedah: ['Simpan tempat 48 jam tanpa deposit', 'Keutamaan pilih bilik'] },
  { k: 'duta', n: 'Duta Juara', trip: 3, ruj: 3, faedah: ['Keutamaan tarikh puncak (Ramadhan, cuti sekolah)', 'Kursus ulangan percuma untuk keluarga', 'Hadiah khas setiap rujukan berjaya'] }
];
const kodRujukan = uid => { let h = 7; for (const c of String(uid || 'tetamu')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'JT' + h.toString(36).toUpperCase().slice(0, 6).padStart(6, '0'); };
function kiraMata(tempahan, rujukan = 0) {
  const m = JT.mata, h = hariIni();
  const selesai = tempahan.filter(t => t.pulang && t.pulang < h), akanDatang = tempahan.filter(t => !(t.pulang && t.pulang < h));
  const sejarah = selesai.map(t => ({ tajuk: tajukKes(t.pakej || 'Umrah'), tarikh: t.pulang, mata: Math.floor((t.bayaran ? t.bayaran.dibayar : 0) / m.rmSeMata) }));
  if (rujukan) sejarah.push({ tajuk: `${rujukan} rujukan berjaya`, tarikh: '', mata: rujukan * m.bonusRujukan });
  const menunggu = akanDatang.reduce((a, t) => a + Math.floor((t.bayaran ? t.bayaran.dibayar : 0) / m.rmSeMata), 0);
  const mata = sejarah.reduce((a, x) => a + x.mata, 0), trip = selesai.length;
  const tahap = [...TAHAP].reverse().find(x => trip >= x.trip || (x.ruj && rujukan >= x.ruj)) || null;
  const seterusnya = TAHAP.find(x => !tahap || TAHAP.indexOf(x) > TAHAP.indexOf(tahap)) || null;
  return { mata, menunggu, trip, rujukan, tahap, seterusnya, sejarah, nilai: Math.floor(mata / 100) * m.rmSe100 };
}
function kadMataRingkas(r) {
  return `<a class="kad pad kad-mata" href="#/mata"><span class="kecil" style="opacity:.8">Point Juara · ${esc(r.tahap ? r.tahap.n : 'Ahli baru')}</span><b class="num" style="font-size:28px;line-height:1.1">${r.mata.toLocaleString('ms-MY')} Point</b><span class="kecil" style="opacity:.8">${r.menunggu ? `+${r.menunggu.toLocaleString('ms-MY')} Point selepas umrah akan datang` : `Bernilai ${rm(r.nilai)} untuk pakej seterusnya`}</span></a>`;
}
/* ===== Dokumen jemaah: imbas pasport, gambar, vaksin, maklumat, urus keluarga ===== */
const DOK = [
  ['pasport', 'Pasport', 'Halaman bergambar. Letak rata, tiada silau, nampak keempat-empat bucu.', 'Imbas pasport'],
  ['gambar', 'Gambar berukuran pasport', 'Latar putih, muka penuh ke depan, tanpa cermin mata gelap.', 'Ambil gambar'],
  ['vaksin', 'Sijil vaksin meningitis', 'Sijil ACYW, diambil sekurang-kurangnya 10 hari sebelum berlepas.', 'Muat naik sijil']
];
// Pelancongan: pasport sahaja (#/dokumen/pasport). Umrah: pasport, gambar dan vaksin.
const dokAktif = () => S.dokMod === 'pasport' ? DOK.slice(0, 1) : DOK;
const STATUS_DOK = { menunggu: ['Belum hantar', 'kelabu'], disemak: ['Sedang disemak', 'amber'], diterima: ['Diterima', 'hijau'], semula: ['Perlu hantar semula', 'merah'] };
const HUBUNGAN = ['Saya', 'Pasangan', 'Ibu', 'Bapa', 'Anak', 'Adik-beradik', 'Lain-lain'];
const SAIZ = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
const HUB_WARIS = ['Suami', 'Isteri', 'Bapa', 'Ibu', 'Anak', 'Adik-beradik', 'Saudara', 'Rakan', 'Lain-lain'];
// Senarai negeri NEGERI_MY (jshop.js) sama seperti nilai psg_state dalam sistem Juara (TravelDesk Airis)
const icSahApps = ic => /^\d{12}$/.test(ic) && +ic.slice(2, 4) >= 1 && +ic.slice(2, 4) <= 12 && +ic.slice(4, 6) >= 1 && +ic.slice(4, 6) <= 31;
// Maklumat jemaah lengkap untuk didaftarkan dalam sistem Juara
const ahliLengkap = a => { const m = a.maklumat || {}; return !!((m.ic || (a.pasport && a.pasport.ic)) && m.tel && m.alamat && m.poskod && m.negeri && m.waris); };
// Jemaah contoh: semua dokumen diterima dan maklumat lengkap. Gambar dalam gambar/IL/contoh/ (bercop CONTOH, foto wajah AI rekaan).
const dokLulus = () => ({ pasport: { status: 'diterima' }, gambar: { status: 'diterima' }, vaksin: { status: 'diterima' } });
const contohDok = () => [
  { id: 'contoh1', nama: 'AMINAH BINTI YUSOF', hubungan: 'Saya', berlepas: CONTOH.berlepas, kod: CONTOH.kod || '', pasport: { no: 'A12345678', namaDiberi: 'AMINAH BINTI', namaKeluarga: 'YUSOF', lahir: '1968-03-14', jantina: 'P', negara: 'MYS', luput: '2030-05-01' }, amaran: '', vaksinTarikh: '2026-11-10', maklumat: { ic: '680314015566', tel: '012-345 6789', alamat: 'No 12, Jalan Mawar 3, Taman Mawar', poskod: '43500', negeri: 'Selangor', negara: 'Malaysia', waris: 'Ahmad bin Ali', telWaris: '013-987 6543', hubWaris: 'Suami', mahram: 'Yusof bin Hamid (bapa)', rakanBilik: 'Nur Sofea binti Ahmad', saiz: 'M', khas: '' }, dok: dokLulus() },
  { id: 'contoh2', nama: 'YUSOF BIN HAMID', hubungan: 'Bapa', berlepas: CONTOH.berlepas, kod: CONTOH.kod || '', pasport: { no: 'DEMO-Y002', namaDiberi: 'YUSOF BIN', namaKeluarga: 'HAMID', lahir: '1948-07-18', jantina: 'L', negara: 'MYS', luput: '2030-06-12' }, amaran: '', vaksinTarikh: '2026-11-10', maklumat: { ic: '480718015577', tel: '019-222 3344', alamat: 'No 12, Jalan Mawar 3, Taman Mawar', poskod: '43500', negeri: 'Selangor', negara: 'Malaysia', waris: 'Ahmad bin Ali', telWaris: '013-987 6543', hubWaris: 'Saudara', mahram: '', rakanBilik: 'Aminah binti Yusof dan Nur Sofea binti Ahmad (bilik keluarga)', saiz: 'L', khas: 'Kerusi roda di lapangan terbang. Ubat darah tinggi harian.' }, dok: dokLulus() },
  { id: 'contoh3', nama: 'NUR SOFEA BINTI AHMAD', hubungan: 'Anak', berlepas: CONTOH.berlepas, kod: CONTOH.kod || '', pasport: { no: 'DEMO-N003', namaDiberi: 'NUR SOFEA BINTI', namaKeluarga: 'AHMAD', lahir: '1998-09-22', jantina: 'P', negara: 'MYS', luput: '2030-07-18' }, amaran: '', vaksinTarikh: '2026-11-10', maklumat: { ic: '980922015588', tel: '011-2345 6789', alamat: 'No 12, Jalan Mawar 3, Taman Mawar', poskod: '43500', negeri: 'Selangor', negara: 'Malaysia', waris: 'Ahmad bin Ali', telWaris: '013-987 6543', hubWaris: 'Bapa', mahram: 'Yusof bin Hamid (datuk)', rakanBilik: 'Aminah binti Yusof', saiz: 'S', khas: '' }, dok: dokLulus() }
];

async function apiDok(path, opts = {}) {
  const t = await S.user.getIdToken();
  const r = await fetch((JT.apiJuara || '').replace(/\/$/, '') + path, { ...opts, headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', Accept: 'application/json', ...(opts.headers || {}) } });
  if (opts.blob) { if (!r.ok) throw new Error('Fail tidak dapat dibuka.'); return r.blob(); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.ralat || 'Sistem Juara tidak dapat dihubungi.');
  return j.data;
}
async function muatDok() {
  if (S.dokMuat) return; S.dokMuat = true;
  try { S.dok = await apiDok('/dokumen'); S.dokRalat = ''; luarSimpan('dok', S.dok); }
  catch (e) { const c = tiadaTalian(e) && luarBaca('dok'); if (c) { S.dok = c.d; S.dokRalat = ''; } else S.dokRalat = tiadaTalian(e) ? 'Tiada internet. Cuba lagi.' : e.message; }
  S.dokMuat = false; render(false);
}
// Mampat gambar di telefon sebelum dihantar (maks 1600 px, JPEG)
async function mampatGambar(fail) {
  const url = URL.createObjectURL(fail);
  try {
    const img = await new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => gagal(new Error('Gambar tidak dapat dibaca. Cuba JPG atau PNG.')); i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}
const tarikhBerlepasSaya = () => { const t = (S.saya || []).map(x => x.berlepas).filter(d => d && d >= hariIni()).sort()[0]; return t || (S.tempahanApps || []).filter(x => x.status !== 'batal' && x.status !== 'invois').map(x => x.tarikh).filter(d => d && d >= hariIni()).sort()[0] || ''; };

/* Kamera imbas pasport: video skrin penuh dengan bingkai. Gambar diambil sendiri bila pasport jelas dan tidak bergerak,
   kemudian jemaah semak gambar sebelum dihantar. Jika kamera tiada, buka pemilih fail. */
async function bukaKamera(id) {
  const ganti = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'environment'); i.dataset.muatnaik = 'pasport'; i.dataset.id = id; i.hidden = true; document.body.appendChild(i); i.click(); };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return ganti();
  tutupKamera();
  const el = document.createElement('div'); el.className = 'kamera'; el.id = 'kamera'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Imbas pasport');
  el.innerHTML = `<video playsinline muted autoplay></video>
    <div class="kamera-tudung"><div class="kamera-bingkai"><span class="kamera-foto" aria-hidden="true"></span><span class="kamera-mrz">P&lt;MYS&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</span></div></div>
    <div class="kamera-atas"><b>Imbas pasport</b><span id="kamera-pesan">Letak muka surat berfoto dalam bingkai. Gambar diambil sendiri bila jelas.</span></div>
    <div class="kamera-bawah">
      <label class="kamera-kecil">${ic('imej')}Galeri<input type="file" accept="image/*" data-muatnaik="pasport" data-id="${esc(id)}" hidden></label>
      <button type="button" class="kamera-ambil" data-aksi="kamera-ambil" data-nilai="${esc(id)}" aria-label="Ambil gambar sekarang"><span></span></button>
      <button type="button" class="kamera-kecil" data-aksi="kamera-tutup">${ic('tutup')}Tutup</button>
    </div>`;
  document.body.appendChild(el); document.body.classList.add('kamera-buka');
  try {
    S.kamera = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    if (!$('kamera')) return tutupKamera();
    const v = el.querySelector('video'); v.srcObject = S.kamera;
    v.addEventListener('loadeddata', () => autoKamera(id), { once: true });
  } catch (e) { tutupKamera(); toast('Kamera tidak dapat dibuka. Pilih gambar pasport dari galeri.'); ganti(); }
}
// Kawasan bingkai dalam koordinat video (video dipapar object-fit: cover)
function kawasanBingkai(v) {
  const b = document.querySelector('#kamera .kamera-bingkai'); if (!b || !v.videoWidth) return null;
  const vr = v.getBoundingClientRect(), br = b.getBoundingClientRect();
  const sk = Math.max(vr.width / v.videoWidth, vr.height / v.videoHeight);
  const ox = (vr.width - v.videoWidth * sk) / 2, oy = (vr.height - v.videoHeight * sk) / 2, tepi = 0.06;
  let x = (br.left - vr.left - ox) / sk, y = (br.top - vr.top - oy) / sk, w = br.width / sk, h = br.height / sk;
  x -= w * tepi; y -= h * tepi; w *= 1 + 2 * tepi; h *= 1 + 2 * tepi;
  x = Math.max(0, x); y = Math.max(0, y); w = Math.min(v.videoWidth - x, w); h = Math.min(v.videoHeight - y, h);
  return { x, y, w, h };
}
// Tangkap sendiri: bahagian kod MRZ mesti tajam (banyak tepi huruf) dan gambar tidak bergerak selama ~1 saat
function autoKamera(id) {
  const v = document.querySelector('#kamera video'); if (!v) return;
  const W = 128, H = 90, c = document.createElement('canvas'); c.width = W; c.height = H;
  const cx = c.getContext('2d', { willReadFrequently: true });
  let lepas = null, stabil = 0, mula = Date.now();
  const pesan = t => { const p = $('kamera-pesan'); if (p && p.textContent !== t) p.textContent = t; };
  const ulang = () => {
    if (!$('kamera') || !S.kamera || S.kameraPratonton) return;
    const k = kawasanBingkai(v);
    if (k) {
      cx.drawImage(v, k.x, k.y, k.w, k.h, 0, 0, W, H);
      const px = cx.getImageData(0, 0, W, H).data, g = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) g[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11;
      let tajam = 0, n = 0, beza = 0;
      for (let y = Math.floor(H * 0.68); y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const i = y * W + x; tajam += Math.abs(g[i + 1] - g[i]) + Math.abs(g[i + W] - g[i]); n++; }
      tajam /= n;
      if (lepas) { for (let i = 0; i < g.length; i++) beza += Math.abs(g[i] - lepas[i]); beza /= g.length; }
      lepas = g;
      const ada = tajam > 16, tenang = lepas && beza < 7 && Date.now() - mula > 1200;
      stabil = ada && tenang ? stabil + 1 : 0;
      const el = $('kamera'); if (el) el.style.setProperty('--maju', Math.min(1, stabil / 5));
      pesan(!ada ? 'Letak muka surat berfoto dalam bingkai. Pastikan 2 baris kod di bawah kelihatan.' : !tenang ? 'Tahan telefon, jangan bergerak.' : 'Bagus. Sedang ambil gambar…');
      if (stabil >= 5) return ambilKamera(id);
    }
    setTimeout(ulang, 220);
  };
  setTimeout(ulang, 400);
}
function tutupKamera() {
  if (S.kamera) { S.kamera.getTracks().forEach(t => t.stop()); S.kamera = null; }
  S.kameraPratonton = null;
  const el = $('kamera'); if (el) el.remove(); document.body.classList.remove('kamera-buka');
}
// Ambil gambar ikut bingkai, kemudian tunjuk pratonton untuk jemaah semak
function ambilKamera(id) {
  const v = document.querySelector('#kamera video'); if (!v || !v.videoWidth || S.kameraPratonton) return;
  const k = kawasanBingkai(v) || { x: 0, y: 0, w: v.videoWidth, h: v.videoHeight };
  const s = Math.min(1, 1600 / Math.max(k.w, k.h)), c = document.createElement('canvas');
  c.width = Math.round(k.w * s); c.height = Math.round(k.h * s);
  c.getContext('2d').drawImage(v, k.x, k.y, k.w, k.h, 0, 0, c.width, c.height);
  S.kameraPratonton = { id, data: c.toDataURL('image/jpeg', 0.9) };
  if (navigator.vibrate) navigator.vibrate(40);
  const el = $('kamera'); if (!el) return;
  el.classList.add('pratonton');
  el.insertAdjacentHTML('beforeend', `<div class="kamera-semak"><img src="${S.kameraPratonton.data}" alt="Gambar pasport yang diambil">
    <b>Semak gambar</b><span>Pastikan semua huruf dan 2 baris kod di bawah jelas, tiada silau.</span>
    <div class="grid-2"><button type="button" class="btn garis-putih" data-aksi="kamera-semula">Ambil semula</button><button type="button" class="btn" data-aksi="kamera-guna">Guna gambar</button></div></div>`);
}
function semulaKamera() {
  const el = $('kamera'), id = S.kameraPratonton && S.kameraPratonton.id; if (!el) return;
  S.kameraPratonton = null; el.classList.remove('pratonton'); const s = el.querySelector('.kamera-semak'); if (s) s.remove();
  el.style.setProperty('--maju', 0); autoKamera(id);
}
function gunaKamera() {
  const p = S.kameraPratonton; if (!p) return;
  tutupKamera(); hantarDok(p.id, 'pasport', p.data);
}

/* Gambar kecil dokumen yang dimuat naik: dibaca dari server (milik sendiri sahaja) dan disimpan dalam memori */
function urlThumb(a, k, demo) {
  const d = a.dok[k]; if (!d.ada && !(demo && d.status !== 'menunggu')) return '';
  if (demo) return `gambar/IL/contoh/${a.id}-${k}.jpg`;
  const kunci = `${a.id}:${k}:${d.dikemas || ''}`; S.thumb = S.thumb || {};
  if (S.thumb[kunci]) return S.thumb[kunci] === 'gagal' ? '' : S.thumb[kunci];
  if (!S.thumb[kunci + ':muat']) {
    S.thumb[kunci + ':muat'] = 1;
    apiDok(`/dokumen/fail?id=${encodeURIComponent(a.id)}&jenis=${k}`, { blob: true })
      .then(b => { S.thumb[kunci] = URL.createObjectURL(b); }).catch(() => { S.thumb[kunci] = 'gagal'; })
      .then(() => { if (laluan().nama === 'dokumen') render(false); });
  }
  return 'muat';
}
function lihatGambar(src, alt) {
  const d = document.createElement('dialog'); d.className = 'dialog-video';
  d.innerHTML = `<img src="${esc(src)}" alt="${esc(alt)}" style="max-width:100%;max-height:80vh;border-radius:8px"><button type="button" class="btn garis kecil" data-tutup>Tutup</button>`;
  document.body.appendChild(d);
  const tutup = () => { d.close(); d.remove(); };
  d.addEventListener('click', e => { if (e.target === d || e.target.hasAttribute('data-tutup')) tutup(); });
  d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  d.showModal();
}
const JANTINA = { L: 'Lelaki', P: 'Perempuan' };
function jubinDok(a, [k, n, panduan, butang], demo) {
  const d = a.dok[k], [st, w] = STATUS_DOK[d.status] || STATUS_DOK.menunggu, boleh = d.status !== 'diterima';
  const src = urlThumb(a, k, demo), hantar = S.dokHantar === a.id + ':' + k;
  const muatNaik = (teks, garis) => demo ? `<button class="btn kecil${garis ? ' garis' : ''}" type="button" data-aksi="toast" data-nilai="Mod demo: muat naik tidak dihantar">${teks}</button>`
    : `<label class="btn kecil${garis ? ' garis' : ''}">${teks}<input type="file" accept="image/*" ${k === 'gambar' ? 'capture="user"' : k === 'pasport' ? '' : 'capture="environment"'} data-muatnaik="${k}" data-id="${esc(a.id)}" hidden></label>`;
  const aksi = !boleh ? '' : k === 'pasport'
    ? `<button class="btn kecil${d.ada ? ' garis' : ''}" type="button" data-aksi="kamera-pasport" data-nilai="${esc(a.id)}">${ic('kamera')}${d.ada ? 'Imbas semula' : 'Imbas pasport'}</button>${d.ada ? '' : `<button class="pautan-kecil" type="button" data-aksi="pasport-manual" data-nilai="${esc(a.id)}">Isi butiran sendiri</button>`}`
    : muatNaik((d.ada ? 'Ganti' : butang), d.ada);
  return `<div class="dok-jubin ${w}">
    <button type="button" class="dok-pratonton${src && src !== 'muat' ? ' ada' : ''}" ${src && src !== 'muat' ? `data-aksi="dok-gambar" data-nilai="${esc(src)}" aria-label="Lihat ${esc(n)}"` : 'tabindex="-1" disabled'}>
      ${hantar ? `<span class="pemutar" aria-hidden="true"></span><span class="kecil">Menghantar…</span>`
        : src === 'muat' ? `<span class="rangka-isi"></span>`
        : src ? `<img src="${esc(src)}" alt="${esc(n)} yang dimuat naik" loading="lazy"><span class="dok-zum">${ic('cari')}Lihat</span>`
        : `<span class="dok-kosong">${ic(k === 'gambar' ? 'orang' : k === 'pasport' ? 'kamera' : 'fail')}<span class="kecil">${k === 'pasport' ? 'Belum diimbas' : 'Belum dihantar'}</span></span>`}
    </button>
    <div class="dok-info">
      <div class="baris" style="gap:8px;align-items:flex-start"><b>${n}</b><span class="lencana ${w}">${st}</span></div>
      ${d.status === 'semula' && d.nota ? `<span class="kecil" style="color:var(--merah)">${esc(d.nota)}</span>` : boleh ? `<span class="kecil redup">${d.status === 'disemak' ? 'Staf Juara sedang semak. Anda akan dimaklumkan jika perlu hantar semula.' : panduan}</span>` : `<span class="kecil" style="color:var(--hijau)">${ic('betul')} Sah. Tiada tindakan lagi.</span>`}
      ${k === 'vaksin' && boleh ? `<label class="kecil medan-sebaris">Tarikh suntikan <input type="date" class="input kecil-input" data-vaksin-tarikh="${esc(a.id)}" value="${esc(a.vaksinTarikh || '')}"></label>` : ''}
      ${aksi ? `<div class="dok-aksi">${aksi}</div>` : ''}
    </div>
  </div>`;
}
function butiranPasport(a, demo) {
  const p = a.pasport; if (!p) return '';
  const nama = [p.namaDiberi, p.namaKeluarga].filter(Boolean).join(' ') || a.nama;
  return `<div class="pasport-butiran">
    <div class="baris"><b>${ic('buku')}Butiran pasport</b>${demo ? '' : `<button class="pautan-kecil" type="button" data-aksi="pasport-manual" data-nilai="${esc(a.id)}">Betulkan</button>`}</div>
    <dl>${[['Nama', nama], ['No pasport', p.no], ['Tarikh lahir', p.lahir ? fTkh(p.lahir, 1) : ''], ['Jantina', JANTINA[p.jantina] || ''], ['Tarikh luput', p.luput ? fTkh(p.luput, 1) : ''], ['Negara', p.negara === 'MYS' ? 'Malaysia' : p.negara]].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  </div>`;
}
function kadAhli(a, demo) {
  const D = dokAktif(), buka = S.dokBuka === a.id, lulus = D.filter(([k]) => a.dok[k].status === 'diterima').length;
  const perlu = D.filter(([k]) => a.dok[k].status === 'semula' || a.dok[k].status === 'menunggu').length;
  const sah = S.dokMrz && S.dokMrz.id === a.id ? S.dokMrz : null;
  const nama = a.sementara ? 'Jemaah baru (nama dari pasport)' : a.nama;
  return `<article class="kad ahli${buka ? ' buka' : ''}">
    <button type="button" class="ahli-kepala" data-aksi="dok-buka" data-nilai="${esc(a.id)}" aria-expanded="${buka}">
      <span class="ahli-avatar">${esc(a.sementara ? '+' : (a.nama || '?').trim()[0] || '?')}</span>
      <span style="flex:1;min-width:0;text-align:left"><b>${esc(nama)}</b><br><span class="kecil redup">${esc(a.hubungan)}${a.berlepas ? ' · berlepas ' + fTkh(a.berlepas, 1) : ''}</span></span>
      <span class="ahli-kemajuan"><span class="cincin" style="--p:${D.length ? lulus / D.length : 0}"><b class="num">${lulus}/${D.length}</b></span></span>
      ${ic('kanan', 'ahli-anak')}
    </button>
    ${a.amaran ? `<div class="nota amaran">${ic('info')}<span>${esc(a.amaran)}</span></div>` : ''}
    ${!buka ? `<div class="ahli-ringkas">${D.map(([k, n]) => { const [st, w] = STATUS_DOK[a.dok[k].status] || STATUS_DOK.menunggu; return `<span class="titik-dok ${w}" title="${esc(n)}: ${st}"><i></i>${esc(n.split(' ')[0])}</span>`; }).join('')}${perlu ? `<span class="kecil" style="color:var(--merah);margin-left:auto">${perlu} perlu tindakan</span>` : `<span class="kecil" style="color:var(--hijau);margin-left:auto">Lengkap</span>`}</div>` : ''}
    ${buka ? `<div class="ahli-badan">
      ${sah ? borangMrz(a, sah) : butiranPasport(a, demo)}
      <div class="dok-grid">${D.map(x => jubinDok(a, x, demo)).join('')}</div>
      <details class="maklumat-ahli"${a.nama && !a.sementara ? '' : ' open'}><summary>Maklumat jemaah${ahliLengkap(a) ? '' : ' <span class="lencana amber">Belum lengkap</span>'}</summary>${borangAhli(a, demo)}</details>
    </div>` : ''}
  </article>`;
}
function borangMrz(a, m) {
  const p = m.mrz || {}, manual = m.manual;
  return `<form class="kad pad stack mrz" data-borang="pasport" data-id="${esc(a.id)}" style="gap:10px">
    <div class="baris"><b>${manual ? 'Isi butiran pasport' : p.no ? 'Semak butiran pasport' : 'Isi butiran pasport'}</b><button class="pautan-kecil" type="button" data-aksi="mrz-tutup">Tutup</button></div>
    <span class="kecil redup">${manual ? 'Taip seperti yang tertulis dalam pasport. Imbas pasport kemudian supaya staf boleh sahkan.' : p.no ? (p.semuaSah ? 'Dibaca dari kod di bawah halaman pasport. Pastikan betul.' : 'Sebahagian butiran mungkin tidak tepat. Sila semak dengan pasport.') : 'Kod pasport tidak dapat dibaca. Sila isi sendiri seperti dalam pasport, atau imbas semula.'}</span>
    <div class="grid-2">
      <label class="medan">Nama diberi<input class="input" name="namaDiberi" value="${esc(p.namaDiberi || '')}" autocapitalize="characters" placeholder="Contoh: AMINAH BINTI"></label>
      <label class="medan">Nama keluarga<input class="input" name="namaKeluarga" value="${esc(p.namaKeluarga || '')}" autocapitalize="characters" placeholder="Contoh: YUSOF"></label>
      <label class="medan">No pasport<input class="input" name="no" value="${esc(p.no || '')}" required autocapitalize="characters" placeholder="Contoh: A12345678"></label>
      <label class="medan">Tarikh luput<input class="input" type="date" name="luput" value="${esc(p.luput || '')}" required></label>
      <label class="medan">Tarikh lahir<input class="input" type="date" name="lahir" value="${esc(p.lahir || '')}"></label>
      <label class="medan">Jantina<select class="input" name="jantina"><option value="L"${p.jantina === 'L' ? ' selected' : ''}>Lelaki</option><option value="P"${p.jantina === 'P' ? ' selected' : ''}>Perempuan</option></select></label>
    </div>
    <input type="hidden" name="negara" value="${esc(p.negara || 'MYS')}">
    ${m.amaran ? `<div class="nota amaran">${ic('info')}<span>${esc(m.amaran)}</span></div>` : ''}
    <p class="kecil" id="ralat-mrz" role="alert"></p>
    <button class="btn" type="submit">Simpan butiran pasport</button>
  </form>`;
}
function borangAhli(a, demo) {
  const m = a.maklumat || {}, baru = a.id === 'baru', icPasport = (a.pasport && a.pasport.ic) || '';
  return `<form class="stack" data-borang="ahli" data-id="${esc(baru ? '' : a.id)}" style="gap:12px;padding:4px 0" novalidate>
    <div class="grid-2">
      <label class="medan">Nama penuh seperti pasport<input class="input" name="nama" value="${esc(a.nama || (baru && !(S.dok || []).length && S.user ? (S.user.displayName || '') : ''))}" required></label>
      <label class="medan">Hubungan dengan anda<select class="input" name="hubungan">${HUBUNGAN.filter(h => h !== 'Saya' || baru && !(S.dok || []).some(x => x.hubungan === 'Saya') || a.hubungan === 'Saya').map(h => `<option${(a.hubungan || '') === h ? ' selected' : ''}>${h}</option>`).join('')}</select></label>
      <label class="medan">Tarikh berlepas (jika tahu)<input class="input" type="date" name="berlepas" value="${esc(a.berlepas || (baru ? tarikhBerlepasSaya() : ''))}"></label>
      <label class="medan">No kad pengenalan${icPasport ? ' (dari pasport)' : ''}<input class="input" name="ic" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="Contoh: 680314015555" value="${esc(icPasport || m.ic || ((baru ? !(S.dok || []).some(x => x.hubungan === 'Saya') : a.hubungan === 'Saya') ? store.get(icKunci(), '') : '') || '')}"${icPasport ? ' readonly' : ''} required></label>
      <label class="medan">No telefon jemaah<input class="input" name="tel" type="tel" inputmode="tel" value="${esc(m.tel || '')}" required></label>
      <label class="medan">Emel jemaah (pilihan)<input class="input" name="emel" type="email" inputmode="email" value="${esc(m.emel || '')}"></label>
      <label class="medan">Negara<input class="input" name="negara" value="${esc(m.negara || 'Malaysia')}"></label>
    </div>
    <label class="medan">Alamat rumah<textarea class="input" name="alamat" rows="2" placeholder="No rumah, jalan, taman, bandar" required>${esc(m.alamat || '')}</textarea></label>
    <div class="grid-2">
      <label class="medan">Poskod<input class="input" name="poskod" inputmode="numeric" maxlength="5" placeholder="43500" value="${esc(m.poskod || '')}" required></label>
      <label class="medan">Negeri<select class="input" name="negeri" required><option value="">Pilih negeri</option>${NEGERI_MY.map(n => `<option${m.negeri === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="medan">Waris kecemasan (di Malaysia)<input class="input" name="waris" value="${esc(m.waris || '')}" placeholder="Nama penuh waris" required></label>
      <label class="medan">No telefon waris<input class="input" name="telWaris" type="tel" inputmode="tel" value="${esc(m.telWaris || '')}" required></label>
      <label class="medan">Hubungan waris dengan jemaah<select class="input" name="hubWaris"><option value="">Pilih</option>${HUB_WARIS.map(h => `<option${m.hubWaris === h ? ' selected' : ''}>${h}</option>`).join('')}</select></label>
      <label class="medan">Mahram (bagi jemaah wanita)<input class="input" name="mahram" value="${esc(m.mahram || '')}" placeholder="Nama suami atau mahram"></label>
      <label class="medan">Rakan sebilik pilihan<input class="input" name="rakanBilik" value="${esc(m.rakanBilik || '')}"></label>
      <label class="medan">Saiz baju (untuk kit jemaah)<select class="input" name="saiz"><option value="">Pilih</option>${SAIZ.map(z => `<option${m.saiz === z ? ' selected' : ''}>${z}</option>`).join('')}</select></label>
    </div>
    <label class="medan">Keperluan khas (pilihan)<textarea class="input" name="khas" placeholder="Contoh: kerusi roda, diet rendah garam, ubat darah tinggi">${esc(m.khas || '')}</textarea></label>
    <label class="setuju"><input type="checkbox" name="setuju"${a.nama ? ' checked' : ''}> <span class="kecil">Saya bersetuju Juara Travel menyimpan maklumat dan dokumen ini untuk urusan visa dan perjalanan umrah sahaja, mengikut Akta Perlindungan Data Peribadi 2010. Dokumen dipadam secara automatik selepas perjalanan.</span></label>
    <p class="kecil" id="ralat-ahli-${esc(a.id)}" role="alert"></p>
    <div class="grid-2">${demo ? `<button class="btn" type="button" data-aksi="toast" data-nilai="Mod demo: tidak disimpan">Simpan maklumat</button>` : `<button class="btn" type="submit">Simpan maklumat</button>`}
    ${!baru && !demo ? `<button class="btn garis" type="button" data-aksi="dok-padam" data-nilai="${esc(a.id)}">Buang ahli ini</button>` : ''}</div>
  </form>`;
}
// Mula tambah jemaah: imbas pasport (paling cepat) atau isi sendiri
function kadMulaDok(n, demo) {
  return `<article class="kad mula-dok">
    <div class="mula-dok-gambar" aria-hidden="true"><img src="gambar/IL/contoh/contoh1-pasport.jpg" alt=""><span class="mula-dok-imbas"></span></div>
    <div class="stack" style="gap:10px">
      <b style="font-size:1.15rem">${n ? 'Tambah jemaah' : 'Mula dengan imbas pasport'}</b>
      <span class="redup">Halakan kamera ke muka surat berfoto. Apps ambil gambar sendiri dan isi nama, nombor pasport, tarikh lahir dan tarikh luput.</span>
      <label class="setuju"><input type="checkbox" id="setuju-imbas"${S.dokSetuju ? ' checked' : ''}> <span class="kecil">Saya bersetuju Juara Travel menyimpan dokumen ini untuk urusan visa dan perjalanan sahaja, mengikut Akta Perlindungan Data Peribadi 2010. Dokumen dipadam sendiri selepas perjalanan.</span></label>
      <p class="kecil" id="ralat-mula-dok" role="alert" style="color:var(--merah);margin:0"></p>
      <div class="dok-aksi"><button class="btn" type="button" data-aksi="dok-mula-imbas">${ic('kamera')}Imbas pasport</button><button class="btn garis" type="button" data-aksi="dok-mula-manual">${ic('pensel')}Isi sendiri</button>${n ? `<button class="pautan-kecil" type="button" data-aksi="dok-buka" data-nilai="baru">Batal</button>` : ''}</div>
    </div>
  </article>`;
}
function vDokumen(mod) {
  const demo = S.demo; S.dokMod = mod === 'pasport' ? 'pasport' : '';
  const pasportSahaja = S.dokMod === 'pasport';
  if (!demo && !S.user) return kosong('IL-14', 'Dokumen', 'Log masuk untuk hantar dokumen', pasportSahaja ? 'Imbas pasport terus dari telefon. Log masuk supaya pasport disimpan dengan selamat dalam akaun anda.' : 'Imbas pasport, gambar dan sijil vaksin terus dari telefon. Tak perlu ke cawangan.', `<a class="btn" href="#/masuk">Log masuk</a>`);
  if (!demo && !S.dok && !S.dokRalat) muatDok();
  const senarai = demo ? contohDok() : (S.dok || []);
  const semua = senarai.length * dokAktif().length, lulus = senarai.reduce((n, a) => n + dokAktif().filter(([k]) => a.dok[k].status === 'diterima').length, 0);
  return `
  <div class="stack" style="gap:6px"><h1>${pasportSahaja ? 'Imbas pasport' : 'Dokumen umrah'}</h1><p class="redup">${pasportSahaja ? 'Imbas muka surat berfoto pasport setiap jemaah. Nama dan nombor pasport diisi automatik.' : 'Hantar dokumen dari telefon. Staf Juara akan semak dan beritahu jika perlu dihantar semula.'}</p></div>
  ${senarai.length ? `<div class="kad pad kemajuan-dok"><div class="baris"><b>${lulus} daripada ${semua} dokumen diterima</b><span class="kecil redup">${senarai.length} jemaah</span></div><div class="maju-dok"><span style="width:${semua ? Math.round(lulus / semua * 100) : 0}%"></span></div></div>` : ''}
  ${S.dokRalat ? `<div class="nota amaran">${ic('info')}<span>${esc(S.dokRalat)}</span></div>` : ''}
  ${!demo && !S.dok && !S.dokRalat ? rangka(2, 120) : `<div class="stack">${senarai.map(a => kadAhli(a, demo)).join('')}
    ${S.dokBuka === 'baru-manual' ? `<article class="kad ahli buka"><div class="ahli-kepala"><span class="ahli-avatar">+</span><b style="flex:1">${senarai.length ? 'Jemaah baru' : 'Mula dengan maklumat anda'}</b><button class="pautan-kecil" type="button" data-aksi="dok-buka" data-nilai="baru">Imbas pasport sahaja</button></div><div class="ahli-badan">${borangAhli({ id: 'baru', nama: '', hubungan: senarai.length ? 'Pasangan' : 'Saya', maklumat: {} }, demo)}</div></article>`
      : !senarai.length || S.dokBuka === 'baru' ? kadMulaDok(senarai.length, demo)
      : `<button class="btn garis penuh" type="button" data-aksi="dok-buka" data-nilai="baru">${ic('tambah')}Tambah jemaah</button>`}</div>`}
  <div class="kad pad stack panduan-dok" style="gap:8px">
    <b>Tip imbas pasport</b>
    <span class="kecil">Letak pasport di atas meja gelap, buka muka surat berfoto. Pastikan 2 baris kod di bawah (&lt;&lt;&lt;) jelas. Apps akan baca nama, nombor dan tarikh luput secara automatik.</span>
    <span class="kecil redup">Dokumen disimpan dengan selamat. Hanya anda dan staf Juara yang boleh lihat.</span>
  </div>`;
}

/* ===== Panel staf: semakan dokumen ===== */
async function muatAdminDok() {
  if (muatAdminDok.sedang) return; muatAdminDok.sedang = true;
  try { S.adminDok = { data: await apiDok('/admin/dokumen') }; } catch (e) { S.adminDok = { ralat: e.message }; }
  muatAdminDok.sedang = false; render(false);
}
function vAdminDok() {
  if (!S.adminDok) { muatAdminDok(); return rangka(4, 60); }
  if (S.adminDok.ralat) return `<div class="nota amaran">${ic('info')}<span>${esc(S.adminDok.ralat)}</span></div>`;
  const tapis = S.adminDokTapis || 'perlu';
  const rows = S.adminDok.data.filter(r => tapis === 'semua' || (tapis === 'perlu' ? DOK.some(([k]) => r.dok[k].status === 'disemak') : tapis === 'amaran' ? !!r.amaran : DOK.some(([k]) => r.dok[k].status === 'menunggu' || r.dok[k].status === 'semula')));
  const sel = (r, k) => { const d = r.dok[k], [st, w] = STATUS_DOK[d.status] || STATUS_DOK.menunggu; return `<td><span class="lencana ${w}">${st}</span>${d.ada ? `<div class="aksi-dok"><button class="btn garis kecil" type="button" data-aksi="dok-lihat" data-id="${esc(r.docId)}" data-jenis="${k}">Lihat</button>${d.status !== 'diterima' ? `<button class="btn kecil" type="button" data-aksi="dok-terima" data-id="${esc(r.docId)}" data-jenis="${k}">Terima</button>` : ''}<button class="btn garis kecil" type="button" data-aksi="dok-semula" data-id="${esc(r.docId)}" data-jenis="${k}">Semula</button></div>` : ''}${S.dokSemula === r.docId + k ? `<form class="semula" data-borang="dok-semula" data-id="${esc(r.docId)}" data-jenis="${k}"><input class="input" name="nota" placeholder="Sebab (dihantar kepada jemaah)" required><button class="btn kecil" type="submit">Hantar</button></form>` : ''}</td>`; };
  return `
  <div class="cips" role="group" aria-label="Tapis dokumen">${[['perlu', 'Perlu disemak'], ['tertunggak', 'Belum lengkap'], ['amaran', 'Amaran pasport'], ['semua', 'Semua']].map(([k, n]) => `<button type="button" class="cip" aria-pressed="${tapis === k}" data-aksi="admin-dok-tapis" data-nilai="${k}">${n}</button>`).join('')}</div>
  <p class="kecil redup">${rows.length} jemaah</p>
  <div class="kad" style="overflow-x:auto"><table class="jadual-staf">
    <thead><tr>${['Jemaah', 'Berlepas', 'Pasport', 'Gambar', 'Vaksin', 'Maklumat', 'Sistem Juara'].map(h => `<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => `<tr>
      <td><b>${esc(r.nama)}</b><br><span class="kecil redup">${esc(r.hubungan)} · ${esc(r.emel)}</span>${r.pasport ? `<br><span class="kecil">No ${esc(r.pasport.no)} · luput ${esc(r.pasport.luput)}</span>` : ''}${r.amaran ? `<br><span class="kecil" style="color:var(--merah)">${esc(r.amaran)}</span>` : ''}</td>
      <td class="kecil">${r.berlepas ? fTkh(r.berlepas, 1) : '-'}${r.kod ? '<br>' + esc(r.kod) : ''}</td>
      ${sel(r, 'pasport')}${sel(r, 'gambar')}${sel(r, 'vaksin')}
      <td class="kecil">${esc([r.maklumat.waris && 'Waris: ' + r.maklumat.waris + ' ' + (r.maklumat.telWaris || ''), r.maklumat.mahram && 'Mahram: ' + r.maklumat.mahram, r.maklumat.rakanBilik && 'Sebilik: ' + r.maklumat.rakanBilik, r.maklumat.saiz && 'Saiz ' + r.maklumat.saiz, r.maklumat.khas].filter(Boolean).join(' · ') || '-')}${r.maklumat.alamat ? `<br>${esc([r.maklumat.alamat, r.maklumat.poskod, r.maklumat.negeri].filter(Boolean).join(', '))}` : ''}</td>
      <td>${selAiris(r)}</td>
    </tr>`).join('')}</tbody>
  </table></div>`;
}
/* Hantar jemaah ke sistem Juara (TravelDesk Airis): semak dahulu (pratonton), kemudian hantar */
function selAiris(r) {
  const ada = r.airis && r.airis.psgId, p = (S.airisPra || {})[r.docId];
  const btn = (aksi, teks, garis) => `<button class="btn${garis ? ' garis' : ''} kecil" type="button" data-aksi="${aksi}" data-id="${esc(r.docId)}">${teks}</button>`;
  if (p && p.sedang) return `<span class="kecil redup">Sedang semak…</span>`;
  if (p && p.ralat) return `<span class="kecil" style="color:var(--merah)">${esc(p.ralat)}</span><div class="aksi-dok">${btn('airis-semak', 'Semak semula', true)}</div>`;
  if (p && p.borang) {
    const b = p.borang;
    return `<span class="kecil"><b>${esc(p.tindakan === 'kemas kini' ? 'Kemas kini rekod' : 'Cipta jemaah baru')}</b><br>${esc(b.psg_name + ' ' + b.psg_name_last)}<br>IC ${esc(b.psg_ic)} · ${esc(b.passport)}<br>${esc(b.psg_state)} ${esc(b.psg_poscode)} · ID berlepas ${esc(b.psg_departureId)}</span><div class="aksi-dok">${btn('airis-hantar', 'Hantar ke Airis')}</div>`;
  }
  return `${ada ? `<span class="lencana hijau">Dalam Airis #${esc(r.airis.psgId)}</span>` : '<span class="lencana amber">Belum dihantar</span>'}<div class="aksi-dok">${btn('airis-semak', ada ? 'Kemas kini' : 'Semak untuk Airis', ada)}</div>`;
}
async function airisJemaah(docId, hantar) {
  S.airisPra = S.airisPra || {};
  S.airisPra[docId] = { sedang: true }; render(false);
  try {
    const d = await apiDok('/admin/airis/jemaah', { method: 'POST', body: JSON.stringify({ dokumenId: docId, hantar }) });
    if (hantar) {
      delete S.airisPra[docId];
      const r = (S.adminDok.data || []).find(x => x.docId === docId); if (r) r.airis = { ...(r.airis || {}), psgId: d.psgId };
      toast(d.disahkan ? `Dihantar ke Airis (#${d.psgId})` : 'Dihantar. Sila semak rekod dalam Airis.');
    } else S.airisPra[docId] = d;
  } catch (e) { S.airisPra[docId] = { ralat: e.message }; }
  render(false);
}
async function lihatDok(id, jenis) {
  try {
    const b = await apiDok(`/admin/dokumen/fail?id=${encodeURIComponent(id)}&jenis=${encodeURIComponent(jenis)}`, { blob: true });
    const url = URL.createObjectURL(b), d = document.createElement('dialog'); d.className = 'dialog-video';
    d.innerHTML = `<img src="${url}" alt="Dokumen jemaah" style="max-width:100%;max-height:80vh;border-radius:8px"><button type="button" class="btn garis kecil" data-tutup>Tutup</button>`;
    document.body.appendChild(d);
    const tutup = () => { d.close(); d.remove(); URL.revokeObjectURL(url); };
    d.addEventListener('click', e => { if (e.target === d || e.target.hasAttribute('data-tutup')) tutup(); });
    d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
    d.showModal();
  } catch (e) { toast(e.message); }
}
async function statusDok(docId, jenis, status, nota = '') {
  try { await apiDok('/admin/dokumen/status', { method: 'POST', body: JSON.stringify({ docId, jenis, status, nota }) }); S.dokSemula = null; toast(status === 'diterima' ? 'Dokumen diterima' : 'Jemaah diminta hantar semula'); S.adminDok = null; render(false); }
  catch (e) { toast(e.message); }
}
async function muatNaikDok(input) {
  const f = input.files && input.files[0]; if (!f) return;
  const id = input.dataset.id, jenis = input.dataset.muatnaik;
  tutupKamera();
  const lbl = input.closest('label'); if (lbl && lbl.isConnected) { lbl.classList.add('sedang'); lbl.firstChild.textContent = 'Menghantar…'; }
  try { await hantarDok(id, jenis, await mampatGambar(f)); } catch (e) { toast(e.message); render(false); }
}
async function hantarDok(id, jenis, data) {
  if (S.demo) { toast('Mod demo: pasport tidak dihantar'); return; }
  try {
    // Jemaah baru yang mula dengan imbas pasport: rekod dibuat dahulu, nama diisi dari pasport
    if (id === 'baru') {
      const ada = (S.dok || []).some(x => x.hubungan === 'Saya');
      const r0 = await apiDok('/dokumen/ahli', { method: 'POST', body: JSON.stringify({ sementara: true, setuju: true, hubungan: ada ? 'Lain-lain' : 'Saya', berlepas: tarikhBerlepasSaya(), maklumat: {} }) });
      id = r0.id; S.dok = null; S.dokBuka = id; await muatDok();
    }
    S.dokHantar = id + ':' + jenis; render(false);
    const t = document.querySelector(`[data-vaksin-tarikh="${id}"]`);
    const r = await apiDok('/dokumen/muatnaik', { method: 'POST', body: JSON.stringify({ id, jenis, data, tarikh: t ? t.value : '' }) });
    if (jenis === 'pasport' && !r.diterima) S.dokMrz = { id, mrz: r.mrz, amaran: r.amaran };
    toast(r.diterima ? 'Pasport sah dan diterima. Tiada tindakan lagi.' : jenis === 'pasport' ? (r.mrz ?'Pasport dibaca. Sila semak butiran.' : 'Pasport dihantar. Sila isi butiran.') : 'Dokumen dihantar untuk semakan');
    if (jenis === 'pasport' && r.mrz && r.mrz.ic && !store.get(icKunci(), '')) muatSaya(r.mrz.ic);
    S.dokHantar = null; S.dok = null; S.dokBuka = id; await muatDok();
  } catch (e) { S.dokHantar = null; toast(e.message); render(false); }
}

/* ===== Notifikasi jemaah: jadual bayaran, senarai barang, hari berlepas, dokumen ===== */
const BARANG = [
  ['Dokumen', ['Pasport (sah lebih 6 bulan)', 'Salinan pasport dan IC', 'Kad vaksin meningitis', 'Tiket dan kad jemaah Juara']],
  ['Pakaian', ['Kain ihram 2 helai (lelaki)', 'Telekung dan pakaian menutup aurat (wanita)', 'Baju untuk 10 hari', 'Selipar dan kasut selesa', 'Stokin']],
  ['Kesihatan', ['Ubat harian (cukup untuk seluruh perjalanan)', 'Ubat demam, selsema dan sakit perut', 'Pelembap bibir dan kulit', 'Topeng muka']],
  ['Ibadah', ['Al-Quran kecil dan buku doa', 'Tasbih', 'Beg kecil untuk selipar di masjid']],
  ['Lain-lain', ['Wang Riyal dan kad debit', 'Pengecas dan power bank', 'Botol air', 'Payung kecil']]
];
const hariKe = d => Math.round((tkh(d) - tkh(hariIni())) / 86400000);
const tambahHari = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
// Bina senarai notifikasi daripada data tempahan sebenar (atau contoh)
function senaraiNotis() {
  const out = [], akhirHari = (JT.bayaran && JT.bayaran.akhirHari) || 45;
  const tempahan = S.demo ? [{ pakej: CONTOH.pakej, berlepas: CONTOH.berlepas, bayaran: { baki: CONTOH.harga - CONTOH.dibayar, dibayar: CONTOH.dibayar, jumlah: CONTOH.harga } }]
    : S.saya && S.saya.length ? S.saya
    : (S.tempahanApps || []).filter(t => t.status !== 'batal' && t.tarikh).map(t => ({ pakej: t.pakej, berlepas: t.tarikh, bayaran: { baki: Math.max(0, (t.jumlah || 0) - (t.deposit || 0)) } }));
  for (const t of tempahan) {
    if (!t.berlepas) continue;
    const h = hariKe(t.berlepas), akhir = tambahHari(t.berlepas, -akhirHari);
    if (t.bayaran && t.bayaran.baki > 0 && h > 0) {
      const bulan = Math.max(1, Math.ceil(Math.max(0, hariKe(akhir)) / 30));
      out.push({ k: 'bayar', tahap: hariKe(akhir) <= 14 ? 'merah' : 'amber', ikon: 'dompet', tajuk: `Baki ${rm(t.bayaran.baki)} perlu dijelaskan`, teks: hariKe(akhir) > 0 ? `Sebelum ${fTkh(akhir, 1)} (${hariKe(akhir)} hari lagi). Cadangan: ${rm(Math.ceil(t.bayaran.baki / bulan))} sebulan untuk ${bulan} bulan.` : `Tarikh akhir bayaran sudah lepas. Sila jelaskan segera.`, pautan: '#/bayaran', butang: 'Lihat bayaran' });
    }
    if (h <= 21 && h > 0) out.push({ k: 'barang', tahap: 'biru', ikon: 'buku', tajuk: `${h} hari lagi. Mula sediakan barang`, teks: `${kiraBarang()} daripada ${BARANG.flatMap(x => x[1]).length} barang ditanda siap.`, pautan: '#/senarai-barang', butang: 'Buka senarai' });
    if (h === 1) out.push({ k: 'esok', tahap: 'hijau', ikon: 'kalendar', tajuk: 'Esok anda berlepas', teks: 'Berkumpul di kaunter Juara KLIA Terminal 1. Bawa pasport dan tiba 3 jam sebelum penerbangan.', pautan: '#/perjalanan', butang: 'Jadual hari pertama' });
    if (h === 0) out.push({ k: 'hari1', tahap: 'hijau', ikon: 'kapal', tajuk: 'Hari ini anda berlepas. Selamat menunaikan umrah', teks: 'Semak jadual hari pertama dan nombor mutawwif kumpulan anda.', pautan: '#/perjalanan', butang: 'Jadual hari ini' });
    if (h > 21 && h <= 60) out.push({ k: 'kursus', tahap: 'biru', ikon: 'buku', tajuk: 'Sudah hadir kursus umrah?', teks: 'Kursus membantu anda faham setiap langkah umrah sebelum berangkat.', pautan: '#/kursus', butang: 'Jadual kursus' });
  }
  for (const a of (S.dok || [])) for (const [k, n] of DOK) {
    const d = a.dok[k];
    if (d.status === 'semula') out.push({ k: 'dok', tahap: 'merah', ikon: 'buku', tajuk: `${n} perlu dihantar semula`, teks: `${a.nama}: ${d.nota || 'Sila semak dan hantar semula.'}`, pautan: '#/dokumen', butang: 'Buka dokumen' });
  }
  if (S.demo) out.push({ k: 'barang', tahap: 'biru', ikon: 'buku', tajuk: 'Senarai barang umrah', teks: 'Tanda barang yang sudah disediakan.', pautan: '#/senarai-barang', butang: 'Buka senarai' });
  const urut = { merah: 0, amber: 1, hijau: 2, biru: 3 };
  return out.sort((a, b) => urut[a.tahap] - urut[b.tahap]);
}
const tandaBarang = () => store.get('barang', {});
const kiraBarang = () => Object.values(tandaBarang()).filter(Boolean).length;
function vSenaraiBarang() {
  const t = tandaBarang(), jumlah = BARANG.flatMap(x => x[1]).length, siap = kiraBarang();
  return `
  <div class="stack" style="gap:6px"><h1>Senarai barang umrah</h1><p class="redup">Tanda barang yang sudah disediakan. Senarai ini disimpan dalam telefon anda.</p></div>
  <div class="kad pad kemajuan-dok"><div class="baris"><b>${siap} daripada ${jumlah} siap</b></div><div class="maju-dok"><span style="width:${Math.round(siap / jumlah * 100)}%"></span></div></div>
  ${BARANG.map(([kumpulan, L]) => `<section class="stack" style="gap:8px"><h2>${kumpulan}</h2><div class="kad senarai-tanda">${L.map(b => { const id = kumpulan + ':' + b; return `<label><input type="checkbox" data-barang="${esc(id)}"${t[id] ? ' checked' : ''}><span>${esc(b)}</span></label>`; }).join('')}</div></section>`).join('')}`;
}

const NAV_TETAMU = [['', 'Teroka', 'cari'], ['promosi', 'Promosi', 'tiket'], ['pakej', 'Umrah', 'kalendar'], ['mata', 'Ganjaran', 'hadiah'], ['masuk', 'Masuk', 'orang']];
const NAV_JEMAAH = [['saya', 'Utama', 'rumah'], ['pakej', 'Umrah', 'cari'], ['mata', 'Ganjaran', 'hadiah'], ['lawatan', 'Percutian', 'kapal'], ['akaun', 'Akaun', 'orang']]; // Peti masuk melalui loceng di bahagian atas
// Pautan tambahan di menu atas (desktop) untuk jemaah
const NAV_JEMAAH_ATAS = [['kursus', 'Kursus'], ['dokumen', 'Dokumen'], ['cawangan', 'Cawangan'], ['bayaran', 'Bayaran'], ['mata', 'Point Juara']];
const JEMAAH = new Set(['trip', 'kumpulan', 'persetujuan', 'privasi', 'ejen', 'saya', 'perjalanan', 'bayaran', 'persediaan', 'akaun', 'dokumen', 'profil', 'sejarah', 'resit']);
const TAJUK = { trip: 'Kumpulan saya', kumpulan: 'Panel mutawwif', ikut: 'Ikuti perjalanan umrah', persetujuan: 'Privasi dan persetujuan', privasi: 'Privasi dan tawaran', 'masuk-kod': 'Masuk guna kod', ejen: 'Panel ejen', profil: 'Maklumat peribadi', sejarah: 'Sejarah bayaran', resit: 'Resit', '': 'Juara Travel', pakej: 'Pakej umrah', kursus: 'Kursus umrah', invois: 'Invois', cawangan: 'Cawangan', masuk: 'Log masuk', 'masuk-tel': 'Log masuk telefon', solat: 'Waktu solat', kredit: 'Kredit gambar', admin: 'Pendaftaran', tempah: 'Tempah', bayar: 'Bayaran', mata: 'Point Juara', voucher: 'Voucher', tempat: 'Tempat ziarah', panduan: 'Panduan umrah', kedai: 'JShop', bantuan: 'Pusat bantuan', haji: 'Haji', lawatan: 'Pelancongan', 'tempah-lawatan': 'Tempah pelancongan', notifikasi: 'Notifikasi', 'senarai-barang': 'Senarai barang', dokumen: 'Dokumen umrah', saya: 'Utama jemaah', perjalanan: 'Perjalanan', bayaran: 'Bayaran', persediaan: 'Persediaan', akaun: 'Akaun', badal: 'Badal umrah dan haji', mutawwif: 'Mutawwif', rancang: 'DIY Trip', promosi: 'Promosi khas' };

function laluan() {
  const [nama = '', ...args] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  return { nama, args };
}

let laluanLepas = null;
function render(alih = true) {
  let { nama, args } = laluan();
  if (S.demo) sediakanDemo();
  if (nama === 'contoh') { S.demo = true; store.set('demo', true); location.replace('#/saya'); return; }
  if (JEMAAH.has(nama) && !S.demo && !S.user && S.authSedia) { location.replace('#/masuk'); return; }
  if (S.user && (nama === '' || nama === 'masuk')) {
    // Kembali ke halaman yang meminta log masuk (contoh: bab ebuku), jika ada
    let lm = ''; try { lm = sessionStorage.getItem('lepasMasuk') || ''; sessionStorage.removeItem('lepasMasuk'); } catch (e) { /* tiada storan */ }
    location.replace(/^#\/[a-z0-9/-]+$/i.test(lm) ? lm : '#/saya'); return;
  }
  if (S.user && !S.demo && JT.apiJuara) {
    if (S.setuju == null) muatSetuju();
    else if (S.setuju.ada === false && !['persetujuan', 'bantuan', 'kredit', 'privasi', 'ikut'].includes(nama)) { S.lepasSetuju = location.hash; location.replace('#/persetujuan'); return; }
  }
  const jemaah = S.demo || !!S.user;
  const nav = jemaah ? NAV_JEMAAH : NAV_TETAMU;
  const akar = nama === 'bayar' && S.bayar && S.bayar.ota ? (S.bayar.ota === 'badal' ? 'badal' : 'rancang') : nama === 'bayar' && S.bayar && S.bayar.jenis ? 'kedai' : nama === 'tempah' || nama === 'bayar' ? 'pakej' : nama === 'voucher' ? 'mata' : nama === 'tempat' ? 'pakej' : nama;
  const kini = k => (k === akar || (k === 'pakej' && nama === 'pakej')) ? ' aria-current="page"' : '';

  $('atas').innerHTML = `<div class="dalam">
    <a class="logo" href="#/${jemaah ? 'saya' : ''}" aria-label="MyJuara, utama"><img class="logo-sail" src="logo-sail.svg" alt=""><img class="logo-kata" src="logo-kata.svg" alt="MyJuara"></a>
    <nav aria-label="Menu utama">${[[jemaah ? 'saya' : '', 'Utama'], ['promosi', 'Promosi'], ['pakej', 'Umrah'], ['rancang', 'DIY Trip'], ['haji', 'Haji'], ['badal', 'Badal'], ['lawatan', 'Percutian'], ['kursus', 'Kursus'], ['panduan', 'Panduan'], ['kedai', 'JShop'], ['mata', 'Ganjaran']].concat(jemaah ? [['dokumen', 'Dokumen'], ['bayaran', 'Bayaran']] : []).map(([k, n]) => `<a href="#/${k}"${kini(k)}>${n}</a>`).join('')}</nav>
    <span class="kanan">${bilTroli() ? `<a class="pil loceng" href="#/kedai/troli" aria-label="Troli JShop">${ic('troli')}<span class="bilangan">${bilTroli()}</span></a>` : ''}<a class="pil pil-bahasa pil-bantuan" href="#/bantuan" aria-label="Bantuan">${ic('bantuan')}</a><button class="pil pil-bahasa" type="button" data-aksi="tukar-bahasa" aria-label="${window.JT_BAHASA === 'en' ? 'Tukar ke Bahasa Melayu' : 'Switch to English'}">${window.JT_BAHASA === 'en' ? 'BM' : 'EN'}</button>${jemaah ? `<a class="pil loceng" href="#/notifikasi" aria-label="Notifikasi">${ic('loceng')}${(n => n ? `<span class="bilangan">${n}</span>` : '')(senaraiNotis().filter(x => x.tahap === 'merah' || x.tahap === 'amber').length)}</a><a class="pil pil-akaun" href="#/akaun" aria-label="Akaun">${ic('orang')}<span>Akaun</span></a>` : `<a class="pil" href="#/masuk">Log masuk</a>`}</span>
  </div>`;
  const bilNotis = jemaah ? senaraiNotis().filter(x => x.tahap === 'merah' || x.tahap === 'amber').length : 0;
  $('bawah').innerHTML = nav.map(([k, n, i]) => `<a href="#/${k}"${kini(k)}><span class="ikon-nav">${ic(i)}${k === 'notifikasi' && bilNotis ? `<span class="bil-nav">${bilNotis}</span>` : ''}</span>${n}</a>`).join('');
  const jalur = $('contoh');
  jalur.hidden = !S.demo;
  if (S.demo) jalur.innerHTML = `<span>Mod demo: pakej dan tarikh sebenar dari sistem Juara. Nama dan bayaran rekaan.</span><button type="button" data-aksi="keluar-contoh">Keluar</button>`;

  const V = { profil: vProfil, sejarah: vSejarah, resit: () => vResitBayaran(args[0]), notifikasi: vNotifikasi, 'senarai-barang': vSenaraiBarang, bantuan: vBantuan, haji: () => args[0] ? vHajiButiran(args[0]) : vHajiUtama(), lawatan: () => args[0] ? vLawatanButiran(args[0]) : vLawatan(), 'tempah-lawatan': () => vTempahLawatan(args[0], args[1]), dokumen: () => vDokumen(args[0]), mata: vMata, voucher: vVoucher, tempat: () => vTempat(args[0]), kedai: () => vKedai(args), panduan: () => vPanduan(args), bayar: vBayar, '': vUtama, pakej: () => args[0] ? vButiran(args[0]) : vPakej(), tempah: () => vTempah(args[0], args[1]), kursus: () => args[0] === 'kuiz' ? vKuiz() : vKursus(), invois: () => vInvois(args[0], args[1]), cawangan: vCawangan, solat: vSolat, masuk: vMasuk, persetujuan: vPersetujuan, privasi: vPrivasi, 'masuk-kod': () => vMasukKod(args[0]), ejen: () => args[0] === 'studio' && typeof vStudio === 'function' ? vStudio() : vEjen(), 'masuk-tel': vMasukTel, kredit: vKredit, admin: vAdmin, saya: vSaya, perjalanan: vPerjalanan, bayaran: vBayaran, persediaan: vPersediaan, akaun: vAkaun, badal: vBadal, mutawwif: () => { location.replace('#/pakej'); return ''; }, rancang: () => vRancang(args[0], args[1]), promosi: vPromosi, trip: () => vTripLaluan(args), kumpulan: () => vKumpulanLaluan(args), ikut: () => vIkut(args[0]) };
  $('isi').innerHTML = (modEjen() && ['pakej', 'tempah', ''].includes(nama) ? jalurEjen() : '') + (['pakej', 'tempah'].includes(nama) ? jalurMutawwif() : '') + (V[nama] || vUtama)();
  aturVideo();
  if (nama === 'persetujuan') aturTandatangan();
  document.body.classList.toggle('ada-bar', ((nama === 'pakej' || nama === 'lawatan') && !!args[0]) || nama === 'haji' || (nama === 'rancang' && !S.diySiap) || (nama === 'badal' && !S.badalSiap) || (nama === 'kedai' && kedaiAdaBar(args)));
  document.body.classList.toggle('bar-kedai', nama === 'kedai' && kedaiAdaBar(args));
  const p = nama === 'pakej' && args[0] ? cariPakej(args[0]) : nama === 'lawatan' && args[0] ? (t => t && { nama: t.tajuk })(cariLawatan(args[0])) : null;
  document.title = (p ? p.nama : TAJUK[nama] || 'Juara Travel') + (nama ? ' · Juara Travel' : '');
  const key = location.hash;
  if (alih && key !== laluanLepas) { window.scrollTo(0, 0); $('isi').focus({ preventScroll: true }); }
  laluanLepas = key;
  if (typeof gLaluan === 'function') { try { gLaluan(nama, args); } catch (e) { /* jejak tidak menjejaskan apps */ } }
}

function toast(t) {
  const el = $('toast'); el.textContent = t; el.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600);
}

/* ===== Peristiwa ===== */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-aksi]');
  if (!el) return;
  const a = el.dataset.aksi, v = el.dataset.nilai;
  if (el.classList.contains('btn')) getar();
  if (aksiTambahan(a, v, el, e)) return;
  if (a === 'kat') { S.f.kat = v; if (location.hash !== '#/pakej') { e.preventDefault(); location.hash = '#/pakej'; } else render(false); }
  else if (a === 'seat') { S.f.seat = !S.f.seat; render(false); }
  else if (a === 'set-semula') { S.f = { bulan: '', bajet: '', kat: 'Semua', seat: true, orang: S.f.orang || 1 }; render(false); }
  else if (a === 'bulan-lain') { S.f.bulan = ''; render(false); }
  else if (a === 'buang-bajet') { S.f.bajet = ''; render(false); }
  else if (a === 'kat-semua') { S.f.kat = 'Semua'; render(false); }
  else if (a === 'pilih-kumpulan') { S.pilih[el.dataset.id] = el.dataset.kod; render(false); }
  else if (a === 'zon') { S.zon = v; render(false); }
  else if (a === 'kaedah') { S.kaedah = v; render(false); }
  else if (a === 'bayar-ujian') bayarUjian();
  else if (a === 'bayar-chip') bayarChip();
  else if (['bayaran-tapis', 'muat-csv-bayaran', 'bayaran-airis', 'bayaran-semak-selesai', 'bayaran-manual'].includes(a)) aksiAdminBayaran(a, v);
  else if (a === 'gerbang-cuba') statusGerbang(true).then(g => { if (g && g.keadaan === 'ok') { if (S.bayar) S.bayar.gangguan = false; toast('Bayaran dalam talian sudah pulih'); } else toast('Masih ada gangguan. Cuba lagi sebentar.'); render(false); });
  else if (a === 'cetak') window.print();
  else if (a === 'kod-buka') { S.kodBuka = v; S.kodBaru = null; render(false); setTimeout(() => { const x = document.querySelector('.kod-borang input'); if (x) x.focus(); }, 30); }
  else if (a === 'tt-padam') aturTandatangan();
  else if (a === 'kod-tutup') { S.kodBuka = null; render(false); }
  else if (a === 'ejen-semak') { const x = $('input-ejen'); semakEjen(x && x.value); }
  else if (a === 'ejen-buang') { store.set('ejen', null); toast('Kod ejen dibuang'); render(false); }
  else if (a === 'ejen-muat') { S.ejenSaya = null; render(false); }
  else if (a === 'komisen-mata') { store.set('sorokKomisen', !sorokKomisen()); render(false); }
  else if (a === 'mod-ejen-mula') { S.modEjen = true; try { sessionStorage.setItem('jt.modEjen', '1'); } catch (x) { /* abaikan */ } location.hash = '#/pakej'; }
  else if (a === 'mod-ejen-tamat') { S.modEjen = false; try { sessionStorage.removeItem('jt.modEjen'); } catch (x) { /* abaikan */ } toast('Mod ejen ditutup'); render(false); }
  else if (a === 'invois-bayar') { const c = $('terma-setuju'); if (c && !c.checked) { toast('Sila tandakan setuju terma dan syarat dahulu'); c.focus(); return; } bayarInvois(v, el.dataset.t); }
  else if (a === 'terma-buka') { e.preventDefault(); bukaTerma(); }
  else if (a === 'pecah-buka' || a === 'pecah-tutup' || a === 'pecah-ubah') {
    jmSimpan(); simpanDrafTu(); S.pecah = S.pecah || {};
    const pid = el.dataset.id, o = S.pecah[pid];
    if (a === 'pecah-buka') S.pecah[pid] = { [v]: +el.dataset.bil || 1 };
    else if (a === 'pecah-tutup') { if (o) { const L = Object.entries(o).filter(x => x[1] > 0).sort((p, q) => q[1] - p[1]); if (L[0]) S.bilik[pid] = L[0][0]; S.bil[pid] = Math.max(1, L.reduce((n, x) => n + x[1], 0)); } delete S.pecah[pid]; }
    else if (o) { const n = Math.max(0, (+o[v] || 0) + (+el.dataset.d || 0)), lain = Object.entries(o).reduce((s, x) => s + (x[0] === v ? 0 : x[1]), 0); if (n + lain >= 1) { o[v] = n; S.bil[pid] = n + lain; } }
    render(false);
  }
  else if (a === 'invois-muat') { if (S.invois) delete S.invois[v]; render(false); }
  else if (a === 'salin') { (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast(v.length > 20 ? 'Disalin' : 'Kod disalin')).catch(() => toast(v)); }
  else if (a === 'tb-set') {
    jmSimpan(); if (laluan().nama === 'tempah-lawatan') simpanDrafTl(); else simpanDrafTu();
    setTambahan(el.dataset.k, +el.dataset.n); render(false);
  }
  else if (a === 'topik') tanyaPanduan(PANDUAN[+v].t, PANDUAN[+v]);
  else if (a === 'ke-aduan') { S.aduanKat = v; if (!S.aduanTeks) { const q = [...(S.bual || [])].reverse().find(m => m.dari === 'saya'); S.aduanTeks = q ? q.teks : ''; } render(false); setTimeout(() => { const f = document.querySelector('.id-aduan'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); }
  else if (a === 'aduan-baru') { S.aduanSiap = null; S.aduanTeks = ''; render(false); }
  else if (a === 'aduan-tapis') { S.aduanTapis = v; render(false); }
  else if (a === 'haji-daftar') { S.hajiLompat = true; if (location.hash === el.getAttribute('href')) render(false); }
  else if (a === 'lompat') { e.preventDefault(); const t = document.querySelector('.id-' + v); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  else if (a === 'emel-resit') emelResit(v);
  else if (a === 'main-video') mainVideo(+v);
  else if (a === 'pilih-bank') { S.bankPilih = v; render(false); }
  else if (a === 'pilih-bilik') {
    jmSimpan();
    // Simpan isian borang tempah supaya tidak hilang bila bilik ditukar
    const fm = document.querySelector('form[data-borang="tempah"]');
    if (fm) { const fd = new FormData(fm); S.draf = { ...(S.draf || {}), nama: fd.get('nama'), tel: fd.get('tel'), emel: fd.get('emel'), nota: fd.get('nota'), ruj: fd.get('ruj'), ic: fd.get('ic') }; }
    S.bilik[el.dataset.id] = v; render(false);
  }
  else if (a === 'pilih-bulan') { S.f.bulan = v; S.f.kat = 'Semua'; location.hash = '#/pakej'; }
  else if (a === 'lawatan-negara') { S.lawatanNegara = v; render(false); }
  else if (a === 'lawatan-tarikh') { S.lawatanPilih = v; render(false); }
  else if (a === 'lawatan-semua') { S.lawatanSemua = v; render(false); }
  else if (a === 'lawatan-semula') { S.lawatanRalat = ''; render(false); }
  else if (a === 'dok-buka') { S.dokBuka = S.dokBuka === v ? null : v; if (!(S.dokMrz && S.dokMrz.id === v)) S.dokMrz = null; render(false); }
  else if (a === 'dok-padam') { if (S.dokPadam !== v) { S.dokPadam = v; toast('Tekan sekali lagi untuk buang ahli dan dokumennya'); } else { apiDok('/dokumen/padam', { method: 'POST', body: JSON.stringify({ id: v }) }).then(() => { S.dok = null; S.dokBuka = null; toast('Ahli dibuang'); muatDok(); }).catch(e => toast(e.message)); } }
  else if (a === 'admin-tab') { S.adminTab = v; if (v === 'bayaran') S.adminBayar = null; render(false); }
  else if (a === 'admin-dok-tapis') { S.adminDokTapis = v; render(false); }
  else if (a === 'dok-lihat') lihatDok(el.dataset.id, el.dataset.jenis);
  else if (a === 'dok-terima') statusDok(el.dataset.id, el.dataset.jenis, 'diterima');
  else if (a === 'airis-semak') airisJemaah(el.dataset.id, false);
  else if (a === 'airis-hantar') { if (confirm('Hantar maklumat jemaah ini ke sistem Juara (Airis)?')) airisJemaah(el.dataset.id, true); }
  else if (a === 'dok-semula') { S.dokSemula = S.dokSemula === el.dataset.id + el.dataset.jenis ? null : el.dataset.id + el.dataset.jenis; render(false); }
  else if (a === 'pilih-tarikh') { S.pilih[el.dataset.id] = el.dataset.kod; render(false); }
  else if (a === 'semua-tarikh') { S.semua[el.dataset.id] = true; render(false); }
  else if (a === 'pilih-dari-senarai') { S.pilih[el.dataset.id] = el.dataset.kod; }
  else if (a === 'lokasi') { S.lokasi = v; store.set('lokasi', v); render(false); }
  else if (a === 'kamera-pasport') bukaKamera(v);
  else if (a === 'kamera-semula') semulaKamera();
  else if (a === 'kamera-guna') gunaKamera();
  else if (a === 'dok-gambar') lihatGambar(v, 'Dokumen yang dimuat naik');
  else if (a === 'dok-mula-imbas' || a === 'dok-mula-manual') {
    const c = $('setuju-imbas'); S.dokSetuju = !!(c && c.checked);
    if (!S.dokSetuju) { const r = $('ralat-mula-dok'); if (r) r.textContent = 'Sila tandakan persetujuan dahulu.'; return; }
    if (a === 'dok-mula-manual') { S.dokBuka = 'baru-manual'; render(false); }
    else if (S.demo) toast('Mod demo: kamera dibuka dalam apps sebenar');
    else bukaKamera('baru');
  }
  else if (a === 'pasport-manual') { const x = (S.demo ? contohDok() : S.dok || []).find(y => y.id === v); const p = (x && x.pasport) || {}; S.dokMrz = { id: v, manual: true, mrz: { ...p } }; S.dokBuka = v; render(false); }
  else if (a === 'mrz-tutup') { S.dokMrz = null; render(false); }
  else if (a === 'kamera-ambil') ambilKamera(v);
  else if (a === 'kamera-tutup') tutupKamera();
  else if (a === 'tukar-bahasa') window.tukarBahasa(window.JT_BAHASA === 'en' ? 'ms' : 'en');
  else if (a === 'keluar-contoh') { S.demo = false; store.set('demo', false); location.hash = '#/'; }
  else if (a === 'muat-semula') { S.ralat = ''; render(false); muat(); }
  else if (a === 'toast') toast(v);
  else if (a === 'masuk-google') masukGoogle();
  else if (a === 'otp-ulang') { S.otp = { langkah: 'tel', telInput: S.otp && S.otp.telInput }; render(false); }
  else if (a === 'sahkan-tel') { S.icTunggu = S.icCuba || ''; S.otp = null; location.hash = '#/masuk-tel'; }
  else if (a === 'admin-jenis') { S.adminJenis = v; render(false); }
  else if (a === 'kalendar-kursus') { if (S.kursusSiap && S.kursusSiap.kursus) kalendarKursus(S.kursusSiap.kursus); }
  else if (a === 'muat-csv') muatCsv();
  else if (a === 'masuk-apple') masukApple();
  else if (a === 'kongsi') kongsi(el.dataset.tajuk || 'Juara Travel', el.dataset.teks || '', v || location.href);
  else if (a === 'push-uji') { getar(); apiDok('/push/uji', { method: 'POST', body: '{}' }).then(() => toast('Notifikasi ujian dihantar')).catch(e => toast(tiadaTalian(e) ? 'Tiada internet. Cuba lagi.' : e.message)); }
  else if (a === 'log-keluar') { const uidLama = S.user && S.user.uid; if (uidLama) luarPadam(uidLama); (pushAktif() ? pushMati(true) : Promise.resolve()).finally(() => { if (AUTH) AUTH.signOut(); }); S.saya = null; S.tempahanApps = null; S.dok = null; S.adminDok = null; S.ejenSaya = null; S.kodBaru = null; S.setuju = null; S.point = null; S.pesanan = null; location.hash = '#/'; toast('Anda telah log keluar'); }
  else if (a === 'tukar-ic') { store.set(icKunci(), ''); S.saya = null; S.sayaRalat = ''; location.hash = '#/saya'; render(false); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (ubahTambahan(el)) return;
  if (el.dataset.pilih === 'push') { getar(); el.disabled = true; (el.checked ? pushHidup() : pushMati()).finally(() => render(false)); return; }
  if (el.dataset.pilih === 'ingat-solat') { store.set('ingatSolat', el.checked); if (el.checked && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); toast(el.checked ? 'Peringatan waktu solat dihidupkan' : 'Peringatan waktu solat dimatikan'); semakSolat(true); return; }
  if (el.dataset.f) { S.f[el.dataset.f] = el.dataset.f === 'orang' ? +el.value : el.value; if (el.dataset.f === 'orang') { S.bil = {}; S.pilih = {}; } if (laluan().nama === 'pakej') render(false); }
  else if (el.dataset.pilih === 'tarikh' || el.dataset.pilih === 'kumpulan') { S.pilih[el.dataset.id] = el.value; render(false); }
  else if (el.dataset.pilih === 'lawatan-tarikh') { S.lawatanPilih = el.value; render(false); }
  else if (el.dataset.pilih === 'lawatan-negara') { S.lawatanNegara = el.value; render(false); }
  else if (el.dataset.pilih === 'lawatan-bil' || el.dataset.pilih === 'lawatan-ins') { jmSimpan(); simpanDrafTl(); if (el.dataset.pilih === 'lawatan-bil') S.lawatanBil = +el.value; else S.lawatanIns = el.checked; render(false); }
  else if (el.dataset.aksiUbah === 'negeri-kursus') { simpanDrafKursus(); S.kursusNegeri = el.value; S.kursusPilih = null; render(false); }
  else if (el.name === 'kursusId') { S.kursusPilih = el.value; }
  else if (el.dataset.muatnaik) muatNaikDok(el);
  else if (el.dataset.imbasIc !== undefined) imbasIc(el);
  else if (el.dataset.barang) { const t = tandaBarang(); t[el.dataset.barang] = el.checked; store.set('barang', t); render(false); }
  else if (el.dataset.tempahStatus) { apiDok('/admin/tempahan/status', { method: 'POST', body: JSON.stringify({ id: el.dataset.tempahStatus, status: el.value }) }).then(() => toast('Status dikemas kini')).catch(e => toast(e.message)); }
  else if (el.dataset.pilih === 'bilik' || el.dataset.pilih === 'bil') {
    jmSimpan();
    if (el.form && (el.form.dataset.borang === 'tempah' || el.form.dataset.borang === 'tempah-lawatan')) { const fd = new FormData(el.form); S.draf = { ...(S.draf || {}), nama: fd.get('nama'), tel: fd.get('tel'), emel: fd.get('emel'), nota: fd.get('nota'), ruj: fd.get('ruj'), ic: fd.get('ic') }; }
    if (el.dataset.pilih === 'bilik') S.bilik[el.dataset.id] = el.value; else S.bil[el.dataset.id] = +el.value;
    render(false);
  }
});
document.addEventListener('submit', e => {
  const f = e.target;
  if (hantarTambahan(f, e)) return;
  if (f.dataset.borang === 'cari') { e.preventDefault(); S.f.kat = 'Semua'; location.hash = '#/pakej'; }
  else if (f.dataset.borang === 'kursus') {
    e.preventDefault();
    hantarKursus(f);
  }
  else if (f.dataset.borang === 'ahli') {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), salah = f.querySelector('[role=alert]'), btn = f.querySelector('button[type=submit]');
    const ic = String(d.ic || '').replace(/\D/g, ''), poskod = String(d.poskod || '').replace(/\D/g, '');
    const ralat = String(d.nama || '').trim().length < 2 ? 'Sila isi nama penuh seperti dalam pasport.'
      : !icSahApps(ic) ? 'Sila isi nombor kad pengenalan 12 digit, contoh 680314015555.'
      : String(d.tel || '').replace(/\D/g, '').length < 9 ? 'Sila isi nombor telefon jemaah.'
      : String(d.alamat || '').trim().length < 5 ? 'Sila isi alamat rumah.'
      : poskod.length !== 5 ? 'Poskod mesti 5 digit.'
      : !d.negeri ? 'Sila pilih negeri.'
      : String(d.waris || '').trim().length < 2 ? 'Sila isi nama waris kecemasan di Malaysia.'
      : String(d.telWaris || '').replace(/\D/g, '').length < 9 ? 'Sila isi nombor telefon waris.'
      : !d.setuju ? 'Sila tandakan persetujuan notis privasi.' : '';
    if (ralat) { salah.textContent = ralat; salah.style.color = 'var(--merah)'; return; }
    btn.disabled = true; btn.textContent = 'Menyimpan…';
    apiDok('/dokumen/ahli', { method: 'POST', body: JSON.stringify({ id: f.dataset.id || undefined, nama: d.nama, hubungan: d.hubungan, berlepas: d.berlepas, setuju: true, maklumat: { ic, tel: d.tel, emel: d.emel, alamat: d.alamat, poskod, negeri: d.negeri, negara: d.negara || 'Malaysia', waris: d.waris, telWaris: d.telWaris, hubWaris: d.hubWaris, mahram: d.mahram, rakanBilik: d.rakanBilik, saiz: d.saiz, khas: d.khas } }) })
      .then(x => { toast('Maklumat disimpan'); S.dok = null; S.dokBuka = x.id; muatDok(); })
      .catch(err => { salah.textContent = err.message; salah.style.color = 'var(--merah)'; btn.disabled = false; btn.textContent = 'Simpan maklumat'; });
  }
  else if (f.dataset.borang === 'pasport') {
    e.preventDefault();
    if (S.demo) { S.dokMrz = null; toast('Mod demo: butiran tidak disimpan'); render(false); return; }
    const d = Object.fromEntries(new FormData(f)), btn = f.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Menyimpan…';
    apiDok('/dokumen/pasport', { method: 'POST', body: JSON.stringify({ id: f.dataset.id, ...d }) })
      .then(x => { S.dokMrz = null; toast(x.amaran ? 'Disimpan. Sila perhatikan amaran pasport.' : 'Butiran pasport disimpan'); S.dok = null; muatDok(); })
      .catch(err => { $('ralat-mrz').textContent = err.message; $('ralat-mrz').style.color = 'var(--merah)'; btn.disabled = false; btn.textContent = 'Simpan butiran pasport'; });
  }
  else if (f.dataset.borang === 'dok-semula') { e.preventDefault(); statusDok(f.dataset.id, f.dataset.jenis, 'semula', new FormData(f).get('nota')); }
  else if (f.dataset.borang === 'otp-tel') { e.preventDefault(); hantarOtp(new FormData(f).get('tel')); }
  else if (f.dataset.borang === 'otp-kod') { e.preventDefault(); sahkanOtp(new FormData(f).get('kod')); }
  else if (f.dataset.borang === 'hubung') {
    e.preventDefault();
    const icNo = String(new FormData(f).get('ic') || '').replace(/\D/g, '');
    if (icNo.length !== 12) { $('ralat-hubung').textContent = 'No IC mesti 12 digit.'; return; }
    muatSaya(icNo);
  }
  else if (f.dataset.borang === 'persetujuan') { e.preventDefault(); hantarSetuju(f); }
  else if (f.dataset.borang === 'pemasaran') {
    e.preventDefault();
    const fd = new FormData(f), pemasaran = Object.fromEntries(SALURAN_PEMASARAN.map(([k]) => [k, fd.get('pemasaran') === 'on']));
    if (S.demo) { S.setujuDemo = { ...S.setujuDemo, pemasaran }; toast('Pilihan disimpan'); render(false); return; }
    apiDok('/persetujuan/pemasaran', { method: 'POST', body: JSON.stringify({ pemasaran }) }).then(() => { S.setuju = { ...S.setuju, pemasaran }; toast('Pilihan disimpan'); render(false); }).catch(err => toast(err.message));
  }
  else if (f.dataset.borang === 'masuk-kod') { e.preventDefault(); masukKod(f); }
  else if (f.dataset.borang === 'buat-kod') { e.preventDefault(); buatKod(f); }
  else if (f.dataset.borang === 'tanya') {
    e.preventDefault();
    const q = String(new FormData(f).get('q') || '').trim(); if (q) tanyaPanduan(q);
  }
  else if (f.dataset.borang === 'aduan') {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), salah = $('ralat-aduan'), btn = f.querySelector('button[type=submit]');
    S.aduanKat = d.kategori; S.aduanTeks = d.mesej; S.draf = { ...(S.draf || {}), nama: d.nama, tel: d.tel };
    const ralat = String(d.mesej || '').trim().length < 5 ? 'Sila terangkan masalah atau soalan anda.' : String(d.nama || '').trim().length < 2 ? 'Sila isi nama.' : String(d.tel || '').replace(/\D/g, '').length < 9 ? 'Sila isi nombor telefon yang sah supaya HQ boleh hubungi anda.' : '';
    if (ralat) { salah.textContent = ralat; salah.style.color = 'var(--merah)'; return; }
    const api = (JT.apiJuara || '').replace(/\/$/, '');
    if (!api) { salah.textContent = 'Aduan belum tersedia dalam paparan ini.'; salah.style.color = 'var(--merah)'; return; }
    btn.disabled = true; btn.textContent = 'Sedang hantar…';
    (async () => {
      const h = { 'Content-Type': 'application/json' };
      if (S.user) { try { h.Authorization = 'Bearer ' + await S.user.getIdToken(); } catch (x) { /* tanpa log masuk */ } }
      const r = await fetch(api + '/bantuan/aduan', { method: 'POST', headers: h, body: JSON.stringify({ ...d, halaman: S.halamanLepas || '' }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.ralat || 'Aduan tidak dapat dihantar. Cuba lagi.');
      S.aduanSiap = j.data.no; S.aduanTeks = ''; S.aduanSaya = null; render(false); window.scrollTo({ top: 0, behavior: 'smooth' });
    })().catch(err => { salah.textContent = err.message; salah.style.color = 'var(--merah)'; btn.disabled = false; btn.textContent = 'Hantar ke HQ'; });
  }
  else if (f.dataset.borang === 'aduan-kemas') {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), btn = f.querySelector('button[type=submit]'), api = (JT.apiJuara || '').replace(/\/$/, '');
    btn.disabled = true; btn.textContent = 'Menyimpan…';
    S.user.getIdToken().then(t => fetch(api + '/admin/aduan/kemas', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify({ id: f.dataset.id, status: d.status, balasan: d.balasan }) }))
      .then(r => { if (!r.ok) throw new Error('Gagal simpan'); const a = (S.adminAduan || []).find(x => x.id === f.dataset.id); if (a) Object.assign(a, { status: d.status, balasan: d.balasan }); toast('Aduan dikemas kini'); render(false); })
      .catch(err => { toast(err.message); btn.disabled = false; btn.textContent = 'Simpan'; });
  }
  else if (f.dataset.borang === 'haji') {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), h = cariHaji(f.dataset.id), salah = $('ralat-haji'), btn = f.querySelector('button[type=submit]');
    const tel = String(d.tel || '').replace(/[^\d+]/g, '');
    S.draf = { ...(S.draf || {}), nama: d.nama, tel: d.tel };
    const ralat = String(d.nama || '').trim().length < 2 ? 'Sila isi nama penuh.' : tel.replace(/\D/g, '').length < 9 ? 'Sila isi nombor telefon yang sah.' : !d.setuju ? 'Sila tandakan persetujuan notis privasi.' : '';
    if (ralat) { salah.textContent = ralat; salah.style.color = 'var(--merah)'; return; }
    const bk = h.harga.find(x => x[0] === d.bilik);
    btn.disabled = true; btn.textContent = 'Sedang hantar…'; salah.textContent = '';
    hantarDaftar({ jenis: 'haji', nama: String(d.nama).trim(), tel, bil: d.bil, pakej: `Haji ${HAJI.musim}: ${h.nama}`, kod: d.bilik, bilik: bk ? bk[1] : '', nota: 'Surat tawaran: ' + (d.tawaran || 'tidak dinyatakan') + (bk ? ` | ${bk[1]} ${rm(bk[3])} seorang` : ''), setuju: true })
      .then(() => { S.hajiSiap = h.id; render(); })
      .catch(err => { salah.textContent = err.message; salah.style.color = 'var(--merah)'; btn.disabled = false; btn.textContent = 'Hantar maklumat'; });
  }
  else if (f.dataset.borang === 'tempah-lawatan') {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), t = cariLawatan(f.dataset.id), sel = t && t.tarikh.find(x => x.id === f.dataset.tid);
    if (!sel) return;
    const tel = String(d.tel || '').replace(/[^\d+]/g, '');
    const salah = !String(d.nama || '').trim() ? 'Sila isi nama penuh.' : tel.replace(/\D/g, '').length < 9 ? 'Sila isi nombor telefon yang sah.'
      : !modEjen() && e.submitter && e.submitter.value === 'bayar' && !d.terma ? 'Sila tandakan setuju terma dan syarat sebelum bayar.' : '';
    if (salah) { $('ralat-tempah').textContent = salah; $('ralat-tempah').style.color = 'var(--merah)'; return; }
    simpanDrafTl(); jmSimpan();
    const bil = +d.bil || 1, J = jmBersih(jmSenarai('tl:' + t.id + ':' + sel.id, bil), { ins: !!hargaInsurans(t) }), k = kiraLawatan(t, sel, bil, jmBil(J, 'ins'));
    // Ejen: buat invois (tempahan milik pelanggan, bukan akaun ejen). Pelanggan bayar melalui pautan atau terus di telefon ejen.
    if (modEjen() && !S.demo && e.submitter && e.submitter.value === 'invois') {
      const btn = e.submitter; btn.disabled = true; btn.textContent = 'Membuat invois…';
      S.invoisTel = S.invoisTel || {};
      hantarDaftar({ jenis: 'lawatan', cara: 'invois', jemaah: J, insurans: k.insurans, tarikhId: sel.id, nama: String(d.nama).trim(), tel, emel: String(d.emel || '').trim(), bil, pakej: `${t.negara}: ${t.tajuk}`, tarikh: sel.d, kod: sel.kod, nota: (d.nota || '').trim(), depositPerlu: k.deposit, setuju: true })
        .then(r => { S.invoisTel[r.id] = tel; S.draf = null; S.jm = null; setTimeout(muatEjenSaya, 1500); location.hash = `#/invois/${r.id}/${r.t}`; })
        .catch(err => { $('ralat-tempah').textContent = err.message; $('ralat-tempah').style.color = 'var(--merah)'; btn.disabled = false; btn.textContent = 'Buat invois dan pautan bayaran'; });
      return;
    }
    S.bayar = { jemaah: J, lawatan: true, id: t.id, tarikhId: sel.id, kod: sel.kod, d: sel.d, pakej: `${t.negara}: ${t.tajuk}`, nama: String(d.nama).trim(), tel, emel: String(d.emel || '').trim(), bil, bilik: '', bilikN: '', nota: (d.nota || '').trim(), insurans: k.insurans, jumlah: k.bayar, jumlahPenuh: k.jumlah, ...vcUntukBayar('lawatan', k.pakej, bil), balik: `#/tempah-lawatan/${t.id}/${sel.id}` };
    location.hash = '#/bayar';
  }
  else if (f.dataset.borang === 'tempah') {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id, kod = f.dataset.kod;
    const tel = String(d.tel || '').replace(/[^\d+]/g, '');
    const icNo = String(d.ic || '').replace(/\D/g, ''), icOk = /^\d{12}$/.test(icNo) && +icNo.slice(2, 4) >= 1 && +icNo.slice(2, 4) <= 12 && +icNo.slice(4, 6) >= 1 && +icNo.slice(4, 6) <= 31;
    const salah = !String(d.nama || '').trim() ? 'Sila isi nama penuh.' : tel.replace(/\D/g, '').length < 9 ? 'Sila isi nombor telefon yang sah.'
      : (icNo || (!modEjen() && e.submitter && e.submitter.value === 'bayar')) && !icOk ? 'Sila isi no kad pengenalan 12 digit yang sah.'
      : !modEjen() && e.submitter && e.submitter.value === 'bayar' && !d.terma ? 'Sila tandakan setuju terma dan syarat sebelum bayar.' : '';
    if (salah) { $('ralat-tempah').textContent = salah; $('ralat-tempah').style.color = 'var(--merah)'; return; }
    const p = cariPakej(id), t = p.tarikh.find(x => x.kod === kod);
    const pcL = S.pecah && S.pecah[id] ? pecahSah(t, S.pecah[id]) : null, bp = pcL && pcL.length > 1 ? pcL : null;
    if (pcL) { d.bilik = pcL[0].bilik; d.bil = pcL.reduce((n, x) => n + x.bil, 0); }
    const bk = BILIK.find(([k]) => k === d.bilik);
    jmSimpan(); const J = jmBersih(jmSenarai('u:' + id + ':' + kod, +d.bil || 1), adaTambahUmrah(p));
    S.bilik[id] = d.bilik; S.bil[id] = +d.bil; S.draf = { nama: d.nama, tel: d.tel, emel: d.emel, nota: d.nota, ruj: d.ruj, ic: d.ic };
    // IC pendaftar diingat pada akaun ini (telefon ini sahaja) supaya tempahan dipadankan dengan rekod Juara dan borang jemaah terisi
    if (icOk && !modEjen() && S.user && !store.get(icKunci(), '')) store.set(icKunci(), icNo);
    const ruj = String(d.ruj || '').trim().toUpperCase(); if (ruj) d.nota = [d.nota && d.nota.trim(), 'Kod rujukan: ' + ruj].filter(Boolean).join(' | ');
    // Ejen pilih "pelanggan bayar terus di telefon ini" dengan CHIP: buat invois dahulu supaya tempahan milik pelanggan
    // (bukan akaun ejen), kemudian pelanggan tekan Bayar di halaman invois.
    if (e.submitter && (e.submitter.value === 'invois' || (e.submitter.value === 'bayar' && modEjen() && chipHidup()))) {
      const kU = kiraUmrah(t, d.bilik, +d.bil, jmBil(J, 'ins'), jmBil(J, 'tren'), bp), btn = e.submitter;
      const data = { jenis: 'tempah', cara: 'invois', ic: icNo, bilikPecah: bp || undefined, jemaah: J, insurans: kU.insurans, tren: kU.tren, nama: String(d.nama).trim(), tel, emel: String(d.emel || '').trim(), bil: +d.bil, pakej: p.nama, tarikh: t.d, kod: t.kod, bilik: d.bilik, nota: (d.nota || '').trim(), setuju: true };
      S.invoisTel = S.invoisTel || {};
      if (S.demo) {
        const iid = 'demo-' + Date.now().toString(36), tok = Array.from({ length: 32 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
        demoInvois()[iid] = { t: tok, data: { invois: 'INV' + hariIni().slice(2).replace(/-/g, '') + '-' + iid.slice(-6).toUpperCase(), masa: new Date().toISOString(), status: 'invois', jenis: 'tempah', nama: data.nama, tel: '••••••' + tel.slice(-4), emel: data.emel ? 1 : 0, pakej: p.nama, tarikh: t.d, pulang: t.p, kod: t.kod, bilik: d.bilik, bil: +d.bil, harga: kU.seorang, insurans: kU.insurans, tren: kU.tren, jemaah: J, jumlah: kU.jumlah, depositPerlu: kU.deposit, dibayar: 0, ejen: { nama: 'Hafiz Rahman', cawangan: 'Ibu Pejabat, Ampang', kod: 'AG0' } } };
        S.invoisTel[iid] = tel; S.draf = null; S.jm = null; location.hash = `#/invois/${iid}/${tok}`; return;
      }
      btn.disabled = true; btn.textContent = 'Membuat invois…';
      hantarDaftar(data).then(r => { S.invoisTel[r.id] = tel; S.draf = null; S.jm = null; setTimeout(muatEjenSaya, 1500); location.hash = `#/invois/${r.id}/${r.t}`; })
        .catch(err => { $('ralat-tempah').textContent = err.message; $('ralat-tempah').style.color = 'var(--merah)'; btn.disabled = false; btn.textContent = 'Buat invois dan pautan bayaran'; });
      return;
    }
    if (e.submitter && e.submitter.value === 'bayar') {
      const kU = kiraUmrah(t, d.bilik, +d.bil, jmBil(J, 'ins'), jmBil(J, 'tren'), bp);
      S.bayar = { ic: icNo, bilikPecah: bp || undefined, jemaah: J, id, kod, d: t.d, pakej: p.nama, nama: String(d.nama).trim(), tel, emel: String(d.emel || '').trim(), bil: +d.bil, bilik: d.bilik, bilikN: bp ? bilikTeks({ bilikPecah: bp }) : bk ? bk[1] : d.bilik, nota: (d.nota || '').trim(), insurans: kU.insurans, tren: kU.tren, jumlah: kU.bayar, jumlahPenuh: kU.jumlah, ...vcUntukBayar('umrah', kU.pakej, +d.bil) };
      location.hash = '#/bayar'; return;
    }
    const msg = ['Assalamualaikum Juara Travel. Saya ingin menempah:', `Pakej: ${p.nama}`, `Berlepas: ${fHari(t.d)}, ${fTkh(t.d, 1)} (${t.kod})`, bp ? `Bilik: ${bp.map(x => `${x.bil} orang ${namaBilik(x.bilik)} (${rm(t.bilik[x.bilik])} seorang)`).join(', ')}` : `Bilik: ${bk ? bk[1] : d.bilik} · ${rm(t.bilik[d.bilik])} seorang`, `Bilangan: ${d.bil} orang`, `Jumlah anggaran: ${rm(bp ? bp.reduce((n, x) => n + t.bilik[x.bilik] * x.bil, 0) : t.bilik[d.bilik] * d.bil)} · deposit ${rm(JT.depositSeorang * d.bil)}`].concat(J.map((x, i) => `Jemaah ${i + 1}: ${x.nama || '(nama kemudian)'}${x.ins ? ' · takaful' : ''}${x.tren ? ' · tren' : ''}`), [`Nama: ${String(d.nama).trim()}`, `Telefon: ${tel}`]).concat(d.nota && d.nota.trim() ? [`Nota: ${d.nota.trim()}`] : []).join('\n');
    S.tempahWa = wa(msg); S.tempahSiap = kod;
    window.open(S.tempahWa, '_blank', 'noopener');
    // Simpan juga sebagai rekod bakal pelanggan untuk susulan staf
    hantarDaftar({ jenis: 'tempah', ic: icOk ? icNo : '', bilikPecah: bp || undefined, jemaah: J, nama: d.nama, tel, bil: d.bil, pakej: p.nama, tarikh: t.d, kod: t.kod, bilik: d.bilik, nota: d.nota, setuju: true }, true).then(simpanTuntut).then(() => muatTempahanApps()).catch(() => {});
    render();
  }
});
window.addEventListener('hashchange', () => { tutupKamera(); const n = laluan().nama; if (n !== 'lawatan') { S.lawatanPilih = null; S.lawatanSemua = null; } if (n !== 'tempah') S.tempahSiap = null; if (n !== 'bayar' && n !== 'tempah' && n !== 'tempah-lawatan') S.bayar = null; if (n !== 'tempah-lawatan' && n !== 'bayar') { S.lawatanBil = null; S.lawatanIns = null; } if (!['tempah', 'tempah-lawatan', 'bayar'].includes(n)) S.jm = null; if (n !== 'kursus') { S.kursusSiap = null; S.kuiz = null; } if (n !== 'haji') S.hajiSiap = null; if (n !== 'bantuan') { S.aduanSiap = null; S.halamanLepas = location.hash; } if (n !== 'admin') S.admin = null; render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - S.dimuat > 15 * 60 * 1000) muat(); });
setInterval(() => { const n = laluan().nama; if (n === '' || n === 'solat' || n === 'saya') render(false); }, 60000);

try { const ej = new URLSearchParams(location.search).get('ejen'); if (ej) semakEjen(ej); } catch (e) { /* abaikan */ }
try { if (sessionStorage.getItem('jt.modEjen')) S.modEjen = true; } catch (e) { /* abaikan */ }
try { const ruj = new URLSearchParams(location.search).get('ruj'); if (ruj && /^JT[0-9A-Z]{6}$/i.test(ruj)) store.set('ruj', ruj.toUpperCase()); } catch (e) { /* abaikan */ }
mulaAuth();
render(false);
muat();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
// Kad yang bertindak sebagai butang: Enter atau Space
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('div[role=button][data-aksi]')) { e.preventDefault(); e.target.click(); } });

/* Peringatan masuk waktu solat (semasa apps dibuka) */
let solatSeterus = null;
function semakSolat(set) {
  if (typeof nextPrayer !== 'function') return;
  const loc = PRESET[S.lokasi] || PRESET.kl, np = nextPrayer(loc);
  if (!set && store.get('ingatSolat', false) && solatSeterus && Date.now() >= solatSeterus.at.getTime()) {
    const teks = 'Sudah masuk waktu ' + solatSeterus.n + ' (' + loc.n + ')';
    toast(teks);
    if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) navigator.serviceWorker.ready.then(r => r.showNotification('Juara Travel', { body: teks, icon: 'icon-192.png', tag: 'solat' })).catch(() => {});
  }
  solatSeterus = np;
  if (laluan().nama === 'solat' && !set) render(false);
}
setInterval(() => semakSolat(false), 30000); setTimeout(() => semakSolat(true), 1500);
