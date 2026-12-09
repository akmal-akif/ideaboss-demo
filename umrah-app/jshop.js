'use strict';
/* JShop: kedai barang Juara. Carian dan susunan, senarai suka, troli berpilih, semak pesanan (alamat, voucher, Point),
   pesanan saya dengan status dan nombor jejak, sahkan terima dan ulasan pembeli.
   Dimuat sebelum app.js. Harga dalam katalog.js. Server kira semula semua harga, voucher dan Point semasa bayar. */

const cariProduk = id => (typeof KATALOG !== 'undefined' ? KATALOG.produk : []).find(p => p.id === id);
const troli = () => store.get('troli', []).filter(x => cariProduk(x.id));
const bilTroli = () => troli().reduce((a, x) => a + x.bil, 0);
const maksProduk = p => p.maks || KATALOG.kedai.maksSatuBarang;
const samaBaris = (x, id, varian) => x.id === id && (x.varian || '') === (varian || '');
const sukaSenarai = () => store.get('suka', []).filter(cariProduk);
const pelayanKedai = () => !!(S.user && !S.demo && JT.apiJuara);
function tambahTroli(id, varian, bil = 1) {
  const p = cariProduk(id), L = troli(), x = L.find(y => samaBaris(y, id, varian));
  if (x) { x.bil = Math.min(maksProduk(p), x.bil + bil); x.pilih = true; } else L.push({ id, varian: varian || '', bil: Math.min(maksProduk(p), bil), pilih: true });
  store.set('troli', L);
}

/* ===== Angka barang (terjual, bintang) dan ulasan: dari server. Paparan contoh guna data rekaan. ===== */
const STAT_CONTOH = { 'bagasi-juara': { jual: 86, ulasan: 3, purata: 4.7 }, 'kain-ihram': { jual: 142, ulasan: 2, purata: 5 }, 'air-zamzam': { jual: 215, ulasan: 2, purata: 4.5 }, 'pouch-juara': { jual: 64, ulasan: 1, purata: 5 } };
const hariLalu = n => new Date(Date.now() - n * 864e5).toISOString();
const ULASAN_CONTOH = {
  'bagasi-juara': [{ nama: 'Aminah R.', bintang: 5, teks: 'Senang cam di karusel bagasi. Roda lancar walaupun penuh.', masa: hariLalu(6) }, { nama: 'Faizal', bintang: 5, teks: 'Sampai dalam 3 hari. Kemas dibungkus.', masa: hariLalu(15) }, { nama: 'Siti N.', bintang: 4, teks: 'Cantik. Harap ada saiz lebih besar.', masa: hariLalu(31) }],
  'kain-ihram': [{ nama: 'Hj Rosli', bintang: 5, teks: 'Kain tebal dan menyerap peluh. Selesa untuk tawaf.', masa: hariLalu(9) }, { nama: 'Azman K.', bintang: 5, teks: '', masa: hariLalu(22) }],
  'air-zamzam': [{ nama: 'Noraini', bintang: 5, teks: 'Kotak sampai elok, tiada bocor.', masa: hariLalu(4) }, { nama: 'Hamba Allah', bintang: 4, teks: 'Penghantaran ambil masa 5 hari.', masa: hariLalu(12) }],
  'pouch-juara': [{ nama: 'Zarina', bintang: 5, teks: 'Muat pasport, ubat dan pengecas. Sesuai untuk dalam pesawat.', masa: hariLalu(18) }]
};
async function muatStat() {
  if (muatStat.sedang) return; muatStat.sedang = true;
  try {
    if (!JT.apiJuara) throw new Error('tiada');
    const r = await fetch(apiUrl('/kedai/statistik')), j = await r.json().catch(() => ({}));
    S.kdStat = r.ok && j.data ? j.data.barang || {} : {};
  } catch (e) { S.kdStat = {}; }
  muatStat.sedang = false; if (['kedai', ''].includes(laluan().nama) && Object.keys(S.kdStat).length) render(false);
}
function statKedai() {
  if (S.demo) return STAT_CONTOH;
  if (S.kdStat == null) { muatStat(); return {}; }
  return S.kdStat;
}
async function muatUlasan(pid) {
  if (muatUlasan[pid]) return; muatUlasan[pid] = true;
  try {
    if (!JT.apiJuara) throw new Error('tiada');
    const r = await fetch(apiUrl('/kedai/ulasan?id=' + encodeURIComponent(pid))), j = await r.json().catch(() => ({}));
    S.kdUlasan[pid] = r.ok ? j.data || [] : [];
  } catch (e) { S.kdUlasan[pid] = []; }
  muatUlasan[pid] = false; if (laluan().nama === 'kedai' && laluan().args[0] === pid) render(false);
}
function ulasanProduk(pid) {
  if (S.demo) return [...store.get('ulasanDemo', []).filter(u => u.produk === pid), ...(ULASAN_CONTOH[pid] || [])];
  S.kdUlasan = S.kdUlasan || {};
  if (!(pid in S.kdUlasan)) { muatUlasan(pid); return null; }
  return S.kdUlasan[pid];
}
const bintangIkon = (n, kelas = '') => `<span class="bintang ${kelas}" role="img" aria-label="${n} daripada 5 bintang">${[1, 2, 3, 4, 5].map(i => `<span class="${i <= Math.round(n) ? 'penuh' : ''}">${ic('bintang')}</span>`).join('')}</span>`;
const barisStat = st => st && (st.ulasan || st.jual) ? `<span class="kp-stat">${st.ulasan ? `<span class="kp-rating">${ic('bintang')}<b class="num">${st.purata.toFixed(1)}</b></span>` : ''}${st.jual ? `<span class="num">${st.jual.toLocaleString('ms-MY')} terjual</span>` : ''}</span>` : '';

/* ===== Kiraan: sama seperti server. Subtotal, pos, voucher, kemudian Point (gandaan 100, had peratus harga barang). ===== */
// Barang yang akan dibayar: satu barang (Beli sekarang) atau barang yang ditanda dalam troli
function barisBeli() {
  const L = S.kdTerus ? [S.kdTerus] : troli().filter(x => x.pilih !== false);
  return L.filter(x => cariProduk(x.id)).map(x => { const p = cariProduk(x.id); return { ...x, p, jumlah: p.harga * x.bil }; });
}
function kiraKedai() {
  const kd = KATALOG.kedai, d = S.kd || {}, serah = d.serah === 'ambil' ? 'ambil' : 'pos';
  const baris = barisBeli(), subtotal = baris.reduce((a, b) => a + b.jumlah, 0), bil = baris.reduce((a, b) => a + b.bil, 0);
  const pos = !baris.length ? 0 : serah === 'pos' ? (subtotal >= kd.posPercuma ? 0 : kd.pos) : 0;
  const vc = baris.length ? vcAktif('kedai', subtotal, 1) : null, dv = vc ? vc.diskaun : 0;
  const pt = pointSaya(), hadRm = Math.min(Math.floor(subtotal * kd.pointMaksPeratus / 100), subtotal - dv);
  const bolehPoint = Math.max(0, Math.min(Math.floor(pt.baki / 100) * 100, Math.floor(hadRm / JT.mata.rmSe100) * 100));
  const gunaPoint = S.kedaiPoint && bolehPoint ? bolehPoint : 0, nilaiPoint = gunaPoint / 100 * JT.mata.rmSe100;
  return { baris, bil, subtotal, pos, serah, vc, dv, pt, bolehPoint, gunaPoint, nilaiPoint, jumlah: Math.max(0, subtotal - dv - nilaiPoint) + pos };
}

