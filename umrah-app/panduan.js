'use strict';
/* Panduan umrah dan koleksi ebuku percuma (baca dalam apps, isi penuh selepas log masuk), serta
   kursus umrah: peserta ramai (nama dan telefon setiap orang) dan kad "Acara anda seterusnya".
   Dimuat sebelum app.js. Senarai ebuku dan bab pertama dalam pustaka-awam.js; bab lain dari server (/pustaka/<id>). */

/* ===== Acara seterusnya: kursus yang didaftar pada peranti ini, atau dalam akaun (termasuk bila didaftarkan oleh orang lain) ===== */
async function muatKursusSaya() {
  if (muatKursusSaya.sedang) return; muatKursusSaya.sedang = true;
  try {
    const r = await fetch(apiUrl('/kursus-saya'), { headers: { Authorization: 'Bearer ' + await S.user.getIdToken() } }), j = await r.json().catch(() => ({}));
    S.kursusSaya = r.ok ? (j.data || []).map(x => ({ ...x, id: x.kursusId || x.id })) : [];
  } catch (e) { S.kursusSaya = []; }
  muatKursusSaya.sedang = false; if (S.kursusSaya.length && ['', 'saya', 'kursus', 'panduan'].includes(laluan().nama)) render(false);
}
function acaraKursus() {
  const h = hariIni();
  if (S.demo) { const t = new Date(Date.now() + (8 * 24 + 8) * 3600e3).toISOString().slice(0, 10); return [{ id: 'contoh', tarikh: t, mula: '09:00', tamat: '13:00', tempat: 'Dewan Juara Travel, Ampang', negeri: 'Selangor', peta: 'https://www.google.com/maps/search/?api=1&query=Juara+Travel+Ampang', penceramah: 'Ustaz Haji Mohd Nasib bin Zawawi', bil: 3, peranan: 'pendaftar', peserta: [{ nama: 'Encik Razak', tel: '' }, { nama: 'Nur Aisyah', tel: '' }], contoh: true }]; }
  const tempatan = store.get('kursusSaya', []).filter(x => x.tarikh >= h);
  if (S.user && JT.apiJuara && S.kursusSaya == null) muatKursusSaya();
  const L = [...(S.kursusSaya || [])], kunci = x => x.id + '|' + x.tarikh;
  for (const x of tempatan) if (!L.some(y => kunci(y) === kunci(x))) L.push(x);
  return L.filter(x => x.tarikh >= h).sort((a, b) => (a.tarikh + a.mula).localeCompare(b.tarikh + b.mula));
}
const BLN_PENDEK = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
const lagiHari = t => { const n = Math.round((Date.parse(t + 'T00:00:00Z') - Date.parse(hariIni() + 'T00:00:00Z')) / 864e5); return n <= 0 ? 'Hari ini' : n === 1 ? 'Esok' : `${n} hari lagi`; };
function kadAcara(penuh) {
  const L = acaraKursus(); if (!L.length) return '';
  const lukis = (k, i) => `<article class="kad-acara${k.contoh ? ' contoh' : ''}">
    <div class="ka-tarikh" aria-hidden="true"><span>${BLN_PENDEK[+k.tarikh.slice(5, 7) - 1]}</span><b class="num">${+k.tarikh.slice(8, 10)}</b><span>${fHari(k.tarikh)}</span></div>
    <div class="ka-isi">
      <span class="label-atas">${i === 0 ? 'Acara anda seterusnya' : 'Acara akan datang'} · ${lagiHari(k.tarikh)}</span>
      <b class="ka-tajuk">Kursus umrah Juara</b>
      <span>${fHari(k.tarikh)}, ${fTkh(k.tarikh, 1)}${k.mula ? ' · ' + esc(fJam(k.mula)) + (k.tamat ? ' hingga ' + esc(fJam(k.tamat)) : '') : ''}</span>
      <span class="redup">${esc(k.tempat || '')}</span>
      ${k.peranan === 'peserta' && k.pendaftar ? `<span class="kecil redup">Didaftarkan oleh ${esc(tajukKes(k.pendaftar))}</span>` : k.bil > 1 ? `<span class="kecil redup">${k.bil} orang peserta</span>` : ''}
      <div class="ka-butang">${k.peta ? `<a class="btn garis kecil" href="${esc(k.peta)}" target="_blank" rel="noopener">${ic('pin')}Peta</a>` : ''}<button class="btn garis kecil" type="button" data-aksi="kalendar-acara" data-nilai="${i}">${ic('kalendar')}Simpan ke kalendar</button><a class="btn kecil" href="#/panduan">${ic('buku')}Buku panduan</a></div>
    </div>
  </article>`;
  return penuh ? `<section class="stack" style="gap:12px">${L.map(lukis).join('')}</section>` : lukis(L[0], 0) + (L.length > 1 ? `<a class="kecil" href="#/kursus" style="font-weight:600">${L.length - 1} lagi acara akan datang</a>` : '');
}

