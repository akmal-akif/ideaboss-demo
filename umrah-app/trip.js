/* ===== Teman jemaah di Tanah Suci =====
   Jemaah:   #/trip (pengumuman kumpulan), #/trip/umrah (mod umrah), #/trip/bantuan, #/trip/keluarga, #/trip/sijil
   Keluarga: #/ikut/<token> (tanpa log masuk)
   Mutawwif: #/kumpulan, #/kumpulan/<departureId>, #/kumpulan/hantar
   Staf HQ:  Panel staf > Operasi trip
   Kumpulan = tarikh berlepas dalam TravelDesk Airis. Ahli, mutawwif dan status disegerak oleh server (functions/trip.js). */

// Ciri keluarga "Ikuti perjalanan" ditahan dahulu (12 Dis 2026). Tukar ke true, dan KELUARGA_AKTIF di server, untuk buka semula.
const TR_KELUARGA = false;
const TR_LANGKAH = [
  { k: 'ihram', t: 'Ihram dan niat', ikon: 'ihram', huraian: 'Pakai pakaian ihram, kemudian berniat di miqat. Ikut pengumuman mutawwif atau kru pesawat tentang masa berniat.',
    doa: [{ ar: 'نَوَيْتُ الْعُمْرَةَ وَأَحْرَمْتُ بِهَا لِلَّهِ تَعَالَى', rumi: 'Nawaitul umrata wa ahramtu biha lillahi taala', makna: 'Sahaja aku berniat mengerjakan umrah dan berihram dengannya kerana Allah Taala.', nota: 'Niat di dalam hati. Melafazkannya sunat.' },
      { ar: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ', rumi: 'Labbaikallahumma labbaik, labbaika la syarika laka labbaik, innal hamda wan nikmata laka wal mulk, la syarika lak', makna: 'Aku datang menyahut seruan-Mu ya Allah. Tiada sekutu bagi-Mu. Sesungguhnya segala puji, nikmat dan kerajaan adalah milik-Mu.', nota: 'Talbiah. Perbanyakkan sehingga mula tawaf.' }] },
  { k: 'tawaf', t: 'Tawaf 7 pusingan', kira: 7, unit: 'pusingan', huraian: 'Mula di garisan sejajar Hajar Aswad, Kaabah di sebelah kiri anda. Tekan butang setiap kali selesai satu pusingan.',
    doa: [{ ar: 'بِسْمِ اللَّهِ، اللَّهُ أَكْبَرُ', rumi: 'Bismillahi Allahu Akbar', makna: 'Dengan nama Allah, Allah Maha Besar.', nota: 'Setiap kali sejajar dengan Hajar Aswad.' },
      { ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', rumi: 'Rabbana atina fid dunya hasanah, wa fil akhirati hasanah, wa qina azaban nar', makna: 'Wahai Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan peliharalah kami daripada azab neraka.', nota: 'Antara Rukun Yamani dan Hajar Aswad.' }] },
  { k: 'solat', t: 'Solat sunat dan air zam-zam', huraian: 'Solat sunat tawaf dua rakaat, di belakang Maqam Ibrahim jika mudah, atau di mana-mana dalam masjid. Kemudian minum air zam-zam.',
    doa: [{ ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا وَاسِعًا وَشِفَاءً مِنْ كُلِّ دَاءٍ', rumi: 'Allahumma inni asaluka ilman nafian, wa rizqan wasian, wa syifaan min kulli da', makna: 'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang luas dan kesembuhan daripada segala penyakit.', nota: 'Anda juga boleh memohon hajat sendiri.' }] },
  { k: 'saie', t: 'Saie 7 kali', kira: 7, unit: 'kali', huraian: 'Mula di Safa dan tamat di Marwah. Safa ke Marwah dikira sekali, Marwah ke Safa dikira sekali lagi.',
    doa: [{ ar: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ', rumi: 'Innas safa wal marwata min syaairillah', makna: 'Sesungguhnya Safa dan Marwah itu sebahagian daripada syiar Allah.', nota: 'Dibaca semasa menghampiri Safa pada permulaan saie.' },
      { ar: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', rumi: 'La ilaha illallahu wahdahu la syarika lah, lahul mulku wa lahul hamdu wa huwa ala kulli syaiin qadir', makna: 'Tiada Tuhan melainkan Allah Yang Esa, tiada sekutu bagi-Nya. Milik-Nya segala kerajaan dan segala pujian, dan Dia Maha Berkuasa atas segala sesuatu.', nota: 'Di atas Safa dan Marwah, menghadap Kaabah.' }] },
  { k: 'tahallul', t: 'Bergunting atau bercukur', huraian: 'Lelaki sunat bercukur. Sekurang-kurangnya tiga helai rambut digunting. Selepas ini umrah anda selesai dan larangan ihram terangkat.', doa: [] }
];
const TR_TEMPLAT_LABEL = { bas: 'Bas bertolak', lobi: 'Berkumpul di lobi', taklimat: 'Taklimat', jadual: 'Jadual esok', ziarah: 'Ziarah', lain: 'Tulis sendiri' };
const TR_REKA = [['strava', 'Statistik'], ['merah', 'Merah Juara'], ['bingkai', 'Bingkai putih'], ['ringkas', 'Ringkas']];

const trApi = (p, o = {}) => apiDok(p, o);
const trMasa = s => s ? new Date(s).toLocaleString('ms-MY', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
const trJam = s => s ? new Date(s).toLocaleTimeString('ms-MY', { hour: 'numeric', minute: '2-digit' }) : '';
const trHari = s => s ? new Date(s).toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
const trWa = t => { const d = String(t || '').replace(/\D/g, ''); return d ? 'https://wa.me/' + (d.startsWith('60') ? d : d.startsWith('0') ? '6' + d : '60' + d) : ''; };
const trSelang = (a, b) => a && b ? `${fTkh(a)} hingga ${fTkh(b, 1)}` : a ? fTkh(a, 1) : '';

/* ===== Data jemaah ===== */
function trDemo() {
  const j = (m) => new Date(Date.now() - m * 60e3).toISOString(), b = hariIni();
  return { trip: { departureId: 'demo', kod: 'SV08DEC26', pakej: 'Umrah Eko-Klasik Ziarah Taif 12 Hari 10 Malam', berlepas: tambahHariTr(b, -3), pulang: tambahHariTr(b, 8), hotelMakkah: 'Hotel Makkah (contoh)', hotelMadinah: 'Hotel Madinah (contoh)', fasa: 'madinah', fasaLabel: 'Selamat tiba di Madinah', sedang: true, mutawwif: [{ nama: 'Ustaz Mutawwif (contoh)', tel: '' }] },
    mesej: [
      { id: 'd1', tajuk: 'Bas ke Masjid Quba', teks: 'Bas ke Masjid Quba bertolak 7:30 pagi esok. Sila berkumpul di lobi 7:15 pagi dan bawa kad nama Juara.', tahap: 'penting', oleh: { nama: 'Ustaz Mutawwif (contoh)', peranan: 'Mutawwif' }, masa: j(25), dibaca: false, keluarga: false },
      { id: 'd2', tajuk: 'Selamat tiba di Madinah', teks: 'Alhamdulillah, kumpulan selamat tiba di Madinah.', fasa: 'madinah', tahap: 'biasa', oleh: { nama: 'Ustaz Mutawwif (contoh)', peranan: 'Mutawwif' }, masa: j(60 * 20), dibaca: true, keluarga: true },
      { id: 'd3', tajuk: 'Taklimat', teks: 'Taklimat kumpulan malam ini selepas solat Isyak di lobi hotel.', tahap: 'biasa', oleh: { nama: 'HQ Juara', peranan: 'HQ Juara' }, masa: j(60 * 22), dibaca: true }
    ], belum: 1, umrah: 1, keluarga: [{ t: 'demo', label: 'Isteri', buka: 4, dicipta: j(60 * 70), tamat: tambahHariTr(b, 15) }],
    sijil: { no: 'JT-DEMO-1A2B3C', nama: ['Ahmad Bin Ali', 'Siti Binti Ahmad'], umrah: 3, hari: 12, ejen: '' }, notif: true, demo: true };
}
const tambahHariTr = (t, n) => new Date(Date.parse(t + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
let trMuatMasa = 0;
async function muatTrip(paksa) {
  if (S.demo) { S.trip = S.trip && S.trip.demo ? S.trip : trDemo(); return; }
  if (!S.user || !JT.apiJuara || S.tripMuat) return;
  if (!paksa && S.trip && Date.now() - trMuatMasa < 60e3) return;
  S.tripMuat = true;
  try {
    S.trip = await trApi('/trip/saya?n=' + (pushAktif() ? '1' : '0')); S.tripRalat = '';
    trMuatMasa = Date.now(); luarSimpan('trip', S.trip);
  } catch (e) {
    const c = tiadaTalian(e) && luarBaca('trip');
    if (c) S.trip = c.d; else { S.trip = S.trip || { trip: null }; S.tripRalat = tiadaTalian(e) ? 'Tiada internet. Pengumuman terakhir dipapar.' : e.message; }
  }
  S.tripMuat = false;
  render(false);
  trSemakPenting();
}
const trAda = () => S.trip && S.trip.trip;

/* Kad di halaman Utama: pengumuman terkini kekal paling atas sepanjang trip */
function kadTrip() {
  if (!S.demo && (!S.user || !JT.apiJuara)) return '';
  if (S.demo && !(S.trip && S.trip.demo)) S.trip = trDemo();
  if (S.trip == null) { muatTrip(); return ''; }
  if (!trAda()) return '';
  const { trip: t, mesej = [], belum = 0, sijil } = S.trip;
  const akhir = mesej[0];
  const status = t.sedang ? (t.fasaLabel || 'Dalam perjalanan') : t.berlepas > hariIni() ? `Berlepas ${hariLagi(t.berlepas)} hari lagi` : 'Selamat pulang';
  const notifTiada = !S.demo && pushSokong() && !pushAktif();
  return `<section class="kad tr-kad${t.sedang ? ' tr-sedang' : ''}">
    <div class="tr-kad-atas"><span class="tr-label">${ic('bas')} Kumpulan ${esc(t.kod || '')}</span><span class="tr-status">${esc(status)}</span></div>
    ${akhir ? `<a class="tr-akhir${!akhir.dibaca ? ' belum' : ''}${akhir.tahap === 'penting' ? ' penting' : ''}" href="#/trip">
      <span class="tr-akhir-kepala"><b>${esc(akhir.tajuk || 'Pengumuman kumpulan')}</b><span class="kecil">${esc(new Date(akhir.masa).toDateString() === new Date().toDateString() ? trJam(akhir.masa) : fTkh(new Date(Date.parse(akhir.masa) + 8 * 3600e3).toISOString().slice(0, 10)))}</span></span>
      <span class="tr-akhir-teks">${esc(akhir.teks)}</span>
      <span class="kecil redup">${esc(akhir.oleh ? akhir.oleh.nama : '')}${belum ? ` · <b class="tr-belum">${belum} belum dibaca</b>` : ''}</span></a>`
      : `<p class="redup kecil" style="margin:0">Pengumuman daripada mutawwif akan dipapar di sini sepanjang perjalanan.</p>`}
    ${notifTiada ? `<button class="tr-amaran" type="button" data-aksi="tr-notif">${ic('loceng')}<span><b>Hidupkan notifikasi</b><br>Supaya telefon berbunyi bila mutawwif hantar pengumuman.</span></button>` : ''}
    <div class="tr-pintas">
      <a href="#/trip">${ic('loceng')}<span>Mesej</span></a>
      <a href="#/trip/umrah">${ic('ihram')}<span>Mod umrah</span></a>
      <a href="#/trip/bantuan">${ic('bantuan')}<span>Bantuan</span></a>
      ${TR_KELUARGA ? `<a href="#/trip/keluarga">${ic('kongsi')}<span>Keluarga</span></a>` : ''}
      ${sijil ? `<a href="#/trip/sijil">${ic('bintang')}<span>Sijil</span></a>` : ''}
    </div>
  </section>`;
}

function vTripLaluan(args) {
  if (!S.demo && !S.user) return kosong('IL-07', 'Kumpulan', 'Log masuk dahulu', 'Pengumuman kumpulan dan mod umrah untuk jemaah yang log masuk.', `<a class="btn" href="#/masuk">Log masuk</a>`);
  if (S.demo && !(S.trip && S.trip.demo)) S.trip = trDemo();
  if (S.trip == null) { muatTrip(); return rangka(1, 120) + rangka(3, 90); }
  if (!trAda()) return kosong('IL-07', 'Kumpulan', 'Tiada kumpulan aktif', 'Kumpulan anda akan muncul di sini 3 minggu sebelum berlepas, selepas tempahan anda ada dalam sistem Juara.', `<a class="btn garis" href="#/saya">Kembali ke Utama</a>`);
  const sub = args[0] || '';
  if (sub === 'umrah') return vTrUmrah();
  if (sub === 'bantuan') return vTrBantuan();
  if (sub === 'keluarga' && TR_KELUARGA) return vTrKeluarga();
  if (sub === 'sijil') return vTrSijil();
  return vTrPengumuman();
}

function trBlokDoa(d) {
  return `<div class="tr-doa"><p class="tr-ar" lang="ar" dir="rtl">${esc(d.ar)}</p><p class="tr-rumi">${esc(d.rumi)}</p><p class="kecil">${esc(d.makna)}</p>${d.nota ? `<p class="kecil redup">${esc(d.nota)}</p>` : ''}</div>`;
}
function trMesejKad(m) {
  return `<article class="tr-mesej${m.tahap === 'penting' ? ' penting' : ''}${!m.dibaca ? ' belum' : ''}" id="tr-m-${esc(m.id)}">
    <div class="tr-mesej-kepala"><b>${esc(m.tajuk || 'Pengumuman kumpulan')}</b><span class="kecil redup">${esc(trJam(m.masa))}</span></div>
    ${m.tahap === 'penting' ? '<span class="tr-tag">Penting</span>' : ''}${m.keluarga && TR_KELUARGA ? '<span class="tr-tag lembut">Dikongsi dengan keluarga</span>' : ''}
    <p class="tr-mesej-teks">${esc(m.teks).replace(/\n/g, '<br>')}</p>
    ${m.gambar ? `<img class="tr-gambar" src="${esc(apiUrl(m.gambar))}" alt="Gambar pengumuman" loading="lazy">` : ''}
    ${m.lokasi ? (/^https:\/\//.test(m.lokasi) ? `<a class="btn garis kecil" href="${esc(m.lokasi)}" target="_blank" rel="noopener">${ic('pin')} Buka lokasi berkumpul</a>` : `<p class="kecil">${ic('pin')} ${esc(m.lokasi)}</p>`) : ''}
    <div class="baris kecil redup"><span>${esc(m.oleh ? m.oleh.nama + ' · ' + m.oleh.peranan : '')}</span>${m.tahap === 'penting' && !m.dibaca ? `<button class="btn kecil" type="button" data-aksi="tr-faham" data-nilai="${esc(m.id)}">Faham</button>` : m.tahap === 'penting' ? `<span>${ic('betul')} Anda sudah tandakan faham</span>` : ''}</div>
  </article>`;
}
function vTrPengumuman() {
  const { trip: t, mesej = [] } = S.trip;
  // Pengumuman biasa ditanda dibaca bila halaman ini dibuka. Penting perlu tekan "Faham".
  const biasa = mesej.filter(m => !m.dibaca && m.tahap !== 'penting').map(m => m.id);
  if (biasa.length) setTimeout(() => trTandaBaca(biasa), 600);
  const hari = [];
  for (const m of mesej) { const h = trHari(m.masa); const x = hari.find(y => y[0] === h); x ? x[1].push(m) : hari.push([h, [m]]); }
  return `<div class="stack" style="gap:6px"><h1>Pengumuman kumpulan</h1><p class="redup">${esc(t.kod)} · ${esc(t.pakej)}<br>${esc(trSelang(t.berlepas, t.pulang))}</p></div>
  ${S.tripRalat ? `<p class="kecil redup">${esc(S.tripRalat)}</p>` : ''}
  <div class="tr-info kad pad">
    ${(t.mutawwif || []).length ? t.mutawwif.map(m => `<div class="baris"><span><span class="kecil redup">Mutawwif</span><br><b>${esc(m.nama)}</b></span>${m.tel ? `<span class="tr-hubung"><a class="pil" href="tel:${esc(m.tel)}" aria-label="Telefon ${esc(m.nama)}">${ic('telefon')}</a><a class="pil" href="${esc(trWa(m.tel))}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(m.nama)}">${ic('emel')}</a></span>` : ''}</div>`).join('') : '<p class="kecil redup" style="margin:0">Nama mutawwif akan dipapar bila HQ Juara melantik mutawwif untuk kumpulan anda.</p>'}
    ${t.hotelMakkah || t.hotelMadinah ? `<p class="kecil" style="margin:8px 0 0">${t.hotelMadinah ? `${ic('katil')} Madinah: ${esc(t.hotelMadinah)}<br>` : ''}${t.hotelMakkah ? `${ic('katil')} Makkah: ${esc(t.hotelMakkah)}` : ''}</p>` : ''}
  </div>
  <div class="tr-pintas tr-pintas-penuh"><a href="#/trip/umrah">${ic('ihram')}<span>Mod umrah</span></a><a href="#/trip/bantuan">${ic('bantuan')}<span>Bantuan</span></a>${TR_KELUARGA ? `<a href="#/trip/keluarga">${ic('kongsi')}<span>Keluarga</span></a>` : ''}${S.trip.sijil ? `<a href="#/trip/sijil">${ic('bintang')}<span>Sijil</span></a>` : ''}</div>
  ${mesej.length ? hari.map(([h, L]) => `<section class="stack" style="gap:10px"><h2 class="tr-hari">${esc(h)}</h2>${L.map(trMesejKad).join('')}</section>`).join('') : `<div class="kad pad"><p class="redup" style="margin:0">Belum ada pengumuman. Bila mutawwif hantar pengumuman, telefon anda akan berbunyi dan mesej dipapar di sini.</p></div>`}
  ${!S.demo && pushSokong() && !pushAktif() ? `<button class="btn" type="button" data-aksi="tr-notif">${ic('loceng')} Hidupkan notifikasi</button>` : ''}`;
}
async function trTandaBaca(ids) {
  if (!ids.length || !S.trip) return;
  for (const m of S.trip.mesej || []) if (ids.includes(m.id)) m.dibaca = true;
  S.trip.belum = (S.trip.mesej || []).filter(m => !m.dibaca).length;
  if (S.demo) return;
  try { await trApi('/trip/baca', { method: 'POST', body: JSON.stringify({ id: ids }) }); } catch (e) { /* dicuba semula bila halaman dibuka lagi */ }
}

/* Pengumuman penting: pop-up penuh skrin dengan bunyi sehingga jemaah tekan "Faham" */
function trBunyi() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = trBunyi.c = trBunyi.c || new A(); if (c.state === 'suspended') c.resume().catch(() => {});
    [0, 0.45, 0.9].forEach(d => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0.0001, c.currentTime + d); g.gain.exponentialRampToValueAtTime(0.4, c.currentTime + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d + 0.35); o.start(c.currentTime + d); o.stop(c.currentTime + d + 0.36); });
  } catch (e) { /* bunyi tidak disokong */ }
  try { navigator.vibrate && navigator.vibrate([300, 120, 300, 120, 300]); } catch (e) { /* tiada getaran */ }
}
function trSemakPenting() {
  if (!trAda() || document.getElementById('tr-popup')) return;
  const m = (S.trip.mesej || []).find(x => x.tahap === 'penting' && !x.dibaca);
  if (!m) return;
  const el = document.createElement('div');
  el.className = 'tr-popup'; el.id = 'tr-popup'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'tr-popup-tajuk');
  el.innerHTML = `<div class="tr-popup-isi"><span class="tr-popup-ikon">${ic('loceng')}</span><span class="tr-tag">Pengumuman penting</span><h2 id="tr-popup-tajuk">${esc(m.tajuk || 'Pengumuman kumpulan')}</h2><p>${esc(m.teks).replace(/\n/g, '<br>')}</p>${m.lokasi && /^https:\/\//.test(m.lokasi) ? `<a class="btn garis" href="${esc(m.lokasi)}" target="_blank" rel="noopener">${ic('pin')} Buka lokasi</a>` : ''}<p class="kecil redup">${esc(m.oleh ? m.oleh.nama : '')} · ${esc(trJam(m.masa))}</p><button class="btn besar" type="button" data-aksi="tr-faham" data-nilai="${esc(m.id)}">Faham</button></div>`;
  document.body.appendChild(el);
  trBunyi();
  setTimeout(() => { const b = el.querySelector('button'); if (b) b.focus(); }, 50);
}
// Bila notifikasi trip tiba semasa apps dibuka, atau apps kembali ke depan: muat semula pengumuman
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.jenis === 'trip') muatTrip(true); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.user && trAda()) muatTrip(); });
setInterval(() => { if (document.visibilityState === 'visible' && S.user && trAda() && S.trip.trip.sedang) muatTrip(); }, 180e3);

/* Mod umrah: langkah, pengira tawaf dan saie, doa (boleh dibuka tanpa internet) */
function trUmrahKeadaan() { const k = 'umrahMod:' + (trAda() ? S.trip.trip.departureId : ''); const v = store.get(k, null) || { langkah: 0, kira: {} }; return { k, v }; }
function vTrUmrah() {
  const { v } = trUmrahKeadaan(), L = TR_LANGKAH[v.langkah] || TR_LANGKAH[0], n = v.kira[L.k] || 0;
  const bil = S.trip.umrah || 0;
  return `<div class="stack" style="gap:6px"><h1>Mod umrah</h1><p class="redup">Ikut langkah satu per satu. Kiraan disimpan dalam telefon, jadi selamat walaupun tiada internet.${bil ? ` Anda sudah selesai ${bil} kali umrah dalam trip ini.` : ''}</p></div>
  <ol class="tr-langkah" aria-label="Langkah umrah">${TR_LANGKAH.map((x, i) => `<li class="${i < v.langkah ? 'siap' : i === v.langkah ? 'kini' : ''}"><button type="button" data-aksi="tr-langkah" data-nilai="${i}" aria-current="${i === v.langkah ? 'step' : 'false'}"><span>${i < v.langkah ? ic('betul') : i + 1}</span>${esc(x.t)}</button></li>`).join('')}</ol>
  <section class="kad pad tr-langkah-isi stack">
    <h2>${v.langkah + 1}. ${esc(L.t)}</h2>
    <p>${esc(L.huraian)}</p>
    ${L.kira ? `<div class="tr-pengira" aria-live="polite">
      <div class="tr-bulatan">${Array.from({ length: L.kira }, (_, i) => `<span class="${i < n ? 'on' : ''}">${i + 1}</span>`).join('')}</div>
      <p class="tr-kiraan"><b>${n}</b> / ${L.kira} ${L.unit}</p>
      ${n < L.kira ? `<button class="btn besar tr-tekan" type="button" data-aksi="tr-kira">Selesai ${L.unit} ke-${n + 1}</button>` : `<p class="tr-siap">${ic('betul')} ${esc(L.t)} selesai</p>`}
      ${n > 0 ? `<button class="btn garis kecil" type="button" data-aksi="tr-kira-undur">Tersalah tekan? Tolak satu</button>` : ''}
    </div>` : ''}
    ${L.doa.map(trBlokDoa).join('')}
    <div class="baris">${v.langkah > 0 ? '<button class="btn garis" type="button" data-aksi="tr-undur">Langkah sebelum</button>' : '<span></span>'}
      ${v.langkah < TR_LANGKAH.length - 1 ? `<button class="btn" type="button" data-aksi="tr-terus"${L.kira && n < L.kira ? ' disabled' : ''}>Langkah seterusnya</button>` : '<button class="btn" type="button" data-aksi="tr-umrah-siap">Umrah selesai</button>'}</div>
  </section>
  <p class="kecil redup">Ragu tentang bilangan pusingan atau hukum? Ambil bilangan yang paling sedikit yang anda yakin, dan tanya mutawwif anda.</p>`;
}

/* Bantuan semasa trip */
function vTrBantuan() {
  const t = S.trip.trip, nama = namaPenuh();
  const pesan = `Assalamualaikum Juara. Saya ${nama}, kumpulan ${t.kod} (berlepas ${fTkh(t.berlepas, 1)}). Saya perlukan bantuan: `;
  const s = S.trBantu || {};
  return `<div class="stack" style="gap:6px"><h1>Bantuan</h1><p class="redup">Pilih cara paling sesuai. Pasukan support Juara di Malaysia dan mutawwif anda sedia membantu.</p></div>
  <div class="tr-bantu">
    <a class="kad pad" href="#/bantuan">${ic('bantuan')}<span><b>Tanya Pembantu Juara</b><br><span class="kecil redup">Jawapan segera tentang cara guna apps, dokumen dan panduan.</span></span></a>
    <a class="kad pad" href="${esc(wa(pesan))}" target="_blank" rel="noopener">${ic('emel')}<span><b>WhatsApp support Juara</b><br><span class="kecil redup">Mesej sudah diisi dengan nama dan kumpulan anda.</span></span></a>
    ${(t.mutawwif || []).filter(m => m.tel).map(m => `<a class="kad pad" href="tel:${esc(m.tel)}">${ic('telefon')}<span><b>Hubungi mutawwif</b><br><span class="kecil redup">${esc(m.nama)}</span></span></a>`).join('')}
  </div>
  <section class="kad pad stack">
    <h2>Laporkan masalah kepada HQ</h2>
    <p class="kecil redup">Contoh: masalah bilik, barang hilang, kesihatan atau layanan. HQ nampak laporan ini terus dalam Pusat Operasi dan akan hubungi anda.</p>
    ${s.siap ? `<p class="tr-siap">${ic('betul')} Laporan ${esc(s.siap)} diterima. HQ akan hubungi anda.</p>` : `
    <label class="medan"><span>Apa yang berlaku?</span><textarea class="input" id="tr-b-mesej" rows="4" maxlength="1500" placeholder="Terangkan ringkas, contoh: Penghawa dingin bilik 1203 rosak sejak semalam."></textarea></label>
    <label class="medan"><span>Nombor telefon untuk dihubungi</span><input class="input" id="tr-b-tel" inputmode="tel" maxlength="16" value="${esc((S.user && S.user.phoneNumber) || '')}"></label>
    <button class="btn" type="button" data-aksi="tr-lapor"${s.hantar ? ' disabled' : ''}>${s.hantar ? 'Menghantar...' : 'Hantar kepada HQ'}</button>`}
  </section>`;
}

/* Keluarga ikuti perjalanan */
const trPautanIkut = t => location.origin + location.pathname + '#/ikut/' + t;
function vTrKeluarga() {
  const t = S.trip.trip, L = S.trip.keluarga || [];
  return `<div class="stack" style="gap:6px"><h1>Keluarga ikuti perjalanan</h1><p class="redup">Kongsi pautan dengan keluarga di Malaysia. Mereka boleh buka terus di telefon tanpa pasang apps.</p></div>
  <div class="kad pad stack tr-terang">
    <p style="margin:0"><b>Apa keluarga nampak</b></p>
    <ul class="kecil" style="margin:0;padding-left:18px"><li>Status kumpulan, contohnya "Selamat tiba di Makkah"</li><li>Gambar dan pengumuman yang mutawwif tanda untuk keluarga</li><li>Notifikasi setiap kali ada kemas kini, jika mereka benarkan</li></ul>
    <p class="kecil redup" style="margin:0">Keluarga tidak nampak lokasi anda, pengumuman dalaman kumpulan atau maklumat peribadi. Pautan tamat 7 hari selepas pulang, dan anda boleh batalkan bila-bila masa.</p>
  </div>
  ${L.length ? `<section class="stack" style="gap:8px"><h2>Pautan anda (${L.length}/5)</h2>${L.map(k => `<div class="kad pad baris tr-pautan"><span><b>${esc(k.label || 'Keluarga')}</b><br><span class="kecil redup">Dibuka ${k.buka || 0} kali · tamat ${esc(fTkh(k.tamat, 1))}</span></span><span class="tr-hubung"><button class="pil" type="button" data-aksi="tr-k-kongsi" data-nilai="${esc(k.t)}" aria-label="Kongsi semula">${ic('kongsi')}</button><button class="pil" type="button" data-aksi="tr-k-batal" data-nilai="${esc(k.t)}" aria-label="Batalkan pautan">${ic('tutup')}</button></span></div>`).join('')}</section>` : ''}
  ${L.length < 5 ? `<section class="kad pad stack"><h2>Buat pautan baru</h2>
    <label class="medan"><span>Untuk siapa? (pilihan)</span><input class="input" id="tr-k-label" maxlength="40" placeholder="Contoh: Isteri, Anak-anak, Keluarga Kampung"></label>
    <button class="btn" type="button" data-aksi="tr-k-cipta">${ic('kongsi')} Buat dan kongsi melalui WhatsApp</button></section>` : ''}`;
}
async function trKongsiIkut(t) {
  const trip = S.trip.trip, url = trPautanIkut(t);
  const teks = `Ikuti perjalanan umrah saya bersama Juara Travel (${trSelang(trip.berlepas, trip.pulang)}). Buka pautan ini untuk lihat status kumpulan dan gambar dari Tanah Suci:`;
  if (/Android|iPhone|iPad/i.test(navigator.userAgent)) window.open('https://wa.me/?text=' + encodeURIComponent(teks + '\n' + url), '_blank', 'noopener');
  else kongsi('Ikuti perjalanan umrah', teks, url);
}

/* ===== Sijil dan gambar kenangan ===== */
function trSijilKeadaan() {
  const s = S.trip.sijil, k = S.trS = S.trS || { tab: 'sijil', nama: 0, reka: 'strava', saiz: 'feed', qr: true, foto: null };
  if (k.nama >= (s.nama || []).length) k.nama = 0;
  return { s, k };
}
function vTrSijil() {
  const t = S.trip.trip;
  if (!S.trip.sijil) return `<div class="stack" style="gap:6px"><h1>Sijil umrah</h1></div>${kosong('IL-07', 'Sijil', 'Sijil akan siap bila anda selamat pulang', `Sijil kenangan dijana sebaik sahaja mutawwif tanda kumpulan selamat tiba di KLIA, atau sehari selepas tarikh pulang (${fTkh(t.pulang, 1)}). Anda akan terima notifikasi.`, `<a class="btn garis" href="#/trip">Kembali</a>`)}`;
  const { s, k } = trSijilKeadaan();
  setTimeout(trLukis, 0);
  return `<div class="stack" style="gap:6px"><h1>${k.tab === 'sijil' ? 'Sijil kenangan umrah' : 'Gambar kenangan'}</h1><p class="redup">Alhamdulillah, selamat pulang. Simpan sijil atau buat gambar kenangan untuk dikongsi dengan keluarga dan rakan.</p></div>
  <div class="cips" role="tablist">${[['sijil', 'Sijil'], ['gambar', 'Gambar kenangan']].map(([x, n]) => `<button type="button" class="cip" role="tab" aria-pressed="${k.tab === x}" data-aksi="tr-s-set" data-k="tab" data-nilai="${x}">${n}</button>`).join('')}</div>
  ${(s.nama || []).length > 1 ? `<label class="medan"><span>Nama pada ${k.tab === 'sijil' ? 'sijil' : 'gambar'}</span><select class="input" data-trs="nama">${s.nama.map((n, i) => `<option value="${i}"${i === k.nama ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''}
  ${k.tab === 'gambar' ? `
    <label class="btn garis">${ic('kamera')} ${k.foto ? 'Tukar gambar' : 'Pilih gambar anda'}<input type="file" accept="image/*" data-trs="foto" hidden></label>
    <div class="cips" role="group" aria-label="Reka bentuk">${TR_REKA.map(([x, n]) => `<button type="button" class="cip" aria-pressed="${k.reka === x}" data-aksi="tr-s-set" data-k="reka" data-nilai="${x}">${n}</button>`).join('')}</div>
    <div class="cips" role="group" aria-label="Saiz">${[['feed', 'Feed 4:5'], ['story', 'Story 9:16']].map(([x, n]) => `<button type="button" class="cip" aria-pressed="${k.saiz === x}" data-aksi="tr-s-set" data-k="saiz" data-nilai="${x}">${n}</button>`).join('')}</div>
    <label class="pilih-setuju"><input type="checkbox" data-trs="qr"${k.qr ? ' checked' : ''}><span class="kecil">Sertakan kod QR kecil ke apps MyJuara</span></label>` : ''}
  <div class="tr-kanvas-bungkus"><canvas id="tr-kanvas" aria-label="${k.tab === 'sijil' ? 'Sijil umrah' : 'Gambar kenangan'}"></canvas></div>
  <div class="tr-kongsi-butang">
    <button class="btn" type="button" data-aksi="tr-s-kongsi">${ic('kongsi')} Kongsi</button>
    <button class="btn garis" type="button" data-aksi="tr-s-simpan">Simpan ke telefon</button>
  </div>
  <p class="kecil redup">No sijil ${esc(s.no)}. Sijil kenangan ini dikeluarkan oleh Juara Travel &amp; Tours sebagai rekod perjalanan anda.</p>`;
}
let trLukisNo = 0;
async function trLukis() {
  const cv = $('tr-kanvas'); if (!cv || !S.trip || !S.trip.sijil) return;
  const no = ++trLukisNo, { s, k } = trSijilKeadaan(), t = S.trip.trip;
  const W = 1080, H = k.tab === 'gambar' && k.saiz === 'story' ? 1920 : 1350;
  cv.width = W; cv.height = H;
  try { await document.fonts.load('700 60px Poppins'); await document.fonts.load('500 30px Poppins'); } catch (e) { /* font sistem */ }
  const [logo, foto] = await Promise.all([stMuatImej('logo-juara.png').catch(() => null), k.tab === 'gambar' && k.foto ? stMuatImej(k.foto).catch(() => null) : null]);
  await muatQr().catch(() => null);
  if (no !== trLukisNo) return;
  const c = cv.getContext('2d'), MERAH = '#C8151B', EMAS = '#B88A3B', KRIM = '#FBF6EE', GELAP = '#1C1917';
  const F = (b, z) => `${b} ${z}px Poppins, system-ui, sans-serif`;
  const nama = (s.nama || [])[k.nama] || namaPenuh();
  const kota = [t.hotelMadinah, t.hotelMakkah].filter(Boolean).length || 2;
  const stat = [[s.hari, 'Hari'], [s.umrah, 'Umrah'], [kota, 'Kota suci']].filter(x => x[0] > 0);
  const tengah = (teks, y) => { c.fillText(teks, (W - c.measureText(teks).width) / 2, y); };
  const pautan = location.origin + location.pathname + '?' + new URLSearchParams({ ...(s.ejen ? { ejen: s.ejen } : {}), utm_source: 'sijil', utm_medium: 'jemaah' }).toString() + '#/pakej';
  const qr = (x, y, z, latar = '#fff') => {
    if (typeof qrcode !== 'function') return;
    const q = qrcode(0, 'M'); q.addData(pautan); q.make();
    const n = q.getModuleCount(), sel = Math.floor(z / n), qs = sel * n;
    c.fillStyle = latar; stBulat(c, x - 12, y - 12, qs + 24, qs + 24, 14); c.fill();
    c.fillStyle = '#000'; for (let r = 0; r < n; r++) for (let j = 0; j < n; j++) if (q.isDark(r, j)) c.fillRect(x + j * sel, y + r * sel, sel, sel);
    return qs;
  };
  if (k.tab === 'sijil') {
    c.fillStyle = KRIM; c.fillRect(0, 0, W, H);
    c.strokeStyle = MERAH; c.lineWidth = 10; c.strokeRect(36, 36, W - 72, H - 72);
    c.strokeStyle = EMAS; c.lineWidth = 3; c.strokeRect(62, 62, W - 124, H - 124);
    if (logo) { const lh = 92, lw = logo.width * lh / logo.height; c.drawImage(logo, (W - lw) / 2, 120, lw, lh); }
    c.fillStyle = MERAH; c.font = F(700, 66); tengah('Sijil Kenangan Umrah', 320);
    c.fillStyle = '#57534E'; c.font = F(500, 30); tengah('Dengan penuh kesyukuran, Juara Travel & Tours', 410); tengah('merakamkan bahawa', 455);
    c.fillStyle = GELAP; c.font = F(700, 60); const bn = stBalut(c, nama, W - 220).slice(0, 2); bn.forEach((b, i) => tengah(b, 560 + i * 72));
    let y = 560 + bn.length * 72 + 30;
    c.fillStyle = '#57534E'; c.font = F(500, 32); tengah('telah selamat menunaikan ibadah umrah', y);
    y += 70; c.fillStyle = EMAS; c.fillRect(W / 2 - 80, y - 20, 160, 3);
    c.font = F(600, 30); c.fillStyle = GELAP; const bp = stBalut(c, t.pakej || '', W - 260).slice(0, 2); bp.forEach((b, i) => tengah(b, y + 50 + i * 42));
    y += 50 + bp.length * 42 + 20;
    c.font = F(500, 30); c.fillStyle = '#57534E'; tengah(trSelang(t.berlepas, t.pulang) + (s.hari ? ` · ${s.hari} hari` : ''), y);
    if (s.umrah) { y += 48; tengah(`${s.umrah} kali umrah ditunaikan`, y); }
    if ((t.mutawwif || []).length) { y += 48; tengah('Mutawwif: ' + t.mutawwif.map(m => m.nama).join(', ').slice(0, 60), y); }
    c.fillStyle = MERAH; c.font = F(600, 34); tengah('Semoga umrah anda mabrur dan diterima Allah.', H - 250);
    c.fillStyle = '#78716C'; c.font = F(500, 24); c.fillText('No sijil ' + s.no, 110, H - 140); c.fillText('Menuju Mabrur · MyJuara', 110, H - 104);
    qr(W - 110 - 120, H - 230, 120, KRIM);
    return;
  }
  // Gambar kenangan gaya statistik
  c.fillStyle = '#2A1214'; c.fillRect(0, 0, W, H);
  const stTulis = (x0, y0, warna, lembut, besar = 96) => {
    const lebar = (W - 2 * x0) / stat.length;
    stat.forEach(([n, l], i) => { const x = x0 + i * lebar; c.fillStyle = warna; c.font = F(700, besar); c.fillText(String(n), x, y0); c.fillStyle = lembut; c.font = F(500, 30); c.fillText(l, x + 4, y0 + 46); });
  };
  const pilLogo = (x, y) => { if (!logo) return; const lh = 56, lw = logo.width * lh / logo.height; c.fillStyle = '#fff'; stBulat(c, x, y, lw + 36, lh + 22, 18); c.fill(); c.drawImage(logo, x + 18, y + 11, lw, lh); };
  const bulanTahun = (() => { const d = new Date(t.berlepas + 'T00:00:00Z'); return d.toLocaleDateString('ms-MY', { month: 'long', year: 'numeric', timeZone: 'UTC' }); })();
  if (!foto) { c.fillStyle = 'rgba(255,255,255,.75)'; c.font = F(600, 40); tengah('Pilih gambar anda di atas', H / 2); }
  if (k.reka === 'strava' || k.reka === 'ringkas') {
    if (foto) stIsiCover(c, foto, 0, 0, W, H);
    if (k.reka === 'strava') {
      const g = c.createLinearGradient(0, H * 0.45, 0, H); g.addColorStop(0, 'rgba(10,6,6,0)'); g.addColorStop(0.55, 'rgba(10,6,6,.78)'); g.addColorStop(1, 'rgba(10,6,6,.92)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      pilLogo(56, 56);
      c.fillStyle = 'rgba(255,255,255,.85)'; c.font = F(600, 32); c.fillText('Umrah · ' + bulanTahun, 70, H - 430);
      c.fillStyle = '#fff'; c.font = F(700, 58); c.fillText(stBalut(c, nama, W - 140)[0], 70, H - 360);
      stTulis(70, H - 210, '#fff', 'rgba(255,255,255,.8)');
      c.fillStyle = 'rgba(255,255,255,.7)'; c.font = F(500, 26); c.fillText('Bersama Juara Travel', 70, H - 80);
      if (k.qr) qr(W - 70 - 110, H - 70 - 110, 110);
    } else {
      const kh = 230, ky = H - kh - 70;
      c.fillStyle = 'rgba(255,255,255,.93)'; stBulat(c, 50, ky, W - 100, kh, 30); c.fill();
      if (logo) { const lh = 50, lw = logo.width * lh / logo.height; c.drawImage(logo, 90, ky + 36, lw, lh); }
      c.fillStyle = GELAP; c.font = F(700, 42); c.fillText(stBalut(c, nama, W - 420)[0], 90, ky + 140);
      c.fillStyle = '#57534E'; c.font = F(500, 28); c.fillText(stat.map(([n, l]) => n + ' ' + l.toLowerCase()).join(' · '), 90, ky + 188);
      if (k.qr) qr(W - 90 - 140, ky + (kh - 140) / 2, 140);
    }
  } else if (k.reka === 'merah') {
    const fh = H * (k.saiz === 'story' ? 0.6 : 0.56);
    c.fillStyle = MERAH; c.fillRect(0, 0, W, H);
    if (foto) stIsiCover(c, foto, 0, 0, W, fh);
    c.fillStyle = MERAH; c.beginPath(); c.moveTo(0, fh - 60); c.quadraticCurveTo(W / 2, fh + 40, W, fh - 60); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    pilLogo(56, 56);
    let y = fh + 90;
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = F(600, 32); c.fillText('Alhamdulillah, umrah selesai', 70, y);
    c.fillStyle = '#fff'; c.font = F(700, 58); c.fillText(stBalut(c, nama, W - 140)[0], 70, y + 72);
    stTulis(70, y + 210, '#fff', 'rgba(255,255,255,.85)', 88);
    if (k.qr) qr(W - 70 - 110, H - 70 - 110, 110);
  } else {
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    const fy = 60, fh = H - 60 - (k.saiz === 'story' ? 520 : 420);
    c.fillStyle = '#E7E2DA'; c.fillRect(60, fy, W - 120, fh); if (foto) stIsiCover(c, foto, 60, fy, W - 120, fh);
    let y = fy + fh + 90;
    c.fillStyle = MERAH; c.font = F(600, 30); c.fillText('Umrah · ' + bulanTahun, 70, y);
    c.fillStyle = GELAP; c.font = F(700, 52); c.fillText(stBalut(c, nama, W - 140)[0], 70, y + 66);
    stTulis(70, y + 190, GELAP, '#78716C', 80);
    if (logo) { const lh = 46, lw = logo.width * lh / logo.height; c.drawImage(logo, 70, H - 90, lw, lh); }
    if (k.qr) qr(W - 70 - 100, H - 60 - 100, 100);
  }
}
async function trSijilFail() {
  const cv = $('tr-kanvas'); if (!cv) return null;
  const b = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.92));
  return b ? new File([b], (S.trS.tab === 'sijil' ? 'sijil-umrah-juara' : 'kenangan-umrah-juara') + '.jpg', { type: 'image/jpeg' }) : null;
}
function trKiraKongsi() { if (!S.demo && trAda()) trApi('/trip/sijil/kongsi', { method: 'POST', body: JSON.stringify({ departureId: S.trip.trip.departureId }) }).catch(() => {}); }

/* ===== Keluarga: #/ikut/<token> ===== */
function vIkut(t) {
  if (!TR_KELUARGA) return kosong('IL-09', 'Ikuti perjalanan', 'Belum dibuka', 'Ciri ini akan dibuka tidak lama lagi. Untuk pertanyaan, hubungi Juara Travel.', '<a class="btn" href="#/pakej">Lihat pakej Juara</a>');
  const I = S.ikut = S.ikut && S.ikut.t === t ? S.ikut : { t, data: null };
  if (!I.data && !I.ralat && !I.muat) {
    I.muat = true;
    if (t === 'demo') { I.data = { jemaah: 'Ahmad', pakej: 'Umrah Eko-Klasik Ziarah Taif 12 Hari 10 Malam', berlepas: tambahHariTr(hariIni(), -3), pulang: tambahHariTr(hariIni(), 8), fasa: 'madinah', fasaLabel: 'Selamat tiba di Madinah', garis: [{ tajuk: 'Selamat tiba di Madinah', teks: 'Alhamdulillah, kumpulan selamat tiba di Madinah.', fasa: 'madinah', masa: new Date(Date.now() - 72e6).toISOString() }, { tajuk: 'Berlepas dari KLIA', teks: 'Kumpulan sudah berlepas dari KLIA. Doakan perjalanan kami selamat.', fasa: 'klia', masa: new Date(Date.now() - 2.6e8).toISOString() }] }; I.muat = false; }
    else fetch(apiUrl('/trip/ikut?t=' + encodeURIComponent(t))).then(r => r.json().then(j => ({ r, j }))).then(({ r, j }) => { if (r.ok) I.data = j.data; else I.ralat = j.ralat || 'Pautan tidak sah.'; })
      .catch(() => { I.ralat = 'Tiada internet. Cuba lagi.'; }).finally(() => { I.muat = false; render(false); });
  }
  if (I.ralat) return kosong('IL-07', 'Ikuti perjalanan', 'Pautan tidak dapat dibuka', esc(I.ralat), `<a class="btn" href="#/pakej">Lihat pakej umrah Juara</a>`);
  if (!I.data) return rangka(1, 140) + rangka(3, 80);
  const d = I.data, bolehNotif = t !== 'demo' && typeof pushSokong === 'function' && pushSokong();
  return `<section class="tr-ikut-kepala"><span class="tr-label">${ic('pesawat')} Ikuti perjalanan umrah</span><h1>${esc(d.jemaah)}</h1><p>${esc(d.pakej)}<br>${esc(trSelang(d.berlepas, d.pulang))}</p>
    <div class="tr-fasa-kini"><span class="kecil">Status terkini</span><b>${esc(d.fasaLabel || (d.berlepas > hariIni() ? 'Belum berlepas' : 'Dalam perjalanan'))}</b></div></section>
  ${bolehNotif ? (I.notif ? `<p class="tr-siap">${ic('betul')} Anda akan terima notifikasi bila ada kemas kini.</p>` : `<button class="btn" type="button" data-aksi="tr-ikut-notif">${ic('loceng')} Beritahu saya bila ada kemas kini</button>`) : ''}
  <section class="stack" style="gap:10px"><h2>Garis masa</h2>
  ${d.garis.length ? `<ol class="tr-garis">${d.garis.map(g => `<li><span class="tr-titik"></span><div class="kad pad"><b>${esc(g.tajuk || 'Kemas kini')}</b><span class="kecil redup"> · ${esc(trMasa(g.masa))}</span><p style="margin:6px 0 0">${esc(g.teks).replace(/\n/g, '<br>')}</p>${g.gambar ? `<img class="tr-gambar" src="${esc(apiUrl(g.gambar))}" alt="Gambar kumpulan" loading="lazy">` : ''}</div></li>`).join('')}</ol>` : '<p class="redup">Belum ada kemas kini. Mutawwif akan kongsi status kumpulan di sini.</p>'}
  </section>
  <a class="kad pad tr-cta" href="?utm_source=keluarga&utm_medium=ikut#/pakej"><b>Rancang umrah bersama keluarga</b><span class="kecil redup">Lihat pakej dan seat terkini Juara Travel</span>${ic('kanan')}</a>`;
}

/* ===== Panel mutawwif: #/kumpulan ===== */
function trDemoKumpulan() {
  const b = hariIni();
  return { peranan: 'mutawwif', nama: 'Ustaz Mutawwif (contoh)', kumpulan: [{ departureId: 'demo', kod: 'SV08DEC26', pakej: 'Umrah Eko-Klasik Ziarah Taif 12 Hari 10 Malam', berlepas: tambahHariTr(b, -3), pulang: tambahHariTr(b, 8), isi: 42, ahliApps: 2, fasa: 'madinah', fasaLabel: 'Selamat tiba di Madinah', sedang: true, mutawwif: ['Ustaz Mutawwif (contoh)'] }],
    templat: { bas: 'Bas bertolak dalam 30 minit. Sila turun ke lobi sekarang dan bawa kad nama Juara.', lobi: 'Sila berkumpul di lobi hotel sekarang.', taklimat: 'Taklimat kumpulan malam ini selepas solat Isyak di lobi hotel.', jadual: 'Jadual esok:\n', ziarah: 'Program ziarah esok. Sila bersedia di lobi pada masa yang ditetapkan.', lain: '' },
    fasa: [['klia', 'Berlepas dari KLIA'], ['madinah', 'Selamat tiba di Madinah'], ['makkah', 'Selamat tiba di Makkah'], ['umrah1', 'Selesai umrah pertama'], ['ziarah', 'Ziarah bersama kumpulan'], ['pulang', 'Berlepas pulang'], ['tiba', 'Selamat tiba di KLIA']].map(([k, label]) => ({ k, label, teks: label + '.' })), demo: true };
}
async function muatTk() {
  const K = S.tk = S.tk || {};
  if (S.demo) { K.senarai = trDemoKumpulan(); return; }
  if (K.muat) return; K.muat = true;
  try { K.senarai = await trApi('/trip/kumpulan-saya'); K.ralat = ''; } catch (e) { K.ralat = e.message; }
  K.muat = false; render(false);
}
async function muatTkButiran(dep, paksa) {
  const K = S.tk = S.tk || {}; K.butiran = K.butiran || {};
  if (S.demo) { K.butiran[dep] = { kumpulan: { ...trDemoKumpulan().kumpulan[0], sijil: false, hotelMakkah: '', hotelMadinah: '' }, ahli: [{ uid: 'a', nama: 'Aminah Binti Yusof', tel: '0123456789', notif: false, airis: true, umrah: 0, namaLain: [] }, { uid: 'b', nama: 'Ahmad Bin Ali', tel: '0139876543', notif: true, airis: true, umrah: 1, namaLain: ['Siti Binti Ahmad'] }], mesej: trDemo().mesej.map(m => ({ ...m, status: 'dihantar', bilSasaran: 31, bilBaca: m.tahap === 'penting' ? 27 : 30, belum: m.tahap === 'penting' ? [{ uid: 'a', nama: 'Aminah Binti Yusof', tel: '0123456789' }] : undefined })) }; return; }
  if (K.butiranMuat === dep || (K.butiran[dep] && !paksa)) return;
  K.butiranMuat = dep;
  try { K.butiran[dep] = await trApi('/trip/kumpulan?d=' + encodeURIComponent(dep)); K.butiranRalat = ''; } catch (e) { K.butiranRalat = e.message; }
  K.butiranMuat = null; render(false);
}
function vKumpulanLaluan(args) {
  if (!S.demo && !S.user) return kosong('IL-09', 'Panel mutawwif', 'Log masuk diperlukan', 'Log masuk dengan nombor telefon atau emel yang sama seperti dalam sistem Juara (Airis).', `<a class="btn" href="#/masuk">Log masuk</a>`);
  const K = S.tk = S.tk || {};
  if (S.demo && !K.senarai) K.senarai = trDemoKumpulan();
  if (!K.senarai && !K.ralat) { muatTk(); return rangka(1, 60) + rangka(3, 120); }
  if (K.ralat) return kosong('IL-09', 'Panel mutawwif', 'Tiada akses', esc(K.ralat) + '<br><br>Jika anda mutawwif Juara, log masuk dengan nombor telefon yang sama seperti dalam Airis, dan minta HQ lantik anda ke kumpulan.', `<a class="btn garis" href="#/saya">Kembali</a>`);
  if (args[0] === 'hantar') return vTkHantar(args[1]);
  if (args[0]) return vTkButiran(args[0]);
  const L = K.senarai.kumpulan;
  return `<div class="stack" style="gap:6px"><h1>${K.senarai.peranan === 'staf' ? 'Kumpulan trip' : 'Panel mutawwif'}</h1><p class="redup">${esc(K.senarai.nama)}. ${K.senarai.peranan === 'staf' ? 'Semua kumpulan yang berlepas dalam 30 hari atau masih dalam perjalanan.' : 'Kumpulan yang HQ lantik untuk anda. Senarai jemaah disegerak dengan Airis.'}</p></div>
  ${L.length ? `<a class="btn besar" href="#/kumpulan/hantar">${ic('loceng')} Hantar pengumuman</a>` : ''}
  ${L.length ? L.map(k => `<a class="kad pad tr-kump" href="#/kumpulan/${esc(k.departureId)}">
    <span class="baris"><b>${esc(k.kod)}</b><span class="tr-status${k.sedang ? ' on' : ''}">${k.sedang ? esc(k.fasaLabel || 'Dalam perjalanan') : k.berlepas > hariIni() ? 'Berlepas ' + esc(fTkh(k.berlepas)) : 'Sudah pulang'}</span></span>
    <span class="kecil">${esc(k.pakej)}</span><span class="kecil redup">${esc(trSelang(k.berlepas, k.pulang))}</span>
    <span class="tr-angka"><span><b>${k.isi}</b> dalam Airis</span><span><b>${k.ahliApps}</b> ada apps</span>${k.mutawwif.length ? `<span>${esc(k.mutawwif.join(', '))}</span>` : '<span class="tr-merah">Belum ada mutawwif</span>'}</span></a>`).join('')
    : '<div class="kad pad"><p class="redup" style="margin:0">Belum ada kumpulan untuk anda. HQ Juara akan lantik anda ke kumpulan melalui Pusat Operasi, dan anda akan terima notifikasi.</p></div>'}`;
}
function vTkButiran(dep) {
  const K = S.tk;
  if (S.demo && !(K.butiran && K.butiran[dep])) muatTkButiran(dep);
  const B = K.butiran && K.butiran[dep];
  if (!B) { muatTkButiran(dep); return K.butiranRalat ? kosong('IL-09', 'Kumpulan', 'Tidak dapat dibuka', esc(K.butiranRalat), '<a class="btn garis" href="#/kumpulan">Kembali</a>') : rangka(1, 80) + rangka(4, 70); }
  const k = B.kumpulan, tanpaNotif = B.ahli.filter(a => !a.notif).length;
  const fasa = (K.senarai && K.senarai.fasa) || [];
  return `<a class="kembali kecil" href="#/kumpulan">${ic('kembali')} Semua kumpulan</a>
  <div class="stack" style="gap:6px"><h1>${esc(k.kod)}</h1><p class="redup">${esc(k.pakej)}<br>${esc(trSelang(k.berlepas, k.pulang))}${k.fasaLabel ? ' · ' + esc(k.fasaLabel) : ''}</p></div>
  <div class="tr-statistik"><div><b>${k.isi}</b><span>Jemaah dalam Airis</span></div><div><b>${B.ahli.length}</b><span>Ada apps</span></div><div><b>${B.ahli.length - tanpaNotif}</b><span>Notifikasi aktif</span></div></div>
  ${k.isi > B.ahli.length ? `<p class="kecil redup">${k.isi - B.ahli.length} jemaah dalam Airis belum ada apps. Minta mereka pasang apps MyJuara dan log masuk di KLIA, supaya mereka terima pengumuman.</p>` : ''}
  <a class="btn besar" href="#/kumpulan/hantar/${esc(dep)}">${ic('loceng')} Hantar pengumuman</a>
  <section class="stack" style="gap:8px"><h2>Status kumpulan${TR_KELUARGA ? ' (dikongsi dengan keluarga)' : ''}</h2><p class="kecil redup">Satu tekan: jemaah terima notifikasi${TR_KELUARGA ? ' dan garis masa keluarga dikemas kini' : ''}.${k.sijil ? ' Sijil umrah sudah dijana.' : ' "Selamat tiba di KLIA" juga menjana sijil umrah setiap jemaah.'}</p>
    <div class="tr-fasa">${fasa.map(f => `<button type="button" class="cip" aria-pressed="${k.fasa === f.k}" data-aksi="tk-fasa" data-dep="${esc(dep)}" data-nilai="${esc(f.k)}" data-label="${esc(f.label)}">${esc(f.label)}</button>`).join('')}</div></section>
  <section class="stack" style="gap:8px"><div class="baris"><h2>Pengumuman</h2><button class="btn garis kecil" type="button" data-aksi="tk-muat" data-nilai="${esc(dep)}">Muat semula</button></div>
    ${B.mesej.length ? B.mesej.map(m => `<div class="kad pad stack tr-mk${m.tahap === 'penting' ? ' penting' : ''}" style="gap:6px">
      <div class="baris"><b>${esc(m.tajuk)}</b><span class="kecil redup">${m.status === 'dijadual' ? 'Dijadual ' + esc(trMasa(m.hantarPada)) : esc(trMasa(m.masa))}</span></div>
      <p class="kecil" style="margin:0">${esc(m.teks).replace(/\n/g, '<br>')}</p>
      ${m.status === 'dijadual' ? `<button class="btn garis kecil" type="button" data-aksi="tk-batal-jadual" data-nilai="${esc(m.id)}" data-dep="${esc(dep)}">Batal jadual</button>` : m.status === 'dihantar' ? `<div class="tr-maju"><span style="width:${m.bilSasaran ? Math.round(m.bilBaca / m.bilSasaran * 100) : 0}%"></span></div><span class="kecil">${m.bilBaca}/${m.bilSasaran} sudah baca${m.tahap === 'penting' ? ' (tekan Faham)' : ''}</span>` : ''}
      ${m.belum && m.belum.length ? `<details><summary class="kecil"><b>${m.belum.length} belum baca</b></summary><ul class="tr-belum-senarai">${m.belum.map(a => `<li><span>${esc(a.nama)}</span>${a.tel ? `<span class="tr-hubung"><a class="pil" href="tel:${esc(a.tel)}" aria-label="Telefon ${esc(a.nama)}">${ic('telefon')}</a><a class="pil" href="${esc(trWa(a.tel))}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(a.nama)}">${ic('emel')}</a></span>` : ''}</li>`).join('')}</ul><button class="btn kecil" type="button" data-aksi="tk-ulang" data-nilai="${esc(m.id)}" data-dep="${esc(dep)}">Hantar semula kepada ${m.belum.length} orang</button></details>` : ''}
    </div>`).join('') : '<p class="redup">Belum ada pengumuman.</p>'}</section>
  <section class="stack" style="gap:8px"><h2>Jemaah ada apps (${B.ahli.length})</h2>${tanpaNotif ? `<p class="kecil tr-merah">${tanpaNotif} jemaah belum hidupkan notifikasi. Mereka tidak akan dengar bunyi pengumuman. Bantu mereka di KLIA atau di hotel.</p>` : ''}
    <ul class="tr-ahli">${B.ahli.map(a => `<li><span><b>${esc(a.nama)}</b>${a.namaLain.length ? `<br><span class="kecil redup">Bersama: ${esc(a.namaLain.join(', '))}</span>` : ''}<br><span class="kecil ${a.notif ? '' : 'tr-merah'}">${a.notif ? ic('loceng') + ' Notifikasi aktif' : 'Notifikasi belum aktif'}</span>${a.umrah ? `<span class="kecil redup"> · ${a.umrah} umrah</span>` : ''}</span>${a.tel ? `<span class="tr-hubung"><a class="pil" href="tel:${esc(a.tel)}" aria-label="Telefon">${ic('telefon')}</a><a class="pil" href="${esc(trWa(a.tel))}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('emel')}</a></span>` : ''}</li>`).join('')}</ul></section>`;
}
function tkBorang(dep) {
  const b = S.tk.b = S.tk.b || { kumpulan: [], jenis: 'bas', tahap: 'biasa', keluarga: false, teks: null, tajuk: '', lokasi: '', gambar: null, jadual: '' };
  if (dep && !b.kumpulan.length) b.kumpulan = [dep];
  if (b.teks == null) b.teks = (S.tk.senarai.templat || {})[b.jenis] || '';
  return b;
}
function vTkHantar(dep) {
  const L = S.tk.senarai.kumpulan, b = tkBorang(dep);
  if (!b.kumpulan.length && L.length === 1) b.kumpulan = [L[0].departureId];
  const pilih = L.filter(k => b.kumpulan.includes(k.departureId)), apps = pilih.reduce((s, k) => s + k.ahliApps, 0);
  return `<a class="kembali kecil" href="#/kumpulan${dep ? '/' + esc(dep) : ''}">${ic('kembali')} Kembali</a>
  <h1>Hantar pengumuman</h1>
  <section class="kad pad stack"><h2>1. Pilih kumpulan</h2>
    ${L.map(k => `<label class="pilih-setuju"><input type="checkbox" data-tk="kumpulan" value="${esc(k.departureId)}"${b.kumpulan.includes(k.departureId) ? ' checked' : ''}><span><b>${esc(k.kod)}</b> · ${esc(trSelang(k.berlepas, k.pulang))}<br><span class="kecil redup">${k.ahliApps} jemaah ada apps</span></span></label>`).join('')}</section>
  <section class="kad pad stack"><h2>2. Mesej</h2>
    <div class="cips" role="group" aria-label="Templat">${Object.keys(S.tk.senarai.templat || {}).map(x => `<button type="button" class="cip" aria-pressed="${b.jenis === x}" data-aksi="tk-jenis" data-nilai="${x}">${esc(TR_TEMPLAT_LABEL[x] || x)}</button>`).join('')}</div>
    <label class="medan"><span>Tajuk (pilihan)</span><input class="input" data-tk="tajuk" maxlength="80" value="${esc(b.tajuk)}" placeholder="${esc(TR_TEMPLAT_LABEL[b.jenis] && b.jenis !== 'lain' ? TR_TEMPLAT_LABEL[b.jenis] : 'Pengumuman kumpulan')}"></label>
    <label class="medan"><span>Mesej</span><textarea class="input" data-tk="teks" rows="5" maxlength="1000">${esc(b.teks)}</textarea></label>
    <label class="medan"><span>Lokasi berkumpul (pilihan)</span><input class="input" data-tk="lokasi" maxlength="300" value="${esc(b.lokasi)}" placeholder="Pautan Google Maps atau nama tempat, contoh Pintu 21 Masjid Nabawi"></label>
    <label class="btn garis kecil">${ic('kamera')} ${b.gambar ? 'Tukar gambar' : 'Tambah gambar (pilihan)'}<input type="file" accept="image/*" data-tk="gambar" hidden></label>
    ${b.gambar ? `<div class="tr-pratonton-gambar"><img src="${b.gambar}" alt="Gambar dipilih"><button class="pil" type="button" data-aksi="tk-gambar-buang" aria-label="Buang gambar">${ic('tutup')}</button></div>` : ''}
  </section>
  <section class="kad pad stack"><h2>3. Cara hantar</h2>
    <div class="tr-tahap">
      <label class="${b.tahap === 'biasa' ? 'on' : ''}"><input type="radio" name="tk-tahap" data-tk="tahap" value="biasa"${b.tahap === 'biasa' ? ' checked' : ''}><span><b>Biasa</b><br><span class="kecil redup">Notifikasi biasa</span></span></label>
      <label class="${b.tahap === 'penting' ? 'on' : ''}"><input type="radio" name="tk-tahap" data-tk="tahap" value="penting"${b.tahap === 'penting' ? ' checked' : ''}><span><b>Penting</b><br><span class="kecil redup">Berbunyi, pop-up penuh skrin, jemaah mesti tekan Faham</span></span></label>
    </div>
    ${TR_KELUARGA ? `<label class="pilih-setuju"><input type="checkbox" data-tk="keluarga"${b.keluarga ? ' checked' : ''}><span><b>Kongsi dengan keluarga</b><br><span class="kecil redup">Masuk ke garis masa "Ikuti perjalanan". Jangan tanda untuk arahan dalaman seperti bas lewat.</span></span></label>` : ''}
    <label class="medan"><span>Jadualkan (pilihan)</span><input class="input" type="datetime-local" data-tk="jadual" value="${esc(b.jadual)}"></label>
    <p class="kecil redup">Kosongkan untuk hantar sekarang. Masa ikut jam telefon anda.</p>
  </section>
  <div class="tr-ringkasan kad pad"><b>Ringkasan</b><span class="kecil">${pilih.length ? `${pilih.map(k => esc(k.kod)).join(', ')} · ${apps} jemaah ada apps` : 'Belum pilih kumpulan'} · ${b.tahap === 'penting' ? 'Penting' : 'Biasa'}${b.keluarga ? ' · dikongsi dengan keluarga' : ''}${b.jadual ? ' · dijadual ' + esc(trMasa(new Date(b.jadual).toISOString())) : ' · hantar sekarang'}</span></div>
  <button class="btn besar" type="button" data-aksi="tk-hantar"${S.tk.hantar ? ' disabled' : ''}>${S.tk.hantar ? 'Menghantar...' : (b.jadual ? 'Jadualkan pengumuman' : 'Hantar sekarang')}</button>`;
}

/* ===== Staf: Pusat Operasi Trip (Panel staf > Operasi trip) ===== */
async function muatOps() {
  const O = S.ops = S.ops || {};
  if (O.muat) return; O.muat = true;
  try { const [d, m] = await Promise.all([trApi('/admin/trip'), O.mw ? Promise.resolve(O.mw) : trApi('/admin/trip/mutawwif')]); O.data = d; O.mw = m; O.ralat = ''; } catch (e) { O.ralat = e.message; }
  O.muat = false; render(false);
}
function vAdminTrip() {
  const O = S.ops = S.ops || {};
  if (S.demo && !O.data) {
    const b = hariIni(), k = (id, kod, pakej, mula, hari, isi, apps, lain) => ({ departureId: id, kod, pakej, berlepas: tambahHariTr(b, mula), pulang: tambahHariTr(b, mula + hari - 1), sedang: mula <= 0 && mula + hari >= 0, isi, ahliApps: apps, notifAktif: Math.round(apps * .8), mesej: 0, dijadual: 0, keluarga: 0, keluargaBuka: 0, umrah: 0, kongsi: 0, mutawwif: [], pentingRendah: [], aduanBuka: [], sijil: false, ...lain });
    const K = [k('demo', 'SV08DEC26', 'Umrah Eko-Klasik Ziarah Taif 12 Hari 10 Malam', -3, 12, 42, 31, { fasaLabel: 'Selamat tiba di Madinah', mesej: 6, dijadual: 1, keluarga: 18, keluargaBuka: 64, umrah: 9, mutawwif: [{ kod: 'AG2350', nama: 'Ustaz Mutawwif (contoh)' }], pentingRendah: [{ tajuk: 'Bas ke Masjid Quba', baca: 19, sasaran: 31 }], aduanBuka: [{ no: 'A-1042', nama: 'Aminah (contoh)', mesej: 'Penghawa dingin bilik tidak sejuk', tel: '0123456789' }] }),
      k('demo2', 'SV21DEC26', 'Umrah Selesa 12 Hari 10 Malam', 10, 12, 30, 12, {}),
      k('demo3', 'MH25NOV26', 'Umrah Eko 10 Hari 8 Malam', -16, 10, 20, 15, { sijil: true, kongsi: 7, umrah: 31, mutawwif: [{ kod: 'AG2351', nama: 'Ustaz Kedua (contoh)' }] })];
    O.data = { kumpulan: K, dikemas: new Date().toISOString(), jumlah: { sedang: 1, akanDatang: 1, jemaahAiris: 92, ahliApps: 58, tiadaMutawwif: 1, aduanBuka: 1, pentingRendah: 1, keluargaBuka: 64, sijil: 1, kongsi: 7 } };
    O.mw = [{ kod: 'AG2350', nama: 'Ustaz Mutawwif (contoh)' }, { kod: 'AG2351', nama: 'Ustaz Kedua (contoh)' }];
  }
  if (!O.data && !O.ralat) { muatOps(); return rangka(1, 90) + rangka(4, 140); }
  if (O.ralat) return `<p class="redup">${esc(O.ralat)}</p><button class="btn garis kecil" type="button" data-aksi="to-muat">Cuba lagi</button>`;
  const { kumpulan: K, jumlah: J } = O.data;
  const tapis = O.tapis || 'semua';
  const L = K.filter(k => tapis === 'semua' || (tapis === 'sedang' && k.sedang) || (tapis === 'perhatian' && (k.aduanBuka.length || k.pentingRendah.length || (!k.mutawwif.length && k.berlepas <= hariIni14()))));
  const tile = (n, l, merah) => `<div class="${merah ? 'merah' : ''}"><b>${n}</b><span>${l}</span></div>`;
  return `<div class="baris" style="flex-wrap:wrap"><h2>Pusat Operasi Trip</h2><span class="kecil redup">Disegerak dengan Airis · ${esc(trMasa(O.data.dikemas))} <button class="btn garis kecil" type="button" data-aksi="to-muat">Muat semula</button></span></div>
  <div class="tr-statistik tr-ops-tile">${tile(J.sedang, 'Kumpulan di Tanah Suci')}${tile(J.akanDatang, 'Berlepas dalam 30 hari')}${tile(J.jemaahAiris, 'Jemaah dalam Airis')}${tile(J.ahliApps, 'Ada apps')}${tile(J.tiadaMutawwif, 'Tiada mutawwif (14 hari)', J.tiadaMutawwif > 0)}${tile(J.aduanBuka, 'Laporan belum selesai', J.aduanBuka > 0)}${tile(J.pentingRendah, 'Pengumuman penting kurang dibaca', J.pentingRendah > 0)}${TR_KELUARGA ? tile(J.keluargaBuka, 'Kali keluarga buka pautan') : ''}${tile(J.sijil, 'Kumpulan dapat sijil')}${tile(J.kongsi, 'Sijil dan gambar dikongsi')}</div>
  <div class="cips" role="group" aria-label="Tapis">${[['semua', 'Semua'], ['sedang', 'Di Tanah Suci'], ['perhatian', 'Perlu perhatian']].map(([x, n]) => `<button type="button" class="cip" aria-pressed="${tapis === x}" data-aksi="to-tapis" data-nilai="${x}">${n}</button>`).join('')}</div>
  ${L.length ? L.map(k => `<section class="kad pad stack tr-ops" style="gap:8px">
    <div class="baris" style="flex-wrap:wrap"><span><b>${esc(k.kod)}</b> <span class="tr-status${k.sedang ? ' on' : ''}">${k.sedang ? esc(k.fasaLabel || 'Dalam perjalanan') : k.berlepas > hariIni() ? 'Berlepas ' + esc(fTkh(k.berlepas)) : (k.sijil ? 'Pulang, sijil dijana' : 'Sudah pulang')}</span></span><a class="btn garis kecil" href="#/kumpulan/${esc(k.departureId)}">Buka kumpulan</a></div>
    <span class="kecil">${esc(k.pakej)} · ${esc(trSelang(k.berlepas, k.pulang))}</span>
    <div class="tr-angka"><span><b>${k.isi}</b> Airis</span><span><b>${k.ahliApps}</b> apps</span><span><b>${k.notifAktif}</b> notifikasi</span><span><b>${k.mesej}</b> pengumuman${k.dijadual ? ` (+${k.dijadual} dijadual)` : ''}</span>${TR_KELUARGA ? `<span><b>${k.keluarga}</b> pautan keluarga, dibuka ${k.keluargaBuka} kali</span>` : ''}${k.umrah ? `<span><b>${k.umrah}</b> umrah direkod</span>` : ''}${k.kongsi ? `<span><b>${k.kongsi}</b> kongsi sijil</span>` : ''}</div>
    <div class="tr-mw"><span class="kecil">Mutawwif:</span>${k.mutawwif.length ? k.mutawwif.map(m => `<span class="tr-chip">${esc(m.nama)}<button type="button" data-aksi="to-buang" data-dep="${esc(k.departureId)}" data-nilai="${esc(m.kod)}" aria-label="Buang ${esc(m.nama)}">${ic('tutup')}</button></span>`).join('') : '<span class="tr-merah kecil">Belum dilantik</span>'}
      <select class="input kecil-input" id="to-mw-${esc(k.departureId)}" aria-label="Pilih mutawwif"><option value="">Pilih mutawwif</option>${(O.mw || []).map(m => `<option value="${esc(m.kod)}">${esc(m.nama)}${m.cawangan ? ' · ' + esc(m.cawangan) : ''}</option>`).join('')}</select>
      <button class="btn kecil" type="button" data-aksi="to-lantik" data-nilai="${esc(k.departureId)}">Lantik</button></div>
    ${k.pentingRendah.length ? `<div class="tr-amaran-kotak kecil"><b>Pengumuman penting kurang dibaca</b>${k.pentingRendah.map(p => `<br>${esc(p.tajuk)}: ${p.baca}/${p.sasaran} baca`).join('')}</div>` : ''}
    ${k.aduanBuka.length ? `<div class="tr-amaran-kotak kecil"><b>Laporan jemaah (${k.aduanBuka.length})</b>${k.aduanBuka.map(a => `<br>${esc(a.no)} · ${esc(a.nama)}: ${esc(a.mesej)} <a href="${esc(trWa(a.tel))}" target="_blank" rel="noopener">WhatsApp</a>`).join('')}<br><button class="btn garis kecil" type="button" data-aksi="admin-tab" data-nilai="aduan">Balas dalam tab Aduan</button></div>` : ''}
  </section>`).join('') : '<p class="redup">Tiada kumpulan untuk tapisan ini.</p>'}`;
}
const hariIni14 = () => tambahHariTr(hariIni(), 14);

/* ===== Peristiwa ===== */
async function trHantarTk() {
  const K = S.tk, b = K.b;
  if (!b.kumpulan.length) return toast('Pilih sekurang-kurangnya satu kumpulan.');
  if (!String(b.teks || '').trim()) return toast('Tulis mesej pengumuman.');
  const kod = K.senarai.kumpulan.filter(k => b.kumpulan.includes(k.departureId)).map(k => k.kod).join(', ');
  if (!confirm(`${b.jadual ? 'Jadualkan' : 'Hantar'} pengumuman ${b.tahap === 'penting' ? 'penting ' : ''}kepada ${kod}?`)) return;
  if (S.demo) { toast('Contoh sahaja: pengumuman tidak dihantar.'); return; }
  K.hantar = true; render(false);
  try {
    const r = await trApi('/trip/hantar', { method: 'POST', body: JSON.stringify({ kumpulan: b.kumpulan, jenis: b.jenis, tajuk: b.tajuk, teks: b.teks, tahap: b.tahap, keluarga: b.keluarga, lokasi: b.lokasi, gambar: b.gambar, jadual: b.jadual ? new Date(b.jadual).toISOString() : '' }) });
    const dep = b.kumpulan[0];
    toast(r.hasil.some(h => h.dijadual) ? 'Pengumuman dijadualkan' : `Dihantar ke ${r.hasil.reduce((s, h) => s + h.push, 0)} telefon`);
    K.b = null; K.butiran = {}; location.hash = '#/kumpulan/' + dep;
  } catch (e) { toast(e.message); }
  K.hantar = false; render(false);
}
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-aksi^="tr-"],[data-aksi^="tk-"],[data-aksi^="to-"]'); if (!b) return;
  const a = b.dataset.aksi, v = b.dataset.nilai;
  if (a === 'tr-notif') { if (await pushHidup()) { S.trip = null; muatTrip(true); } }
  else if (a === 'tr-faham') {
    const p = $('tr-popup'); if (p) p.remove();
    await trTandaBaca([v]); render(false); trSemakPenting();
  }
  else if (a === 'tr-langkah' || a === 'tr-terus' || a === 'tr-undur' || a === 'tr-kira' || a === 'tr-kira-undur') {
    const { k, v: u } = trUmrahKeadaan(), L = TR_LANGKAH[u.langkah];
    if (a === 'tr-langkah') u.langkah = Math.max(0, Math.min(TR_LANGKAH.length - 1, +v));
    if (a === 'tr-terus') u.langkah = Math.min(TR_LANGKAH.length - 1, u.langkah + 1);
    if (a === 'tr-undur') u.langkah = Math.max(0, u.langkah - 1);
    if (a === 'tr-kira') { u.kira[L.k] = Math.min(L.kira, (u.kira[L.k] || 0) + 1); getar(); if (u.kira[L.k] === L.kira) try { navigator.vibrate && navigator.vibrate([80, 60, 80]); } catch (e) { /* tiada */ } }
    if (a === 'tr-kira-undur') u.kira[L.k] = Math.max(0, (u.kira[L.k] || 0) - 1);
    store.set(k, u); render(false);
  }
  else if (a === 'tr-umrah-siap') {
    const { k } = trUmrahKeadaan(); store.set(k, { langkah: 0, kira: {} });
    if (S.demo) { S.trip.umrah = (S.trip.umrah || 0) + 1; toast('Alhamdulillah, umrah selesai'); return render(false); }
    try { const r = await trApi('/trip/umrah', { method: 'POST', body: JSON.stringify({ departureId: S.trip.trip.departureId }) }); S.trip.umrah = r.umrah; toast(r.sama ? 'Umrah ini sudah direkod' : 'Alhamdulillah, umrah selesai dan direkod'); }
    catch (e) { toast(tiadaTalian(e) ? 'Umrah selesai. Rekod akan dihantar bila ada internet.' : e.message); }
    render(false);
  }
  else if (a === 'tr-lapor') {
    const mesej = ($('tr-b-mesej') || {}).value || '', tel = ($('tr-b-tel') || {}).value || '';
    if (mesej.trim().length < 5) return toast('Terangkan masalah anda.');
    if (tel.replace(/\D/g, '').length < 9) return toast('Isi nombor telefon yang sah.');
    if (S.demo) { S.trBantu = { siap: 'AD-CONTOH' }; return render(false); }
    S.trBantu = { hantar: true }; render(false);
    try {
      const r = await fetch(apiUrl('/bantuan/aduan'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await S.user.getIdToken() }, body: JSON.stringify({ kategori: 'Semasa di Tanah Suci', mesej, tel, nama: namaPenuh(), rujukan: S.trip.trip.kod, halaman: 'trip', trip: S.trip.trip.departureId }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.ralat || 'Tidak dapat dihantar.');
      S.trBantu = { siap: j.data.no };
    } catch (e) { S.trBantu = {}; toast(tiadaTalian(e) ? 'Tiada internet. Cuba lagi atau guna WhatsApp.' : e.message); }
    render(false);
  }
  else if (a === 'tr-k-cipta') {
    if (S.demo) return toast('Contoh sahaja: pautan tidak dibuat.');
    try { const r = await trApi('/trip/keluarga', { method: 'POST', body: JSON.stringify({ departureId: S.trip.trip.departureId, label: ($('tr-k-label') || {}).value || '', nama: namaPendek(namaPenuh()) }) }); trKongsiIkut(r.t); S.trip = null; muatTrip(true); }
    catch (e) { toast(e.message); }
  }
  else if (a === 'tr-k-kongsi') trKongsiIkut(v);
  else if (a === 'tr-k-batal') {
    if (!confirm('Batalkan pautan ini? Keluarga yang ada pautan ini tidak boleh membukanya lagi.')) return;
    if (S.demo) return toast('Contoh sahaja.');
    try { await trApi('/trip/keluarga/batal', { method: 'POST', body: JSON.stringify({ t: v }) }); toast('Pautan dibatalkan'); S.trip = null; muatTrip(true); } catch (e) { toast(e.message); }
  }
  else if (a === 'tr-s-set') { S.trS[b.dataset.k] = v; render(false); }
  else if (a === 'tr-s-simpan' || a === 'tr-s-kongsi') {
    const f = await trSijilFail(); if (!f) return;
    if (a === 'tr-s-kongsi' && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f], text: 'Alhamdulillah, umrah selesai bersama Juara Travel. #UmrahJuara #MenujuMabrur' }); trKiraKongsi(); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    stMuatTurun(f); trKiraKongsi(); toast('Gambar disimpan. Kongsi dari galeri telefon anda.');
  }
  else if (a === 'tr-ikut-notif') {
    const I = S.ikut;
    try { const token = await pushToken(); const r = await fetch(apiUrl('/trip/ikut/push'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: I.t, token }) }); const j = await r.json(); if (!r.ok) throw new Error(j.ralat); I.notif = true; toast('Notifikasi dihidupkan'); }
    catch (e) { toast(e.message && e.message.length < 90 ? e.message : 'Notifikasi tidak dapat dihidupkan.'); }
    render(false);
  }
  // Mutawwif
  else if (a === 'tk-jenis') { const B = tkBorang(); B.jenis = v; B.teks = (S.tk.senarai.templat || {})[v] || ''; render(false); }
  else if (a === 'tk-gambar-buang') { S.tk.b.gambar = null; render(false); }
  else if (a === 'tk-hantar') trHantarTk();
  else if (a === 'tk-muat') { muatTkButiran(v, true); }
  else if (a === 'tk-fasa') {
    if (!confirm(`Hantar status "${b.dataset.label}" kepada semua jemaah${TR_KELUARGA ? ' dan keluarga' : ''} kumpulan ini?${v === 'tiba' ? '\n\nSijil umrah setiap jemaah juga akan dijana.' : ''}`)) return;
    if (S.demo) return toast('Contoh sahaja: status tidak dihantar.');
    try { const r = await trApi('/trip/hantar', { method: 'POST', body: JSON.stringify({ kumpulan: [b.dataset.dep], fasa: v }) }); toast(`Status dihantar ke ${r.hasil[0].push} telefon`); muatTkButiran(b.dataset.dep, true); S.tk.senarai = null; muatTk(); }
    catch (e) { toast(e.message); }
  }
  else if (a === 'tk-ulang') {
    if (S.demo) return toast('Contoh sahaja.');
    try { const r = await trApi('/trip/ulang', { method: 'POST', body: JSON.stringify({ id: v }) }); toast(`Dihantar semula kepada ${r.belum} jemaah`); } catch (e) { toast(e.message); }
  }
  else if (a === 'tk-batal-jadual') {
    if (!confirm('Batalkan pengumuman yang dijadualkan ini?')) return;
    try { await trApi('/trip/batal-jadual', { method: 'POST', body: JSON.stringify({ id: v }) }); toast('Jadual dibatalkan'); muatTkButiran(b.dataset.dep, true); } catch (e) { toast(e.message); }
  }
  // Pusat Operasi
  else if (a === 'to-muat') { if (S.demo) return; S.ops = { mw: S.ops && S.ops.mw }; muatOps(); }
  else if (a === 'to-tapis') { S.ops.tapis = v; render(false); }
  else if (a === 'to-lantik' || a === 'to-buang') {
    const dep = a === 'to-lantik' ? v : b.dataset.dep, kod = a === 'to-lantik' ? ($('to-mw-' + v) || {}).value : v;
    if (!kod) return toast('Pilih mutawwif dahulu.');
    if (a === 'to-buang' && !confirm('Buang mutawwif ini daripada kumpulan?')) return;
    if (S.demo) return toast('Contoh sahaja: tiada perubahan dibuat.');
    try { await trApi('/admin/trip/mutawwif', { method: 'POST', body: JSON.stringify({ departureId: dep, kod, buang: a === 'to-buang' }) }); toast(a === 'to-lantik' ? 'Mutawwif dilantik dan dimaklumkan' : 'Mutawwif dibuang'); S.ops.data = null; muatOps(); }
    catch (e) { toast(e.message); }
  }
});
document.addEventListener('change', async ev => {
  const el = ev.target;
  if (el.dataset.trs) {
    const k = S.trS;
    if (el.dataset.trs === 'nama') k.nama = +el.value;
    else if (el.dataset.trs === 'qr') k.qr = el.checked;
    else if (el.dataset.trs === 'foto' && el.files[0]) { if (k.foto) URL.revokeObjectURL(k.foto); k.foto = URL.createObjectURL(el.files[0]); }
    render(false); return;
  }
  if (el.dataset.tk) {
    const B = tkBorang(), f = el.dataset.tk;
    if (f === 'kumpulan') B.kumpulan = [...document.querySelectorAll('[data-tk="kumpulan"]:checked')].map(x => x.value);
    else if (f === 'keluarga') B.keluarga = el.checked;
    else if (f === 'tahap') B.tahap = el.value;
    else if (f === 'jadual') B.jadual = el.value;
    else if (f === 'gambar' && el.files[0]) { try { B.gambar = await trMampat(el.files[0]); } catch (e) { toast(e.message); } }
    else return;
    render(false);
  }
});
document.addEventListener('input', ev => {
  const f = ev.target.dataset && ev.target.dataset.tk;
  if (f && ['teks', 'tajuk', 'lokasi'].includes(f) && S.tk && S.tk.b) S.tk.b[f] = ev.target.value;
});
// Gambar pengumuman: kecilkan supaya cepat sampai walaupun internet di hotel perlahan (maks 1280 px, di bawah 900 KB)
async function trMampat(fail) {
  const url = URL.createObjectURL(fail);
  try {
    const img = await stMuatImej(url);
    for (const [maks, q] of [[1280, 0.8], [1024, 0.72], [800, 0.65]]) {
      const k = Math.min(1, maks / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const d = c.toDataURL('image/jpeg', q);
      if (d.length * 0.75 < 850 * 1024) return d;
    }
    throw new Error('Gambar terlalu besar.');
  } catch (e) { throw new Error(e.message === 'Gambar terlalu besar.' ? e.message : 'Gambar tidak dapat dibaca. Cuba JPG atau PNG.'); }
  finally { URL.revokeObjectURL(url); }
}