/* ===== Point untuk satu barang: RM yang boleh ditolak (gandaan 100 Point, had peratus harga) ===== */
function potongPoint(harga, baki) {
  const rm100 = JT.mata.rmSe100, kd = KATALOG.kedai;
  return Math.max(0, Math.min(Math.floor((baki || 0) / 100), Math.floor(harga * kd.pointMaksPeratus / 100 / rm100))) * rm100;
}
// Jalur dompet Point di JShop: baki dan nilai RM
function dompetPoint() {
  const pt = pointSaya(), rm100 = JT.mata.rmSe100, nilai = Math.floor(pt.baki / 100) * rm100;
  if (!S.demo && !S.user) return `<a class="dompet-pt" href="#/masuk"><span class="dp-ikon">${ic('hadiah')}</span><span class="dp-teks"><b>Log masuk untuk guna Point</b><span>100 Point = ${rm(rm100)}, ditolak semasa bayar</span></span>${ic('kanan')}</a>`;
  if (!pt.sedia) return `<div class="dompet-pt"><span class="dp-ikon">${ic('hadiah')}</span><span class="dp-teks"><b>Point Juara</b><span>${esc(pt.sebab || 'Menyemak baki Point…')}</span></span></div>`;
  return `<a class="dompet-pt" href="#/mata"><span class="dp-ikon">${ic('hadiah')}</span><span class="dp-teks"><span>Point anda</span><b class="num">${pt.baki.toLocaleString('ms-MY')} Point</b></span><span class="dp-nilai"><span>Bernilai</span><b class="num">${rm(nilai)}</b></span>${ic('kanan')}</a>${pt.sebab && !pt.baki ? `<p class="kecil redup" style="margin:-8px 0 0">${esc(pt.sebab)}</p>` : ''}`;
}
const labelPoint = p => { const pt = pointSaya(), pot = pt.sedia ? potongPoint(p.harga, pt.baki) : 0; return pot ? `<span class="kp-pt">${ic('hadiah')}${rm(p.harga - pot)} dengan Point</span>` : ''; };