/* ===== Kursus: borang peserta ===== */
const MAKS_PESERTA = 9;
function simpanDrafKursus() {
  const f = document.querySelector('form[data-borang="kursus"]'); if (!f) return;
  const fd = new FormData(f), n = (S.kursusPeserta || []).length;
  S.kursusDraf = { nama: fd.get('nama') || '', tel: fd.get('tel') || '', anggaran: fd.get('anggaran') || '', setuju: fd.get('setuju') === 'on' };
  S.kursusPeserta = Array.from({ length: n }, (_, i) => ({ nama: fd.get('pnama' + i) || '', tel: fd.get('ptel' + i) || '' }));
  if (fd.get('kursusId') !== null) S.kursusPilih = fd.get('kursusId');
}
function borangPeserta() {
  const d = S.kursusDraf || {}, P = S.kursusPeserta || [];
  return `
    <h2>2. Siapa yang hadir</h2>
    <div class="kad pad stack peserta-kursus" style="gap:12px">
      <span class="label-medan">Anda (pendaftar)</span>
      <label class="medan">Nama penuh<input class="input" name="nama" autocomplete="name" required value="${esc(d.nama || (S.user && S.user.displayName) || '')}"></label>
      <label class="medan">No telefon (WhatsApp)<input class="input" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="012-345 6789" required value="${esc(d.tel || '')}"></label>
    </div>
    ${P.map((p, i) => `<div class="kad pad stack peserta-kursus" style="gap:12px">
      <div class="baris" style="align-items:center"><span class="label-medan">Peserta ${i + 2}</span><button type="button" class="pautan-kecil" data-aksi="kursus-buang" data-nilai="${i}" aria-label="Buang peserta ${i + 2}">${ic('sampah')}Buang</button></div>
      <div class="grid-2"><label class="medan">Nama penuh<input class="input" name="pnama${i}" autocomplete="off" required value="${esc(p.nama)}"></label><label class="medan">No telefon (WhatsApp)<input class="input" name="ptel${i}" type="tel" inputmode="tel" autocomplete="off" placeholder="012-345 6789" required value="${esc(p.tel)}"></label></div>
    </div>`).join('')}
    ${P.length < MAKS_PESERTA ? `<button type="button" class="btn garis" data-aksi="kursus-tambah" style="align-self:flex-start">${ic('tambah')}Tambah peserta</button>` : `<span class="kecil redup">Maksimum ${MAKS_PESERTA + 1} orang bagi satu pendaftaran.</span>`}
    <p class="kecil redup" style="margin:0">Datang beramai-ramai? Isi nama dan nombor telefon setiap orang. Setiap peserta terima peringatan WhatsApp sendiri dan boleh buka buku panduan umrah digital dalam apps.</p>
    <label class="medan">Anggaran bila mahu pergi umrah?<select class="input" name="anggaran">
      <option value="">Pilih bulan</option>
      ${bulanDepan(18, 1).map(b => `<option value="${b}"${d.anggaran === b ? ' selected' : ''}>${fBulan(b)}</option>`).join('')}
      <option value="Belum pasti"${d.anggaran === 'Belum pasti' ? ' selected' : ''}>Belum pasti</option>
    </select></label>
    <label class="setuju-kecil" style="font-size:14px"><input type="checkbox" name="setuju"${d.setuju ? ' checked' : ''}><span>${NOTIS_PDPA}${P.length ? ' Saya sahkan peserta lain bersetuju nombor telefon mereka digunakan untuk peringatan kursus ini.' : ''}</span></label>
    ${kotakEjen()}
    <p class="kecil" id="ralat-kursus" role="alert" style="color:var(--merah)"></p>
    <button class="btn penuh" type="submit">Daftar kursus${P.length ? ` untuk ${P.length + 1} orang` : ''}</button>`;
}
function hantarKursus(f) {
  simpanDrafKursus();
  const d0 = S.kursusDraf, P = (S.kursusPeserta || []).map(p => ({ nama: String(p.nama).trim(), tel: String(p.tel).replace(/[^\d+]/g, '') })), salah = $('ralat-kursus'), btn = f.querySelector('button[type=submit]');
  const kid = new FormData(f).get('kursusId'), telSah = t => String(t || '').replace(/\D/g, '').length >= 9;
  const tak = P.findIndex(p => p.nama.length < 2 || !telSah(p.tel));
  const ralat = kid === null ? 'Sila pilih sesi kursus, atau "Tiada sesi yang sesuai".' : String(d0.nama).trim().length < 2 ? 'Sila isi nama penuh anda.' : !telSah(d0.tel) ? 'Sila isi nombor telefon anda yang sah.'
    : tak >= 0 ? `Sila isi nama dan nombor telefon yang sah untuk peserta ${tak + 2}.` : !d0.anggaran ? 'Sila pilih anggaran bila mahu pergi umrah.' : !d0.setuju ? 'Sila tandakan persetujuan notis privasi.' : '';
  if (ralat) { salah.textContent = ralat; return; }
  const d = { jenis: 'kursus', nama: d0.nama, tel: d0.tel, bil: P.length + 1, peserta: P, anggaran: d0.anggaran, setuju: true, kursusId: kid || '', sesi: kid ? '' : 'Minta dihubungi untuk sesi terdekat' + (S.kursusNegeri ? ' (' + S.kursusNegeri + ')' : '') };
  btn.disabled = true; btn.textContent = 'Sedang hantar…'; salah.textContent = '';
  hantarDaftar(d).then(r => {
    const k = r && r.kursus;
    if (k) store.set('kursusSaya', [{ id: k.id, tarikh: k.tarikh, mula: k.mula, tamat: k.tamat || '', tempat: k.tempat, negeri: k.negeri || '', peta: k.peta || '', penceramah: k.penceramah || '', bil: P.length + 1, peranan: 'pendaftar', peserta: P }, ...store.get('kursusSaya', []).filter(x => !(x.id === k.id && x.tarikh === k.tarikh))].slice(0, 10));
    S.kursusSiap = { nama: String(d.nama).trim().split(/\s+/)[0], kursus: k, peserta: P }; S.kursusSaya = null; S.kursusDraf = null; S.kursusPeserta = null; render();
  }).catch(err => { salah.textContent = err.message; btn.disabled = false; btn.textContent = 'Daftar kursus'; });
}
const pautanApps = (laluanApps = '') => location.origin + location.pathname + laluanApps;
function kursusSelesai() {
  const s = S.kursusSiap, k = s.kursus, P = s.peserta || [];
  const jemput = p => `https://wa.me/${String(p.tel).replace(/\D/g, '').replace(/^0/, '60')}?text=${encodeURIComponent(`Assalamualaikum ${p.nama.split(' ')[0]}. Saya dah daftarkan kita untuk kursus umrah Juara Travel${k ? ` pada ${fHari(k.tarikh)}, ${fTkh(k.tarikh, 1)}, ${fJam(k.mula)} di ${k.tempat}` : ''}.\n\nBuku panduan umrah digital dan peringatan kursus ada dalam apps Juara: ${pautanApps('#/panduan')}\nLog masuk guna nombor telefon ini.`)}`;
  return `
  <div class="kursus-siap">
    <span class="lencana hijau" style="align-self:flex-start">${ic('betul')}Pendaftaran diterima</span>
    <h1>Terima kasih, ${esc(s.nama)}</h1>
    ${k ? `<article class="kad-acara">
      <div class="ka-tarikh" aria-hidden="true"><span>${BLN_PENDEK[+k.tarikh.slice(5, 7) - 1]}</span><b class="num">${+k.tarikh.slice(8, 10)}</b><span>${fHari(k.tarikh)}</span></div>
      <div class="ka-isi"><span class="label-atas">Kursus umrah · ${lagiHari(k.tarikh)}</span><b class="ka-tajuk">${esc(fJam(k.mula))}${k.tamat ? ' hingga ' + esc(fJam(k.tamat)) : ''}</b><span>${esc(k.tempat)}</span>${k.penceramah ? `<span class="kecil redup">Penceramah: ${esc(k.penceramah)}</span>` : ''}
      <div class="ka-butang"><a class="btn garis kecil" href="${esc(k.peta)}" target="_blank" rel="noopener">${ic('pin')}Buka peta</a><button class="btn garis kecil" type="button" data-aksi="kalendar-kursus">${ic('kalendar')}Simpan ke kalendar</button></div></div>
    </article>
    <p class="redup" style="margin:0">Pengesahan dihantar melalui WhatsApp${P.length ? ' kepada anda dan setiap peserta' : ''}. Peringatan menyusul pada malam sebelum dan 2 jam sebelum kursus.</p>`
    : `<p class="redup" style="margin:0">Staf Juara akan hubungi anda untuk cadangkan sesi kursus yang paling dekat.</p>`}
    <section class="bawa-apps">
      <span class="ba-ikon">${ic('buku')}</span>
      <div class="stack" style="gap:6px"><b>Bawa apps ini ke kursus</b><span class="redup">Buku panduan umrah digital ada dalam apps. Pembimbing akan rujuk buku yang sama semasa kursus, jadi lebih mudah ikut kalau telefon ada bersama.</span><a class="btn kecil" href="#/panduan" style="align-self:flex-start">Buka buku panduan</a></div>
    </section>
    ${P.length ? `<section class="panel"><div class="panel-kepala"><h2>Jemput peserta anda</h2></div><p class="kecil redup" style="margin:-6px 0 0">Hantar pautan apps supaya setiap orang ada buku panduan dan peringatan sendiri.</p>
      <ul class="senarai-jemput">${P.map(p => `<li><span><b>${esc(p.nama)}</b><span class="kecil redup num">${esc(p.tel)}</span></span><a class="btn garis kecil" href="${esc(jemput(p))}" target="_blank" rel="noopener">${ic('kongsi')}Hantar pautan</a></li>`).join('')}</ul></section>` : ''}
    ${!S.user && !S.demo ? `<div class="nota">${ic('info')}<span>Pendaftaran ini disimpan pada telefon ini. <a href="#/masuk" style="font-weight:600">Log masuk</a> guna nombor telefon yang sama untuk lihat di semua peranti dan buka semua bab buku panduan.</span></div>` : ''}
    <div class="ka-butang"><a class="btn garis" href="#/kursus" data-aksi="kursus-lagi">Daftar sesi lain</a><a class="btn garis" href="#/pakej">Lihat pakej umrah</a></div>
  </div>`;
}

