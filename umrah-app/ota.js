/* Badal umrah dan haji, senarai mutawwif, dan DIY Trip (tempah hotel, flight, transport sendiri).
   - Badal: harga dari katalog.js. Isi borang, bayar dalam apps, rekod dihantar ke Juara.
   - Mutawwif: senarai sebenar dari /api/ejen/mutawwif (Airis).
   - DIY Trip: pilih hotel (halaman butiran), flight, transport, mutawwif dan visa, semak, kemudian bayar dalam apps.
   HARGA HOTEL, FLIGHT, TRANSPORT DAN VISA DI BAWAH MESTI DIGANTI dengan senarai harga sebenar Juara sebelum lancar.
   Semua harga dalam satu tempat (OTA) supaya mudah ditukar. Skrin bayaran ikut JT.bayaran (mod ujian sehingga gerbang disambung). */

const OTA = {
  transport: [
    { id: 'bas-jed-mak', nama: 'Bas Jeddah ke Makkah', butir: 'Sehala, bersama jemaah lain', harga: 80, unit: 'seorang' },
    { id: 'tren-mak-med', nama: 'Tren Haramain Makkah ke Madinah', butir: 'Kelas ekonomi, sehala', harga: 290, unit: 'seorang' },
    { id: 'kereta-7', nama: 'Kereta peribadi 7 tempat duduk', butir: 'Dengan pemandu, sesuai untuk satu keluarga', harga: 650, unit: 'sehala' },
    { id: 'pindahan', nama: 'Pindahan lapangan terbang', butir: 'Lapangan terbang ke hotel, sehala', harga: 250, unit: 'sehala' }
  ],
  lain: [
    { id: 'visa', nama: 'Visa umrah', butir: 'Diuruskan oleh Juara', harga: 650, unit: 'seorang', jenis: 'visa' },
    { id: 'ziarah-mk', nama: 'Ziarah Makkah', butir: 'Jabal Rahmah, Arafah, Mina dan Muzdalifah', harga: 120, unit: 'seorang', jenis: 'ziarah' },
    { id: 'ziarah-md', nama: 'Ziarah Madinah', butir: 'Masjid Quba, Jabal Uhud dan ladang kurma', harga: 120, unit: 'seorang', jenis: 'ziarah' },
    { id: 'ziarah-taif', nama: 'Ziarah Taif', butir: 'Sehari, bas bersama kumpulan', harga: 250, unit: 'seorang', jenis: 'ziarah' }
  ],
  mutawwifSehari: 350
};
const apiAda = () => !!JT.apiJuara;
const modUjian = () => (JT.bayaran || {}).mod === 'ujian';