/* ===== Kad dan senarai barang ===== */
const butangTroli = () => `<a class="btn garis kecil btn-troli" href="#/kedai/troli">${ic('troli')}Troli${bilTroli() ? `<span class="bil-troli num">${bilTroli()}</span>` : ''}</a>`;
function kadProduk(p) {
  const st = statKedai()[p.id], suka = sukaSenarai().includes(p.id);
  return `<article class="kad-produk">
    <a class="kp-gambar" href="#/kedai/${esc(p.id)}"><img src="${esc(p.gambar)}" alt="${esc(p.nama)}" loading="lazy" width="320" height="320"></a>
    <button type="button" class="kp-suka${suka ? ' aktif' : ''}" data-aksi="kd-suka" data-nilai="${esc(p.id)}" aria-pressed="${suka}" aria-label="${suka ? 'Buang' : 'Simpan'} ${esc(p.nama)} ${suka ? 'daripada' : 'dalam'} senarai suka">${ic('hati')}</button>
    <div class="kp-isi">
      <a class="kp-nama" href="#/kedai/${esc(p.id)}">${esc(p.nama)}</a>
      ${p.harga >= KATALOG.kedai.posPercuma ? `<span class="tag-kd">${ic('lori')}Pos percuma</span>` : ''}
      <div class="kp-bawah"><span class="kp-harga"><b class="num">${rm(p.harga)}</b>${p.hargaAsal > p.harga ? `<s class="num">${rm(p.hargaAsal)}</s>` : ''}</span>${p.varian ? `<a class="kp-tambah" href="#/kedai/${esc(p.id)}" aria-label="Pilih saiz ${esc(p.nama)}">${ic('tambah')}</a>` : `<button class="kp-tambah" type="button" data-aksi="kd-tambah" data-nilai="${esc(p.id)}" aria-label="Tambah ${esc(p.nama)} ke troli">${ic('tambah')}</button>`}</div>
      ${labelPoint(p)}
      ${barisStat(st)}
    </div>
  </article>`;
}
function panelKedai() {
  if (typeof KATALOG === 'undefined') return '';
  return panel('JShop', `<p class="kecil redup" style="margin:-6px 0 0">Barang perjalanan dan buah tangan dari Tanah Suci. Guna Point untuk potongan.</p><div class="grid-produk rel-produk">${KATALOG.produk.slice(0, 4).map(kadProduk).join('')}</div>`, '<a href="#/kedai">Semua</a>');
}
const SUSUN_KD = [['syor', 'Disyorkan'], ['laris', 'Paling laris'], ['murah', 'Harga rendah ke tinggi'], ['mahal', 'Harga tinggi ke rendah']];
function senaraiKedai() {
  const q = String(S.kdCari || '').trim().toLowerCase(), kat = S.kdKat || 'Semua', st = statKedai();
  const L = KATALOG.produk.filter(p => (kat === 'Semua' || p.kat === kat) && (!q || (p.nama + ' ' + p.kat + ' ' + p.ringkas).toLowerCase().includes(q)));
  const s = S.kdSusun || 'syor';
  return s === 'murah' ? [...L].sort((a, b) => a.harga - b.harga) : s === 'mahal' ? [...L].sort((a, b) => b.harga - a.harga) : s === 'laris' ? [...L].sort((a, b) => ((st[b.id] || {}).jual || 0) - ((st[a.id] || {}).jual || 0)) : L;
}
const gridKedai = () => { const L = senaraiKedai(); return L.length ? L.map(kadProduk).join('') : `<div class="panel kosong-ringkas" style="grid-column:1/-1"><span class="kr-ikon">${ic('cari')}</span><b>Tiada barang yang sepadan</b><span class="kecil redup">Cuba perkataan lain atau pilih kategori Semua.</span><button class="btn garis kecil" type="button" data-aksi="kd-set-semula">Lihat semua barang</button></div>`; };
// Voucher JShop yang boleh disimpan terus dari kedai
function voucherKedai() {
  const L = KATALOG.voucher.filter(v => !v.sulit && v.untuk.includes('kedai') && (!v.tamat || v.tamat >= hariIni()));
  if (!L.length) return '';
  return `<div class="vc-kedai" aria-label="Voucher JShop">${L.map(v => { const ada = vcDompet().includes(v.kod); return `<div class="vk-tiket"><span class="vk-nilai">${ic('tiket')}<b>${esc(v.ringkas)}</b></span><span class="kecil redup">${v.min ? `Belanja minimum ${rm(v.min)}` : 'Tiada belanja minimum'}</span>${ada ? `<span class="vk-ada">${ic('betul')}Disimpan</span>` : `<button type="button" class="btn kecil" data-aksi="vc-simpan" data-nilai="${esc(v.kod)}">Simpan</button>`}</div>`; }).join('')}</div>`;
}
const jenisHalamanKedai = a => !a[0] ? 'utama' : ['troli', 'semak', 'pesanan', 'suka'].includes(a[0]) ? a[0] : 'produk';
// Bar bawah (telefon) dipakai pada halaman barang, troli dan semak pesanan
const kedaiAdaBar = args => { const j = jenisHalamanKedai(args); return j === 'produk' ? !!cariProduk(args[0]) : j === 'troli' ? troli().length > 0 : j === 'semak' ? barisBeli().length > 0 : false; };
function vKedai(args) {
  if (typeof KATALOG === 'undefined') return kosong('IL-09', 'Ralat', 'JShop tidak dapat dimuat', 'Cuba muat semula halaman.', '');
  const j = jenisHalamanKedai(args);
  if (j !== 'semak') S.kdTerus = null;
  if (j === 'troli') return vTroli();
  if (j === 'semak') return vSemak();
  if (j === 'pesanan') return args[1] ? vPesananButir(args[1]) : vPesanan();
  if (j === 'suka') return vSuka();
  if (j === 'produk') return vProduk(args[0]);
  const kat = ['Semua', ...new Set(KATALOG.produk.map(p => p.kat))], pilih = S.kdKat || 'Semua', kd = KATALOG.kedai, pt = pointSaya(), nSuka = sukaSenarai().length;
  return `
  <div class="kepala-niaga"><div><h1>JShop</h1><p class="redup">Barang perjalanan dan buah tangan dari Tanah Suci, terus dari Juara.</p></div><div class="kn-aksi"><a class="btn garis kecil" href="#/kedai/suka">${ic('hati')}Suka${nSuka ? `<span class="bil-troli kelabu num">${nSuka}</span>` : ''}</a><a class="btn garis kecil" href="#/kedai/pesanan">${ic('kotak')}Pesanan saya</a>${butangTroli()}</div></div>
  ${dompetPoint()}
  <div class="cari-kedai" role="search">
    <label class="ck-cari">${ic('cari')}<input type="search" class="input" placeholder="Cari barang, seperti bagasi" aria-label="Cari barang JShop" value="${esc(S.kdCari || '')}" data-kd-cari autocomplete="off" enterkeyhint="search"></label>
    <label class="ck-susun"><span class="kecil redup">Susun</span><select class="input" data-pilih="kd-susun" aria-label="Susun barang">${SUSUN_KD.map(([k, n]) => `<option value="${k}"${(S.kdSusun || 'syor') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
  </div>
  <div class="jalur-kedai">
    <div>${ic('hadiah')}<span><b>Guna Point untuk potongan</b><span class="kecil redup">100 Point = ${rm(JT.mata.rmSe100)}, sehingga ${kd.pointMaksPeratus}% harga barang.</span></span></div>
    <div>${ic('lori')}<span><b>Pos ${rm(kd.pos)}, percuma untuk ${rm(kd.posPercuma)} ke atas</b><span class="kecil redup">Atau ambil sendiri di cawangan Juara.</span></span></div>
    <div>${ic('perisai')}<span><b>Terus dari Juara</b><span class="kecil redup">Status pesanan dan nombor jejak ada dalam apps.</span></span></div>
  </div>
  ${voucherKedai()}
  <div class="cips" role="group" aria-label="Kategori">${kat.map(k => `<button type="button" class="cip" aria-pressed="${pilih === k}" data-aksi="kd-kat" data-nilai="${esc(k)}">${esc(k)}</button>`).join('')}</div>
  <div class="grid-produk" id="grid-kedai">${gridKedai()}</div>
  <p class="kecil redup">Gambar ilustrasi, rupa barang sebenar mungkin sedikit berbeza. Harga dalam Ringgit Malaysia.</p>`;
}
function vSuka() {
  const L = sukaSenarai().map(cariProduk);
  return `
  <a href="#/kedai" class="pautan-balik">${ic('kembali')}JShop</a>
  <div class="kepala-niaga"><div><h1>Senarai suka</h1><p class="redup">Barang yang anda simpan untuk dibeli kemudian. Disimpan pada peranti ini.</p></div><div class="kn-aksi">${butangTroli()}</div></div>
  ${L.length ? `<div class="grid-produk">${L.map(kadProduk).join('')}</div>` : `<div class="panel kosong-ringkas"><span class="kr-ikon">${ic('hati')}</span><b>Belum ada barang disimpan</b><span class="kecil redup">Tekan ikon hati pada mana-mana barang untuk simpan di sini.</span><a class="btn kecil" href="#/kedai">Lihat barang</a></div>`}`;
}

/* ===== Halaman barang ===== */
const kiraan = (aksi, id, bil, maks, varian = '') => `<div class="kiraan"><button type="button" data-aksi="${aksi}" data-id="${esc(id)}" data-varian="${esc(varian)}" data-nilai="-1" aria-label="Kurangkan"${bil <= 1 ? ' disabled' : ''}>${ic('tolak')}</button><b class="num" aria-live="polite">${bil}</b><button type="button" data-aksi="${aksi}" data-id="${esc(id)}" data-varian="${esc(varian)}" data-nilai="1" aria-label="Tambah"${bil >= maks ? ' disabled' : ''}>${ic('tambah')}</button></div>`;
function kadUlasan(u) {
  return `<li class="ulasan"><div class="ul-atas"><b>${esc(u.nama || 'Pelanggan')}</b>${bintangIkon(u.bintang)}</div>${u.teks ? `<p>${esc(u.teks)}</p>` : ''}<span class="kecil redup">${esc(masaMY(u.masa).split(',')[0])}${u.varian ? ' · ' + esc(u.varian) : ''}</span></li>`;
}
function vProduk(id) {
  const p = cariProduk(id);
  if (!p) return kosong('IL-07', 'Tiada', 'Barang tidak dijumpai', 'Lihat semua barang di JShop.', `<a class="btn" href="#/kedai">JShop</a>`);
  const pv = (S.kdPilih && S.kdPilih.id === id && S.kdPilih) || { id, varian: '', bil: 1 }, kd = KATALOG.kedai, pt = pointSaya();
  const lain = KATALOG.produk.filter(x => x.id !== id && x.kat === p.kat).concat(KATALOG.produk.filter(x => x.kat !== p.kat)).slice(0, 4);
  const st = statKedai()[id], U = ulasanProduk(id), suka = sukaSenarai().includes(id);
  const purata = U && U.length ? U.reduce((a, u) => a + u.bintang, 0) / U.length : 0;
  const chat = wa(`Assalamualaikum Juara Travel. Saya ada soalan tentang ${p.nama} di JShop.`);
  return `
  <div class="baris" style="align-items:center"><a href="#/kedai" class="pautan-balik">${ic('kembali')}JShop</a>${butangTroli()}</div>
  <div class="produk-butir">
    <div class="pb-gambar"><img src="${esc(p.gambar)}" alt="${esc(p.nama)}" width="640" height="640"></div>
    <div class="pb-isi">
      <span class="kp-kat">${esc(p.kat)}</span>
      <h1>${esc(p.nama)}</h1>
      ${st && (st.ulasan || st.jual) ? `<div class="pb-stat">${st.ulasan ? `${bintangIkon(st.purata)}<b class="num">${st.purata.toFixed(1)}</b><a href="#/kedai/${esc(id)}" data-aksi="lompat" data-nilai="ulasan-produk">${st.ulasan} ulasan</a>` : ''}${st.jual ? `<span class="redup num">${st.jual.toLocaleString('ms-MY')} terjual</span>` : ''}</div>` : ''}
      <div class="pb-harga-baris"><b class="num pb-harga">${rm(p.harga)}</b>${p.hargaAsal > p.harga ? `<s class="num redup">${rm(p.hargaAsal)}</s>` : ''}</div>
      <p class="redup" style="margin:0">${esc(p.ringkas)}</p>
      <dl class="pb-info">
        <div><dt>${ic('lori')}Penghantaran</dt><dd>${p.harga >= kd.posPercuma ? 'Pos percuma' : `Pos ${rm(kd.pos)}, percuma untuk belian ${rm(kd.posPercuma)} ke atas`}. Sampai dalam 3 hingga 5 hari bekerja, atau ambil di cawangan Juara.</dd></div>
        <div><dt>${ic('hadiah')}Point</dt><dd>${pt.sedia && pt.baki >= 100 ? `Anda ada ${pt.baki.toLocaleString('ms-MY')} Point. Boleh tolak sehingga ${rm(Math.min(Math.floor(pt.baki / 100) * JT.mata.rmSe100, Math.floor(p.harga * kd.pointMaksPeratus / 100 / JT.mata.rmSe100) * JT.mata.rmSe100))} untuk barang ini.` : `Tolak sehingga ${kd.pointMaksPeratus}% harga dengan Point Juara. 100 Point = ${rm(JT.mata.rmSe100)}.`}</dd></div>
        <div><dt>${ic('tiket')}Voucher</dt><dd>Masukkan kod semasa semak pesanan. <a href="#/voucher">Lihat voucher</a></dd></div>
      </dl>
      ${p.varian ? `<div class="stack" style="gap:8px"><span class="label-medan">Pilihan</span><div class="cips" role="radiogroup" aria-label="Pilihan">${p.varian.map(v => `<button type="button" role="radio" class="cip" aria-checked="${pv.varian === v}" aria-pressed="${pv.varian === v}" data-aksi="kd-varian" data-id="${esc(id)}" data-nilai="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>` : ''}
      <div class="stack" style="gap:8px"><span class="label-medan">Bilangan${p.maks ? ` <span class="redup" style="font-weight:400">(had ${p.maks} setiap pesanan)</span>` : ''}</span>${kiraan('kd-bil-butir', id, pv.bil, maksProduk(p))}</div>
      <p class="kecil vc-ralat" id="ralat-produk" role="alert"></p>
      <div class="pb-butang"><button class="btn garis" type="button" data-aksi="kd-masuk" data-nilai="${esc(id)}">${ic('troli')}Tambah ke troli</button><button class="btn" type="button" data-aksi="kd-beli" data-nilai="${esc(id)}">Beli sekarang</button><button class="btn garis pb-suka${suka ? ' aktif' : ''}" type="button" data-aksi="kd-suka" data-nilai="${esc(id)}" aria-pressed="${suka}" aria-label="${suka ? 'Buang daripada senarai suka' : 'Simpan dalam senarai suka'}">${ic('hati')}</button></div>
    </div>
  </div>
  ${panel('Butiran barang', `<ul class="senarai-semak">${p.butir.map(x => `<li>${ic('betul')}<span>${esc(x)}</span></li>`).join('')}</ul><p class="kecil redup" style="margin:0">Gambar ilustrasi, rupa barang sebenar mungkin sedikit berbeza. Ada soalan? <a href="${esc(chat)}" target="_blank" rel="noopener">Tanya Juara di WhatsApp</a>.</p>`)}
  <section class="panel id-ulasan-produk">
    <div class="panel-kepala"><h2>Ulasan pembeli</h2>${U && U.length ? `<span class="pb-stat">${bintangIkon(purata)}<b class="num">${purata.toFixed(1)}</b><span class="redup">${U.length} ulasan</span></span>` : ''}</div>
    ${U == null ? rangka(2, 70) : U.length ? `<ul class="senarai-ulasan">${U.map(kadUlasan).join('')}</ul>` : `<p class="redup" style="margin:0">Belum ada ulasan untuk barang ini. Ulasan hanya boleh ditulis oleh pembeli selepas pesanan diterima.</p>`}
  </section>
  ${panel('Barang lain', `<div class="grid-produk rel-produk">${lain.map(kadProduk).join('')}</div>`, '<a href="#/kedai">Semua</a>')}
  <div class="bar-tempah bar-beli">
    <a class="bb-ikon" href="${esc(chat)}" target="_blank" rel="noopener">${ic('sembang')}<span>Chat</span></a>
    <a class="bb-ikon" href="#/kedai/troli">${ic('troli')}<span>Troli</span>${bilTroli() ? `<span class="bil-troli num">${bilTroli()}</span>` : ''}</a>
    <button class="btn garis" type="button" data-aksi="kd-masuk" data-nilai="${esc(id)}">Tambah ke troli</button>
    <button class="btn" type="button" data-aksi="kd-beli" data-nilai="${esc(id)}">Beli sekarang</button>
  </div>`;
}

/* ===== Troli: tanda barang yang mahu dibayar ===== */
function vTroli() {
  const L = troli().map(x => { const p = cariProduk(x.id); return { ...x, p, jumlah: p.harga * x.bil }; }), kd = KATALOG.kedai;
  if (!L.length) return `
    <a href="#/kedai" class="pautan-balik">${ic('kembali')}JShop</a>
    <div class="panel kosong-ringkas"><span class="kr-ikon">${ic('troli')}</span><b>Troli anda kosong</b><span class="kecil redup">Pilih barang di JShop, kemudian kembali ke sini untuk bayar.</span><a class="btn kecil" href="#/kedai">Lihat barang</a></div>`;
  const pilih = L.filter(x => x.pilih !== false), subtotal = pilih.reduce((a, b) => a + b.jumlah, 0), n = pilih.reduce((a, b) => a + b.bil, 0), semua = pilih.length === L.length;
  const lagi = kd.posPercuma - subtotal, pct = Math.min(100, Math.round(subtotal / kd.posPercuma * 100));
  const butang = `<button class="btn" type="button" data-aksi="kd-ke-semak"${n ? '' : ' disabled'}>Beli (${n})</button>`;
  return `
  <a href="#/kedai" class="pautan-balik">${ic('kembali')}Sambung beli</a>
  <h1>Troli</h1>
  <div class="dua-lajur">
    <div class="kiri">
      <section class="panel">
        <label class="pilih-semua"><input type="checkbox" data-pilih="kd-pilih-semua"${semua ? ' checked' : ''}><span>Pilih semua (${L.length})</span></label>
        <div class="senarai-troli">${L.map(b => `<div class="baris-troli ada-pilih">
          <input type="checkbox" class="bt-pilih" data-pilih="kd-pilih" data-id="${esc(b.id)}" data-varian="${esc(b.varian)}"${b.pilih !== false ? ' checked' : ''} aria-label="Pilih ${esc(b.p.nama)} untuk dibayar">
          <a class="bt-gambar" href="#/kedai/${esc(b.id)}"><img src="${esc(b.p.gambar)}" alt="" loading="lazy"></a>
          <div class="bt-isi"><a href="#/kedai/${esc(b.id)}"><b>${esc(b.p.nama)}</b></a>${b.varian ? `<span class="kecil redup">${esc(b.varian)}</span>` : ''}<span class="kecil redup num">${rm(b.p.harga)} seunit</span></div>
          <div class="bt-kanan"><b class="num">${rm(b.jumlah)}</b>${kiraan('kd-bil', b.id, b.bil, maksProduk(b.p), b.varian)}<button type="button" class="bt-buang" data-aksi="kd-buang" data-id="${esc(b.id)}" data-varian="${esc(b.varian)}" aria-label="Buang ${esc(b.p.nama)}">${ic('sampah')}</button></div>
        </div>`).join('')}</div>
      </section>
      ${voucherKedai()}
    </div>
    <aside class="kanan" aria-label="Ringkasan troli">
      <div class="kad ringkasan">
        <b style="font-size:17px">Ringkasan</b>
        <div class="pos-percuma"><span class="kecil">${ic('lori')}${!n ? 'Tanda barang yang mahu dibayar.' : lagi > 0 ? `Tambah <b class="num">${rm(lagi)}</b> lagi untuk pos percuma.` : 'Pesanan ini layak pos percuma.'}</span><div class="py-meter" aria-hidden="true"><span style="width:${n ? pct : 0}%"></span></div></div>
        <div class="baris-bayar-kini"><span>Jumlah (${n} barang)</span><b class="num" style="font-size:26px">${rm(subtotal)}</b></div>
        <span class="kecil redup">Kos pos, voucher dan Point dikira di langkah seterusnya.</span>
        <p class="kecil vc-ralat" id="ralat-troli" role="alert"></p>
        ${butang.replace('class="btn"', 'class="btn penuh"')}
      </div>
    </aside>
  </div>
  <div class="bar-tempah bar-troli">
    <label class="pilih-semua"><input type="checkbox" data-pilih="kd-pilih-semua"${semua ? ' checked' : ''}><span>Semua</span></label>
    <span class="bt-jumlah"><span class="kecil redup">Jumlah</span><b class="num">${rm(subtotal)}</b></span>
    ${butang}
  </div>`;
}

/* ===== Semak pesanan: alamat, cara terima, voucher, Point ===== */
const NEGERI_MY = ['Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Perak', 'Perlis', 'Pulau Pinang', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu', 'WP Kuala Lumpur', 'WP Labuan', 'WP Putrajaya'];
const MEDAN_ALAMAT = ['nama', 'tel', 'emel', 'baris1', 'baris2', 'poskod', 'bandar', 'negeri'];
function simpanDrafTroli() {
  const f = $('borang-kedai'); if (!f) return;
  const d = Object.fromEntries(new FormData(f));
  S.kd = { ...(S.kd || {}), ...d, setuju: !!d.setuju, ingat: !!d.ingat };
}
function vSemak() {
  const k = kiraKedai(), kd = KATALOG.kedai;
  if (!k.baris.length) return vTroli();
  const simpanan = S.demo ? {} : store.get('kdAlamat', {}), d = { ...simpanan, ingat: true, ...(S.kd || {}) };
  if (k.serah === 'ambil' && !S.cawangan && !S.cawRalat && !S.cawMuat) muatCawangan().then(() => { if (laluan().nama === 'kedai') render(false); });
  const caw = (S.cawangan || []).map(c => c.nama);
  const butang = `<button class="btn" type="submit" form="borang-kedai">${k.jumlah > 0 ? 'Buat pesanan' : 'Sahkan pesanan'}</button>`;
  return `
  <a href="${S.kdTerus ? '#/kedai/' + esc(S.kdTerus.id) : '#/kedai/troli'}" class="pautan-balik">${ic('kembali')}${S.kdTerus ? 'Kembali ke barang' : 'Troli'}</a>
  <h1>Semak pesanan</h1>
  <div class="dua-lajur">
    <form class="kiri" id="borang-kedai" data-borang="kedai" novalidate>
      <section class="stack">
        <h2>Cara terima barang</h2>
        <div class="pilih-serah" role="radiogroup" aria-label="Cara terima barang">
          <button type="button" role="radio" aria-checked="${k.serah === 'pos'}" class="${k.serah === 'pos' ? 'dipilih' : ''}" data-aksi="kd-serah" data-nilai="pos">${ic('lori')}<span><b>Pos ke alamat</b><span class="kecil redup">3 hingga 5 hari bekerja · ${k.subtotal >= kd.posPercuma ? 'percuma' : rm(kd.pos)}</span></span></button>
          <button type="button" role="radio" aria-checked="${k.serah === 'ambil'}" class="${k.serah === 'ambil' ? 'dipilih' : ''}" data-aksi="kd-serah" data-nilai="ambil">${ic('pin')}<span><b>Ambil di cawangan</b><span class="kecil redup">Percuma · kami WhatsApp bila sedia</span></span></button>
        </div>
        <input type="hidden" name="serah" value="${k.serah}">
      </section>
      <section class="stack">
        <h2>${k.serah === 'pos' ? 'Alamat penghantaran' : 'Maklumat penerima'}</h2>
        <label class="medan">Nama penuh<input class="input" name="nama" autocomplete="name" required value="${esc(d.nama || (S.user && S.user.displayName) || '')}"></label>
        <div class="grid-2"><label class="medan">Nombor telefon (WhatsApp)<input class="input" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="012-345 6789" required value="${esc(d.tel || '')}"></label><label class="medan">Emel (untuk resit)<input class="input" name="emel" type="email" inputmode="email" autocomplete="email" value="${esc(d.emel || (S.user && S.user.email) || '')}"></label></div>
        ${k.serah === 'pos' ? `
        <label class="medan">Alamat<input class="input" name="baris1" autocomplete="address-line1" placeholder="No rumah, jalan" value="${esc(d.baris1 || '')}"></label>
        <label class="medan">Alamat (baris 2, pilihan)<input class="input" name="baris2" autocomplete="address-line2" placeholder="Taman, kampung" value="${esc(d.baris2 || '')}"></label>
        <div class="grid-2"><label class="medan">Poskod<input class="input" name="poskod" inputmode="numeric" maxlength="5" autocomplete="postal-code" value="${esc(d.poskod || '')}"></label><label class="medan">Bandar<input class="input" name="bandar" autocomplete="address-level2" value="${esc(d.bandar || '')}"></label></div>
        <label class="medan">Negeri<select class="input" name="negeri" autocomplete="address-level1"><option value="">Pilih negeri</option>${NEGERI_MY.map(n => `<option${d.negeri === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`
        : `<label class="medan">Cawangan Juara<select class="input" name="cawangan"><option value="">Pilih cawangan</option>${(caw.length ? caw : ['HQ Ampang']).map(n => `<option${d.cawangan === n ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`}
        <label class="setuju-kecil"><input type="checkbox" name="ingat"${d.ingat ? ' checked' : ''}><span>Simpan maklumat ini pada peranti ini untuk pesanan seterusnya.</span></label>
      </section>
      <section class="panel">
        <div class="panel-kepala"><h2>Barang dipesan</h2>${S.kdTerus ? '' : '<a href="#/kedai/troli">Ubah</a>'}</div>
        <div class="senarai-troli">${k.baris.map(b => `<div class="baris-troli">
          <span class="bt-gambar"><img src="${esc(b.p.gambar)}" alt="" loading="lazy"></span>
          <div class="bt-isi"><b>${esc(b.p.nama)}</b>${b.varian ? `<span class="kecil redup">${esc(b.varian)}</span>` : ''}<span class="kecil redup num">${b.bil} × ${rm(b.p.harga)}</span></div>
          <div class="bt-kanan"><b class="num">${rm(b.jumlah)}</b></div>
        </div>`).join('')}</div>
        <label class="medan">Nota untuk Juara (pilihan)<input class="input" name="nota" maxlength="200" placeholder="Contoh: hubungi sebelum hantar" value="${esc(d.nota || '')}"></label>
      </section>
      <label class="setuju-kecil"><input type="checkbox" name="setuju"${d.setuju ? ' checked' : ''}><span>Saya bersetuju maklumat ini digunakan oleh Juara Travel untuk memproses dan menghantar pesanan ini, mengikut Akta Perlindungan Data Peribadi 2010.</span></label>
    </form>
    <aside class="kanan" aria-label="Ringkasan pesanan">
      <div class="kad ringkasan">
        <b style="font-size:17px">Ringkasan pesanan</b>
        <div class="jumlah" style="border:0;padding:0">
          <div class="baris"><span class="redup">Barang (${k.bil})</span><span class="num">${rm(k.subtotal)}</span></div>
          <div class="baris"><span class="redup">${k.serah === 'pos' ? 'Pos' : 'Ambil di cawangan'}</span><span class="num">${k.pos ? rm(k.pos) : 'Percuma'}</span></div>
          ${k.vc ? `<div class="baris tolak"><span>Voucher ${esc(k.vc.kod)}</span><span class="num">- ${rm(k.dv)}</span></div>` : ''}
          ${k.gunaPoint ? `<div class="baris tolak"><span>${k.gunaPoint.toLocaleString('ms-MY')} Point</span><span class="num">- ${rm(k.nilaiPoint)}</span></div>` : ''}
        </div>
        ${barisVoucher('kedai', k.subtotal, 1)}
        <label class="guna-point${k.bolehPoint ? '' : ' mati'}"><input type="checkbox" data-pilih="kd-point"${k.gunaPoint ? ' checked' : ''}${k.bolehPoint ? '' : ' disabled'}><span><b>${k.bolehPoint ? `Guna ${k.bolehPoint.toLocaleString('ms-MY')} Point, jimat ${rm(k.bolehPoint / 100 * JT.mata.rmSe100)}` : 'Guna Point'}</b><span class="kecil redup">${k.bolehPoint ? `Baki Point anda ${k.pt.baki.toLocaleString('ms-MY')}. Had ${kd.pointMaksPeratus}% harga barang.` : esc(k.pt.sebab || (k.pt.baki < 100 ? `Baki Point anda ${k.pt.baki.toLocaleString('ms-MY')}. Minimum 100 Point untuk ditebus.` : 'Tiada Point boleh diguna untuk pesanan ini.'))}</span></span></label>
        <div class="baris-bayar-kini"><span>Jumlah bayar</span><b class="num" style="font-size:26px">${rm(k.jumlah)}</b></div>
        <p class="kecil vc-ralat" id="ralat-kedai" role="alert"></p>
        ${butang.replace('class="btn"', 'class="btn penuh"')}
      </div>
    </aside>
  </div>
  <div class="bar-tempah bar-troli">
    <span class="bt-jumlah" style="flex:1"><span class="kecil redup">Jumlah bayar</span><b class="num">${rm(k.jumlah)}</b></span>
    ${butang}
  </div>`;
}
function hantarKedai() {
  simpanDrafTroli();
  const d = S.kd || {}, k = kiraKedai(), salah = $('ralat-kedai');
  const tel = String(d.tel || '').replace(/[^\d+]/g, '');
  const ralat = !k.baris.length ? 'Tiada barang untuk dibayar.'
    : String(d.nama || '').trim().length < 2 ? 'Sila isi nama penuh.' : tel.replace(/\D/g, '').length < 9 ? 'Sila isi nombor telefon yang sah.'
    : k.serah === 'pos' && (String(d.baris1 || '').trim().length < 5 || !/^\d{5}$/.test(String(d.poskod || '').trim()) || String(d.bandar || '').trim().length < 2 || !d.negeri) ? 'Sila lengkapkan alamat, poskod 5 digit, bandar dan negeri.'
    : k.serah === 'ambil' && !d.cawangan ? 'Sila pilih cawangan untuk ambil barang.'
    : !d.setuju ? 'Sila tandakan persetujuan notis privasi.' : '';
  if (ralat) { salah.textContent = ralat; salah.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  if (!S.demo) { if (d.ingat) store.set('kdAlamat', Object.fromEntries(MEDAN_ALAMAT.map(m => [m, String(d[m] || '').trim()]))); else store.set('kdAlamat', {}); }
  const muatan = { barang: k.baris.map(b => ({ id: b.id, varian: b.varian, bil: b.bil })), serah: k.serah, nama: String(d.nama).trim(), tel, emel: String(d.emel || '').trim(), nota: String(d.nota || '').trim(),
    alamat: k.serah === 'pos' ? { baris1: d.baris1, baris2: d.baris2, poskod: String(d.poskod).trim(), bandar: d.bandar, negeri: d.negeri } : null, cawangan: k.serah === 'ambil' ? d.cawangan : '',
    voucher: k.vc ? k.vc.kod : '', point: k.gunaPoint, ic: S.user && !S.demo ? store.get(icKunci(), '') : '', setuju: true };
  S.bayar = { jenis: 'kedai', jumlah: k.jumlah, kod: 'JSHOP', perihal: `JShop · ${k.bil} barang${k.serah === 'pos' ? ' · pos ke ' + d.negeri : ' · ambil di ' + d.cawangan}`, balik: '#/kedai/semak', labelBalik: 'Kembali ke semak pesanan', muatan, ringkas: k, terus: !!S.kdTerus };
  if (k.jumlah <= 0) { S.bayar.kaedah = 'Point dan voucher'; S.bayar.masa = new Date().toISOString(); location.hash = '#/bayar'; selesaiNiaga(S.bayar); return; }
  location.hash = '#/bayar';
}
// Selepas pesanan direkod: simpan salinan pada peranti dan keluarkan barang yang dibeli daripada troli
function selepasBeliKedai(b) {
  const k = b.ringkas, m = b.muatan, masa = b.hasil.masa || new Date().toISOString();
  const rekod = { id: b.hasil.id || '', no: b.hasil.no, masa, jumlah: b.hasil.jumlah, subtotal: k.subtotal, pos: k.pos, voucher: k.vc ? { kod: k.vc.kod, diskaun: k.dv } : null, point: k.gunaPoint ? { guna: k.gunaPoint, nilai: k.nilaiPoint } : null,
    barang: k.baris.map(x => ({ id: x.id, nama: x.p.nama, varian: x.varian, bil: x.bil, harga: x.p.harga, jumlah: x.jumlah })), serah: m.serah, cawangan: m.cawangan, alamat: m.alamat, nama: m.nama, kaedah: b.kaedah || '', status: 'baru', sejarah: [{ status: 'baru', masa }], ulasan: {} };
  store.set(kunciPesanan(), [rekod, ...pesananTempatan()].slice(0, 30));
  if (!b.terus) store.set('troli', troli().filter(x => !k.baris.some(y => samaBaris(x, y.id, y.varian))));
  S.kdTerus = null; S.kedaiPoint = false; if (S.vc) delete S.vc.kedai; S.point = null; S.pesanan = null; S.kdStat = null;
}

/* ===== Pesanan saya ===== */
const STATUS_PESANAN = { baru: ['Pesanan dibuat', 'amber'], diproses: ['Sedang disediakan', 'amber'], dihantar: ['Dalam penghantaran', 'biru'], selesai: ['Selesai', 'hijau'], batal: ['Dibatalkan', 'kelabu'] };
const TAB_PESANAN = [['semua', 'Semua', null], ['hantar', 'Untuk dihantar', ['baru', 'diproses']], ['jalan', 'Dalam penghantaran', ['dihantar']], ['selesai', 'Selesai', ['selesai']], ['batal', 'Dibatalkan', ['batal']]];
const kunciPesanan = () => S.demo ? 'pesananDemo' : 'pesanan';
function pesananTempatan() {
  if (S.demo && !store.get('pesananDemoSedia', false)) {
    const brg = (id, bil, varian = '') => { const p = cariProduk(id); return { id, nama: p.nama, varian, bil, harga: p.harga, jumlah: p.harga * bil }; };
    const alamat = { baris1: '12 Jalan Demo 3', baris2: 'Taman Demo', poskod: '43500', bandar: 'Semenyih', negeri: 'Selangor' };
    store.set('pesananDemo', [
      { id: 'contoh2', no: 'JS-DEMO-02', masa: hariLalu(3), barang: [brg('kain-ihram', 1), brg('pouch-juara', 1)], subtotal: 88, pos: 10, voucher: { kod: 'JSHOP10', diskaun: 10 }, point: null, jumlah: 88, serah: 'pos', cawangan: '', alamat, nama: 'Puan Aminah', kaedah: 'FPX · Maybank', status: 'dihantar', jejak: 'CONTOH123456MY', kurier: 'Pos Laju', sejarah: [{ status: 'baru', masa: hariLalu(3) }, { status: 'diproses', masa: hariLalu(2.6) }, { status: 'dihantar', masa: hariLalu(1.8) }], ulasan: {} },
      { id: 'contoh1', no: 'JS-DEMO-01', masa: hariLalu(40), barang: [brg('bagasi-juara', 1)], subtotal: 199, pos: 0, voucher: null, point: null, jumlah: 199, serah: 'pos', cawangan: '', alamat, nama: 'Puan Aminah', kaedah: 'DuitNow QR', status: 'selesai', jejak: 'CONTOH654321MY', kurier: 'Pos Laju', sejarah: [{ status: 'baru', masa: hariLalu(40) }, { status: 'diproses', masa: hariLalu(39.5) }, { status: 'dihantar', masa: hariLalu(38.9) }, { status: 'selesai', masa: hariLalu(36) }], ulasan: {} }
    ]);
    store.set('pesananDemoSedia', true);
  }
  return store.get(kunciPesanan(), []);
}
async function muatPesanan() {
  if (muatPesanan.sedang) return; muatPesanan.sedang = true;
  try { const r = await fetch(apiUrl('/kedai/pesanan-saya'), { headers: { Authorization: 'Bearer ' + await S.user.getIdToken() } }), j = await r.json().catch(() => ({})); S.pesanan = r.ok ? j.data || [] : []; } catch (e) { S.pesanan = []; }
  muatPesanan.sedang = false; render(false);
}
// null = sedang dimuat
function senaraiPesanan() {
  if (!pelayanKedai()) return pesananTempatan();
  if (S.pesanan == null) { muatPesanan(); return null; }
  return S.pesanan;
}
const gambarBarang = x => { const p = cariProduk(x.id) || KATALOG.produk.find(q => q.nama === x.nama); return p ? p.gambar : ''; };
const bolehUlas = p => p.status === 'selesai' && (p.barang || []).some(x => x.id && cariProduk(x.id) && !(p.ulasan || {})[x.id]);
function kadPesanan(p) {
  const [st, w] = STATUS_PESANAN[p.status] || STATUS_PESANAN.baru, n = (p.barang || []).reduce((a, x) => a + x.bil, 0);
  return `<article class="kad kad-pesanan">
    <div class="baris" style="align-items:center"><span class="kecil redup">${esc(masaMY(p.masa).split(',')[0])} · <span class="num">${esc(p.no)}</span></span><span class="lencana ${w}">${st}</span></div>
    <a class="kp-barang" href="#/kedai/pesanan/${esc(p.no)}">${(p.barang || []).slice(0, 2).map(x => `<span class="kpb"><span class="bt-gambar">${gambarBarang(x) ? `<img src="${esc(gambarBarang(x))}" alt="" loading="lazy">` : ''}</span><span class="bt-isi"><b>${esc(x.nama)}</b><span class="kecil redup">${x.varian ? esc(x.varian) + ' · ' : ''}${x.bil} unit</span></span></span>`).join('')}${(p.barang || []).length > 2 ? `<span class="kecil redup">dan ${(p.barang || []).length - 2} barang lagi</span>` : ''}</a>
    <div class="baris" style="align-items:center"><span class="redup">${n} barang</span><span>Jumlah <b class="num">${rm(p.jumlah)}</b></span></div>
    <div class="kp-aksi">
      ${p.status === 'dihantar' ? `<button class="btn kecil" type="button" data-aksi="kd-terima" data-nilai="${esc(p.no)}">Pesanan diterima</button>` : ''}
      ${bolehUlas(p) ? `<a class="btn kecil" href="#/kedai/pesanan/${esc(p.no)}">Beri ulasan</a>` : ''}
      ${['selesai', 'batal'].includes(p.status) ? `<button class="btn garis kecil" type="button" data-aksi="kd-beli-lagi" data-nilai="${esc(p.no)}">Beli lagi</button>` : ''}
      <a class="btn garis kecil" href="#/kedai/pesanan/${esc(p.no)}">Lihat butiran</a>
    </div>
  </article>`;
}
function vPesanan() {
  const L = senaraiPesanan(), tab = S.kdTab || 'semua', tapis = (TAB_PESANAN.find(t => t[0] === tab) || TAB_PESANAN[0])[2];
  const kepala = `<a href="#/kedai" class="pautan-balik">${ic('kembali')}JShop</a>
  <div class="kepala-niaga"><div><h1>Pesanan saya</h1><p class="redup">${pelayanKedai() ? 'Pesanan JShop dalam akaun anda.' : S.demo ? 'Pesanan demo untuk tunjuk aliran dari bayar hingga terima.' : 'Pesanan yang dibuat pada peranti ini. Log masuk untuk lihat status terkini di semua peranti.'}</p></div>${!S.user && !S.demo ? `<div class="kn-aksi"><a class="btn garis kecil" href="#/masuk">Log masuk</a></div>` : ''}</div>`;
  if (L == null) return kepala + rangka(3, 150);
  const kira = t => t ? L.filter(p => t.includes(p.status || 'baru')).length : L.length, P = tapis ? L.filter(p => tapis.includes(p.status || 'baru')) : L;
  return `${kepala}
  <div class="cips tab-pesanan" role="tablist" aria-label="Status pesanan">${TAB_PESANAN.map(([k, n, t]) => `<button type="button" role="tab" class="cip" aria-selected="${tab === k}" aria-pressed="${tab === k}" data-aksi="kd-tab" data-nilai="${k}">${n}${kira(t) ? ` <span class="num">(${kira(t)})</span>` : ''}</button>`).join('')}</div>
  ${P.length ? `<div class="senarai-pesanan">${P.map(kadPesanan).join('')}</div>`
    : `<div class="panel kosong-ringkas"><span class="kr-ikon">${ic('kotak')}</span><b>${L.length ? 'Tiada pesanan dalam bahagian ini' : 'Belum ada pesanan'}</b><span class="kecil redup">${L.length ? 'Pilih bahagian lain di atas.' : 'Pesanan JShop anda akan disenaraikan di sini.'}</span>${L.length ? '' : '<a class="btn kecil" href="#/kedai">Lihat barang</a>'}</div>`}`;
}
function garisMasaPesanan(p) {
  const ambil = p.serah === 'ambil', L = [['baru', 'Pesanan dibuat', 'Bayaran diterima'], ['diproses', 'Sedang disediakan', 'Juara sedang membungkus barang anda'], ['dihantar', ambil ? 'Sedia diambil' : 'Dalam penghantaran', ambil ? 'Barang menunggu anda di cawangan' : 'Barang diserahkan kepada kurier'], ['selesai', 'Diterima', 'Pesanan selesai']];
  const kini = L.findIndex(x => x[0] === (p.status || 'baru')), masa = st => { const h = (p.sejarah || []).filter(x => x.status === st).pop(); return h ? masaMY(h.masa) : ''; };
  return `<ol class="garis-masa">${L.map(([st, t, k], i) => `<li class="${i < kini ? 'lepas' : i === kini ? 'kini' : ''}"><span class="gm-titik">${i <= kini ? ic('betul') : ''}</span><span class="gm-teks"><b>${t}</b><span class="kecil redup">${i <= kini ? esc(masa(st) || (st === 'baru' ? masaMY(p.masa) : '')) : k}</span></span></li>`).join('')}</ol>`;
}
function borangUlasan(p, x) {
  const u = S.kdUlas && S.kdUlas.no === p.no && S.kdUlas.produk === x.id ? S.kdUlas : null;
  if (!u) return `<button class="btn garis kecil" type="button" data-aksi="kd-ulas-buka" data-no="${esc(p.no)}" data-nilai="${esc(x.id)}">${ic('bintang')}Beri ulasan</button>`;
  return `<form class="borang-ulasan" data-borang="kd-ulasan" novalidate>
    <div class="pilih-bintang" role="radiogroup" aria-label="Bilangan bintang">${[1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" aria-checked="${u.bintang === i}" aria-label="${i} bintang" class="${i <= u.bintang ? 'penuh' : ''}" data-aksi="kd-bintang" data-nilai="${i}">${ic('bintang')}</button>`).join('')}</div>
    <label class="medan">Ulasan anda (pilihan)<textarea class="input" name="teks" rows="3" maxlength="300" placeholder="Bagaimana barang ini? Kualiti, saiz, penghantaran.">${esc(u.teks || '')}</textarea></label>
    <span class="kecil redup">Nama pertama anda dipaparkan bersama ulasan.</span>
    <p class="kecil vc-ralat" id="ralat-ulasan" role="alert"></p>
    <div class="kp-aksi"><button class="btn kecil" type="submit">Hantar ulasan</button><button class="btn garis kecil" type="button" data-aksi="kd-ulas-tutup">Batal</button></div>
  </form>`;
}
function vPesananButir(no) {
  const L = senaraiPesanan();
  if (L == null) return `<h1>Pesanan</h1>` + rangka(3, 120);
  const p = L.find(x => x.no === no);
  if (!p) return kosong('IL-07', 'Tiada', 'Pesanan tidak dijumpai', 'Semak senarai pesanan anda.', `<a class="btn" href="#/kedai/pesanan">Pesanan saya</a>`);
  const [st, w] = STATUS_PESANAN[p.status] || STATUS_PESANAN.baru, a = p.alamat;
  const bantu = wa(`Assalamualaikum Juara Travel. Saya ada soalan tentang pesanan JShop ${p.no}.`);
  return `
  <a href="#/kedai/pesanan" class="pautan-balik">${ic('kembali')}Pesanan saya</a>
  <div class="kepala-niaga"><div><h1 class="num" style="font-size:clamp(1.4rem,3.4vw,2rem)">${esc(p.no)}</h1><p class="redup">Dipesan pada ${esc(masaMY(p.masa))}</p></div><span class="lencana ${w}">${st}</span></div>
  <div class="dua-lajur">
    <div class="kiri">
      ${p.status === 'batal' ? `<div class="nota">${ic('info')}<span>Pesanan ini dibatalkan. Jika anda sudah membayar, hubungi Juara untuk urusan bayaran balik.</span></div>` : `<section class="panel">
        <h2>Status pesanan</h2>
        ${garisMasaPesanan(p)}
        ${p.jejak ? `<div class="kotak-jejak"><span><span class="kecil redup">No jejak${p.kurier ? ' · ' + esc(p.kurier) : ''}</span><b class="num">${esc(p.jejak)}</b></span><button type="button" class="btn garis kecil" data-aksi="salin" data-nilai="${esc(p.jejak)}">${ic('salin')}Salin</button></div>` : p.status === 'dihantar' && p.serah === 'pos' ? `<p class="kecil redup" style="margin:0">Nombor jejak akan dipaparkan di sini sebaik dikemas kini oleh Juara.</p>` : ''}
        ${p.status === 'dihantar' ? `<div class="kp-aksi"><button class="btn" type="button" data-aksi="kd-terima" data-nilai="${esc(p.no)}">Pesanan diterima</button></div><span class="kecil redup">Tekan selepas barang sampai dan dalam keadaan baik.</span>` : ''}
      </section>`}
      <section class="panel">
        <h2>Barang</h2>
        <div class="senarai-troli">${(p.barang || []).map(x => `<div class="baris-troli tinggi">
          <a class="bt-gambar" href="${x.id && cariProduk(x.id) ? '#/kedai/' + esc(x.id) : '#/kedai'}">${gambarBarang(x) ? `<img src="${esc(gambarBarang(x))}" alt="" loading="lazy">` : ''}</a>
          <div class="bt-isi"><b>${esc(x.nama)}</b><span class="kecil redup">${x.varian ? esc(x.varian) + ' · ' : ''}${x.bil} unit${x.harga ? ' × ' + rm(x.harga) : ''}</span>
            ${p.status === 'selesai' && x.id && cariProduk(x.id) ? ((p.ulasan || {})[x.id] ? `<span class="ulasan-dah">${bintangIkon((p.ulasan || {})[x.id])}<span class="kecil redup">Ulasan anda</span></span>` : borangUlasan(p, x)) : ''}
          </div>
          <div class="bt-kanan">${x.jumlah ? `<b class="num">${rm(x.jumlah)}</b>` : ''}</div>
        </div>`).join('')}</div>
      </section>
    </div>
    <aside class="kanan stack">
      <div class="kad ringkasan">
        <b style="font-size:17px">Bayaran</b>
        <dl class="py-pecahan">
          ${p.subtotal != null ? `<div><dt>Barang</dt><dd class="num">${rm(p.subtotal)}</dd></div><div><dt>${p.serah === 'pos' ? 'Pos' : 'Ambil di cawangan'}</dt><dd class="num">${p.pos ? rm(p.pos) : 'Percuma'}</dd></div>` : ''}
          ${p.voucher ? `<div><dt>Voucher ${esc(p.voucher.kod)}</dt><dd class="num">- ${rm(p.voucher.diskaun)}</dd></div>` : ''}
          ${p.point ? `<div><dt>${Number(p.point.guna).toLocaleString('ms-MY')} Point</dt><dd class="num">- ${rm(p.point.nilai)}</dd></div>` : ''}
          <div class="py-jumlah"><dt>Jumlah dibayar</dt><dd class="num">${rm(p.jumlah)}</dd></div>
          ${p.kaedah ? `<div><dt>Kaedah</dt><dd>${esc(p.kaedah)}</dd></div>` : ''}
        </dl>
      </div>
      <div class="kad pad stack" style="gap:6px">
        <b>${p.serah === 'pos' ? 'Hantar ke' : 'Ambil di'}</b>
        ${p.nama ? `<span>${esc(p.nama)}</span>` : ''}
        <span class="redup">${p.serah === 'pos' ? (a ? esc([a.baris1, a.baris2, (a.poskod || '') + ' ' + (a.bandar || ''), a.negeri].filter(Boolean).join(', ')) : 'Alamat seperti dalam pesanan') : esc(p.cawangan || 'Cawangan Juara')}</span>
      </div>
      <div class="kp-aksi"><button class="btn garis kecil" type="button" data-aksi="kd-beli-lagi" data-nilai="${esc(p.no)}">Beli lagi</button><a class="btn garis kecil" href="${esc(bantu)}" target="_blank" rel="noopener">${ic('sembang')}Hubungi Juara</a></div>
    </aside>
  </div>`;
}
function kemasPesananTempatan(no, ubah) {
  const L = pesananTempatan(), p = L.find(x => x.no === no); if (!p) return;
  ubah(p); store.set(kunciPesanan(), L);
}
async function terimaPesanan(no) {
  const p = (senaraiPesanan() || []).find(x => x.no === no); if (!p || p.status !== 'dihantar') return;
  if (!confirm('Sahkan barang sudah diterima dalam keadaan baik?')) return;
  const masa = new Date().toISOString(), tanda = x => { x.status = 'selesai'; x.sejarah = [...(x.sejarah || []), { status: 'selesai', masa }]; };
  try {
    if (pelayanKedai()) {
      const r = await fetch(apiUrl('/kedai/terima'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await S.user.getIdToken() }, body: JSON.stringify({ id: p.id }) }), j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.ralat || 'Tidak dapat dikemas kini. Cuba lagi.');
      tanda(p);
    } else if (S.demo) kemasPesananTempatan(no, tanda);
    else { toast('Log masuk untuk sahkan penerimaan'); return; }
    toast('Terima kasih. Pesanan ditanda selesai'); render(false);
  } catch (e) { toast(e.message); }
}
async function hantarUlasan(f) {
  const u = S.kdUlas, salah = $('ralat-ulasan'); if (!u) return;
  u.teks = String(new FormData(f).get('teks') || '').trim();
  if (!u.bintang) { salah.textContent = 'Sila pilih bilangan bintang.'; return; }
  const p = (senaraiPesanan() || []).find(x => x.no === u.no); if (!p) return;
  const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
  try {
    if (pelayanKedai()) {
      const r = await fetch(apiUrl('/kedai/ulasan'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await S.user.getIdToken() }, body: JSON.stringify({ id: p.id, produk: u.produk, bintang: u.bintang, teks: u.teks }) }), j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.ralat || 'Ulasan tidak dapat dihantar. Cuba lagi.');
      p.ulasan = { ...(p.ulasan || {}), [u.produk]: u.bintang }; if (S.kdUlasan) delete S.kdUlasan[u.produk]; S.kdStat = null;
    } else if (S.demo) {
      const brg = (p.barang || []).find(x => x.id === u.produk) || {};
      store.set('ulasanDemo', [{ produk: u.produk, nama: 'Aminah', bintang: u.bintang, teks: u.teks, varian: brg.varian || '', masa: new Date().toISOString() }, ...store.get('ulasanDemo', [])]);
      kemasPesananTempatan(u.no, x => { x.ulasan = { ...(x.ulasan || {}), [u.produk]: u.bintang }; });
    } else throw new Error('Log masuk untuk beri ulasan.');
    S.kdUlas = null; toast('Terima kasih atas ulasan anda'); render(false);
  } catch (e) { salah.textContent = e.message; btn.disabled = false; }
}

/* ===== Peristiwa JShop. Pulangkan true jika sudah diurus. ===== */
function aksiKedai(a, v, el) {
  if (a === 'kd-kat') { S.kdKat = v; render(false); }
  else if (a === 'kd-set-semula') { S.kdKat = 'Semua'; S.kdCari = ''; render(false); }
  else if (a === 'kd-suka') { const L = sukaSenarai(); store.set('suka', L.includes(v) ? L.filter(x => x !== v) : [...L, v]); toast(L.includes(v) ? 'Dibuang daripada senarai suka' : 'Disimpan dalam senarai suka'); render(false); }
  else if (a === 'kd-tambah') { tambahTroli(v, '', 1); toast('Ditambah ke troli'); render(false); }
  else if (a === 'kd-varian') { S.kdPilih = { ...((S.kdPilih && S.kdPilih.id === el.dataset.id && S.kdPilih) || { bil: 1 }), id: el.dataset.id, varian: v }; render(false); }
  else if (a === 'kd-bil-butir') { const p = cariProduk(el.dataset.id), s = (S.kdPilih && S.kdPilih.id === p.id && S.kdPilih) || { id: p.id, varian: '', bil: 1 }; S.kdPilih = { ...s, bil: Math.max(1, Math.min(maksProduk(p), s.bil + +v)) }; render(false); }
  else if (a === 'kd-masuk' || a === 'kd-beli') {
    const p = cariProduk(v), s = (S.kdPilih && S.kdPilih.id === v && S.kdPilih) || { varian: '', bil: 1 };
    if (p.varian && !s.varian) { const r = $('ralat-produk'); if (r) { r.textContent = 'Sila pilih satu pilihan dahulu.'; r.scrollIntoView({ block: 'center', behavior: 'smooth' }); } return true; }
    if (a === 'kd-beli') { S.kdTerus = { id: v, varian: s.varian || '', bil: s.bil }; S.kdPilih = null; location.hash = '#/kedai/semak'; }
    else { tambahTroli(v, s.varian, s.bil); S.kdPilih = null; toast('Ditambah ke troli'); render(false); }
  }
  else if (a === 'kd-bil') { const L = troli(), x = L.find(y => samaBaris(y, el.dataset.id, el.dataset.varian)); if (x) { x.bil = Math.max(1, Math.min(maksProduk(cariProduk(x.id)), x.bil + +v)); store.set('troli', L); } render(false); }
  else if (a === 'kd-buang') { store.set('troli', troli().filter(y => !samaBaris(y, el.dataset.id, el.dataset.varian))); render(false); }
  else if (a === 'kd-ke-semak') { if (!troli().some(x => x.pilih !== false)) { const r = $('ralat-troli'); if (r) r.textContent = 'Tanda sekurang-kurangnya satu barang.'; return true; } S.kdTerus = null; location.hash = '#/kedai/semak'; }
  else if (a === 'kd-serah') { simpanDrafTroli(); S.kd = { ...(S.kd || {}), serah: v }; render(false); }
  else if (a === 'kd-tab') { S.kdTab = v; render(false); }
  else if (a === 'kd-terima') terimaPesanan(v);
  else if (a === 'kd-beli-lagi') {
    const p = (senaraiPesanan() || []).find(x => x.no === v), ada = p ? (p.barang || []).filter(x => x.id && cariProduk(x.id) && (!cariProduk(x.id).varian || cariProduk(x.id).varian.includes(x.varian))) : [];
    if (!ada.length) { toast('Barang ini sudah tiada di JShop'); return true; }
    store.set('troli', troli().map(x => ({ ...x, pilih: false })));
    ada.forEach(x => tambahTroli(x.id, x.varian, x.bil)); location.hash = '#/kedai/troli';
  }
  else if (a === 'kd-ulas-buka') { S.kdUlas = { no: el.dataset.no, produk: v, bintang: 0, teks: '' }; render(false); }
  else if (a === 'kd-ulas-tutup') { S.kdUlas = null; render(false); }
  else if (a === 'kd-bintang') { if (S.kdUlas) { const t = document.querySelector('.borang-ulasan textarea'); S.kdUlas.teks = t ? t.value : S.kdUlas.teks; S.kdUlas.bintang = +v; render(false); } }
  else return false;
  return true;
}
function ubahKedai(el) {
  const p = el.dataset.pilih;
  if (p === 'kd-point') { simpanDrafTroli(); S.kedaiPoint = el.checked; render(false); }
  else if (p === 'kd-susun') { S.kdSusun = el.value; render(false); }
  else if (p === 'kd-pilih') { const L = troli(), x = L.find(y => samaBaris(y, el.dataset.id, el.dataset.varian)); if (x) { x.pilih = el.checked; store.set('troli', L); } render(false); }
  else if (p === 'kd-pilih-semua') { store.set('troli', troli().map(x => ({ ...x, pilih: el.checked }))); render(false); }
  else return false;
  return true;
}
// Carian: tapis grid terus semasa menaip, tanpa melukis semula halaman (supaya papan kekunci tidak tertutup)
document.addEventListener('input', e => {
  const el = e.target; if (!el.dataset || el.dataset.kdCari === undefined) return;
  S.kdCari = el.value; const g = $('grid-kedai'); if (g) g.innerHTML = gridKedai();
});
