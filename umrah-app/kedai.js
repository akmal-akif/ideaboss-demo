'use strict';
/* JShop (barang), Point, Juara Kasih (tabung derma), panel staf untuk pesanan dan derma, serta peristiwa skrin tambahan.
   Dimuat sebelum app.js. Harga dalam katalog.js. Server kira semula semua harga, voucher dan Point semasa bayar. */

/* ===== Point: baki selepas ditebus ===== */
const DEMO_POINT = 1840;
async function muatPoint() {
  if (muatPoint.sedang || !S.user) return; muatPoint.sedang = true;
  const icNo = store.get(icKunci(), '');
  try {
    if (!icNo || !JT.apiJuara) throw new Error('tiada');
    const r = await fetch(apiUrl('/point?ic=' + encodeURIComponent(icNo)), { headers: { Authorization: 'Bearer ' + await S.user.getIdToken() } }), j = await r.json().catch(() => ({}));
    S.point = r.ok && j.data ? j.data : { baki: 0, guna: 0, dapat: 0 };
  } catch (e) { S.point = { baki: 0, guna: 0, dapat: 0, tiadaIc: !icNo }; }
  muatPoint.sedang = false; render(false);
}
function pointSaya() {
  if (S.demo) { const guna = store.get('demoPointGuna', 0); return { baki: Math.max(0, DEMO_POINT - guna), guna, sedia: true }; }
  if (!S.user) return { baki: 0, guna: 0, sedia: false, sebab: 'Log masuk untuk guna Point anda.' };
  if (S.point == null) { muatPoint(); return { baki: 0, guna: 0, sedia: false, sebab: 'Menyemak baki Point…' }; }
  return { baki: S.point.baki || 0, guna: S.point.guna || 0, sedia: true, sebab: S.point.tiadaIc ? 'Hubungkan tempahan anda di Utama untuk kumpul Point.' : '' };
}

/* JShop (katalog, troli, semak pesanan, pesanan saya, ulasan) ada dalam jshop.js */