/* ===== Panduan umrah dan ebuku ===== */
const semuaBuku = () => typeof PUSTAKA !== 'undefined' ? PUSTAKA : [];
const bolehBacaPenuh = () => !!(S.user && JT.apiJuara);
const bacaan = () => store.get('panduanBaca', {});
async function muatBuku(id) {
  S.pustaka = S.pustaka || {};
  if (muatBuku[id]) return; muatBuku[id] = true;
  try {
    const r = await fetch(apiUrl('/pustaka/' + id), { headers: { Authorization: 'Bearer ' + await S.user.getIdToken() } }), j = await r.json().catch(() => ({}));
    S.pustaka[id] = r.ok && j.data ? j.data : { ralat: j.ralat || 'Ebuku tidak dapat dimuat. Cuba lagi.' };
  } catch (e) { S.pustaka[id] = { ralat: 'Tiada sambungan. Cuba lagi.' }; }
  muatBuku[id] = false; if (laluan().nama === 'panduan') render(false);
}
const blokPanduan = b => typeof b === 'string' ? `<p>${esc(b)}</p>`
  : b.h ? `<h3>${esc(b.h)}</h3>` : b.s ? `<ul>${b.s.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : b.l ? `<ol>${b.l.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`
  : b.doa ? `<figure class="doa">${b.doa.nota ? `<figcaption>${esc(b.doa.nota)}</figcaption>` : ''}<p class="doa-ar" lang="ar" dir="rtl">${esc(b.doa.ar)}</p><p class="doa-rumi">${esc(b.doa.rumi)}</p><p class="doa-makna">${esc(b.doa.makna)}</p></figure>`
  : b.nota ? `<div class="nota">${ic('info')}<span>${esc(b.nota)}</span></div>` : '';
function kadBuku(b) {
  const dah = (bacaan()[b.id] || []).length, n = b.bab.length, sambung = dah && dah < n ? Math.min(n, Math.max(...bacaan()[b.id]) + 1) : 1;
  return `<a class="kad-buku" href="#/panduan/${esc(b.id)}${dah && dah < n ? '/' + sambung : ''}">
    <span class="kb-kulit">${gb(b.gambar, '', '', '')}<span class="kb-tajuk"><span class="kf-kecil">Ebuku percuma</span><b>${esc(b.tajuk)}</b></span></span>
    <span class="kb-isi"><span class="redup">${esc(b.ringkas)}</span><span class="kecil redup">${n} bab · lebih kurang ${b.minit} minit</span>
      ${dah ? `<span class="kb-maju"><span class="py-meter" aria-hidden="true"><span style="width:${Math.round(dah / n * 100)}%"></span></span><span class="kecil num">${dah}/${n} bab dibaca</span></span>` : ''}
      <span class="kb-pergi">${dah >= n ? 'Baca semula' : dah ? 'Sambung baca' : 'Mula baca'} ${ic('kanan')}</span></span>
  </a>`;
}
function vPanduan(args) {
  const B = semuaBuku();
  if (!B.length) return kosong('IL-09', 'Ralat', 'Panduan tidak dapat dimuat', 'Cuba muat semula halaman.', '');
  if (args[0]) { const b = B.find(x => x.id === args[0]); if (b) return args[1] ? vBab(b, +args[1]) : vBuku(b); }
  const masuk = !!S.user || S.demo;
  return `
  <section class="hero hero-pakej hero-panduan">
    ${heroGambar('JR-ziarah-makkah')}
    <div class="hero-teks">
      <span class="hero-label">Percuma untuk jemaah dan peserta kursus</span>
      <h1>Panduan umrah</h1>
      <p>Buku panduan digital yang dibaca terus dalam apps. Rujuk sebelum kursus, semasa kursus dan ketika di Tanah Suci.</p>
    </div>
  </section>
  ${kadAcara()}
  ${masuk ? '' : `<div class="jalur-masuk">${ic('kunci')}<span><b>Log masuk untuk buka semua bab</b><span class="kecil redup">Percuma. Bab pertama setiap ebuku boleh dibaca tanpa log masuk.</span></span><a class="btn kecil" href="#/masuk" data-aksi="pd-masuk">Log masuk</a></div>`}
  ${panel('Koleksi ebuku', `<div class="grid-buku">${B.map(kadBuku).join('')}</div>`)}
  ${panel('Lagi untuk persediaan anda', `<div class="grid-pautan">
    <a href="#/tempat">${ic('pin')}<span><b>Tempat ziarah</b><span class="kecil redup">Sejarah dan ibrah 12 tempat yang akan dijejaki</span></span></a>
    <a href="#/kursus/kuiz">${ic('betul')}<span><b>Uji kefahaman</b><span class="kecil redup">10 soalan ringkas tentang umrah</span></span></a>
    <a href="#/kursus">${ic('kalendar')}<span><b>Kursus umrah percuma</b><span class="kecil redup">Jadual sesi di negeri anda</span></span></a>
    <a href="#/${S.user || S.demo ? 'senarai-barang' : 'kedai'}">${ic('beg')}<span><b>${S.user || S.demo ? 'Senarai barang' : 'JShop'}</b><span class="kecil redup">${S.user || S.demo ? 'Tanda barang yang sudah siap dibawa' : 'Kain ihram, bagasi dan buku panduan bercetak'}</span></span></a>
  </div>`)}
  <section class="panel kongsi-apps">
    <div class="stack" style="gap:6px"><h2>Ajak keluarga dan rakan kursus</h2><p class="redup" style="margin:0">Setiap jemaah yang ada apps terima peringatan sendiri dan boleh rujuk panduan bila-bila masa. Kongsi pautan, atau tunjuk kod QR untuk diimbas.</p></div>
    <div class="ka-butang"><a class="btn garis kecil" href="https://wa.me/?text=${encodeURIComponent('Buku panduan umrah percuma dalam apps Juara Travel: ' + pautanApps('#/panduan'))}" target="_blank" rel="noopener">${ic('kongsi')}Kongsi di WhatsApp</a><button class="btn garis kecil" type="button" data-aksi="pd-qr">Tunjuk kod QR</button><button class="btn garis kecil" type="button" data-aksi="salin" data-nilai="${esc(pautanApps('#/panduan'))}">${ic('salin')}Salin pautan</button></div>
  </section>
  <p class="kecil redup">Panduan umum mengikut amalan mazhab Syafii. Untuk keadaan khusus anda, tanya pembimbing semasa kursus.</p>`;
}
function vBuku(b) {
  const dah = bacaan()[b.id] || [], masuk = bolehBacaPenuh();
  return `
  <a href="#/panduan" class="pautan-balik">${ic('kembali')}Panduan umrah</a>
  <section class="kepala-buku">
    <div class="kb-kulit besar">${gb(b.gambar, '', '', '')}<span class="kb-tajuk"><span class="kf-kecil">Ebuku percuma</span><b>${esc(b.tajuk)}</b></span></div>
    <div class="stack" style="gap:12px">
      <h1>${esc(b.tajuk)}</h1>
      <p class="redup" style="margin:0">${esc(b.ringkas)}</p>
      <span class="kecil redup">${b.bab.length} bab · lebih kurang ${b.minit} minit · dibaca dalam apps</span>
      <div class="ka-butang"><a class="btn" href="#/panduan/${esc(b.id)}/${dah.length && dah.length < b.bab.length ? Math.min(b.bab.length, Math.max(...dah) + 1) : 1}">${dah.length && dah.length < b.bab.length ? 'Sambung baca' : 'Mula baca'}</a></div>
    </div>
  </section>
  ${masuk ? '' : `<div class="jalur-masuk">${ic('kunci')}<span><b>${S.demo ? 'Paparan contoh: bab pertama sahaja' : 'Log masuk untuk buka semua bab'}</b><span class="kecil redup">${S.demo ? 'Bab lain dibuka selepas log masuk dengan akaun sebenar.' : 'Percuma. Guna Google atau nombor telefon anda.'}</span></span><a class="btn kecil" href="#/masuk" data-aksi="pd-masuk">Log masuk</a></div>`}
  <section class="panel"><h2>Kandungan</h2>
    <ol class="senarai-bab">${b.bab.map((x, i) => { const kunci = i > 0 && !masuk; return `<li><a href="#/panduan/${esc(b.id)}/${i + 1}"><span class="sb-no num">${i + 1}</span><span class="sb-tajuk">${esc(x.t)}</span>${dah.includes(i + 1) ? `<span class="sb-dah">${ic('betul')}<span class="sr">Sudah dibaca</span></span>` : kunci ? `<span class="sb-kunci">${ic('kunci')}<span class="sr">Perlu log masuk</span></span>` : ic('kanan')}</a></li>`; }).join('')}</ol>
  </section>`;
}
const SAIZ_BACA = [1, 1.15, 1.3];
function vBab(b, n) {
  const jum = b.bab.length; if (!(n >= 1 && n <= jum)) return vBuku(b);
  const nav = `<a href="#/panduan/${esc(b.id)}" class="pautan-balik">${ic('kembali')}${esc(b.tajuk)}</a>`;
  let bab = b.bab[n - 1];
  if (!bab.isi) {
    if (!bolehBacaPenuh()) return `${nav}
    <div class="kad kosong kunci-bab"><span class="bulat-ikon">${ic('kunci')}</span><h1 style="font-size:1.4rem">${esc(bab.t)}</h1>
      <p class="redup">${S.demo ? 'Dalam paparan contoh, hanya bab pertama dibuka. Log masuk dengan akaun sebenar untuk baca semua bab.' : 'Bab ini percuma untuk pengguna yang log masuk. Guna Google atau nombor telefon anda, tidak sampai seminit.'}</p>
      <a class="btn" href="#/masuk" data-aksi="pd-masuk">Log masuk untuk baca</a><a href="#/panduan/${esc(b.id)}/1">Baca bab pertama dahulu</a></div>`;
    const penuh = (S.pustaka || {})[b.id];
    if (!penuh) { muatBuku(b.id); return nav + rangka(1, 60) + rangka(4, 90); }
    if (penuh.ralat) return `${nav}<div class="nota">${ic('info')}<span>${esc(penuh.ralat)}</span></div><button class="btn garis" type="button" data-aksi="pd-cuba" data-nilai="${esc(b.id)}">Cuba lagi</button>`;
    bab = penuh.bab[n - 1] || bab;
  }
  // Tanda sudah dibaca sebaik bab dibuka
  const B = bacaan(), L = B[b.id] || [];
  if (!L.includes(n)) { B[b.id] = [...L, n]; store.set('panduanBaca', B); }
  const saiz = SAIZ_BACA[store.get('panduanSaiz', 0)] || 1;
  return `
  <div class="baris" style="align-items:center">${nav}<div class="saiz-baca" role="group" aria-label="Saiz tulisan"><button type="button" data-aksi="pd-saiz" data-nilai="-1" aria-label="Kecilkan tulisan"${saiz === SAIZ_BACA[0] ? ' disabled' : ''}>A</button><button type="button" class="besar" data-aksi="pd-saiz" data-nilai="1" aria-label="Besarkan tulisan"${saiz === SAIZ_BACA[SAIZ_BACA.length - 1] ? ' disabled' : ''}>A</button></div></div>
  <article class="pembaca" style="font-size:${saiz}rem">
    <span class="label-atas">Bab ${n} daripada ${jum}</span>
    <h1>${esc(bab.t)}</h1>
    <div class="kz-meter" aria-hidden="true"><span style="width:${Math.round(n / jum * 100)}%"></span></div>
    ${(bab.isi || []).map(blokPanduan).join('')}
  </article>
  <nav class="nav-bab" aria-label="Bab">
    ${n > 1 ? `<a class="btn garis" href="#/panduan/${esc(b.id)}/${n - 1}">${ic('kembali')}Bab sebelum</a>` : '<span></span>'}
    ${n < jum ? `<a class="btn" href="#/panduan/${esc(b.id)}/${n + 1}">Bab seterusnya ${ic('kanan')}</a>` : `<a class="btn" href="#/panduan">Selesai. Ebuku lain ${ic('kanan')}</a>`}
  </nav>
  <p class="kecil redup cetak-tiada">Ebuku ini dibaca dalam apps Juara. Panduan umum mengikut amalan mazhab Syafii; tanya pembimbing untuk keadaan khusus anda.</p>`;
}
function tunjukQrApps() {
  const d = document.createElement('dialog'); d.className = 'dialog-video dialog-qr';
  d.innerHTML = `<div class="stack" style="gap:12px;align-items:center;text-align:center"><b style="font-size:18px">Imbas untuk buka apps Juara</b><div class="qr" id="qr-apps" style="width:min(70vw,280px)"></div><span class="kecil redup">Buka kamera telefon dan halakan pada kod ini.</span><button type="button" class="btn garis kecil" data-tutup>Tutup</button></div>`;
  document.body.appendChild(d);
  const tutup = () => { d.close(); d.remove(); };
  d.addEventListener('click', e => { if (e.target === d || e.target.hasAttribute('data-tutup')) tutup(); });
  d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  d.showModal();
  muatQr().then(() => { const el = $('qr-apps'); if (el) el.innerHTML = svgQr(pautanApps('#/panduan')); }).catch(() => { const el = $('qr-apps'); if (el) el.textContent = 'Kod QR tidak dapat dipaparkan.'; });
}

/* ===== Peristiwa ===== */
function aksiPanduan(a, v, el) {
  if (a === 'kursus-tambah') { simpanDrafKursus(); if ((S.kursusPeserta || []).length < MAKS_PESERTA) S.kursusPeserta = [...(S.kursusPeserta || []), { nama: '', tel: '' }]; render(false); const L = document.querySelectorAll('.peserta-kursus'); if (L.length) { const x = L[L.length - 1].querySelector('input'); if (x) x.focus(); } }
  else if (a === 'kursus-buang') { simpanDrafKursus(); S.kursusPeserta = (S.kursusPeserta || []).filter((_, i) => i !== +v); render(false); }
  else if (a === 'kursus-lagi') { S.kursusSiap = null; render(); }
  else if (a === 'kalendar-acara') { const k = acaraKursus()[+v]; if (k) kalendarKursus({ ...k, peta: k.peta || '' }); }
  else if (a === 'pd-saiz') { store.set('panduanSaiz', Math.max(0, Math.min(SAIZ_BACA.length - 1, store.get('panduanSaiz', 0) + +v))); render(false); }
  else if (a === 'pd-qr') tunjukQrApps();
  else if (a === 'pd-cuba') { if (S.pustaka) delete S.pustaka[v]; render(false); }
  else if (a === 'pd-masuk') { try { sessionStorage.setItem('lepasMasuk', location.hash); } catch (e) { /* tiada storan */ } return false; }
  else return false;
  return true;
}