/* ===== Mutawwif ===== */
async function muatMutawwif() {
  if (S.mutawwif || muatMutawwif.sedang) return; muatMutawwif.sedang = true;
  await null; // jangan render semasa render sedang berjalan
  try {
    if (!apiAda()) throw new Error('tiada api');
    const r = await fetch(apiUrl('/ejen/mutawwif'), { signal: AbortSignal.timeout(8000) }), j = await r.json().catch(() => ({}));
    if (!r.ok || !j.data) throw new Error(j.ralat || 'Senarai mutawwif tidak dapat dimuat.');
    S.mutawwif = j.data.mutawwif.map(m => ({ ...m, contoh: false }));
  } catch (e) { S.mutawwif = []; S.mutawwifRalat = true; }
  muatMutawwif.sedang = false; render(false);
}
const cariMutawwif = kod => (S.mutawwif || []).find(m => m.kod === kod);
// Mutawwif yang dipilih untuk tempahan umrah (disimpan dalam telefon)
// Bahagian mutawwif ditutup: tiada pilihan mutawwif dibawa ke tempahan
function mtwPilih() { return null; }
function fotoMutawwif(m, kelas = 'r11') {
  if (m.gambar) return gbUrl(m.gambar, m.nama, kelas);
  const ini = m.nama.replace(/\b(ustazah|ustaz|hajah|haji|hjh|hj|dr|cikgu|tuan|puan)\b\.?/gi, '').trim().split(/\s+/).filter(w => w && !/^(bin|binti|bt|b)$/i.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return `<div class="gb ${kelas} mtw-tiada" aria-hidden="true"><span class="mtw-inisial">${esc(ini || 'M')}</span></div>`;
}
// Tarikh umrah terdekat yang masih ada seat, untuk dipilih bersama mutawwif
function tarikhTerdekat(n = 4) {
  const L = typeof semuaTarikh === 'function' ? semuaTarikh().filter(x => x.t.k > 0 && x.t.d > hariIni()) : [];
  return L.sort((a, b) => a.t.d.localeCompare(b.t.d)).slice(0, n);
}
const mtwKosong = () => kosong('IL-07', 'Tiada', 'Senarai mutawwif belum dapat dimuat', 'Cuba lagi sebentar, atau teruskan pilih pakej umrah dahulu.', '<a class="btn" href="#/pakej">Lihat pakej umrah</a>');
function vMutawwif(kod) {
  if (!S.mutawwif) { muatMutawwif(); return rangka(1, 120) + rangka(3, 220); }
  if (!S.mutawwif.length) return mtwKosong();
  if (kod) return vMutawwifProfil(kod);
  const q = (S.mutawwifCari || '').toLowerCase().trim();
  const L = S.mutawwif.filter(m => !q || (m.nama + ' ' + m.cawangan).toLowerCase().includes(q));
  return `
  <div class="stack" style="gap:4px"><h1>Mutawwif</h1><p class="redup">Pilih mutawwif yang anda selesa.</p></div>
  <label class="mtw-cari">${ic('cari')}<input class="input" type="search" data-ota="mtw-cari" placeholder="Cari nama" aria-label="Cari nama" value="${esc(S.mutawwifCari || '')}"></label>
  <p class="kecil redup" style="margin:0">${L.length} mutawwif</p>
  <div class="grid-mtw">${L.map(m => `<a class="kad mtw" href="#/mutawwif/${esc(m.kod)}">${fotoMutawwif(m)}<span class="mtw-teks"><b>${esc(m.nama)}</b><span class="kecil redup">${esc(m.cawangan || 'Juara Travel')}</span></span></a>`).join('')}</div>
  ${L.length ? '' : '<p class="redup">Tiada padanan.</p>'}`;
}
function vMutawwifProfil(kod) {
  const m = cariMutawwif(kod);
  if (!m) return kosong('IL-07', 'Tiada', 'Mutawwif tidak dijumpai', 'Mungkin tidak lagi aktif.', '<a class="btn" href="#/mutawwif">Senarai mutawwif</a>');
  const J = tarikhTerdekat(), dipilih = !!mtwPilih() && mtwPilih().kod === m.kod, diDiy = diy().mutawwif === m.kod;
  return `
  <a href="#/mutawwif" class="pautan-balik">${ic('kembali')}Semua mutawwif</a>
  <section class="panel mtw-profil">
    <div class="mtw-foto">${fotoMutawwif(m, 'r34')}</div>
    <div class="stack" style="gap:10px">
      <span class="kecil redup">Mutawwif Juara</span>
      <h1 style="margin:0">${esc(m.nama)}</h1>
      <span class="redup">${ic('pin')} ${esc(m.cawangan || 'Juara Travel')}</span>
      <div class="baris-butang">
        <button class="btn" type="button" data-aksi="mtw-pilih" data-nilai="${esc(m.kod)}">${dipilih ? ic('betul') + 'Dipilih' : 'Pilih untuk pakej umrah'}</button>
        <button class="btn garis" type="button" data-aksi="ota-pilih" data-jenis="mutawwif" data-nilai="${esc(m.kod)}">${diDiy ? ic('betul') + 'Dalam DIY Trip' : 'Untuk trip sendiri'}</button>
      </div>
    </div>
  </section>
  ${panel('Pergi bersama mutawwif ini', `
    <p class="kecil redup" style="margin:-6px 0 0">Pilih tarikh umrah. Juara cuba aturkan mutawwif pilihan anda, tertakluk jadual tugasan.</p>
    ${J.length ? `<div class="senarai-baris">${J.map(({ p, t }) => `<a class="baris-senarai" href="#/tempah/${esc(p.id)}/${esc(t.kod)}" data-aksi="mtw-tempah" data-nilai="${esc(m.kod)}"><span class="bs-ikon">${ic('kalendar')}</span><span class="bs-teks"><b>${esc(p.nama)}</b><span>${fTkh(t.d)} hingga ${fTkh(t.p, 1)} · ${esc(p.hari)}</span><span>Dari ${rm(t.harga)} seorang · ${t.k} seat lagi</span></span>${ic('kanan')}</a>`).join('')}</div>` : '<p class="redup" style="margin:0">Tarikh baharu akan dibuka tidak lama lagi.</p>'}`, '<a href="#/pakej">Semua pakej</a>')}`;
}
// Jalur di skrin pakej dan tempah bila jemaah sudah pilih mutawwif
function jalurMutawwif() {
  const m = mtwPilih(); if (!m) return '';
  return `<div class="jalur-mtw">${ic('orang')}<span>Mutawwif: <b>${esc(m.nama)}</b></span><button type="button" class="pautan-kecil" data-aksi="mtw-buang">Buang</button></div>`;
}

/* ===== Bayaran untuk badal dan DIY Trip =====
   Skrin bayaran yang sama dengan pakej (vBayar dalam app.js). Selepas bayar, rekod dihantar ke Juara dan resit dipapar. */
const langkahBeli = kini => `<ol class="ota-langkah" aria-label="Langkah tempahan">${['Pilih', 'Butiran', 'Bayar'].map((t, i) => `<li${i === kini ? ' aria-current="step"' : ''} class="${i < kini ? 'siap' : ''}"><span>${i < kini ? ic('betul') : i + 1}</span>${t}</li>`).join('')}</ol>`;
async function selesaiOta(b) {
  b.menunggu = true; render(false);
  try {
    if (apiAda() && !S.demo) await hantarDaftar({ ...b.muatan, resit: b.resit, kaedah: b.kaedah, dibayar: b.jumlah, nota: [b.muatan.nota, `Bayaran${modUjian() ? ' UJIAN' : ''} ${rm(b.jumlah)} · ${b.kaedah} · resit ${b.resit}`].filter(Boolean).join(' | ').slice(0, 300) });
    else await new Promise(ok => setTimeout(ok, 400));
  } catch (e) { b.ralatOta = e.message; }
  b.menunggu = false;
  if (b.ota === 'diy') { S.diy = null; store.set('diy', null); S.drafDiy = null; }
  if (b.ota === 'badal') S.drafBadal = null;
  render();
}
function resitOta(b) {
  if (b.menunggu) return `<div class="kad kosong" style="max-width:480px;margin:0 auto"><div class="pemutar" aria-hidden="true"></div><h1 style="font-size:1.3rem">Merekod tempahan anda…</h1></div>`;
  const k = b.ringkas, masa = new Date(b.masa || Date.now()).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' });
  const msg = [`Assalamualaikum Juara Travel. Saya telah membayar ${k.tajuk}.`, `No resit: ${b.resit}`, `Jumlah: ${rm(b.jumlah)} (${b.kaedah})`, ...k.baris.map(([n, s]) => `- ${n}${s ? ' (' + s + ')' : ''}`), `Nama: ${b.nama}`, `Telefon: ${b.tel}`].join('\n');
  return `
  <div class="stack resit" style="gap:16px;max-width:560px;margin:0 auto">
    ${modUjian() ? `<div class="jalur-ujian">${ic('info')}<span><b>Resit ujian.</b> Tiada wang sebenar dibayar.</span></div>` : ''}
    <div class="kad pad stack" style="gap:14px">
      <span class="lencana hijau" style="align-self:flex-start">${ic('betul')}Bayaran berjaya</span>
      <div><span class="kecil redup">${esc(k.tajuk)} · No resit</span><br><b class="num" style="font-size:20px">${esc(b.resit)}</b></div>
      <dl class="py-pecahan">
        ${k.baris.map(([n, s, h]) => `<div><dt>${esc(n)}${s ? `<br><span class="kecil redup">${esc(s)}</span>` : ''}</dt><dd class="num">${rm(h)}</dd></div>`).join('')}
        <div class="py-jumlah"><dt>Jumlah dibayar</dt><dd class="num">${rm(b.jumlah)}</dd></div>
      </dl>
      <dl class="py-pecahan">${[...k.butir, ['Pembayar', b.nama], ['Kaedah', b.kaedah || '-'], ['Tarikh bayar', masa]].map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      ${b.ralatOta ? `<p class="nota">${ic('info')}<span>Bayaran direkod, tetapi butiran belum sampai ke sistem Juara. Hantar resit ini kepada Juara supaya tempahan anda diproses.</span></p>` : `<p class="redup kecil" style="margin:0">${esc(k.lepas)}</p>`}
    </div>
    <div class="grid-2"><button class="btn garis" type="button" data-aksi="cetak">Simpan resit (PDF)</button>${b.ralatOta ? `<a class="btn" href="${esc(wa(msg))}" target="_blank" rel="noopener">${ic('telefon')}Hantar resit ke Juara</a>` : `<a class="btn" href="${esc(k.seterusnya[0])}">${esc(k.seterusnya[1])}</a>`}</div>
    <a href="#/" style="text-align:center">Kembali ke utama</a>
  </div>`;
}

/* ===== Badal umrah dan haji ===== */
const badalKat = () => (typeof KATALOG !== 'undefined' && KATALOG.badal) || [];
function bulanBadal(jenis) {
  if (jenis === 'haji') { const y = +hariIni().slice(0, 4); return [`Musim haji ${y + 1}`, `Musim haji ${y + 2}`]; }
  const [y, m] = hariIni().split('-').map(Number);
  return Array.from({ length: 12 }, (_, i) => { const d = new Date(Date.UTC(y, m - 1 + i + 1, 1)); return fBulan(d.toISOString().slice(0, 7)); });
}
function vBadal() {
  const K = badalKat(), dr = S.drafBadal || {}, jenis = dr.jenis || 'umrah', k = K.find(x => x.id === jenis) || K[0];
  if (!k) return kosong('IL-09', 'Ralat', 'Senarai badal tidak dapat dimuat', 'Cuba muat semula halaman.', '');
  return `
  <section class="hero hero-pakej">
    ${heroGambar('JR-kaabah-siang')}
    <div class="hero-teks">
      <span class="hero-label">Badal umrah dan haji</span>
      <h1>Tunaikan untuk insan tersayang</h1>
      <p>Untuk yang telah pergi, atau uzur berpanjangan.</p>
    </div>
  </section>
  ${langkahBeli(0)}
  <div class="grid-badal">${K.map(x => `<button type="button" class="kad badal-kad" data-aksi="badal-jenis" data-nilai="${esc(x.id)}" aria-pressed="${x.id === jenis}">
    <span class="kecil redup">${x.id === 'haji' ? 'Pada musim haji' : 'Sepanjang tahun'}</span>
    <b style="font-size:1.15rem">${esc(x.nama)}</b>
    <span class="redup kecil">${esc(x.ringkas)}</span>
    <span><b class="num" style="font-size:1.4rem">${rm(x.harga)}</b> <span class="kecil redup">seorang</span></span>
    ${radio(x.id === jenis)}
  </button>`).join('')}</div>
  <div class="dua-lajur">
    <div class="kiri">
      ${panel('Apa itu badal?', `<p style="margin:0">Umrah atau haji yang ditunaikan bagi pihak orang yang telah meninggal dunia atau uzur berpanjangan. Pelaksana sudah menunaikannya untuk diri sendiri.</p><p class="kecil redup" style="margin:0">Ragu tentang hukum? Tanya pembimbing Juara dahulu.</p>`)}
      ${panel(`Dalam ${esc(k.nama)}`, `<ul class="senarai-semak">${k.butir.map(x => `<li>${ic('betul')}<span>${esc(x)}</span></li>`).join('')}</ul>`)}
      ${panel('Cara ia berjalan', `<ol class="langkah-ota">${[['Isi butiran', 'Nama orang yang dibadalkan dan maklumat anda.'], ['Bayar dalam apps', 'FPX, DuitNow QR atau kad.'], ['Dilaksanakan', 'Oleh petugas Juara di Tanah Suci.'], ['Anda dimaklumkan', 'Bila ibadah selesai ditunaikan.']].map(([t, d], i) => `<li><span class="titik">${i + 1}</span><span><b>${t}</b><span class="kecil redup">${d}</span></span></li>`).join('')}</ol>`)}
    </div>
    <aside class="kanan" aria-label="Borang badal">
      <form class="kad ringkasan id-borang-badal" id="borang-badal" data-borang="badal" novalidate>
        <div><span class="kecil redup">${esc(k.nama)}</span><br><b class="num" style="font-size:30px;line-height:1.1">${rm(k.harga)}</b></div>
        <input type="hidden" name="jenis" value="${esc(k.id)}">
        <b>Orang yang dibadalkan</b>
        <label class="medan">Nama penuh<input class="input" name="badalNama" autocomplete="off" required value="${esc(dr.badalNama || '')}"></label>
        <div class="dua-medan">
          <fieldset class="medan ota-pil"><legend>Jantina</legend><div>${[['L', 'Lelaki'], ['P', 'Perempuan']].map(([v, n]) => `<label><input type="radio" name="jantina" value="${v}"${dr.jantina === v ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
          <label class="medan">Hubungan<select class="input" name="hubungan"><option value="">Pilih</option>${['Bapa', 'Ibu', 'Datuk', 'Nenek', 'Suami', 'Isteri', 'Adik-beradik', 'Anak', 'Saudara lain'].map(h => `<option${dr.hubungan === h ? ' selected' : ''}>${h}</option>`).join('')}</select></label>
        </div>
        <fieldset class="medan ota-pil"><legend>Keadaan</legend><div>${[['meninggal', 'Telah meninggal'], ['uzur', 'Uzur']].map(([v, n]) => `<label><input type="radio" name="sebab" value="${v}"${dr.sebab === v ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
        <label class="medan">${k.id === 'haji' ? 'Musim' : 'Bulan pelaksanaan'}<select class="input" name="bulan">${bulanBadal(k.id).map(b => `<option${dr.bulan === b ? ' selected' : ''}>${b}</option>`).join('')}</select></label>
        <b>Maklumat anda</b>
        <label class="medan">Nama penuh<input class="input" name="nama" autocomplete="name" required value="${esc(dr.nama || (S.user && S.user.displayName) || '')}"></label>
        <label class="medan">No WhatsApp<input class="input" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="012-345 6789" required value="${esc(dr.tel || '')}"></label>
        <label class="medan">Emel untuk resit (pilihan)<input class="input" name="emel" type="email" inputmode="email" autocomplete="email" value="${esc(dr.emel || (S.user && S.user.email) || '')}"></label>
        <label class="medan">Nota (pilihan)<textarea class="input" name="nota" rows="2" maxlength="200" placeholder="Hajat khusus">${esc(dr.nota || '')}</textarea></label>
        <label class="ota-setuju"><input type="checkbox" name="setuju"${dr.setuju ? ' checked' : ''}><span>Saya setuju Juara guna maklumat ini untuk urusan badal (PDPA).</span></label>
        ${kotakEjen()}
        <p class="kecil" id="ralat-badal" role="alert" style="margin:0;color:var(--merah)"></p>
        <button class="btn penuh" type="submit">Teruskan ke bayaran</button>
        <span class="kecil redup">Anda semak jumlah sekali lagi sebelum bayar.</span>
      </form>
    </aside>
  </div>
  <div class="bar-tempah">
    <span style="display:flex;flex-direction:column;flex:1"><span class="kecil redup">${esc(k.nama)}</span><b class="num" style="font-size:20px">${rm(k.harga)}</b></span>
    <a class="btn kecil" href="#/badal" data-aksi="lompat" data-nilai="borang-badal">Isi butiran</a>
  </div>`;
}
function hantarBadal(f) {
  const d = Object.fromEntries(new FormData(f)), salah = $('ralat-badal');
  const tel = String(d.tel || '').replace(/[^\d+]/g, ''), emel = String(d.emel || '').trim();
  S.drafBadal = { ...d };
  const ralat = String(d.badalNama || '').trim().length < 2 ? 'Isi nama orang yang dibadalkan.' : !d.jantina ? 'Pilih jantina.' : !d.sebab ? 'Pilih keadaan.'
    : String(d.nama || '').trim().length < 2 ? 'Isi nama anda.' : tel.replace(/\D/g, '').length < 9 ? 'Isi nombor WhatsApp.' : emel && !/^\S+@\S+\.\S+$/.test(emel) ? 'Semak alamat emel.' : !d.setuju ? 'Tanda persetujuan dahulu.' : '';
  if (ralat) { salah.textContent = ralat; return; }
  const k = badalKat().find(x => x.id === d.jenis); if (!k) return;
  const untuk = String(d.badalNama).trim().toUpperCase(), nama = String(d.nama).trim();
  S.bayar = { ota: 'badal', kod: 'BADAL', jumlah: k.harga, perihal: `${k.nama} bagi pihak ${untuk}`, balik: '#/badal', labelBalik: 'Kembali ke borang badal', nama, tel, emel,
    muatan: { jenis: 'badal', nama, tel, emel, nota: String(d.nota || '').trim(), setuju: true, badal: { jenis: d.jenis, nama: String(d.badalNama).trim(), jantina: d.jantina, hubungan: d.hubungan, sebab: d.sebab, bulan: d.bulan } },
    ringkas: { tajuk: k.nama, baris: [[k.nama, `Bagi pihak ${untuk}`, k.harga]], butir: [['Bagi pihak', untuk], ...(d.hubungan ? [['Hubungan', d.hubungan]] : []), [d.jenis === 'haji' ? 'Musim' : 'Bulan pelaksanaan', d.bulan || '-']],
      lepas: 'Staf Juara akan hubungi anda melalui WhatsApp untuk sahkan butiran, dan maklumkan bila ibadah selesai ditunaikan.', seterusnya: ['#/badal', 'Badal untuk orang lain'] } };
  location.hash = '#/bayar';
}

/* ===== DIY Trip =====
   Pilih apa sahaja: hotel sahaja, flight sahaja, atau semua. Tiada langkah wajib.
   Hotel bertanda juara: true ialah hotel yang Juara guna dalam pakej umrah (nama, jarak dan sajian dari sistem Juara).
   Gambar hotel lain dan logo dari Wikimedia Commons, kredit dalam skrin Kredit gambar. */
const WM = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/', WMU = 'https://upload.wikimedia.org/wikipedia/commons/';
const BANDAR_FLT = { KUL: 'Kuala Lumpur', JED: 'Jeddah', MED: 'Madinah' };
OTA.tiket = [
  { id: 'sv-jed', nama: 'Saudia', kod: 'SV', logo: WMU + '3/3f/Saudia_wordmark_logo.svg', dari: 'KUL', ke: 'JED', terus: true, nota: 'Terus', harga: 2899, promo: true },
  { id: 'xj-jed', nama: 'AirAsia X', kod: 'D7', logo: WMU + '8/8b/AirAsia_X_Logo.svg', dari: 'KUL', ke: 'JED', terus: true, nota: 'Terus', harga: 2190, promo: true },
  { id: 'mh-jed', nama: 'Malaysia Airlines', kod: 'MH', dari: 'KUL', ke: 'JED', terus: true, nota: 'Terus', harga: 3150 },
  { id: 'qr-jed', nama: 'Qatar Airways', kod: 'QR', logo: WMU + '7/75/Qatar_Airways_logo.svg', dari: 'KUL', ke: 'JED', nota: '1 transit, Doha', harga: 2690 },
  { id: 'tk-jed', nama: 'Turkish Airlines', kod: 'TK', dari: 'KUL', ke: 'JED', nota: '1 transit, Istanbul', harga: 2590 },
  { id: 'ek-jed', nama: 'Emirates', kod: 'EK', dari: 'KUL', ke: 'JED', nota: '1 transit, Dubai', harga: 2790 },
  { id: 'sv-med', nama: 'Saudia', kod: 'SV', logo: WMU + '3/3f/Saudia_wordmark_logo.svg', dari: 'KUL', ke: 'MED', terus: true, nota: 'Terus, pulang dari Jeddah', harga: 3050 },
  { id: 'mh-med', nama: 'Malaysia Airlines', kod: 'MH', dari: 'KUL', ke: 'MED', terus: true, nota: 'Terus', harga: 3250 },
  { id: 'qr-med', nama: 'Qatar Airways', kod: 'QR', logo: WMU + '7/75/Qatar_Airways_logo.svg', dari: 'KUL', ke: 'MED', nota: '1 transit, Doha', harga: 2850 }
];
const wm = (p, n = 960) => WM + p + '/' + n + 'px-' + p.split('/').pop();
// Gambar hiasan bandar untuk hotel yang belum ada foto sendiri (susunan diputar supaya setiap kad lain)
const HIASAN = { Makkah: ['HT-makkah-1', 'JP-07', 'IT-09p'], Madinah: ['HT-madinah-1', 'HT-madinah-2', 'HT-madinah-3'] };
const hiasan = (b, n) => HIASAN[b].map((_, i, A) => A[(i + n) % A.length]);
OTA.hotel = [
  // Makkah
  { id: 'menara-jam', nama: 'Kompleks Menara Jam', bandar: 'Makkah', bintang: 5, kawasan: 'Abraj Al Bait', jarak: '±50 m', juara: true, harga: 920, gambar: ['HT-kompleks-menara-jam-1', 'IT-09p'] },
  { id: 'olayan-ajyad', nama: 'Olayan Ajyad', bandar: 'Makkah', kawasan: 'Ajyad', jarak: '±80 m', juara: true, harga: 690, gambar: hiasan('Makkah', 1), hiasan: true },
  { id: 'conrad-makkah', nama: 'Conrad Makkah', bandar: 'Makkah', bintang: 5, kawasan: 'Jabal Omar', harga: 1150, gambar: [wm('9/94/Conrad_Hotel_Makkah_1.jpg'), wm('a/a5/Jabl_e_Omar_Conrad_Makkah.jpg')] },
  { id: 'hilton-makkah', nama: 'Hilton Makkah', bandar: 'Makkah', bintang: 5, harga: 980, gambar: [wm('9/98/Hilton_Hotel_Makkah.jpg'), wm('3/38/Hilton_Hotel_-_panoramio_%282%29.jpg')] },
  { id: 'anjum-makkah', nama: 'Anjum Makkah', bandar: 'Makkah', bintang: 5, harga: 760, gambar: [wm('3/39/Anjum_Hotel_Makkah_1.jpg'), wm('c/c2/Anjum_Hotel_Makkah_2.jpg')] },
  { id: 'mkarem-rose', nama: 'Mkarem Rose', bandar: 'Makkah', jarak: '±300 m', sajian: '3 kali sajian, menu Malaysia', juara: true, harga: 320, gambar: hiasan('Makkah', 0), hiasan: true },
  { id: 'elaf-bakkah', nama: 'Elaf Bakkah', bandar: 'Makkah', juara: true, harga: 360, gambar: hiasan('Makkah', 2), hiasan: true },
  { id: 'saraya-aljiwar', nama: 'Saraya Aljiwar', bandar: 'Makkah', juara: true, harga: 340, gambar: hiasan('Makkah', 1), hiasan: true },
  { id: 'rehab-al-akhir', nama: 'Rehab Al Akhir', bandar: 'Makkah', harga: 420, gambar: [wm('d/dd/Hotel_Rehab_Al-Akhir_%28Umroh_Ramadhan_2023%29-1.jpg'), wm('6/68/Hotel_Rehab_Al-Akhir_%28Umroh_Ramadhan_2023%29-2.jpg')] },
  { id: 'tower-wadi-ibrahim', nama: 'Tower Hotel Wadi Ibrahim', bandar: 'Makkah', harga: 380, gambar: [wm('d/dc/Tower_Hotel_wadi.e.ibrahim_-_panoramio_%281%29.jpg')] },
  { id: 'zilal-alnuzala', nama: 'Zilal Alnuzala', bandar: 'Makkah', jarak: '±600 m', juara: true, harga: 300, gambar: hiasan('Makkah', 2), hiasan: true },
  { id: 'mkarem-rose-2', nama: 'Mkarem Rose 2', bandar: 'Makkah', jarak: '±700 m', sajian: '3 kali sajian, menu Malaysia', juara: true, harga: 280, gambar: hiasan('Makkah', 0), hiasan: true },
  // Madinah
  { id: 'shaza-madina', nama: 'Shaza Al Madina', bandar: 'Madinah', bintang: 5, harga: 820, gambar: [WMU + '8/8f/Shaza_Al_Madina_Hotel_Exterior.jpg', WMU + '3/34/Deluxe_Room_at_Shaza_Al_Madina.jpg', WMU + 'c/c6/View_of_the_Harem_from_Arabesque_Restaurant_at_Shaza_Al_Madina.jpg', WMU + '4/46/Shaza_Al_Madina_Lobby_Entrance.jpg'] },
  { id: 'madinah-hilton', nama: 'Madinah Hilton', bandar: 'Madinah', bintang: 5, harga: 760, gambar: [wm('b/b5/Madina_Hilton.JPG')] },
  { id: 'kayan-international', nama: 'Kayan International', bandar: 'Madinah', jarak: '±200 m', sajian: '3 kali sajian', juara: true, harga: 330, gambar: hiasan('Madinah', 0), hiasan: true },
  { id: 'diwan-rose', nama: 'Diwan Rose', bandar: 'Madinah', jarak: '±250 m', juara: true, harga: 310, gambar: hiasan('Madinah', 1), hiasan: true },
  { id: 'grand-plaza', nama: 'Grand Plaza', bandar: 'Madinah', juara: true, harga: 350, gambar: hiasan('Madinah', 2), hiasan: true },
  { id: 'salma-al-masi', nama: 'Salma Al Masi', bandar: 'Madinah', harga: 450, gambar: [wm('9/9a/Hotel_Salma_Al-Masi_%28Umroh_Ramadhan_2023%29-2.jpg'), wm('8/84/Hotel_Salma_Al-Masi_%28Umroh_Ramadhan_2023%29-3.jpg')] },
  { id: 'madina-kareem', nama: 'Madina Kareem', bandar: 'Madinah', harga: 390, gambar: [wm('0/0f/Madina_Kareem_Hotel_-_panoramio.jpg')] }
];
// Kredit gambar Commons yang dipapar terus (bukan salinan tempatan)
if (typeof KREDIT !== 'undefined') KREDIT.push(...[
  [wm('9/94/Conrad_Hotel_Makkah_1.jpg'), 'King Eliot', 'CC BY-SA 4.0', 'Conrad_Hotel_Makkah_1.jpg'], [wm('a/a5/Jabl_e_Omar_Conrad_Makkah.jpg'), 'King Eliot', 'CC BY-SA 4.0', 'Jabl_e_Omar_Conrad_Makkah.jpg'],
  [wm('9/98/Hilton_Hotel_Makkah.jpg'), 'King Eliot', 'CC BY-SA 4.0', 'Hilton_Hotel_Makkah.jpg'], [wm('3/38/Hilton_Hotel_-_panoramio_%282%29.jpg'), 'khadim-un-nabi Rao', 'CC BY-SA 3.0', 'Hilton_Hotel_-_panoramio_(2).jpg'],
  [wm('3/39/Anjum_Hotel_Makkah_1.jpg'), 'King Eliot', 'CC BY-SA 4.0', 'Anjum_Hotel_Makkah_1.jpg'], [wm('c/c2/Anjum_Hotel_Makkah_2.jpg'), 'King Eliot', 'CC BY-SA 4.0', 'Anjum_Hotel_Makkah_2.jpg'],
  [wm('d/dd/Hotel_Rehab_Al-Akhir_%28Umroh_Ramadhan_2023%29-1.jpg'), 'Indonesiagood', 'CC BY 4.0', 'Hotel_Rehab_Al-Akhir_(Umroh_Ramadhan_2023)-1.jpg'], [wm('6/68/Hotel_Rehab_Al-Akhir_%28Umroh_Ramadhan_2023%29-2.jpg'), 'Indonesiagood', 'CC BY 4.0', 'Hotel_Rehab_Al-Akhir_(Umroh_Ramadhan_2023)-2.jpg'],
  [wm('d/dc/Tower_Hotel_wadi.e.ibrahim_-_panoramio_%281%29.jpg'), 'khadim-un-nabi Rao', 'CC BY-SA 3.0', 'Tower_Hotel_wadi.e.ibrahim_-_panoramio_(1).jpg'],
  [WMU + '8/8f/Shaza_Al_Madina_Hotel_Exterior.jpg', 'Shazaalmadina', 'CC BY-SA 3.0', 'Shaza_Al_Madina_Hotel_Exterior.jpg'], [WMU + '3/34/Deluxe_Room_at_Shaza_Al_Madina.jpg', 'Shazaalmadina', 'CC BY-SA 3.0', 'Deluxe_Room_at_Shaza_Al_Madina.jpg'],
  [WMU + 'c/c6/View_of_the_Harem_from_Arabesque_Restaurant_at_Shaza_Al_Madina.jpg', 'Shazaalmadina', 'CC BY-SA 3.0', 'View_of_the_Harem_from_Arabesque_Restaurant_at_Shaza_Al_Madina.jpg'], [WMU + '4/46/Shaza_Al_Madina_Lobby_Entrance.jpg', 'Shazaalmadina', 'CC BY-SA 3.0', 'Shaza_Al_Madina_Lobby_Entrance.jpg'],
  [wm('b/b5/Madina_Hilton.JPG'), 'Ummat (English Wikipedia)', 'Domain awam', 'Madina_Hilton.JPG'],
  [wm('9/9a/Hotel_Salma_Al-Masi_%28Umroh_Ramadhan_2023%29-2.jpg'), 'Indonesiagood', 'CC BY 4.0', 'Hotel_Salma_Al-Masi_(Umroh_Ramadhan_2023)-2.jpg'], [wm('8/84/Hotel_Salma_Al-Masi_%28Umroh_Ramadhan_2023%29-3.jpg'), 'Indonesiagood', 'CC BY 4.0', 'Hotel_Salma_Al-Masi_(Umroh_Ramadhan_2023)-3.jpg'],
  [wm('0/0f/Madina_Kareem_Hotel_-_panoramio.jpg'), 'khadim-un-nabi Rao', 'CC BY-SA 3.0', 'Madina_Kareem_Hotel_-_panoramio.jpg'],
  [WMU + '3/3f/Saudia_wordmark_logo.svg', 'Saudia', 'Domain awam (logo teks)', 'Saudia_wordmark_logo.svg'], [WMU + '8/8b/AirAsia_X_Logo.svg', 'AirAsia X', 'Domain awam (logo teks)', 'AirAsia_X_Logo.svg'],
  [WMU + '7/75/Qatar_Airways_logo.svg', 'Qatar Airways', 'Domain awam (logo teks)', 'Qatar_Airways_logo.svg']
].map(([fail, pencipta, lesen, f]) => ({ fail, pencipta, lesen, sumber: 'https://commons.wikimedia.org/wiki/File:' + f, nota: 'Dipapar terus dari Wikimedia Commons' })));

function diy() {
  if (!S.diy) {
    const pergi = tambahHari(hariIni(), 45), lama = store.get('diy');
    S.diy = { pergi, pulang: tambahHari(pergi, 10), bil: 2, bilik: 0, ke: 'JED', tiket: '', makkah: '', madinah: '', malam: {}, transport: [], lain: [], mutawwif: '', tab: 'hotel', bandar: 'Makkah', ...(lama && lama.v === 4 ? lama : {}), v: 4 };
    if (S.diy.pergi < tambahHari(hariIni(), 14)) { S.diy.pergi = pergi; S.diy.pulang = tambahHari(pergi, 10); }
  }
  return S.diy;
}
const simpanDiy = () => store.set('diy', S.diy);
const malamJumlah = x => x.pergi && x.pulang ? Math.max(1, Math.round((Date.parse(x.pulang) - Date.parse(x.pergi)) / 864e5)) : 10;
const srcGb = g => /^https?:/.test(g) ? g : (JT.gambar && JT.gambar[g]) || '';
const cariHotel = id => OTA.hotel.find(h => h.id === id);
const kunciBandar = b => b === 'Makkah' ? 'makkah' : 'madinah';
const masjidBandar = b => b === 'Makkah' ? 'Masjidil Haram' : 'Masjid Nabawi';
// Bilik: lalai satu bilik untuk setiap 4 orang, boleh ditambah sehingga satu bilik seorang
const bilikMin = x => Math.ceil(x.bil / 4);
const bilikDiy = x => Math.max(bilikMin(x), Math.min(x.bil, x.bilik || 0));
// Malam setiap bandar: jika hotel di bandar satu lagi turut dipilih, malam dibahagi (boleh ubah). Jika tidak, semua malam di sini.
function malamBandar(x, b) {
  const jum = malamJumlah(x), lain = b === 'Makkah' ? x.madinah : x.makkah;
  if (!lain || jum < 2) return jum;
  const mk = Math.max(1, Math.min(jum - 1, x.malam.Makkah != null ? x.malam.Makkah : Math.ceil(jum / 2)));
  return b === 'Makkah' ? mk : jum - mk;
}
function itemDipilih() {
  const x = diy(), bil = x.bil, malam = malamJumlah(x), bilik = bilikDiy(x), L = [];
  for (const b of ['Makkah', 'Madinah']) {
    const h = cariHotel(x[kunciBandar(b)]); if (!h) continue;
    const n = malamBandar(x, b);
    L.push({ jenis: 'hotel', id: h.id, nama: h.nama, butir: `${b} · ${n} malam · ${bilik} bilik`, malam: n, anggaran: h.harga * n * bilik, gb: srcGb(h.gambar[0]), ikon: 'katil', pautan: '#/rancang/hotel/' + h.id });
  }
  const t = OTA.tiket.find(o => o.id === x.tiket);
  if (t) L.push({ jenis: 'tiket', id: t.id, nama: `${t.nama} · ${t.dari} ke ${t.ke}`, butir: `Pergi balik · ${t.nota} · ${bil} orang`, anggaran: t.harga * bil, ikon: 'pesawat', pautan: '#/rancang/tiket' });
  for (const id of x.transport) { const o = OTA.transport.find(y => y.id === id); if (o) L.push({ jenis: 'transport', id: o.id, nama: o.nama, butir: o.unit === 'seorang' ? `${bil} orang` : '1 kenderaan', anggaran: o.unit === 'seorang' ? o.harga * bil : o.harga, ikon: /tren/.test(o.id) ? 'tren' : 'bas', pautan: '#/rancang/transport' }); }
  if (false) { const m = cariMutawwif(x.mutawwif); L.push({ jenis: 'mutawwif', id: x.mutawwif, nama: m ? m.nama : 'Mutawwif', butir: `Mutawwif · ${malam + 1} hari`, anggaran: OTA.mutawwifSehari * (malam + 1), ikon: 'orang', pautan: '#/rancang/mutawwif' }); }
  for (const id of x.lain) { const o = OTA.lain.find(y => y.id === id); if (o) L.push({ jenis: o.jenis, id: o.id, nama: o.nama, butir: `${bil} orang`, anggaran: o.harga * bil, ikon: o.jenis === 'visa' ? 'fail' : 'pin', pautan: '#/rancang/visa' }); }
  return L;
}
const radio = on => `<span class="ota-radio" aria-hidden="true">${on ? ic('betul') : ''}</span>`;
const fJulat = x => `${fTkh(x.pergi)} – ${fTkh(x.pulang)}`;
function barisPilih(jenis, id, on, isi) {
  return `<button type="button" class="ota-baris" data-aksi="ota-pilih" data-jenis="${jenis}" data-nilai="${esc(id)}" aria-pressed="${!!on}">${isi}${radio(on)}</button>`;
}
const TAB_OTA = [['hotel', 'Hotel', 'katil'], ['tiket', 'Flight', 'pesawat'], ['transport', 'Transport', 'bas'], ['visa', 'Visa', 'fail']];
function bilTab(k, x) { return k === 'hotel' ? (x.makkah ? 1 : 0) + (x.madinah ? 1 : 0) : k === 'tiket' ? +!!x.tiket : k === 'transport' ? x.transport.length : k === 'mutawwif' ? +!!x.mutawwif : x.lain.length; }

/* ----- Hotel: senarai dan halaman butiran ----- */
const lokasiHotel = h => [h.kawasan, h.jarak ? `${h.jarak} dari ${masjidBandar(h.bandar)}` : ''].filter(Boolean).join(' · ') || h.bandar;
const galeriHotel = (h, kelas) => { const G = h.gambar.map(srcGb).filter(Boolean); return `<div class="${kelas}" data-bil="${G.length}">${G.map((g, i) => `<img src="${esc(g)}" alt="${esc(h.hiasan ? h.bandar : h.nama)} ${i + 1}" loading="${i ? 'lazy' : 'eager'}" referrerpolicy="no-referrer">`).join('')}</div>${G.length > 1 ? `<span class="htl-bil">${ic('imej')}${G.length}</span>` : ''}`; };
function kadHotel(h, x) {
  const on = x[kunciBandar(h.bandar)] === h.id, n = malamBandar(x, h.bandar), bilik = bilikDiy(x), url = '#/rancang/hotel/' + esc(h.id);
  return `<article class="htl${on ? ' dipilih' : ''}">
    <a class="htl-gb" href="${url}" aria-label="${esc(h.nama)}">${galeriHotel(h, 'htl-galeri')}
      <span class="htl-lencana">${on ? `<span class="htl-tag gelap">${ic('betul')}Dalam trip</span>` : ''}${h.juara ? '<span class="htl-tag">Hotel pakej Juara</span>' : ''}</span>
    </a>
    <a class="htl-isi" href="${url}">
      <span class="htl-atas"><b class="htl-nama">${esc(h.nama)}</b>${h.bintang ? `<span class="htl-bintang">${ic('bintang')}${h.bintang}</span>` : ''}</span>
      <span class="htl-meta">${esc(lokasiHotel(h))}</span>
      ${h.sajian ? `<span class="htl-meta">${esc(h.sajian)}</span>` : ''}
      <span class="htl-harga"><b class="num">${rm(h.harga)}</b> semalam <span class="htl-jum">· ${rm(h.harga * n * bilik)} untuk ${n} malam</span></span>
    </a>
  </article>`;
}
function tabHotel(x) {
  const b = x.bandar === 'Madinah' ? 'Madinah' : 'Makkah';
  const susun = { murah: (p, q) => p.harga - q.harga, mahal: (p, q) => q.harga - p.harga, dekat: (p, q) => (parseInt(String(p.jarak || '').replace(/\D/g, ''), 10) || 9999) - (parseInt(String(q.jarak || '').replace(/\D/g, ''), 10) || 9999) }[x.susun];
  const L = OTA.hotel.filter(h => h.bandar === b); if (susun) L.sort(susun);
  return `<div class="ota-alat">
    <div class="ota-seg" role="tablist">${['Makkah', 'Madinah'].map(k => `<button type="button" role="tab" aria-selected="${k === b}" data-aksi="ota-bandar" data-nilai="${k}">${k}${x[kunciBandar(k)] ? ic('betul') : ''}</button>`).join('')}</div>
    <select class="input ota-susun" data-ota="susun" aria-label="Susun hotel">${[['', 'Disyorkan'], ['murah', 'Harga terendah'], ['mahal', 'Harga tertinggi'], ['dekat', 'Paling dekat masjid']].map(([k, n]) => `<option value="${k}"${(x.susun || '') === k ? ' selected' : ''}>${n}</option>`).join('')}</select>
  </div>
  <p class="kecil redup" style="margin:0">${L.length} hotel di ${b} · ${malamBandar(x, b)} malam · ${bilikDiy(x)} bilik untuk ${x.bil} orang</p>
  <div class="htl-grid">${L.map(h => kadHotel(h, x)).join('')}</div>`;
}
function vHotel(id) {
  const h = cariHotel(id), x = diy();
  if (!h) return kosong('IL-07', 'Tiada', 'Hotel tidak dijumpai', 'Lihat semua hotel di Makkah dan Madinah.', '<a class="btn" href="#/rancang/hotel">Senarai hotel</a>');
  const kunci = kunciBandar(h.bandar), on = x[kunci] === h.id, lainB = h.bandar === 'Makkah' ? 'Madinah' : 'Makkah', adaLain = !!x[kunciBandar(lainB)];
  const jum = malamJumlah(x), n = malamBandar(x, h.bandar), bilik = bilikDiy(x), jumlah = h.harga * n * bilik;
  const fakta = [['pin', 'Lokasi', lokasiHotel(h)], h.sajian ? ['hadiah', 'Sajian', h.sajian] : null, ['orang', 'Bilik', 'Sehingga 4 orang sebilik'], ['perisai', 'Tempahan', 'Disahkan oleh staf Juara']].filter(Boolean);
  return `
  <a href="#/rancang/hotel" class="pautan-balik" data-aksi="ota-bandar-senyap" data-nilai="${h.bandar}">${ic('kembali')}Hotel di ${h.bandar}</a>
  <div class="htl-hero-bingkai">${galeriHotel(h, 'htl-hero')}</div>
  ${h.hiasan ? `<p class="kecil redup" style="margin:-12px 0 0">Gambar suasana ${h.bandar}. Foto hotel dikemas kini oleh Juara.</p>` : ''}
  <header class="stack" style="gap:6px">
        <span class="htl-lencana statik">${h.juara ? '<span class="htl-tag">Hotel pakej Juara</span>' : ''}${h.bintang ? `<span class="htl-tag">${ic('bintang')}${h.bintang} bintang</span>` : ''}</span>
        <h1 style="margin:0">${esc(h.nama)}</h1>
        <p class="redup" style="margin:0">Hotel di ${h.bandar}${h.kawasan ? ', ' + esc(h.kawasan) : ''}</p>
  </header>
  <div class="htl-fakta">${fakta.map(([i, l, v]) => `<div>${ic(i)}<span><span class="kecil redup">${l}</span><b>${esc(v)}</b></span></div>`).join('')}</div>
  <div class="dua-lajur htl-butir">
    <div class="kiri">
      ${h.juara ? panel('Kenapa hotel ini', `<p style="margin:0">Ini hotel yang Juara guna untuk jemaah pakej umrah${h.jarak ? `, ${esc(h.jarak)} dari ${masjidBandar(h.bandar)}` : ''}. Staf Juara biasa dengan hotel ini dan laluan ke masjid.</p>`) : ''}
      ${panel('Cara tempahan berjalan', `<ol class="langkah-ota">${[['Pilih tarikh dan bilik', 'Tukar bila-bila sebelum bayar.'], ['Bayar dalam apps', 'FPX, DuitNow QR atau kad.'], ['Juara sahkan bilik', 'Staf semak ketersediaan dengan hotel.'], ['Terima butiran penginapan', 'Dihantar kepada anda sebelum berlepas.']].map(([t, d], i) => `<li><span class="titik">${i + 1}</span><span><b>${t}</b><span class="kecil redup">${d}</span></span></li>`).join('')}</ol>`)}
      ${panel('Lengkapkan trip anda', `<div class="petak-diy">${[['tiket', 'Flight', 'KUL ke JED, MED', 'pesawat'], ['transport', 'Transport', 'Bas, tren, kereta', 'bas'], ['visa', 'Visa dan ziarah', 'Diuruskan Juara', 'fail']].map(([k, t, s, i]) => `<a href="#/rancang/${k}">${ic(i)}<span><b>${t}</b><span>${s}</span></span></a>`).join('')}</div>`)}
    </div>
    <aside class="kanan" aria-label="Tempah hotel">
      <div class="kad ringkasan htl-tempah" id="tempah-hotel">
        <div><b class="num" style="font-size:26px">${rm(h.harga)}</b> <span class="redup">semalam, sebilik</span></div>
        <div class="htl-medan">
          <label class="medan">Daftar masuk<input class="input" type="date" data-ota="pergi" min="${tambahHari(hariIni(), 14)}" value="${esc(x.pergi)}"></label>
          <label class="medan">Daftar keluar<input class="input" type="date" data-ota="pulang" min="${esc(tambahHari(x.pergi, 1))}" value="${esc(x.pulang)}"></label>
          <label class="medan">Tetamu${pilihOrang('data-ota="bil"', x.bil, 10)}</label>
          <div class="medan">Bilik<span class="ota-kira"><button type="button" data-aksi="ota-bilik" data-nilai="-1" aria-label="Kurang bilik"${bilik <= bilikMin(x) ? ' disabled' : ''}>${ic('tolak')}</button><b class="num">${bilik}</b><button type="button" data-aksi="ota-bilik" data-nilai="1" aria-label="Tambah bilik"${bilik >= x.bil ? ' disabled' : ''}>${ic('tambah')}</button></span></div>
        </div>
        ${adaLain ? `<div class="ota-malam"><span><b>${n} malam di ${h.bandar}</b><br><span class="kecil redup">${jum - n} malam di ${lainB}</span></span><span class="ota-stepper"><button type="button" data-aksi="ota-malam" data-nilai="${h.bandar === 'Makkah' ? -1 : 1}" aria-label="Kurang malam"${n <= 1 ? ' disabled' : ''}>${ic('tolak')}</button><button type="button" data-aksi="ota-malam" data-nilai="${h.bandar === 'Makkah' ? 1 : -1}" aria-label="Tambah malam"${n >= jum - 1 ? ' disabled' : ''}>${ic('tambah')}</button></span></div>` : ''}
        <dl class="ota-pecah">
          <div><dt>${rm(h.harga)} × ${n} malam × ${bilik} bilik</dt><dd class="num">${rm(jumlah)}</dd></div>
          <div class="jum"><dt>Jumlah</dt><dd class="num">${rm(jumlah)}</dd></div>
        </dl>
        <button class="btn penuh" type="button" data-aksi="htl-tempah" data-nilai="${esc(h.id)}">Tempah</button>
        <button class="btn garis penuh" type="button" data-aksi="htl-tambah" data-nilai="${esc(h.id)}">${on ? 'Buang dari trip' : 'Tambah ke trip, sambung pilih'}</button>
        <span class="kecil redup" style="text-align:center">Anda belum dicaj. Semak dahulu di langkah seterusnya.</span>
      </div>
    </aside>
  </div>
  <div class="bar-tempah ota-bar">
    <span style="display:flex;flex-direction:column;flex:1;min-width:0"><b class="num" style="font-size:20px">${rm(jumlah)}</b><span class="kecil redup">${n} malam · ${bilik} bilik</span></span>
    <button type="button" class="btn kecil" data-aksi="htl-tempah" data-nilai="${esc(h.id)}">Tempah</button>
  </div>`;
}

/* ----- Flight: cari laluan, pilih tarikh, pilih penerbangan ----- */
const logoSyarikat = o => `<span class="ota-logo${o.logo ? '' : ' kod'}">${o.logo ? `<img src="${esc(o.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : esc(o.kod)}</span>`;
const hariPendek = d => new Date(d + 'T00:00:00').toLocaleDateString('ms-MY', { weekday: 'short' });
function tabTiket(x) {
  const ke = x.ke === 'MED' ? 'MED' : 'JED', L = OTA.tiket.filter(o => o.ke === ke).sort((p, q) => (x.susunFlt === 'terus' ? (q.terus ? 1 : 0) - (p.terus ? 1 : 0) : 0) || p.harga - q.harga);
  const awal = tambahHari(hariIni(), 14), H = [-2, -1, 0, 1, 2].map(n => tambahHari(x.pergi, n)).filter(d => d >= awal);
  return `
  <div class="flt-cari">
    <div class="flt-laluan">
      <span><span class="kecil redup">Dari</span><b>Kuala Lumpur</b><span class="flt-kod">KUL</span></span>
      <span class="flt-anak" aria-hidden="true">${ic('pesawat')}</span>
      <span class="kanan"><span class="kecil redup">Ke</span><b>${BANDAR_FLT[ke]}</b><span class="flt-kod">${ke}</span></span>
    </div>
    <div class="ota-seg" role="tablist" aria-label="Destinasi">${[['JED', 'Jeddah'], ['MED', 'Madinah']].map(([k, n]) => `<button type="button" role="tab" aria-selected="${k === ke}" data-aksi="ota-ke" data-nilai="${k}">${n}</button>`).join('')}</div>
    <div class="flt-ringkas">${ic('kalendar')}<span>Pergi balik · pulang ${fTkh(x.pulang, 1)}</span><span>${ic('orang')}${x.bil} orang · Ekonomi</span></div>
  </div>
  <div class="flt-hari" role="group" aria-label="Tarikh pergi">${H.map(d => `<button type="button" data-aksi="ota-hari" data-nilai="${d}" aria-pressed="${d === x.pergi}"><span>${hariPendek(d)}</span><b>${fTkh(d)}</b></button>`).join('')}</div>
  <div class="ota-alat"><p class="kecil redup" style="margin:0;flex:1">${L.length} penerbangan ke ${BANDAR_FLT[ke]}</p><select class="input ota-susun" data-ota="susunFlt" aria-label="Susun penerbangan"><option value="">Harga terendah</option><option value="terus"${x.susunFlt === 'terus' ? ' selected' : ''}>Terus dahulu</option></select></div>
  <div class="ota-senarai">${L.map(o => { const on = x.tiket === o.id; return `<button type="button" class="flt" data-aksi="ota-pilih" data-jenis="tiket" data-nilai="${esc(o.id)}" aria-pressed="${on}">
    <span class="flt-atas">${logoSyarikat(o)}<b>${esc(o.nama)}</b>${o.promo ? '<span class="ota-tag">Promosi</span>' : ''}<span class="flt-jenis${o.terus ? ' terus' : ''}">${o.terus ? 'Terus' : '1 transit'}</span></span>
    <span class="flt-tengah"><span class="flt-hujung"><b>${o.dari}</b><span>${BANDAR_FLT[o.dari]}</span></span><span class="ota-garis">${ic('pesawat')}</span><span class="flt-hujung kanan"><b>${o.ke}</b><span>${BANDAR_FLT[o.ke]}</span></span></span>
    <span class="flt-bawah"><span class="kecil redup">${esc(o.nota)} · pergi balik</span><span class="flt-harga"><b class="num">${rm(o.harga)}</b><span class="kecil redup">seorang</span></span><span class="flt-pilih">${on ? ic('betul') + 'Dipilih' : 'Pilih'}</span></span>
  </button>`; }).join('')}</div>`;
}
const tabSenarai = (jenis, L, on, ikon) => `<div class="ota-senarai">${L.map(o => barisPilih(jenis, o.id, on(o), `
    <span class="ota-logo lembut">${ic(ikon(o))}</span>
    <span class="ota-utama"><b>${esc(o.nama)}</b><span class="kecil redup">${esc(o.butir)}</span></span>
    <span class="ota-harga"><b class="num">${rm(o.harga)}</b><span class="kecil redup">${o.unit}</span></span>`)).join('')}</div>`;
function tabMutawwif(x) {
  if (!S.mutawwif) return rangka(2, 160);
  const M = S.mutawwif.filter(m => m.gambar).slice(0, 12);
  if (!M.length) return '<p class="redup" style="margin:0">Senarai mutawwif belum dapat dimuat. Cuba lagi sebentar.</p>';
  return `<p class="kecil redup" style="margin:0">Mutawwif peribadi sepanjang trip, ${rm(OTA.mutawwifSehari)} sehari.</p>
  <div class="ota-mtw">${M.map(m => `<button type="button" class="ota-mtw-kad" data-aksi="ota-pilih" data-jenis="mutawwif" data-nilai="${esc(m.kod)}" aria-pressed="${x.mutawwif === m.kod}">${fotoMutawwif(m)}${radio(x.mutawwif === m.kod)}<span><b>${esc(m.nama)}</b><span class="kecil redup">${esc(m.cawangan || 'Juara Travel')}</span></span></button>`).join('')}</div>
  <a class="pautan-kecil" href="#/mutawwif">Lihat semua ${S.mutawwif.length} mutawwif</a>`;
}
// Baris item dalam ringkasan trip (gambar kecil atau ikon, nama, butiran, harga, butang buang)
function senaraiTroli(L, pautan) {
  return L.map(i => `<div class="trip-item">${i.gb ? `<img class="trip-gb" src="${esc(i.gb)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="trip-gb ikon">${ic(i.ikon || 'beg')}</span>`}<span class="trip-teks">${pautan ? `<a href="${esc(i.pautan)}"><b>${esc(i.nama)}</b></a>` : `<b>${esc(i.nama)}</b>`}<span class="kecil redup">${esc(i.butir)}</span></span><span class="num trip-harga">${rm(i.anggaran)}</span><button type="button" class="ota-buang" data-aksi="ota-buang" data-jenis="${esc(i.jenis)}" data-nilai="${esc(i.id)}" aria-label="Buang ${esc(i.nama)}">${ic('tutup')}</button></div>`).join('');
}
function kepalaTrip(x) {
  return `<div class="ota-trip">
      <button type="button" class="ota-trip-isi" data-aksi="ota-ubah-trip" aria-expanded="${!!S.diyUbah}">
        <span>${ic('kalendar')}<b>${fJulat(x)}</b><span class="kecil redup">${malamJumlah(x)} malam</span></span>
        <span>${ic('orang')}<b>${x.bil} orang</b></span>
        <span class="ota-trip-ubah">${S.diyUbah ? 'Siap' : 'Ubah'}</span>
      </button>
      ${S.diyUbah ? `<div class="ota-trip-borang">
        <label class="medan">Pergi<input class="input" type="date" data-ota="pergi" min="${tambahHari(hariIni(), 14)}" value="${esc(x.pergi)}"></label>
        <label class="medan">Pulang<input class="input" type="date" data-ota="pulang" min="${esc(tambahHari(x.pergi, 1))}" value="${esc(x.pulang)}"></label>
        <label class="medan">Pengembara${pilihOrang('data-ota="bil"', x.bil, 10)}</label>
      </div>` : ''}
    </div>`;
}
function vRancang(a0, a1) {
  const x = diy();

  if (a0 === 'semak') return vSemakDiy();
  if (a0 === 'hotel' && a1) return vHotel(a1);
  if (a0 && TAB_OTA.some(t => t[0] === a0) && x.tab !== a0) { x.tab = a0; simpanDiy(); }
  const L = itemDipilih(), jumlah = L.reduce((s, i) => s + i.anggaran, 0), tab = TAB_OTA.some(t => t[0] === x.tab) ? x.tab : 'hotel';
  const isi = { hotel: () => tabHotel(x), tiket: () => tabTiket(x), transport: () => tabSenarai('transport', OTA.transport, o => x.transport.includes(o.id), o => /tren/.test(o.id) ? 'tren' : 'bas'),
    visa: () => tabSenarai('lain', OTA.lain, o => x.lain.includes(o.id), o => o.jenis === 'visa' ? 'fail' : 'pin') };
  const troli = `<div class="kad ota-troli">
      <div class="ota-troli-kepala"><b>Trip anda</b><span class="kecil redup">${L.length} item</span></div>
      ${L.length ? senaraiTroli(L) : '<p class="kecil redup" style="margin:0">Belum ada pilihan. Mula dengan hotel atau flight.</p>'}
      <div class="ota-jumlah"><span class="kecil redup">Jumlah</span><b class="num">${rm(jumlah)}</b></div>
      ${L.length ? `<a class="btn penuh" href="#/rancang/semak">Semak dan bayar</a>` : ''}
    </div>`;
  return `
  <div class="ota">
  <header class="ota-kepala">
    <div class="stack" style="gap:4px"><h1>DIY Trip</h1><p class="redup" style="margin:0">Tempah hotel, flight dan transport umrah sendiri. Bayar terus dalam apps.</p></div>
    ${kepalaTrip(x)}
  </header>
  <nav class="ota-tab" role="tablist">${TAB_OTA.map(([k, n, i]) => { const b = bilTab(k, x); return `<button type="button" role="tab" aria-selected="${k === tab}" data-aksi="ota-tab" data-nilai="${k}">${ic(i)}<span>${n}</span>${b ? `<span class="ota-bil">${b}</span>` : ''}</button>`; }).join('')}</nav>
  <div class="dua-lajur">
    <div class="kiri">
      <section class="ota-isi">${isi[tab]()}</section>
      <p class="ota-nota-kaki">${ic('info')}<span>Harga dalam Ringgit Malaysia. Ketersediaan disahkan oleh Juara selepas tempahan.</span></p>
    </div>
    <aside class="kanan ota-aside ota-desktop" id="troli-diy">${troli}</aside>
  </div>
  </div>
  <div class="bar-tempah ota-bar">
    <span style="display:flex;flex-direction:column;flex:1;min-width:0"><b class="num" style="font-size:20px">${rm(jumlah)}</b><span class="kecil redup">${L.length ? `${L.length} item dalam trip` : 'Belum ada pilihan'}</span></span>
    ${L.length ? '<a class="btn kecil" href="#/rancang/semak">Semak dan bayar</a>' : '<button type="button" class="btn kecil" disabled>Semak dan bayar</button>'}
  </div>`;
}

/* ----- Semak dan bayar ----- */
function simpanDrafDiy() { const f = $('borang-diy'); if (f) S.drafDiy = Object.fromEntries(new FormData(f)); }
function vSemakDiy() {
  const x = diy(), L = itemDipilih(), jumlah = L.reduce((s, i) => s + i.anggaran, 0), dr = S.drafDiy || {};
  if (!L.length) return kosong('IL-07', 'Tiada', 'Trip anda masih kosong', 'Pilih hotel, flight atau transport dahulu.', '<a class="btn" href="#/rancang">Mula pilih</a>');
  const adaTiket = !!x.tiket;
  return `
  <a href="#/rancang" class="pautan-balik">${ic('kembali')}Sambung pilih</a>
  <div class="stack" style="gap:10px"><h1 style="margin:0">Semak dan bayar</h1>${langkahBeli(1)}</div>
  <div class="dua-lajur ota-semak-susun">
    <div class="kiri">
      <section class="panel">
        <div class="panel-kepala"><h2>Trip anda</h2><a href="#/rancang">Ubah</a></div>
        ${kepalaTrip(x)}
        <div class="trip-senarai">${senaraiTroli(L, true)}</div>
      </section>
      <form class="panel" id="borang-diy" data-borang="diy" novalidate>
        <div class="panel-kepala"><h2>Butiran anda</h2></div>
        <label class="medan">Nama penuh<input class="input" name="nama" autocomplete="name" required value="${esc(dr.nama || (S.user && S.user.displayName) || '')}"></label>
        <div class="dua-medan">
          <label class="medan">No WhatsApp<input class="input" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="012-345 6789" required value="${esc(dr.tel || '')}"></label>
          <label class="medan">Emel untuk resit (pilihan)<input class="input" name="emel" type="email" inputmode="email" autocomplete="email" value="${esc(dr.emel || (S.user && S.user.email) || '')}"></label>
        </div>
        ${adaTiket ? `<b>Nama penumpang</b><span class="kecil redup" style="margin-top:-8px">Eja seperti dalam pasport, untuk tiket penerbangan.</span>
        ${Array.from({ length: x.bil }, (_, i) => `<label class="medan">Penumpang ${i + 1}<input class="input" name="p${i}" autocomplete="off" autocapitalize="characters" value="${esc(dr['p' + i] || '')}"></label>`).join('')}` : ''}
        <label class="medan">Nota untuk Juara (pilihan)<textarea class="input" name="nota" rows="2" maxlength="200" placeholder="Permintaan khas, seperti bilik bersebelahan">${esc(dr.nota || '')}</textarea></label>
        <label class="ota-setuju"><input type="checkbox" name="setuju"${dr.setuju ? ' checked' : ''}><span>Saya setuju Juara guna maklumat ini untuk urusan tempahan (PDPA).</span></label>
        ${kotakEjen()}
        <p class="kecil" id="ralat-diy" role="alert" style="margin:0;color:var(--merah)"></p>
      </form>
    </div>
    <aside class="kanan" aria-label="Ringkasan harga">
      <div class="kad ringkasan">
        <b>Ringkasan harga</b>
        <dl class="ota-pecah">
          ${L.map(i => `<div><dt>${esc(i.nama)}<span class="kecil redup">${esc(i.butir)}</span></dt><dd class="num">${rm(i.anggaran)}</dd></div>`).join('')}
          <div class="jum"><dt>Jumlah</dt><dd class="num">${rm(jumlah)}</dd></div>
        </dl>
        <button class="btn penuh ota-desktop" type="submit" form="borang-diy">Teruskan ke bayaran</button>
        <span class="kecil redup">${ic('perisai')} Juara sahkan ketersediaan bilik dan tempat duduk selepas bayaran diterima.</span>
      </div>
    </aside>
  </div>
  <div class="bar-tempah ota-bar">
    <span style="display:flex;flex-direction:column;flex:1;min-width:0"><b class="num" style="font-size:20px">${rm(jumlah)}</b><span class="kecil redup">${L.length} item · ${x.bil} orang</span></span>
    <button type="submit" form="borang-diy" class="btn kecil">Teruskan ke bayaran</button>
  </div>`;
}
function hantarDiy(f) {
  const d = Object.fromEntries(new FormData(f)), salah = $('ralat-diy'), x = diy(), L = itemDipilih();
  const tel = String(d.tel || '').replace(/[^\d+]/g, ''), emel = String(d.emel || '').trim(), nama = String(d.nama || '').trim();
  const P = x.tiket ? Array.from({ length: x.bil }, (_, i) => String(d['p' + i] || '').trim().toUpperCase()) : [];
  S.drafDiy = d;
  const ralat = !L.length ? 'Pilih sekurang-kurangnya satu item.' : nama.length < 2 ? 'Isi nama penuh.' : tel.replace(/\D/g, '').length < 9 ? 'Isi nombor WhatsApp.' : emel && !/^\S+@\S+\.\S+$/.test(emel) ? 'Semak alamat emel.'
    : P.some(n => n.length < 2) ? 'Isi nama setiap penumpang seperti dalam pasport.' : !d.setuju ? 'Tanda persetujuan dahulu.' : '';
  if (ralat) { salah.textContent = ralat; salah.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  const jumlah = L.reduce((s, i) => s + i.anggaran, 0);
  S.bayar = { ota: 'diy', kod: 'DIY', jumlah, perihal: `DIY Trip · ${L.length} item · ${fJulat(x)} · ${x.bil} orang`, balik: '#/rancang/semak', labelBalik: 'Kembali ke semakan', nama, tel, emel,
    muatan: { jenis: 'diy', nama, tel, emel, bil: x.bil, pergi: x.pergi, pulang: x.pulang, nota: String(d.nota || '').trim(), setuju: true, jemaah: P.map(n => ({ nama: n })),
      item: L.map(i => ({ jenis: i.jenis, id: i.id, nama: i.nama, butir: i.butir, malam: i.malam || 0, anggaran: i.anggaran })), ...{} },
    ringkas: { tajuk: 'DIY Trip', baris: L.map(i => [i.nama, i.butir, i.anggaran]), butir: [['Tarikh', fJulat(x)], ['Pengembara', `${x.bil} orang`]],
      lepas: 'Staf Juara akan sahkan ketersediaan dan hubungi anda melalui WhatsApp dengan butiran tempahan.', seterusnya: ['#/rancang', 'Rancang trip lain'] } };
  location.hash = '#/bayar';
}

/* ===== Promosi khas =====
   Trip segera: tarikh umrah sebenar yang berlepas dalam 30 hari dan masih ada seat (data TravelDesk).
   Percutian promosi: bendera promosi dari TravelCRM. Flight promosi: dari senarai OTA.tiket. */
const HARI_SEGERA = 30, HARI_MIN = 5; // kurang 5 hari: tidak sempat urus visa, jadi tidak dipromosi
function tripSegera() {
  if (typeof semuaTarikh !== 'function' || !S.data) return [];
  return semuaTarikh().filter(({ t }) => t.k > 0 && hariKe(t.d) >= HARI_MIN && hariKe(t.d) <= HARI_SEGERA);
}
const tourPromo = () => (S.lawatan || []).filter(t => t.promo && t.tarikhAda);
const bilaBerlepas = d => { const n = hariKe(d); return n === 1 ? 'Esok' : `${n} hari lagi`; };
function kadPromoUmrah({ p, t }) {
  const [kod, lbl] = kodPakej(p);
  return `<a class="promo-kad" href="#/tempah/${esc(p.id)}/${esc(t.kod)}">
    <div class="promo-gb">${gb(kod, '', 'r169', p.nama)}<span class="promo-pita">Promosi</span></div>
    <div class="promo-isi">
      <div class="promo-atas"><b class="promo-nama">${esc(p.nama)}</b><span class="promo-masa">${bilaBerlepas(t.d)}</span></div>
      <span class="kecil redup">${fTkh(t.d)} – ${fTkh(t.p, 1)}${t.syarikat ? ' · ' + esc(t.syarikat) : ''} · ${esc(lbl)}</span>
      <span class="promo-harga"><b class="num">${rm(t.harga)}</b> <span class="redup">seorang · ${t.k} seat lagi</span></span>
    </div>
  </a>`;
}
function kadPromoTour(x) {
  return `<a class="promo-kad" href="#/lawatan/${esc(x.id)}">
    <div class="promo-gb">${gbUrl(x.gambar[0], x.tajuk, 'r169')}<span class="promo-pita">Promosi</span></div>
    <div class="promo-isi">
      <span class="kecil redup">${esc(x.negara)}${x.tempoh ? ' · ' + esc(x.tempoh) : ''}</span>
      <b class="promo-nama">${esc(x.tajuk)}</b>
      <div class="promo-kaki"><span><span class="kecil redup">Dari </span><b class="num">${rm(x.hargaMin)}</b></span></div>
    </div>
  </a>`;
}
function kadPromoTiket(o) {
  return `<a class="promo-kad tiket" href="#/rancang/tiket" data-aksi="ota-pilih-tiket" data-nilai="${esc(o.id)}">
    <div class="promo-isi">
      <div class="promo-tiket-atas">${logoSyarikat(o)}<span class="promo-pita statik">Promosi</span></div>
      <span class="ota-laluan"><b>${esc(o.dari)}</b><span class="ota-garis">${ic('pesawat')}</span><b>${esc(o.ke)}</b></span>
      <span class="kecil redup">${esc(o.nama)} · ${esc(o.nota)}</span>
      <div class="promo-kaki"><span><b class="num">${rm(o.harga)}</b><span class="kecil redup"> seorang, pergi balik</span></span></div>
    </div>
  </a>`;
}
// Petak Tempah sendiri di skrin utama (pintasan ke tab DIY Trip)
function panelTempahSendiri() {
  const nH = b => OTA.hotel.filter(h => h.bandar === b).length;
  const L = [['hotel', 'Hotel', `${nH('Makkah') + nH('Madinah')} hotel, Makkah dan Madinah`, 'katil'], ['tiket', 'Flight', 'KUL ke JED, MED', 'pesawat'], ['transport', 'Transport', 'Bas, tren, kereta', 'bas']];
  return panel('Tempah sendiri', `<div class="petak-diy">${L.map(([k, n, sub, i]) => `<a href="#/rancang/${k}">${ic(i)}<span><b>${n}</b><span>${sub}</span></span></a>`).join('')}</div>`, '<a href="#/rancang">DIY Trip</a>');
}
function panelPromosi() {
  if (!S.lawatan && !S.lawatanRalat && typeof muatLawatan === 'function') muatLawatan();
  const U = tripSegera(), T = tourPromo(), F = OTA.tiket.filter(o => o.promo);
  const satu = U.filter((x, i) => U.findIndex(y => y.p.id === x.p.id) === i);
  const kad = [...satu.slice(0, 4).map(kadPromoUmrah), ...T.slice(0, 2).map(kadPromoTour), ...F.map(kadPromoTiket)];
  if (!kad.length) return '';
  return panel('Berlepas tidak lama lagi', `<div class="promo-rel">${kad.join('')}</div>`, '<a href="#/promosi">Semua</a>', 'promo-panel');
}
function vPromosi() {
  if (!S.data) return rangka(1, 120) + rangka(3, 220);
  if (!S.lawatan && !S.lawatanRalat && typeof muatLawatan === 'function') muatLawatan();
  const U = tripSegera(), T = tourPromo(), F = OTA.tiket.filter(o => o.promo);
  const bah = (tajuk, nota, L) => L.length ? `<section class="stack" style="gap:12px"><div><h2 style="margin:0">${tajuk}</h2>${nota ? `<p class="kecil redup" style="margin:2px 0 0">${nota}</p>` : ''}</div><div class="grid-promo">${L.join('')}</div></section>` : '';
  const isi = bah('Trip segera', `Umrah berlepas dalam ${HARI_SEGERA} hari. Seat terhad.`, U.map(kadPromoUmrah))
    + bah('Percutian', '', T.map(kadPromoTour))
    + bah('Flight', 'Kuala Lumpur ke Jeddah, pergi balik.', F.map(kadPromoTiket));
  return `<div class="stack" style="gap:4px"><h1>Promosi khas</h1><p class="redup">Tempah sebelum seat habis.</p></div>
  ${isi || '<p class="redup">Tiada promosi buat masa ini.</p>'}`;
}

/* ===== Peristiwa (dipanggil dari kedai.js) ===== */
function aksiOta(a, v, el) {
  if (a === 'ota-pilih') {
    const x = diy(), j = el.dataset.jenis;
    if (j === 'transport' || j === 'lain') x[j] = x[j].includes(v) ? x[j].filter(y => y !== v) : [...x[j], v];
    else x[j] = x[j] === v ? '' : v;
    simpanDiy(); if (j === 'mutawwif' && laluan().nama === 'mutawwif') toast(x[j] ? 'Ditambah ke DIY Trip' : 'Dibuang dari DIY Trip');
    render(false);
  }
  else if (a === 'mtw-pilih' || a === 'mtw-tempah') {
    const m = cariMutawwif(v); if (!m) return true;
    if (a === 'mtw-pilih' && mtwPilih() && mtwPilih().kod === v) { S.mutawwifPilih = null; store.set('mutawwifPilih', null); toast('Pilihan mutawwif dibuang'); render(false); return true; }
    S.mutawwifPilih = { kod: m.kod, nama: m.nama, contoh: false }; store.set('mutawwifPilih', S.mutawwifPilih);
    if (a === 'mtw-pilih') { toast('Mutawwif dipilih. Sekarang pilih pakej umrah.'); location.hash = '#/pakej'; }
  }
  else if (a === 'htl-tempah' || a === 'htl-tambah') {
    const h = cariHotel(v), x = diy(); if (!h) return true;
    const kunci = kunciBandar(h.bandar), lainB = h.bandar === 'Makkah' ? 'Madinah' : 'Makkah';
    if (a === 'htl-tempah') { x[kunci] = h.id; simpanDiy(); location.hash = '#/rancang/semak'; }
    else if (x[kunci] === h.id) { x[kunci] = ''; simpanDiy(); toast('Dibuang dari trip'); render(false); }
    else { x[kunci] = h.id; x.tab = 'hotel'; const perluLain = !x[kunciBandar(lainB)]; if (perluLain) x.bandar = lainB; simpanDiy(); toast(perluLain ? `Ditambah. Pilih hotel di ${lainB} pula, atau terus semak.` : 'Ditambah ke trip'); location.hash = '#/rancang/hotel'; }
  }
  else if (a === 'ota-bilik') { const x = diy(); x.bilik = Math.max(bilikMin(x), Math.min(x.bil, bilikDiy(x) + (+v))); simpanDiy(); render(false); }
  else if (a === 'ota-ke') { const x = diy(); x.ke = v === 'MED' ? 'MED' : 'JED'; simpanDiy(); render(false); }
  else if (a === 'ota-hari') { const x = diy(), lama = malamJumlah(x); x.pergi = v; x.pulang = tambahHari(v, lama); simpanDiy(); render(false); }
  else if (a === 'ota-bandar-senyap') { const x = diy(); x.bandar = v; x.tab = 'hotel'; simpanDiy(); }
  else if (a === 'ota-pilih-tiket') { const x = diy(), o = OTA.tiket.find(y => y.id === v); x.tiket = v; x.tab = 'tiket'; if (o) x.ke = o.ke; simpanDiy(); }
  else if (a === 'ota-tab') { const x = diy(); x.tab = v; history.replaceState(null, '', '#/rancang/' + v); S.diyUbah = false; simpanDiy(); render(false); const n = document.querySelector('.ota-tab'); if (n) { const t = n.getBoundingClientRect().top + scrollY - 80; if (scrollY > t) window.scrollTo({ top: t }); } }
  else if (a === 'ota-malam') { const x = diy(), jum = malamJumlah(x); x.malam = { Makkah: Math.max(1, Math.min(jum - 1, malamBandar(x, 'Makkah') + (+v))) }; simpanDiy(); render(false); }
  else if (a === 'ota-buang') { simpanDrafDiy(); const x = diy(), j = el.dataset.jenis; if (j === 'hotel') { if (x.makkah === v) x.makkah = ''; if (x.madinah === v) x.madinah = ''; } else if (j === 'transport') x.transport = x.transport.filter(y => y !== v); else if (j === 'tiket' || j === 'mutawwif') x[j] = ''; else x.lain = x.lain.filter(y => y !== v); simpanDiy(); render(false); }
  else if (a === 'ota-bandar') { diy().bandar = v; simpanDiy(); render(false); }
  else if (a === 'ota-ubah-trip') { simpanDrafDiy(); S.diyUbah = !S.diyUbah; render(false); }
  else if (a === 'mtw-buang') { S.mutawwifPilih = null; store.set('mutawwifPilih', null); render(false); }
  else if (a === 'badal-jenis') { S.drafBadal = { ...(S.drafBadal || {}), jenis: v }; if (laluan().nama === 'badal') render(false); }
  else return typeof aksiTempat === 'function' && aksiTempat(a, v);
  return true;
}
function ubahOta(el) {
  const k = el.dataset.ota; if (!k) return false;
  if (k === 'mtw-cari') { S.mutawwifCari = el.value; const p = el.selectionStart; render(false); const n = document.querySelector('[data-ota="mtw-cari"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } return true; }
  simpanDrafDiy();
  const x = diy();
  if (k === 'pergi' && el.value) { const lama = malamJumlah(x); x.pergi = el.value; if (!x.pulang || x.pulang <= x.pergi) x.pulang = tambahHari(x.pergi, lama); }
  else if (k === 'pulang' && el.value) x.pulang = el.value > x.pergi ? el.value : tambahHari(x.pergi, 1);
  else if (k === 'bil') { x.bil = +el.value || 1; x.bilik = 0; }
  else if (k === 'susun' || k === 'susunFlt') x[k] = el.value;
  simpanDiy(); render(false); return true;
}
function hantarOta(f, e) {
  if (f.dataset.borang === 'badal') { e.preventDefault(); hantarBadal(f); return true; }
  if (f.dataset.borang === 'diy') { e.preventDefault(); hantarDiy(f); return true; }
  return false;
}
// Ringkasan untuk panel staf
function butirOta(r) {
  if (r.jenis === 'badal' && r.badal) return `<div class="kecil redup" style="margin-top:4px">Bagi pihak ${esc(r.badal.nama)} (${esc(r.badal.hubungan || '-')}, ${r.badal.sebab === 'uzur' ? 'uzur' : 'telah meninggal'}, ${r.badal.jantina === 'P' ? 'perempuan' : 'lelaki'})${r.badal.bulan ? ' · ' + esc(r.badal.bulan) : ''}${r.harga ? ' · ' + rm(r.harga) : ''}</div>`;
  if (r.jenis === 'diy' && Array.isArray(r.item)) return `<div class="kecil redup" style="margin-top:4px">${esc(r.pergi || '')}${r.pulang ? ' hingga ' + esc(r.pulang) : ''}<br>${r.item.map((i, n) => `${n + 1}. ${esc(i.nama)}${i.butir ? ' (' + esc(i.butir) + ')' : ''}${i.anggaran ? ' ' + rm(i.anggaran) : ''}`).join('<br>')}${r.anggaranRM ? '<br>Jumlah ' + rm(r.anggaranRM) : ''}</div>`;
  return '';
}
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.ota === 'mtw-cari') ubahOta(e.target); });