/* ===== Selesai bayar (mod ujian): rekod pesanan atau derma di server, kemudian papar resit ===== */
async function selesaiNiaga(b) {
  b.menunggu = true; render(false);
  const laluanApi = b.jenis === 'kedai' ? '/kedai/pesan' : '/kasih/derma';
  try {
    if (S.demo || !JT.apiJuara) {
      // Paparan contoh: tiada server. Kira di telefon sahaja supaya aliran boleh dicuba.
      await new Promise(ok => setTimeout(ok, 500));
      const no = (b.jenis === 'kedai' ? 'JS' : 'JK') + hariIni().slice(2).replace(/-/g, '') + '-CONTOH';
      if (b.jenis === 'kedai') { b.hasil = { id: 'c' + Date.now(), no: no + '-' + String(Date.now()).slice(-4), jumlah: b.jumlah, masa: new Date().toISOString() }; if (b.muatan.point) store.set('demoPointGuna', store.get('demoPointGuna', 0) + b.muatan.point); }
      else { b.hasil = { no, jumlah: b.jumlah, masa: new Date().toISOString() }; const t = kasihContoh(); S.kasih = { ...t, jumlah: t.jumlah + b.jumlah, bil: t.bil + 1, terkini: [{ nama: b.muatan.papar && b.muatan.nama ? b.muatan.nama.split(' ')[0] : 'Hamba Allah', jumlah: b.jumlah, masa: new Date().toISOString() }, ...t.terkini].slice(0, 12) }; S.kasihTambah = S.kasih; }
    } else {
      const h = { 'Content-Type': 'application/json' };
      if (S.user) { try { h.Authorization = 'Bearer ' + await S.user.getIdToken(); } catch (e) { /* tanpa log masuk */ } }
      const r = await fetch(apiUrl(laluanApi), { method: 'POST', headers: h, body: JSON.stringify({ ...b.muatan, resit: b.resit || '', kaedah: b.kaedah || '' }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.ralat || 'Rekod tidak dapat disimpan. Cuba lagi.');
      b.hasil = j.data;
    }
    if (b.jenis === 'kedai') {
      selepasBeliKedai(b);
    } else { S.kasih = S.kasihTambah || null; S.derma = null; }
  } catch (e) { b.ralatNiaga = e.message; }
  b.menunggu = false; render();
}
function resitNiaga(b) {
  if (b.menunggu || (!b.hasil && !b.ralatNiaga)) return `<div class="kad kosong" style="max-width:480px;margin:0 auto"><div class="pemutar" aria-hidden="true"></div><h1 style="font-size:1.3rem">Merekod ${b.jenis === 'kedai' ? 'pesanan' : 'sumbangan'} anda…</h1></div>`;
  if (b.ralatNiaga) return `<div class="kad kosong" style="max-width:520px;margin:0 auto">
    <span class="lencana amber">${ic('info')}Belum selesai</span>
    <h1 style="font-size:1.4rem">${b.jenis === 'kedai' ? 'Pesanan' : 'Sumbangan'} belum direkod</h1>
    <p class="redup">${esc(b.ralatNiaga)}</p>
    <p class="kecil redup">Mod ujian: tiada wang sebenar ditolak.${b.resit ? ` Rujukan bayaran: ${esc(b.resit)}.` : ''}</p>
    <a class="btn" href="${esc(b.balik)}">${esc(b.labelBalik)}</a>
    <a href="${wa(`Assalamualaikum Juara Travel. ${b.jenis === 'kedai' ? 'Pesanan JShop' : 'Sumbangan Juara Kasih'} saya tidak dapat direkod. Rujukan: ${b.resit || '-'}`)}" target="_blank" rel="noopener">Hubungi Juara</a>
  </div>`;
  const masa = new Date(b.hasil.masa || b.masa || Date.now()).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' });
  if (b.jenis === 'derma') return `
  <div class="stack resit" style="gap:16px;max-width:560px;margin:0 auto">
    <div class="jalur-ujian">${ic('info')}<span><b>Mod ujian.</b> Tiada wang sebenar disumbangkan.</span></div>
    <div class="kad pad stack resit-kasih" style="gap:14px">
      <span class="rk-hati">${ic('hati')}</span>
      <h1 style="font-size:1.5rem">Terima kasih${b.muatan.nama ? ', ' + esc(b.muatan.nama.split(' ')[0]) : ''}.</h1>
      <p class="redup">Sumbangan ${rm(b.hasil.jumlah)} anda sudah masuk ke tabung Juara Kasih. Semoga Allah menerima amalan anda.</p>
      <dl class="py-pecahan"><div><dt>No rujukan</dt><dd class="num">${esc(b.hasil.no)}</dd></div><div><dt>Jumlah</dt><dd class="num">${rm(b.hasil.jumlah)}</dd></div><div><dt>Kaedah</dt><dd>${esc(b.kaedah || '-')}</dd></div><div><dt>Tarikh</dt><dd>${esc(masa)}</dd></div></dl>
      ${b.muatan.emel ? `<p class="kecil" style="margin:0">Resit dihantar ke <b>${esc(b.muatan.emel)}</b>.</p>` : ''}
    </div>
    <div class="grid-2"><button class="btn garis" type="button" data-aksi="cetak">Simpan resit (PDF)</button><a class="btn" href="${esc(kongsiKasih())}" target="_blank" rel="noopener">${ic('kongsi')}Ajak kawan menyumbang</a></div>
    <a href="#/kasih" style="text-align:center">Kembali ke Juara Kasih</a>
  </div>`;
  const k = b.ringkas, m = b.muatan;
  return `
  <div class="stack resit" style="gap:16px;max-width:560px;margin:0 auto">
    <div class="jalur-ujian">${ic('info')}<span><b>Resit ujian.</b> Tiada wang sebenar dibayar.</span></div>
    <div class="kad pad stack" style="gap:14px">
      <span class="lencana hijau" style="align-self:flex-start">${ic('betul')}Pesanan diterima</span>
      <div><span class="kecil redup">No pesanan</span><br><b class="num" style="font-size:20px">${esc(b.hasil.no)}</b></div>
      <dl class="py-pecahan">
        ${k.baris.map(x => `<div><dt>${x.bil} × ${esc(x.p.nama)}${x.varian ? ` <span class="redup">(${esc(x.varian)})</span>` : ''}</dt><dd class="num">${rm(x.jumlah)}</dd></div>`).join('')}
        <div><dt>${k.serah === 'pos' ? 'Pos' : 'Ambil di cawangan'}</dt><dd class="num">${k.pos ? rm(k.pos) : 'Percuma'}</dd></div>
        ${k.vc ? `<div><dt>Voucher ${esc(k.vc.kod)}</dt><dd class="num">- ${rm(k.dv)}</dd></div>` : ''}
        ${k.gunaPoint ? `<div><dt>${k.gunaPoint.toLocaleString('ms-MY')} Point ditebus</dt><dd class="num">- ${rm(k.nilaiPoint)}</dd></div>` : ''}
        <div class="py-jumlah"><dt>Jumlah dibayar</dt><dd class="num">${rm(b.hasil.jumlah)}</dd></div>
      </dl>
      <dl class="py-pecahan"><div><dt>Penerima</dt><dd>${esc(m.nama)}</dd></div><div><dt>${k.serah === 'pos' ? 'Hantar ke' : 'Ambil di'}</dt><dd>${k.serah === 'pos' ? esc([m.alamat.baris1, m.alamat.baris2, m.alamat.poskod + ' ' + m.alamat.bandar, m.alamat.negeri].filter(Boolean).join(', ')) : esc(m.cawangan)}</dd></div><div><dt>Kaedah</dt><dd>${esc(b.kaedah || '-')}</dd></div><div><dt>Tarikh</dt><dd>${esc(masa)}</dd></div></dl>
      <p class="redup kecil" style="margin:0">${k.serah === 'pos' ? 'Barang dihantar dalam 3 hingga 5 hari bekerja. Nombor jejak dihantar melalui WhatsApp.' : 'Kami akan WhatsApp anda bila barang sedia diambil di cawangan.'}</p>
    </div>
    <div class="grid-2"><button class="btn garis" type="button" data-aksi="cetak">Simpan resit (PDF)</button><a class="btn" href="#/kedai/pesanan/${esc(b.hasil.no)}">Jejak pesanan</a></div>
    <a href="#/kedai" style="text-align:center">Sambung beli</a>
  </div>`;
}

/* ===== Juara Kasih: tabung hantar asnaf menunaikan umrah ===== */
const kasihContoh = () => S.kasihTambah || { jumlah: 18450, bil: 312, sasaran: KATALOG.kasih.kosSeorang * KATALOG.kasih.sasaranOrang, kosSeorang: KATALOG.kasih.kosSeorang, ujian: true,
  terkini: [['Hamba Allah', 50, 2], ['Aminah Y.', 100, 5], ['Hamba Allah', 1, 9], ['Faizal R.', 300, 14], ['Hamba Allah', 10, 20], ['Siti N.', 30, 26]].map(([nama, jumlah, j]) => ({ nama, jumlah, masa: new Date(Date.now() - j * 3600e3).toISOString() })) };
async function muatKasih() {
  if (muatKasih.sedang) return; muatKasih.sedang = true;
  const k = KATALOG.kasih, kosong0 = { jumlah: 0, bil: 0, sasaran: k.kosSeorang * k.sasaranOrang, kosSeorang: k.kosSeorang, terkini: [], ujian: true };
  try {
    if (!JT.apiJuara) throw new Error('tiada');
    const r = await fetch(apiUrl('/kasih')), j = await r.json().catch(() => ({}));
    S.kasih = r.ok && j.data ? j.data : kosong0;
  } catch (e) { S.kasih = kosong0; }
  muatKasih.sedang = false; if (['kasih', ''].includes(laluan().nama)) render(false);
}
const dataKasih = () => { if (S.demo) return S.kasih || kasihContoh(); if (S.kasih == null) { muatKasih(); return null; } return S.kasih; };
const kongsiKasih = () => `https://wa.me/?text=${encodeURIComponent(`Jom sama-sama hantar asnaf menunaikan umrah melalui tabung Juara Kasih. Serendah RM1: ${location.origin}${location.pathname}#/kasih`)}`;
const lamaLalu = iso => { const m = Math.max(1, Math.round((Date.now() - new Date(iso)) / 60000)); return m < 60 ? `${m} minit lalu` : m < 1440 ? `${Math.round(m / 60)} jam lalu` : `${Math.round(m / 1440)} hari lalu`; };
function meterKasih(t) {
  const pct = t.sasaran ? Math.min(100, Math.round(t.jumlah / t.sasaran * 100)) : 0, orang = Math.floor(t.jumlah / t.kosSeorang), kepada = t.kosSeorang - (t.jumlah % t.kosSeorang);
  return `<div class="tabung">
    <div class="tb-atas"><span><span class="py-label">Terkumpul</span><b class="num tb-jumlah">${rm(t.jumlah)}</b></span><span class="tb-sasaran"><span class="py-label">Sasaran</span><b class="num">${rm(t.sasaran)}</b></span></div>
    <div class="py-meter tb-meter" role="img" aria-label="${pct} peratus daripada sasaran"><span style="width:${pct}%"></span></div>
    <dl class="py-angka"><div><dt>Penyumbang</dt><dd class="num">${t.bil.toLocaleString('ms-MY')}</dd></div><div><dt>Asnaf boleh dihantar</dt><dd class="num">${orang}</dd></div><div><dt>Lagi untuk seorang</dt><dd class="num">${rm(kepada)}</dd></div></dl>
  </div>`;
}
function vKasih() {
  if (typeof KATALOG === 'undefined') return kosong('IL-09', 'Ralat', 'Kandungan tidak dapat dimuat', 'Cuba muat semula halaman.', '');
  const k = KATALOG.kasih, t = dataKasih(), d = S.derma || { jumlah: 30, lain: '' }, jumlah = d.lain !== '' ? Math.round(+d.lain || 0) : d.jumlah;
  const sah = jumlah >= k.min && jumlah <= k.maks, saluran = (JT.video || {}).saluran;
  return `
  <section class="hero hero-pakej hero-kasih">
    ${heroGambar('JR-kumpulan-quba')}
    <div class="hero-teks">
      <span class="hero-label">Program ${esc(k.nama)}</span>
      <h1>Hantar seorang asnaf ke Tanah Suci</h1>
      <p>Ada yang menyimpan seumur hidup tetapi belum cukup. Dengan serendah RM1, anda bantu mereka sampai ke Baitullah.</p>
      <div class="hero-butang"><a class="btn" href="#/kasih" data-aksi="lompat" data-nilai="borang-derma">${ic('hati')}Derma sekarang</a><a class="btn kaca" href="${esc(kongsiKasih())}" target="_blank" rel="noopener">${ic('kongsi')}Kongsi</a></div>
    </div>
  </section>
  <div class="dua-lajur">
    <div class="kiri">
      <section class="panel">${t ? meterKasih(t) : rangka(1, 150)}${t && t.ujian ? `<p class="kecil redup" style="margin:0">${ic('info', 'i-kecil')} Mod ujian: angka ini daripada sumbangan ujian, bukan wang sebenar.</p>` : ''}</section>
      ${panel('Bagaimana tabung ini berjalan', `<ol class="langkah-nombor tiga"><li><b>Anda menyumbang</b><span class="kecil redup">Sebarang jumlah dari RM1, melalui FPX, DuitNow QR atau kad.</span></li><li><b>Tabung cukup ${rm(k.kosSeorang)}</b><span class="kecil redup">Seorang asnaf dipilih untuk menunaikan umrah bersama kumpulan Juara.</span></li><li><b>Juara kongsi perkembangan</b><span class="kecil redup">Jumlah terkumpul dikemas kini di sini setiap kali ada sumbangan baharu.</span></li></ol>`)}
      ${t && t.terkini.length ? panel('Sumbangan terkini', `<ul class="senarai-derma">${t.terkini.map(x => `<li><span class="sd-ikon">${ic('hati')}</span><span class="sd-teks"><b>${esc(x.nama)}</b><span class="kecil redup">${lamaLalu(x.masa)}</span></span><b class="num">${rm(x.jumlah)}</b></li>`).join('')}</ul>`) : ''}
      ${k.akaun.nombor ? panel('Pindahan bank terus', `<dl class="py-pecahan"><div><dt>Bank</dt><dd>${esc(k.akaun.bank)}</dd></div><div><dt>Nama akaun</dt><dd>${esc(k.akaun.nama)}</dd></div><div><dt>Nombor akaun</dt><dd class="num">${esc(k.akaun.nombor)} <button type="button" class="pautan-wa" data-aksi="salin" data-nilai="${esc(k.akaun.nombor)}">Salin</button></dd></div></dl>`) : ''}
      ${panel('Sebarkan kebaikan ini', `<p class="redup" style="margin:0">Setiap perkongsian membuka peluang orang lain turut menyumbang.</p><div class="km-butang"><a class="btn garis kecil" href="${esc(kongsiKasih())}" target="_blank" rel="noopener">${ic('kongsi')}Kongsi di WhatsApp</a><button class="btn garis kecil" type="button" data-aksi="salin" data-nilai="${esc(location.origin + location.pathname + '#/kasih')}">${ic('pautan')}Salin pautan</button>${saluran ? `<a class="btn garis kecil" href="${esc(saluran)}" target="_blank" rel="noopener">${ic('main')}YouTube Juara</a>` : ''}</div>`)}
    </div>
    <aside class="kanan">
      <form class="kad ringkasan id-borang-derma" id="borang-derma" data-borang="derma" novalidate>
        <b style="font-size:17px">Jumlah sumbangan</b>
        <div class="pilih-jumlah" role="radiogroup" aria-label="Jumlah sumbangan">${k.pilihan.map(n => `<button type="button" role="radio" aria-checked="${d.lain === '' && d.jumlah === n}" class="${d.lain === '' && d.jumlah === n ? 'dipilih' : ''}" data-aksi="derma-jumlah" data-nilai="${n}">${rm(n)}</button>`).join('')}</div>
        <label class="medan">Jumlah lain (RM)<input class="input" name="lain" inputmode="numeric" placeholder="Contoh: 25" value="${esc(d.lain)}" data-derma-lain></label>
        <label class="medan">Nama (pilihan)<input class="input" name="nama" autocomplete="name" value="${esc(d.nama || '')}"></label>
        <label class="setuju-kecil"><input type="checkbox" name="papar"${d.papar ? ' checked' : ''}><span>Papar nama pertama saya dalam senarai penyumbang. Jika tidak ditanda, dipapar sebagai Hamba Allah.</span></label>
        <label class="medan">Emel untuk resit (pilihan)<input class="input" name="emel" type="email" inputmode="email" autocomplete="email" value="${esc(d.emel || (S.user && S.user.email) || '')}"></label>
        <label class="medan">Doa atau niat (pilihan)<input class="input" name="doa" maxlength="200" placeholder="Contoh: untuk arwah ibu" value="${esc(d.doa || '')}"></label>
        <p class="kecil vc-ralat" id="ralat-derma" role="alert"></p>
        <button class="btn penuh" type="submit">${ic('hati')}Derma ${sah ? rm(jumlah) : ''}</button>
        <span class="kecil redup" style="text-align:center">Minimum ${rm(k.min)}. Doa anda hanya dibaca oleh petugas Juara.</span>
      </form>
    </aside>
  </div>
  <div class="bar-tempah">
    <span style="display:flex;flex-direction:column;flex:1"><span class="kecil redup">Juara Kasih</span><b>Derma serendah RM1</b></span>
    <a class="btn kecil" href="#/kasih" data-aksi="lompat" data-nilai="borang-derma">Derma</a>
  </div>`;
}
function simpanDrafDerma() {
  const f = $('borang-derma'); if (!f) return;
  const d = Object.fromEntries(new FormData(f));
  S.derma = { ...(S.derma || { jumlah: 30 }), lain: String(d.lain || '').replace(/[^\d]/g, ''), nama: d.nama, emel: d.emel, doa: d.doa, papar: !!d.papar };
}
function hantarDerma() {
  simpanDrafDerma();
  const k = KATALOG.kasih, d = S.derma, jumlah = d.lain !== '' ? Math.round(+d.lain || 0) : d.jumlah, salah = $('ralat-derma');
  if (!(jumlah >= k.min && jumlah <= k.maks)) { salah.textContent = `Jumlah mesti antara ${rm(k.min)} dan ${rm(k.maks)}.`; return; }
  if (d.emel && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(d.emel).trim())) { salah.textContent = 'Alamat emel tidak sah. Kosongkan jika tidak perlu resit.'; return; }
  S.bayar = { jenis: 'derma', jumlah, kod: 'JUARAKASIH', perihal: 'Sumbangan tabung Juara Kasih', balik: '#/kasih', labelBalik: 'Kembali ke Juara Kasih',
    muatan: { jumlah, nama: String(d.nama || '').trim(), papar: !!d.papar, emel: String(d.emel || '').trim(), doa: String(d.doa || '').trim() } };
  location.hash = '#/bayar';
}
function bannerKasih() {
  if (typeof KATALOG === 'undefined') return '';
  const t = S.demo ? (S.kasih || kasihContoh()) : S.kasih; if (!S.demo && S.kasih == null) muatKasih();
  return `<a class="promo-kursus promo-kasih" href="#/kasih">
    ${gb('JR-kumpulan-quba', '', '', 'Jemaah Juara di Masjid Quba')}
    <span class="pk-teks"><span class="kf-kecil">Program Juara Kasih</span><b>Hantar seorang asnaf ke Tanah Suci</b><span>${t && t.jumlah ? `${rm(t.jumlah)} terkumpul daripada ${t.bil.toLocaleString('ms-MY')} penyumbang. ` : ''}Derma serendah RM1.</span><span class="btn putih kecil">Derma sekarang ${ic('kanan')}</span></span>
  </a>`;
}

/* ===== Panel staf: pesanan JShop dan derma ===== */
async function muatAdminNiaga(apa) {
  const kunci = apa === 'pesanan' ? 'adminPesanan' : 'adminDerma';
  if (muatAdminNiaga[apa]) return; muatAdminNiaga[apa] = true;
  try { const r = await fetch(apiUrl('/admin/' + apa), { headers: { Authorization: 'Bearer ' + await S.user.getIdToken() } }), j = await r.json().catch(() => ({})); S[kunci] = r.ok ? { data: j.data || [] } : { ralat: j.ralat || 'Tiada akses.' }; }
  catch (e) { S[kunci] = { ralat: 'Sistem tidak dapat dihubungi.' }; }
  muatAdminNiaga[apa] = false; render(false);
}
const telWa = t => `<a href="https://wa.me/${esc(String(t || '').replace(/\D/g, '').replace(/^0/, '60'))}" target="_blank" rel="noopener">${esc(t || '')}</a>`;
function vAdminPesanan() {
  if (!S.adminPesanan) { muatAdminNiaga('pesanan'); return rangka(4, 60); }
  if (S.adminPesanan.ralat) return `<div class="nota">${ic('info')}<span>${esc(S.adminPesanan.ralat)}</span></div>`;
  const L = S.adminPesanan.data;
  return `<div class="baris"><h2>Pesanan JShop</h2><span class="kecil redup">${L.length} pesanan</span></div>
  ${L.length ? `<div class="kad" style="overflow-x:auto"><table class="jadual-staf"><thead><tr>${['Masa', 'No', 'Pelanggan', 'Barang', 'Hantar ke', 'Jumlah', 'Status'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${L.map(p => `<tr>
    <td>${esc(masaMY(p.masa))}</td><td class="num">${esc(p.no)}</td><td>${esc(p.nama)}<br>${telWa(p.tel)}</td>
    <td>${(p.barang || []).map(x => `${x.bil} × ${esc(x.nama)}${x.varian ? ' (' + esc(x.varian) + ')' : ''}`).join('<br>')}${p.nota ? `<div class="kecil redup">Nota: ${esc(p.nota)}</div>` : ''}</td>
    <td>${p.serah === 'pos' && p.alamat ? esc([p.alamat.baris1, p.alamat.baris2, p.alamat.poskod + ' ' + p.alamat.bandar, p.alamat.negeri].filter(Boolean).join(', ')) : 'Ambil: ' + esc(p.cawangan || '')}</td>
    <td class="num">${rm(p.jumlah)}${p.voucher ? `<div class="kecil redup">${esc(p.voucher.kod)} -${rm(p.voucher.diskaun)}</div>` : ''}${p.point ? `<div class="kecil redup">${p.point.guna} Point</div>` : ''}</td>
    <td><div class="stack" style="gap:6px;min-width:170px"><select class="input kecil-input" data-pesanan-status="${esc(p.id)}" aria-label="Status pesanan ${esc(p.no)}">${Object.entries(STATUS_PESANAN).map(([k, [n]]) => `<option value="${k}"${p.status === k ? ' selected' : ''}>${n}</option>`).join('')}</select>${p.serah === 'pos' ? `<input class="input kecil-input" data-pesanan-kurier="${esc(p.id)}" placeholder="Kurier" maxlength="40" value="${esc(p.kurier || '')}" aria-label="Kurier ${esc(p.no)}"><input class="input kecil-input" data-pesanan-jejak="${esc(p.id)}" placeholder="No jejak" maxlength="60" value="${esc(p.jejak || '')}" aria-label="No jejak ${esc(p.no)}">` : ''}</div></td></tr>`).join('')}</tbody></table></div><p class="kecil redup">Tukar status, kurier atau nombor jejak dan ia terus disimpan. Pelanggan nampak dalam Pesanan saya.</p>` : '<p class="redup">Belum ada pesanan.</p>'}`;
}
function vAdminDerma() {
  if (!S.adminDerma) { muatAdminNiaga('derma'); return rangka(4, 60); }
  if (S.adminDerma.ralat) return `<div class="nota">${ic('info')}<span>${esc(S.adminDerma.ralat)}</span></div>`;
  const L = S.adminDerma.data, jumlah = L.reduce((a, x) => a + (x.jumlah || 0), 0);
  return `<div class="baris"><h2>Sumbangan Juara Kasih</h2><span class="kecil redup">${L.length} sumbangan · ${rm(jumlah)}</span></div>
  ${L.length ? `<div class="kad" style="overflow-x:auto"><table class="jadual-staf"><thead><tr>${['Masa', 'No', 'Nama', 'Jumlah', 'Kaedah', 'Doa atau niat'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${L.map(p => `<tr><td>${esc(masaMY(p.masa))}</td><td class="num">${esc(p.no)}</td><td>${esc(p.nama || 'Hamba Allah')}${p.ujian ? ' <span class="lencana kelabu">ujian</span>' : ''}</td><td class="num">${rm(p.jumlah)}</td><td>${esc(p.kaedah || '')}</td><td>${esc(p.doa || '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="redup">Belum ada sumbangan.</p>'}`;
}

/* ===== Peristiwa skrin tambahan. Dipanggil dahulu oleh pengendali dalam app.js; pulangkan true jika sudah diurus. ===== */
function simpanDrafSemasa() {
  const n = laluan().nama;
  if (n === 'tempah') { jmSimpan(); simpanDrafTu(); } else if (n === 'tempah-lawatan') { jmSimpan(); simpanDrafTl(); } else if (n === 'kedai') simpanDrafTroli(); else if (n === 'kasih') simpanDrafDerma();
}
function aksiTambahan(a, v, el, e) {
  if (a === 'main-media') mainMedia(el.dataset.kump, +v);
  else if (a === 'vc-simpan') { if (!vcDompet().includes(v)) store.set('voucher', [...vcDompet(), v]); toast('Voucher disimpan'); render(false); }
  else if (a === 'vc-buang') { simpanDrafSemasa(); if (S.vc) delete S.vc[v]; render(false); }
  else if (a === 'vc-pilih') { simpanDrafSemasa(); vcGuna(v, el.dataset.kod); }
  else if (a === 'vc-guna') { simpanDrafSemasa(); const x = $('vc-input-' + v); vcGuna(v, x && x.value); }
  else if (a === 'kuiz-mula') { mulaKuiz(); render(); }
  else if (a === 'kuiz-jawab') { const q = S.kuiz; if (!q || q.pilih != null) return true; const i = q.idx[q.n]; q.pilih = +v; q.jawab.push({ i, betul: +v === KUIZ[i].b }); render(false); }
  else if (a === 'kuiz-terus') {
    const q = S.kuiz; if (!q) return true; q.n++; q.pilih = null;
    render();
  }
  else if (aksiKedai(a, v, el)) return true;
  else if (aksiPanduan(a, v, el)) return true;
  else if (a === 'derma-jumlah') { simpanDrafDerma(); S.derma = { ...S.derma, jumlah: +v, lain: '' }; render(false); }
  else return false;
  return true;
}
function ubahTambahan(el) {
  if (ubahKedai(el)) return true;
  const pid = el.dataset.pesananStatus || el.dataset.pesananJejak || el.dataset.pesananKurier;
  if (pid) {
    // Panel staf: status, kurier dan nombor jejak disimpan bersama
    const q = k => document.querySelector(`[data-pesanan-${k}="${pid}"]`), p = ((S.adminPesanan || {}).data || []).find(x => x.id === pid);
    const badan = { id: pid, status: q('status').value, ...(q('jejak') ? { jejak: q('jejak').value.trim(), kurier: q('kurier').value.trim() } : {}) };
    S.user.getIdToken().then(t => fetch(apiUrl('/admin/pesanan/status'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(badan) }))
      .then(r => { if (!r.ok) throw new Error('Gagal simpan'); if (p) Object.assign(p, badan); toast('Pesanan dikemas kini'); }).catch(err => toast(err.message));
  }
  else return false;
  return true;
}
function hantarTambahan(f, e) {
  const b = f.dataset.borang;
  if (b === 'vc-tambah') {
    e.preventDefault();
    const kod = vcBersih(new FormData(f).get('kod')), v = vcCari(kod), r = $('vc-ralat-baru');
    if (!kod) { r.textContent = 'Sila masukkan kod voucher.'; return true; }
    if (!v) { r.textContent = 'Kod voucher tidak dijumpai. Semak ejaan kod.'; return true; }
    if (v.tamat && v.tamat < hariIni()) { r.textContent = 'Voucher ini sudah tamat tempoh.'; return true; }
    if (!vcDompet().includes(kod)) store.set('voucher', [...vcDompet(), kod]);
    toast('Voucher ' + kod + ' disimpan'); render(false);
  }
  else if (b === 'haji-minat') { e.preventDefault(); hantarHajiMinat(f); }
  else if (b === 'kedai') { e.preventDefault(); hantarKedai(f); }
  else if (b === 'kd-ulasan') { e.preventDefault(); hantarUlasan(f); }
  else if (b === 'derma') { e.preventDefault(); hantarDerma(); }
  else return false;
  return true;
}
// Jumlah derma yang ditaip sendiri: kemas kini butang tanpa melukis semula borang (supaya papan kekunci tidak tertutup)
document.addEventListener('input', e => {
  const el = e.target; if (!el.dataset || el.dataset.dermaLain === undefined) return;
  el.value = el.value.replace(/[^\d]/g, '').slice(0, 5);
  S.derma = { ...(S.derma || { jumlah: 30 }), lain: el.value };
  document.querySelectorAll('.pilih-jumlah button').forEach(b => { const on = el.value === '' && +b.dataset.nilai === S.derma.jumlah; b.classList.toggle('dipilih', on); b.setAttribute('aria-checked', on); });
  const n = el.value !== '' ? +el.value : S.derma.jumlah, btn = document.querySelector('#borang-derma button[type=submit]');
  if (btn) btn.lastChild.textContent = 'Derma ' + (n >= KATALOG.kasih.min && n <= KATALOG.kasih.maks ? rm(n) : '');
});
