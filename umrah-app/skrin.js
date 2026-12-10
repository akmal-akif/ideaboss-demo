'use strict';
/* Skrin tambahan apps Juara: video, voucher, kuiz umrah, tempat ziarah, borang haji dan penyata bayaran.
   Dimuat sebelum app.js. Fungsi di sini guna pembantu dari app.js (esc, ic, gb, S, JT, render) hanya semasa dipanggil. */

/* Ikon garis tambahan (Lucide, lesen ISC). Digabung ke dalam IKON oleh app.js. */
const IKON_TAMBAH = {
  tiket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  troli: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  hati: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  tolak: '<path d="M5 12h14"/>',
  sampah: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  lori: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  mikrofon: '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  kotak: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  sembang: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  // Lelaki berihram: kepala, badan, kain rida menyilang dari bahu kiri dan kain izar di pinggang (lukisan sendiri)
  ihram: '<circle cx="12" cy="4.3" r="2.3"/><path d="M9 9h6a2 2 0 0 1 2 2v2.5l.6 8H6.4l.6-8V11a2 2 0 0 1 2-2z"/><path d="M15.6 9.3 7 14.6"/><path d="M7 14.6c3.2 1.4 6.8 1.4 10 0"/>'
};

/* ===== Video: fail dalam apps (src) atau YouTube rasmi Juara (yt). Senarai dalam JT.video. ===== */
const posterVideo = v => v.yt ? `https://i.ytimg.com/vi/${v.yt}/hqdefault.jpg` : (JT.gambar && JT.gambar[v.poster]) || '';
function jubinVideo(v, kump, i, kelas = '') {
  return `<button type="button" class="jubin-video ${kelas}" data-aksi="main-media" data-kump="${kump}" data-nilai="${i}" aria-label="Main video: ${esc(v.tajuk)}">
    <img src="${esc(posterVideo(v))}" alt="" loading="lazy">
    <span class="jv-main">${ic('main')}</span>${v.masa ? `<span class="jv-masa num">${esc(v.masa)}</span>` : ''}
    <span class="jv-teks">${v.label ? `<span class="jv-label">${esc(v.label)}</span>` : ''}<b>${esc(v.tajuk)}</b>${v.tetamu ? `<span>${esc(v.tetamu)}</span>` : ''}</span>
  </button>`;
}
function mainMedia(kump, i) {
  const v = ((JT.video || {})[kump] || [])[i]; if (!v) return;
  const d = document.createElement('dialog'); d.className = 'dialog-video' + (v.yt ? ' dialog-yt' : '') + (v.pendek ? ' dialog-tegak' : '');
  d.innerHTML = (v.yt
    ? `<div class="bingkai-yt"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.yt)}?autoplay=1&rel=0&playsinline=1" title="${esc(v.tajuk)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
    : `<video src="${esc(v.src)}" controls autoplay playsinline poster="${esc(posterVideo(v))}"></video>`)
    + `<div class="dv-bawah">${v.yt ? `<a class="btn garis kecil" href="https://www.youtube.com/watch?v=${esc(v.yt)}" target="_blank" rel="noopener">Buka di YouTube</a>` : '<span></span>'}<button type="button" class="btn garis kecil" data-tutup>Tutup</button></div>`;
  document.body.appendChild(d);
  const tutup = () => { const x = d.querySelector('video'); if (x) x.pause(); d.close(); d.remove(); };
  d.addEventListener('click', e => { if (e.target === d || e.target.hasAttribute('data-tutup')) tutup(); });
  d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  d.showModal();
}
// Grid cerita jemaah di paparan utama: satu video besar dan lapan kecil, penuh tanpa ruang kosong di desktop
function panelCerita() {
  const L = ((JT.video || {}).testimoni || []).slice(0, 9); if (!L.length) return '';
  const saluran = (JT.video || {}).saluran;
  return panel('Cerita jemaah Juara', `<p class="kecil redup" style="margin:-6px 0 0">Dengar sendiri daripada jemaah yang pernah bersama Juara.</p>
    <div class="grid-cerita">${L.map((v, i) => jubinVideo(v, 'testimoni', i, i === 0 ? 'utama' : '')).join('')}</div>`, saluran ? `<a href="${esc(saluran)}" target="_blank" rel="noopener">Lagi di YouTube</a>` : '');
}

// Jubin penutup untuk rel 4 lajur: isi baki ruang di desktop supaya tiada petak kosong
function jubinLagi(n, href, tajuk, sub) {
  const baki = (4 - n % 4) % 4; if (!baki) return '';
  return `<a class="kad-foto kad-lagi" style="--isi:${baki}" href="${esc(href)}"><span class="kl-teks"><b>${esc(tajuk)}</b><span>${esc(sub)}</span><span class="kl-pergi">Lihat semua ${ic('kanan')}</span></span></a>`;
}

/* ===== Voucher ===== */
const vcBersih = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
const vcCari = kod => (typeof KATALOG !== 'undefined' ? KATALOG.voucher : []).find(v => v.kod === vcBersih(kod)) || null;
const vcDompet = () => store.get('voucher', []).filter(k => vcCari(k));
const vcNilai = v => v.jenis === 'peratus' ? v.nilai + '%' : rm(v.nilai);
const VC_UNTUK = { umrah: ['Pakej umrah', 'pakej'], lawatan: ['Percutian', 'lawatan'], kedai: ['JShop', 'kedai'] };
// Kiraan sama seperti server (functions/niaga.js). Server tetap kira semula semasa bayar.
function vcKira(v, { jenis, jumlah, bil }) {
  if (!v) return { ralat: 'Kod voucher tidak dijumpai. Semak ejaan kod.' };
  if (v.tamat && v.tamat < hariIni()) return { ralat: 'Voucher ini sudah tamat tempoh.' };
  if (!v.untuk.includes(jenis)) return { ralat: 'Voucher ini untuk ' + v.untuk.map(x => VC_UNTUK[x][0].toLowerCase()).join(' atau ') + ' sahaja.' };
  if (v.minOrang && bil < v.minOrang) return { ralat: `Voucher ini untuk ${v.minOrang} orang ke atas.` };
  if (v.min && jumlah < v.min) return { ralat: `Voucher ini untuk belanja ${rm(v.min)} ke atas.` };
  let d = v.jenis === 'seorang' ? v.nilai * bil : v.jenis === 'peratus' ? Math.floor(jumlah * v.nilai / 100) : v.nilai;
  if (v.maks) d = Math.min(d, v.maks);
  return { diskaun: Math.max(0, Math.min(d, Math.floor(jumlah))) };
}
// Voucher yang sedang dipakai untuk satu jenis belian. Dibuang sendiri jika syarat tidak lagi dipenuhi.
function vcAktif(jenis, jumlah, bil) {
  const kod = S.vc && S.vc[jenis]; if (!kod) return null;
  const v = vcCari(kod), k = vcKira(v, { jenis, jumlah, bil });
  if (k.ralat) { S.vcRalat = { ...(S.vcRalat || {}), [jenis]: k.ralat }; delete S.vc[jenis]; return null; }
  return { kod: v.kod, diskaun: k.diskaun, tajuk: v.tajuk };
}
const vcDiskaun = (jenis, jumlah, bil) => { const a = jenis ? vcAktif(jenis, jumlah, bil) : null; return a ? a.diskaun : 0; };
const vcUntukBayar = (jenis, jumlah, bil) => { const a = vcAktif(jenis, jumlah, bil); return a ? { voucher: a.kod, diskaun: a.diskaun } : {}; };
// Baris jumlah dalam ringkasan bayaran, dengan potongan voucher jika ada
function barisJumlah(jenis, asas, bil, jumlah) {
  const a = jenis ? vcAktif(jenis, asas, bil) : null;
  return (a ? `<div class="baris tolak"><span>Voucher ${esc(a.kod)}</span><span class="num">- ${rm(a.diskaun)}</span></div>` : '')
    + `<div class="baris baris-jumlah"><span>Jumlah${a ? ' selepas voucher' : ''}</span><b class="num" style="font-size:22px">${rm(jumlah - (a ? a.diskaun : 0))}</b></div>`;
}
function barisVoucher(jenis, jumlah, bil) {
  const a = vcAktif(jenis, jumlah, bil), ralat = (S.vcRalat || {})[jenis] || '', ctx = `data-vc-jenis="${jenis}" data-vc-jumlah="${jumlah}" data-vc-bil="${bil}"`;
  if (a) return `<div class="vc-kotak" ${ctx}><div class="vc-pakai"><span class="vc-ikon">${ic('tiket')}</span><span class="vc-teks"><b>${esc(a.kod)}</b><span class="kecil redup">${esc(a.tajuk)}</span></span><b class="num vc-tolak">- ${rm(a.diskaun)}</b><button type="button" class="vc-buang" data-aksi="vc-buang" data-nilai="${jenis}" aria-label="Buang voucher">${ic('tutup')}</button></div></div>`;
  // Bilangan voucher yang layak (anggaran tempatan). Senarai penuh dan status sebenar disemak server dalam pop up.
  const layak = vcCalon(jenis).filter(v => !vcKira(v, { jenis, jumlah, bil }).ralat).length;
  return `<div class="vc-kotak" ${ctx}>
    <button type="button" class="vc-buka" data-aksi="vc-buka" data-nilai="${jenis}">
      <span class="vc-ikon">${ic('tiket')}</span>
      <span class="vc-teks"><b>Guna voucher</b><span class="kecil redup">${layak ? layak + ' voucher boleh dipakai' : 'Pilih voucher atau masukkan kod'}</span></span>
      ${ic('kanan')}
    </button>
    ${ralat ? `<p class="kecil vc-ralat" role="alert">${esc(ralat)}</p>` : ''}
  </div>`;
}
// Calon voucher untuk satu jenis: voucher awam + voucher yang disimpan pengguna
const vcCalon = jenis => { const L = [...vcAwam(), ...vcDompet().map(vcCari)]; return L.filter((v, i) => v && v.untuk.includes(jenis) && L.findIndex(x => x && x.kod === v.kod) === i); };

/* Pop up voucher (macam Shopee): tidak tinggalkan skrin bayar, jadi borang yang diisi kekal.
   Server semak setiap voucher (had, sudah guna oleh telefon atau akaun ini) supaya senarai tepat. */
function bukaVoucher(jenis) {
  const lama = document.getElementById('dialog-vc'); if (lama) lama.remove();
  const d = document.createElement('dialog'); d.id = 'dialog-vc'; d.className = 'dialog-vc'; d.dataset.jenis = jenis;
  document.body.appendChild(d);
  const tutup = () => { d.close(); d.remove(); };
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-tutup]')) tutup(); });
  d.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  lukisVoucher(d, null); d.showModal(); muatSenaraiVoucher(d);
}
async function muatSenaraiVoucher(d) {
  const jenis = d.dataset.jenis, ctx = vcKonteks(jenis), telEl = document.querySelector('form [name=tel]');
  let L;
  if (JT.apiJuara && !S.demo) {
    try {
      const h = { 'Content-Type': 'application/json' };
      if (S.user) { try { h.Authorization = 'Bearer ' + await S.user.getIdToken(); } catch (e) { /* tanpa log masuk */ } }
      const r = await fetch(apiUrl('/promo/senarai'), { method: 'POST', headers: h, body: JSON.stringify({ ...ctx, tel: telEl ? telEl.value : '', kod: vcDompet() }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) L = j.data;
    } catch (e) { /* guna kiraan tempatan */ }
  }
  if (!L) L = vcCalon(jenis).map(v => { const k = vcKira(v, ctx); return { kod: v.kod, tajuk: v.tajuk, ringkas: v.ringkas, tamat: v.tamat, status: k.ralat ? 'syarat' : 'boleh', diskaun: k.diskaun, sebab: k.ralat }; });
  // Voucher yang sudah digunakan dibuang dari simpanan pengguna
  const sudah = L.filter(v => v.status === 'sudah').map(v => v.kod);
  if (sudah.length) store.set('voucher', vcDompet().filter(k => !sudah.includes(k)));
  if (d.isConnected) lukisVoucher(d, L);
}
function lukisVoucher(d, L) {
  const jenis = d.dataset.jenis, kini = S.vc && S.vc[jenis];
  const boleh = (L || []).filter(v => v.status === 'boleh'), tak = (L || []).filter(v => v.status !== 'boleh' && v.status !== 'sudah');
  const kad = v => `<div class="vc-baris${v.status === 'boleh' ? '' : ' mati'}">
      <span class="vc-nilai num">${v.status === 'boleh' ? '- ' + rm(v.diskaun) : esc(v.ringkas || '')}</span>
      <span class="vc-teks"><b>${esc(v.tajuk)}</b><span class="kecil redup">${esc(v.kod)}${v.tamat ? ' · sah hingga ' + fTkh(v.tamat) : ''}</span>${v.status !== 'boleh' ? `<span class="kecil vc-sebab">${esc(v.sebab || '')}</span>` : ''}</span>
      ${v.status === 'boleh' ? (kini === v.kod ? `<span class="lencana hijau">Dipakai</span>` : `<button type="button" class="btn kecil" data-aksi="vc-pilih" data-nilai="${jenis}" data-kod="${esc(v.kod)}">Guna</button>`) : ''}
    </div>`;
  d.innerHTML = `<div class="dvc-kepala"><b>Pilih voucher</b><button type="button" class="vc-buang" data-tutup aria-label="Tutup">${ic('tutup')}</button></div>
    <div class="dvc-isi">
      ${L == null ? '<p class="redup">Menyemak voucher anda…</p>' : boleh.length ? boleh.map(kad).join('') : '<p class="redup" style="margin:0">Tiada voucher yang boleh dipakai untuk tempahan ini.</p>'}
      ${tak.length ? `<p class="kecil redup" style="margin:8px 0 0">Tidak layak untuk tempahan ini</p>${tak.map(kad).join('')}` : ''}
      <div class="vc-isi" style="margin-top:8px"><input class="input" id="vc-input-${jenis}" autocapitalize="characters" autocomplete="off" placeholder="Ada kod lain? Masukkan di sini" aria-label="Kod voucher"><button type="button" class="btn garis kecil" data-aksi="vc-guna" data-nilai="${jenis}">Guna</button></div>
      <p class="kecil vc-ralat" id="vc-ralat-${jenis}" role="alert">${esc((S.vcRalat || {})[jenis] || '')}</p>
    </div>`;
}
// Jumlah dan bilangan semasa untuk skrin tempah atau troli, dibaca daripada atribut pada ringkasan bayaran
function vcKonteks(jenis) {
  const el = document.querySelector(`[data-vc-jenis="${jenis}"]`);
  return { jenis, jumlah: el ? +el.dataset.vcJumlah : 0, bil: el ? +el.dataset.vcBil : 1 };
}
async function vcGuna(jenis, kod) {
  kod = vcBersih(kod);
  const salah = t => { S.vcRalat = { ...(S.vcRalat || {}), [jenis]: t }; const e = document.getElementById('vc-ralat-' + jenis); if (e) e.textContent = t; render(false); };
  if (!kod) return salah('Sila masukkan kod voucher.');
  const ctx = vcKonteks(jenis), v = vcCari(kod), k = vcKira(v, ctx);
  if (k.ralat) return salah(k.ralat);
  const telEl = document.querySelector('form [name=tel]');
  if (JT.apiJuara && !S.demo) {
    try {
      const h = { 'Content-Type': 'application/json' };
      if (S.user) { try { h.Authorization = 'Bearer ' + await S.user.getIdToken(); } catch (e) { /* tanpa log masuk */ } }
      const r = await fetch(apiUrl('/promo/semak'), { method: 'POST', headers: h, body: JSON.stringify({ kod, jenis, jumlah: ctx.jumlah, bil: ctx.bil, tel: telEl ? telEl.value : '' }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return salah(j.ralat || 'Voucher tidak dapat disemak. Cuba lagi.');
    } catch (e) { return salah('Tiada sambungan internet. Cuba lagi.'); }
  }
  S.vc = { ...(S.vc || {}), [jenis]: kod }; S.vcRalat = { ...(S.vcRalat || {}), [jenis]: '' };
  if (!vcDompet().includes(kod)) store.set('voucher', [...vcDompet(), kod]);
  const dv = document.getElementById('dialog-vc'); if (dv) { dv.close(); dv.remove(); }
  toast('Voucher ' + kod + ' dipakai'); render(false);
}
function tiket(v, habis) {
  const ada = vcDompet().includes(v.kod), [un, ke] = VC_UNTUK[v.untuk[0]];
  return `<article class="tiket${habis ? ' habis' : ''}">
    <div class="tk-nilai"><span class="tk-kecil">${v.jenis === 'seorang' ? 'Seorang' : 'Potongan'}</span><b class="num">${vcNilai(v)}</b><span class="tk-kecil">${esc(un)}</span></div>
    <div class="tk-isi">
      <b>${esc(v.tajuk)}</b>
      <span class="kecil redup">${esc(v.syarat)}</span>
      <div class="tk-bawah"><span class="tk-kod num">${esc(v.kod)}</span><span class="kecil redup">Sah hingga ${fTkh(v.tamat, 1)}</span></div>
      <div class="tk-aksi">${habis ? '<span class="kecil redup">Habis ditebus</span>' : ada ? `<a class="btn kecil" href="#/${ke}">Guna sekarang</a><span class="kecil tk-ada">${ic('betul')}Disimpan</span>` : `<button type="button" class="btn garis kecil" data-aksi="vc-simpan" data-nilai="${esc(v.kod)}">Simpan voucher</button>`}</div>
    </div>
  </article>`;
}
async function muatPromo() {
  if (muatPromo.sedang || !JT.apiJuara) { S.promo = S.promo || {}; return; } muatPromo.sedang = true;
  try { const r = await fetch(apiUrl('/promo')), j = await r.json(); S.promo = Object.fromEntries(((j.data && j.data.voucher) || []).map(x => [x.kod, x])); } catch (e) { S.promo = {}; }
  muatPromo.sedang = false; if (['voucher', ''].includes(laluan().nama)) render(false);
}
const vcAwam = () => (typeof KATALOG !== 'undefined' ? KATALOG.voucher : []).filter(v => !v.sulit && (!v.tamat || v.tamat >= hariIni()));
function vVoucher() {
  if (S.promo == null) muatPromo();
  const awam = vcAwam(), habis = k => !!(S.promo && S.promo[k] && S.promo[k].habis);
  const sulit = vcDompet().map(vcCari).filter(v => v.sulit);
  return `
  <div class="kepala-niaga"><div><h1>Voucher</h1><p class="redup">Simpan voucher, kemudian guna semasa bayar pakej atau barang JShop.</p></div></div>
  <form class="panel vc-tambah" data-borang="vc-tambah" novalidate>
    <label class="medan" for="vc-kod-baru">Ada kod voucher?</label>
    <div class="vc-isi"><input class="input" id="vc-kod-baru" name="kod" autocapitalize="characters" autocomplete="off" placeholder="Contoh: KURSUS50"><button class="btn kecil" type="submit">Simpan</button></div>
    <p class="kecil vc-ralat" id="vc-ralat-baru" role="alert"></p>
  </form>
  ${sulit.length ? panel('Voucher khas anda', `<div class="grid-tiket">${sulit.map(v => tiket(v, habis(v.kod))).join('')}</div>`) : ''}
  ${panel('Voucher untuk semua', awam.length ? `<div class="grid-tiket">${awam.map(v => tiket(v, habis(v.kod))).join('')}</div>` : '<p class="redup" style="margin:0">Tiada voucher buat masa ini. Semak semula kemudian.</p>')}
  ${panel('Cara guna voucher', `<ol class="langkah-nombor"><li><b>Simpan voucher</b><span class="kecil redup">Tekan Simpan voucher, atau masukkan kod yang anda terima.</span></li><li><b>Pilih pakej atau barang</b><span class="kecil redup">Voucher umrah dan percutian ditolak daripada harga pakej. Voucher JShop ditolak daripada harga barang.</span></li><li><b>Guna semasa bayar</b><span class="kecil redup">Di ringkasan bayaran, pilih voucher anda. Potongan terus dipaparkan sebelum anda bayar.</span></li></ol>`)}`;
}
function jalurVoucher() {
  const L = vcAwam().slice(0, 4); if (!L.length) return '';
  return panel('Voucher untuk anda', `<div class="rel-tiket">${L.map(v => `<a class="tiket-mini" href="#/voucher"><span class="tm-nilai"><b class="num">${vcNilai(v)}</b><span>${v.jenis === 'seorang' ? 'seorang' : 'potongan'}</span></span><span class="tm-isi"><b>${esc(VC_UNTUK[v.untuk[0]][0])}</b><span>${esc(v.tajuk)}</span></span></a>`).join('')}</div>`, '<a href="#/voucher">Semua</a>');
}

/* ===== Kuiz: uji kefahaman umrah =====
   Rujukan umum mazhab Syafii seperti yang diajar dalam kursus umrah. PERLU DISEMAK oleh pembimbing Juara. */
const KUIZ = [
  { s: 'Berapakah rukun umrah?', p: ['Tiga', 'Empat', 'Lima', 'Enam'], b: 2, t: 'Rukun umrah ada lima: niat ihram, tawaf, saie, bercukur atau bergunting, dan tertib.' },
  { s: 'Jemaah yang masuk ke Madinah dahulu, kemudian ke Makkah, berniat ihram di mana?', p: ['Bir Ali (Zulhulaifah)', 'Tanim', 'Jeddah', 'Hotel di Makkah'], b: 0, t: 'Bir Ali atau Zulhulaifah ialah miqat penduduk Madinah dan sesiapa yang melaluinya.' },
  { s: 'Jemaah Malaysia yang terbang terus ke Jeddah untuk umrah berniat ihram di mana?', p: ['Selepas mendarat di Jeddah', 'Di dalam pesawat, sebelum melintasi Qarnul Manazil', 'Di Masjidil Haram', 'Di hotel Makkah'], b: 1, t: 'Miqatnya ialah Qarnul Manazil. Kapten akan mengumumkan apabila pesawat menghampiri miqat. Pakaian ihram dipakai sebelum itu.' },
  { s: 'Berapa pusingan tawaf, dan bermula dari mana?', p: ['Tujuh pusingan, bermula di Hajarul Aswad', 'Tujuh pusingan, bermula di Maqam Ibrahim', 'Tiga pusingan, bermula di Hajarul Aswad', 'Lima pusingan, bermula di pintu Kaabah'], b: 0, t: 'Tawaf ialah tujuh pusingan mengelilingi Kaabah, bermula dan berakhir di penjuru Hajarul Aswad, dengan Kaabah di sebelah kiri.' },
  { s: 'Saie bermula dan berakhir di mana?', p: ['Mula di Marwah, tamat di Safa', 'Mula di Safa, tamat di Marwah', 'Mula dan tamat di Safa', 'Mula di Kaabah, tamat di Marwah'], b: 1, t: 'Saie ialah tujuh kali perjalanan: Safa ke Marwah dikira satu, Marwah ke Safa dikira dua, dan berakhir di Marwah.' },
  { s: 'Yang manakah syarat sah tawaf?', p: ['Memakai wangian', 'Suci daripada hadas kecil dan besar', 'Mengucup Hajarul Aswad', 'Solat sunat dahulu'], b: 1, t: 'Tawaf mesti dalam keadaan berwuduk dan suci daripada hadas besar. Mengucup Hajarul Aswad hanya sunat.' },
  { s: 'Wuduk terbatal ketika pusingan keempat tawaf. Apa yang perlu dibuat?', p: ['Teruskan sahaja tawaf', 'Ambil wuduk, kemudian sambung pusingan yang belum selesai', 'Bayar dam', 'Batalkan umrah'], b: 1, t: 'Ambil wuduk semula dan sambung pusingan yang belum sempurna. Pusingan yang sudah lengkap tetap dikira.' },
  { s: 'Antara berikut, yang manakah larangan ihram bagi lelaki?', p: ['Memakai selipar', 'Memakai jam tangan', 'Menutup kepala dengan kopiah', 'Memakai tali pinggang'], b: 2, t: 'Lelaki dalam ihram tidak boleh menutup kepala dan tidak boleh memakai pakaian yang bercantum menyarung badan.' },
  { s: 'Wanita dalam ihram dilarang memakai apa?', p: ['Stokin', 'Telekung', 'Purdah yang menutup muka dan sarung tangan', 'Jubah berwarna'], b: 2, t: 'Wanita dalam ihram tidak boleh menutup muka dan tidak boleh memakai sarung tangan.' },
  { s: 'Apakah tahallul bagi umrah?', p: ['Menyembelih kambing', 'Bercukur atau bergunting sekurang-kurangnya tiga helai rambut', 'Mandi sunat', 'Tawaf wida'], b: 1, t: 'Selepas saie, jemaah bercukur atau bergunting sekurang-kurangnya tiga helai rambut. Selepas itu larangan ihram terlepas.' },
  { s: 'Bilakah bacaan talbiah dihentikan semasa umrah?', p: ['Sebaik sampai di hotel', 'Apabila mula tawaf', 'Selepas saie', 'Selepas bergunting'], b: 1, t: 'Talbiah dibaca sejak berniat ihram dan dihentikan apabila mula tawaf.' },
  { s: 'Selepas berniat ihram, anda tersedar belum memotong kuku. Apa tindakan yang betul?', p: ['Potong segera kerana terlupa', 'Biarkan sehingga selesai tahallul', 'Minta orang lain potongkan', 'Potong sebelah tangan sahaja'], b: 1, t: 'Memotong kuku ialah larangan ihram. Biarkan sehingga selesai tahallul. Sebab itu elok bersedia sebelum berniat.' }
];
function mulaKuiz() {
  const idx = KUIZ.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 10);
  // Susunan pilihan jawapan dirawakkan supaya jawapan betul tidak selalu di tempat yang sama
  S.kuiz = { idx, n: 0, jawab: [], pilih: null, susun: idx.map(() => [0, 1, 2, 3].sort(() => Math.random() - 0.5)) };
}
function tahapKuiz(betul, n) {
  const p = betul / n;
  return p >= 0.9 ? ['Mantap', 'Anda sudah faham asas umrah dengan baik. Hadir kursus untuk amali tawaf dan saie.']
    : p >= 0.6 ? ['Hampir sedia', 'Asasnya sudah ada. Beberapa perkara lagi akan jelas selepas kursus umrah.']
    : ['Belum sedia, dan itu tak mengapa', 'Kursus umrah percuma Juara menerangkan semuanya dari awal, langkah demi langkah.'];
}
function vKuiz() {
  if (!S.kuiz) return `
  <a href="#/kursus" class="pautan-balik">${ic('kembali')}Kursus umrah</a>
  <section class="kuiz-mula">
    <div class="km-gambar">${gb('IT-10', '', '', 'Jemaah di laluan saie')}</div>
    <div class="km-isi">
      <span class="label-atas">Uji kefahaman</span>
      <h1>Sejauh mana anda faham tentang umrah?</h1>
      <p class="redup">10 soalan pilihan jawapan tentang rukun, miqat, tawaf, saie dan larangan ihram. Ambil masa lebih kurang 3 minit. Jawapan dan penjelasan ditunjukkan terus.</p>

      <div class="km-butang"><button class="btn" type="button" data-aksi="kuiz-mula">Mula kuiz</button><a class="btn garis" href="#/kursus">Jadual kursus</a></div>
    </div>
  </section>`;
  const q = S.kuiz, n = q.idx.length;
  if (q.n >= n) {
    const betul = q.jawab.filter(x => x.betul).length, [tajuk, teks] = tahapKuiz(betul, n), salah = q.jawab.filter(x => !x.betul);
    const kongsi = `https://wa.me/?text=${encodeURIComponent(`Saya dapat ${betul} daripada ${n} dalam kuiz umrah Juara Travel. Cuba pula: ${location.origin}${location.pathname}#/kursus/kuiz`)}`;
    return `
    <a href="#/kursus" class="pautan-balik">${ic('kembali')}Kursus umrah</a>
    <section class="kuiz-kad kuiz-tamat">
      <span class="label-atas">Keputusan</span>
      <div class="kz-markah"><b class="num">${betul}</b><span>daripada ${n}</span></div>
      <h1>${tajuk}</h1>
      <p class="redup">${teks}</p>
      <div class="km-butang"><a class="btn" href="#/kursus">Daftar kursus umrah percuma</a><button class="btn garis" type="button" data-aksi="kuiz-mula">Cuba lagi</button><a class="btn garis" href="${esc(kongsi)}" target="_blank" rel="noopener">${ic('kongsi')}Cabar keluarga</a></div>
    </section>
    ${salah.length ? panel('Semak semula', `<div class="kz-semak">${salah.map(x => { const k = KUIZ[x.i]; return `<div><b>${esc(k.s)}</b><span class="kz-betul">${ic('betul')}${esc(k.p[k.b])}</span><span class="kecil redup">${esc(k.t)}</span></div>`; }).join('')}</div>`) : ''}
    <p class="kecil redup">Soalan ini panduan umum mengikut amalan mazhab Syafii. Untuk keadaan khusus anda, tanya pembimbing semasa kursus.</p>`;
  }
  const k = KUIZ[q.idx[q.n]], dah = q.pilih != null;
  return `
  <a href="#/kursus" class="pautan-balik">${ic('kembali')}Kursus umrah</a>
  <section class="kuiz-kad">
    <div class="kz-atas"><span class="label-atas">Soalan ${q.n + 1} daripada ${n}</span><span class="kecil redup">${q.jawab.filter(x => x.betul).length} betul</span></div>
    <div class="kz-meter" aria-hidden="true"><span style="width:${Math.round((q.n + (dah ? 1 : 0)) / n * 100)}%"></span></div>
    <h1 class="kz-soalan">${esc(k.s)}</h1>
    <div class="kz-pilihan" role="group" aria-label="Pilihan jawapan">${q.susun[q.n].map((i, kedudukan) => `<button type="button" class="kz-pilih${dah && i === k.b ? ' betul' : ''}${dah && i === q.pilih && i !== k.b ? ' salah' : ''}" data-aksi="kuiz-jawab" data-nilai="${i}"${dah ? ' disabled' : ''}><span class="kz-huruf">${'ABCD'[kedudukan]}</span><span>${esc(k.p[i])}</span>${dah && i === k.b ? ic('betul') : dah && i === q.pilih ? ic('tutup') : ''}</button>`).join('')}</div>
    ${dah ? `<div class="kz-jelas ${q.pilih === k.b ? 'betul' : 'salah'}" role="status"><b>${q.pilih === k.b ? 'Betul.' : 'Belum tepat.'}</b> ${esc(k.t)}</div>
    <button class="btn" type="button" data-aksi="kuiz-terus">${q.n + 1 >= n ? 'Lihat keputusan' : 'Soalan seterusnya'}</button>` : ''}
  </section>`;
}
function heroKursus(data, semua, negeri) {
  return `
  <section class="hero hero-pakej hero-kursus">
    ${heroGambar('JR-ziarah-makkah')}
    <div class="hero-teks">
      <span class="hero-label">Terbuka kepada semua</span>
      <h1>Kursus umrah percuma</h1>
      <p>Belajar cara buat umrah dengan betul sebelum berangkat, walaupun belum tempah pakej.</p>
      <div class="hero-butang"><a class="btn" href="#/kursus" data-aksi="lompat" data-nilai="sesi-kursus">Pilih sesi</a><a class="btn kaca" href="#/kursus/kuiz">Uji kefahaman anda</a></div>
    </div>
  </section>
  <div class="jalur-fakta">
    <div><b class="num">${data ? semua.length : '-'}</b><span>sesi akan datang${data && negeri.length ? ` di ${negeri.length} negeri` : ''}</span></div>
    <div><b>Percuma</b><span>tiada bayaran, tiada syarat tempah</span></div>
    <div><b>Ustaz berpengalaman</b><span>pembimbing yang biasa mengiringi jemaah Juara</span></div>
    <div><b>Peringatan untuk setiap peserta</b><span>lokasi dan peringatan WhatsApp, buku panduan dalam apps</span></div>
  </div>
  <a class="kad-kuiz" href="#/kursus/kuiz">
    <span class="kk-ikon">${ic('buku')}</span>
    <span class="kk-teks"><b>Uji kefahaman anda tentang umrah</b><span>10 soalan, lebih kurang 3 minit. Tahu di mana anda perlu ulang kaji sebelum kursus.</span></span>
    <span class="kk-pergi">Mula ${ic('kanan')}</span>
  </a>`;
}

/* ===== Tempat ziarah ===== */
const cariTempat = id => (typeof TEMPAT !== 'undefined' ? TEMPAT : []).find(t => t.id === id);
const ziarahSudah = () => store.get('ziarah', []).filter(cariTempat);
const kumpTempat = t => t.kota === 'Makkah' ? 'Makkah' : t.kota === 'Madinah' ? 'Madinah' : 'Luar kota';
const petaTempat = t => t.id === 'ladang-kurma' ? '' : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t.nama.replace(/\s*\(.*\)/, '') + ', ' + (kumpTempat(t) === 'Luar kota' ? 'Saudi Arabia' : t.kota));
const kadTempat = t => `<a class="kad-foto" href="#/tempat/${esc(t.id)}">${media(t.vid, t.gbr, t.nama, '')}${ziarahSudah().includes(t.id) ? `<span class="kf-sudah">${ic('betul')}Sudah ziarah</span>` : ''}<span class="kf-teks"><span class="kf-kecil">${esc(t.kota)}</span><b>${esc(t.nama)}</b><span class="kf-baca">Baca kisahnya ${ic('kanan')}</span></span></a>`;
function panelTempat() {
  if (typeof TEMPAT === 'undefined') return '';
  return panel('Tempat yang anda akan jejaki', `<p class="kecil redup" style="margin:-6px 0 0">Baca sejarah dan pengajarannya dahulu, supaya ziarah anda lebih bermakna.</p><div class="rel">${TEMPAT.slice(0, 8).map(kadTempat).join('')}</div>`, '<a href="#/tempat">Semua</a>');
}
function vTempat(id) {
  if (typeof TEMPAT === 'undefined') return kosong('IL-09', 'Ralat', 'Kandungan tidak dapat dimuat', 'Cuba muat semula halaman.', '');
  if (!id) {
    const sudah = ziarahSudah(), K = ['Semua', 'Makkah', 'Madinah', 'Luar kota'], pilih = K.includes(S.tempatKota) ? S.tempatKota : 'Semua';
    const L = TEMPAT.filter(t => pilih === 'Semua' || kumpTempat(t) === pilih), pc = Math.round(sudah.length / TEMPAT.length * 100);
    return `
    <div class="kepala-niaga"><div><h1>Panduan ziarah</h1><p class="redup">Buka semasa ziarah di Makkah dan Madinah. Sejarah, dalil dan adab setiap tempat, dengan peta lokasi.</p></div></div>
    <div class="ziarah-maju"><div class="zm-atas"><span><b>Buku ziarah anda</b><span class="kecil redup">${sudah.length ? `${sudah.length} daripada ${TEMPAT.length} tempat sudah diziarahi` : 'Tandakan setiap tempat selepas anda sampai.'}</span></span><b class="num zm-bil">${sudah.length}/${TEMPAT.length}</b></div><div class="zm-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><span style="width:${pc}%"></span></div></div>
    <div class="cips" role="group" aria-label="Kawasan">${K.map(k => `<button type="button" class="cip" aria-pressed="${pilih === k}" data-aksi="tempat-kota" data-nilai="${k}">${k}</button>`).join('')}</div>
    <div class="grid-tempat">${L.map(kadTempat).join('')}</div>
    <p class="kecil redup">Ringkasan untuk bacaan awal, disusun daripada al-Quran, hadis dan kitab sirah. Kupasan penuh disampaikan oleh mutawwif Juara di lokasi.</p>`;
  }
  const t = cariTempat(id);
  if (!t) return kosong('IL-07', 'Tiada', 'Tempat tidak dijumpai', 'Lihat senarai tempat ziarah.', `<a class="btn" href="#/tempat">Tempat ziarah</a>`);
  const i = TEMPAT.indexOf(t), lain = [1, 2, 3, 4].map(n => TEMPAT[(i + n) % TEMPAT.length]), sudah = ziarahSudah().includes(t.id), peta = petaTempat(t);
  const dulu = TEMPAT[(i - 1 + TEMPAT.length) % TEMPAT.length], lepas = TEMPAT[(i + 1) % TEMPAT.length];
  return `
  <a href="#/tempat" class="pautan-balik">${ic('kembali')}Panduan ziarah</a>
  <section class="hero hero-pakej">
    ${t.vid ? heroMedia(t.vid) : heroGambar(t.gbr)}
    <div class="hero-teks"><span class="hero-label">${esc(t.kota)}</span><h1>${esc(t.nama)}</h1><p>${esc(t.ringkas)}</p></div>
  </section>
  <div class="jalur-fakta">${t.fakta.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>
  <div class="ziarah-aksi">
    ${peta ? `<a class="btn garis" href="${esc(peta)}" target="_blank" rel="noopener">${ic('pin')}Buka di peta</a>` : ''}
    <button class="btn${sudah ? ' garis' : ''}" type="button" data-aksi="ziarah-tanda" data-nilai="${esc(t.id)}" aria-pressed="${sudah}">${ic('betul')}${sudah ? 'Sudah ziarah' : 'Tandakan sudah ziarah'}</button>
  </div>
  <div class="dua-lajur tempat-isi">
    <article class="kiri">
      <section class="bacaan"><h2>Sejarah ringkas</h2>${t.sejarah.map(p => `<p>${esc(p)}</p>`).join('')}</section>
      <section class="bacaan"><h2>Dalam al-Quran dan hadis</h2>${t.dalil.map(([x, r]) => `<blockquote class="dalil"><p>${esc(x)}</p><cite>${esc(r)}</cite></blockquote>`).join('')}</section>
      <section class="bacaan"><h2>Ibrah untuk kita</h2><ol class="ibrah">${t.ibrah.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ol></section>
    </article>
    <aside class="kanan stack">
      <div class="kad pad stack" style="gap:10px"><b>Adab dan panduan ziarah</b><ul class="senarai-semak">${t.adab.map(x => `<li>${ic('betul')}<span>${esc(x)}</span></li>`).join('')}</ul></div>
      <div class="kad pad stack kad-juara" style="gap:8px"><span class="label-atas">Bersama mutawwif Juara</span><span>${esc(t.juara)}</span><a class="btn kecil" href="#/pakej">Lihat pakej umrah</a></div>
      <button class="btn garis kecil" type="button" data-aksi="cetak">${ic('cetak')}Cetak nota ini</button>
    </aside>
  </div>
  <nav class="ziarah-nav" aria-label="Tempat sebelum dan seterusnya"><a href="#/tempat/${esc(dulu.id)}">${ic('kembali')}<span><span class="kecil redup">Sebelum</span><b>${esc(dulu.nama)}</b></span></a><a class="kanan" href="#/tempat/${esc(lepas.id)}"><span><span class="kecil redup">Seterusnya</span><b>${esc(lepas.nama)}</b></span>${ic('kanan')}</a></nav>
  ${panel('Tempat lain', `<div class="rel">${lain.map(kadTempat).join('')}</div>`, '<a href="#/tempat">Semua</a>')}
  <p class="kecil redup">Ringkasan untuk bacaan awal, disusun daripada al-Quran, hadis dan kitab sirah. Terjemahan ayat ialah maksud ringkas. Kupasan penuh disampaikan oleh mutawwif Juara di lokasi.</p>`;
}

/* ===== Haji: halaman minat dan borang kelayakan untuk CRM haji ===== */
function borangHaji() {
  const d = S.draf || {}, tahunIni = +hariIni().slice(0, 4);
  const tahun = Array.from({ length: tahunIni - 1994 }, (_, i) => tahunIni - i);
  return `<form class="borang-haji id-borang-haji" id="borang-haji" data-borang="haji-minat" novalidate>
    <div><b class="bh-tajuk">Semak giliran haji anda</b><span class="kecil redup">Isi 4 maklumat. Konsultan haji Juara hubungi anda dalam 1 hari bekerja.</span></div>
    <label class="medan">Nama penuh<input class="input" name="nama" autocomplete="name" required value="${esc(d.nama || (S.user && S.user.displayName) || '')}"></label>
    <label class="medan">Nombor telefon (WhatsApp)<input class="input" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="012-345 6789" required value="${esc(d.tel || '')}"></label>
    <label class="medan">Tahun daftar haji dengan Tabung Haji<select class="input" name="tahunDaftar"><option value="">Pilih tahun</option><option>Belum daftar</option>${tahun.map(y => `<option${d.tahunDaftar === String(y) ? ' selected' : ''}>${y}</option>`).join('')}</select></label>
    <fieldset class="bh-pilih"><legend>Simpanan Tabung Haji anda sudah cukup RM15,000?</legend>
      ${['Sudah cukup', 'Belum cukup', 'Tidak pasti'].map(x => `<label><input type="radio" name="simpananTH" value="${x}"${d.simpananTH === x ? ' checked' : ''}><span>${x}</span></label>`).join('')}
    </fieldset>
    <label class="setuju-kecil"><input type="checkbox" name="setuju"><span>Saya bersetuju maklumat ini digunakan oleh Juara Travel untuk menghubungi saya tentang haji, mengikut Akta Perlindungan Data Peribadi 2010.</span></label>
    ${kotakEjen()}
    <p class="kecil" id="ralat-haji-minat" role="alert" style="margin:0;color:var(--merah)"></p>
    <button class="btn penuh" type="submit">Semak giliran saya</button>
    <span class="kecil redup" style="text-align:center">Percuma. Tiada bayaran dalam apps untuk haji.</span>
  </form>`;
}
function vHajiUtama() {
  if (typeof HAJI === 'undefined') return kosong('IL-09', 'Ralat', 'Data haji tidak dapat dimuat', 'Cuba muat semula halaman.', '');
  const V = JT.video || {}, siap = S.hajiSiap && S.hajiSiap.minat;
  const pod = V.podcast || [], tst = V.haji || [];
  return `
  <section class="hero hero-haji">
    ${heroGambar('HJ-tawaf')}
    <div class="hero-teks">
      <span class="hero-label">Haji bersama Juara · ${esc(HAJI.lesen)}</span>
      <h1>Bila giliran haji anda?</h1>
      <p>Ramai yang sudah lama mendaftar tetapi tidak pasti langkah seterusnya. Beritahu kami tahun daftar dan simpanan anda. Kami semak dan terangkan pilihan yang ada.</p>
      <ul class="hero-semak"><li>${ic('betul')}Pengelola haji berlesen Tabung Haji</li><li>${ic('betul')}Bimbingan dari sekarang sampai pulang</li><li>${ic('betul')}Kursus Haji Perdana sebelum berlepas</li></ul>
    </div>
    <div class="hero-sisi">${siap ? `<div class="borang-haji bh-siap">
      <span class="lencana hijau" style="align-self:flex-start">${ic('betul')}Maklumat diterima</span>
      <b class="bh-tajuk">Terima kasih, ${esc(S.hajiSiap.nama)}.</b>
      <span class="redup">${S.hajiSiap.simpananTH === 'Sudah cukup' && /^\d{4}$/.test(S.hajiSiap.tahunDaftar) ? 'Konsultan haji Juara akan hubungi anda dalam 1 hari bekerja untuk semak giliran dan terangkan pilihan pakej.' : 'Konsultan haji Juara akan hubungi anda dalam 1 hari bekerja untuk terangkan langkah seterusnya, termasuk cara mendaftar dan merancang simpanan Tabung Haji.'}</span>
      <a class="btn penuh" href="${wa('Assalamualaikum Juara Travel. Saya baru isi borang semakan giliran haji dalam apps.')}" target="_blank" rel="noopener">${ic('telefon')}WhatsApp konsultan haji</a>
      <span class="kecil redup">Sementara menunggu, dengar podcast The Call di bawah.</span>
    </div>` : borangHaji()}</div>
  </section>
  <div class="jalur-fakta">
    <div><b>${esc(HAJI.lesen)}</b><span>lesen pengelola jemaah haji Tabung Haji</span></div>
    <div><b>±40 hari</b><span>penerbangan sewa khas, makan 3 kali sehari</span></div>
    <div><b>Petugas 24 jam</b><span>bersama jemaah di Tanah Suci</span></div>
    <div><b>Kursus Haji Perdana</b><span>2 hari 1 malam sebelum berlepas</span></div>
  </div>
  ${panel('Selepas anda isi borang', `<ol class="langkah-nombor tiga"><li><b>Konsultan hubungi anda</b><span class="kecil redup">Melalui WhatsApp atau panggilan dalam 1 hari bekerja.</span></li><li><b>Semak giliran dan simpanan</b><span class="kecil redup">Kami bantu fahamkan status Tabung Haji anda dan apa yang perlu disediakan.</span></li><li><b>Pilih jalan yang sesuai</b><span class="kecil redup">Pakej haji Juara bila tawaran tiba, atau umrah dahulu sementara menunggu.</span></li></ol>`)}
  ${pod.length ? panel('Podcast The Call', `<p class="kecil redup" style="margin:-6px 0 0">Pembimbing haji Juara berkongsi pengalaman mengurus jemaah, dari persediaan sampai hari wukuf.</p><div class="grid-video tiga">${pod.map((v, i) => jubinVideo(v, 'podcast', i)).join('')}${V.saluran ? `<a class="jubin-pautan" href="${esc(V.saluran)}" target="_blank" rel="noopener"><span class="jp-ikon">${ic('mikrofon')}</span><b>Semua episod The Call</b><span>Saluran YouTube rasmi Juara Travel ${ic('kanan')}</span></a>` : ''}</div>`) : ''}
  ${tst.length ? panel('Jemaah haji Juara bercerita', `<div class="grid-video empat">${tst.map((v, i) => jubinVideo(v, 'haji', i)).join('')}</div>`) : ''}
  <a class="promo-kursus" href="#/haji" data-aksi="lompat" data-nilai="borang-haji">
    ${gb('HJ-mina-malam', '', '', 'Khemah Mina')}
    <span class="pk-teks"><span class="kf-kecil">Belum pasti giliran anda?</span><b>Semak bersama konsultan haji Juara</b><span>Isi nama, telefon, tahun daftar dan status simpanan. Selebihnya kami uruskan.</span><span class="btn putih kecil">Isi borang ${ic('kanan')}</span></span>
  </a>
  ${panel(`Pakej haji ${esc(HAJI.musim)}`, `<p class="kecil redup" style="margin:-6px 0 0">${hajiTutup() ? `Pendaftaran musim ${esc(HAJI.musim)} ditutup pada ${fTkh(HAJI.tutup, 1)}. Pakej di bawah sebagai rujukan untuk musim akan datang.` : 'Harga seorang, ikut bilangan penghuni bilik. Untuk jemaah yang menerima surat tawaran haji Tabung Haji.'}</p><div class="grid-pakej">${HAJI.pakej.map(kadHaji).join('')}</div>`)}
  ${panel('Perjalanan haji anda', `<ol class="haji-laluan">${PERJALANAN_HAJI.map(([g, t, d], i) => `<li><figure>${gb(g, '', 'r169', t)}<span class="haji-no num">${i + 1}</span></figure><b>${esc(t)}</b><span class="kecil redup">${esc(d)}</span></li>`).join('')}</ol>`)}
  ${panel('Dalam setiap pakej', `<ul class="senarai-semak dua">${HAJI.semua.map(x => `<li>${ic('betul')}<span>${esc(x)}</span></li>`).join('')}</ul>`)}
  ${panel('Perkhidmatan pilihan', `<p class="kecil redup" style="margin:-6px 0 0">Caj tambahan, boleh ditambah selepas mendaftar.</p><div class="haji-pilihan">${HAJI.pilihan.map(([n, d]) => `<div><b>${esc(n)}</b><span class="kecil redup">${esc(d)}</span></div>`).join('')}</div>`)}
  <div class="bar-tempah">
    <span style="display:flex;flex-direction:column;flex:1"><span class="kecil redup">Haji bersama Juara</span><b>Semak giliran anda</b></span>
    <a class="btn kecil" href="#/haji" data-aksi="lompat" data-nilai="borang-haji">Isi borang</a>
  </div>`;
}
function hantarHajiMinat(f) {
  const d = Object.fromEntries(new FormData(f)), salah = $('ralat-haji-minat'), btn = f.querySelector('button[type=submit]');
  const tel = String(d.tel || '').replace(/[^\d+]/g, '');
  S.draf = { ...(S.draf || {}), nama: d.nama, tel: d.tel, tahunDaftar: d.tahunDaftar, simpananTH: d.simpananTH };
  const ralat = String(d.nama || '').trim().length < 2 ? 'Sila isi nama penuh.' : tel.replace(/\D/g, '').length < 9 ? 'Sila isi nombor telefon yang sah.' : !d.tahunDaftar ? 'Sila pilih tahun daftar haji, atau "Belum daftar".' : !d.simpananTH ? 'Sila pilih status simpanan Tabung Haji anda.' : !d.setuju ? 'Sila tandakan persetujuan notis privasi.' : '';
  if (ralat) { salah.textContent = ralat; return; }
  const siap = () => { S.hajiSiap = { minat: true, nama: String(d.nama).trim().split(/\s+/)[0], tahunDaftar: d.tahunDaftar, simpananTH: d.simpananTH }; render(false); const x = document.querySelector('.hero-haji'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  if (S.demo) return siap();
  btn.disabled = true; btn.textContent = 'Sedang hantar…'; salah.textContent = '';
  hantarDaftar({ jenis: 'haji', nama: String(d.nama).trim(), tel, bil: 1, pakej: 'Semakan giliran haji', tahunDaftar: d.tahunDaftar, simpananTH: d.simpananTH, nota: `Daftar TH: ${d.tahunDaftar} | Simpanan RM15,000: ${d.simpananTH}`, setuju: true })
    .then(siap).catch(err => { salah.textContent = err.message; btn.disabled = false; btn.textContent = 'Semak giliran saya'; });
}

/* ===== Penyata bayaran: baki, kemajuan, sejarah dan pecahan harga ===== */
function penyataBayaran({ pakej, berlepas, jumlah, dibayar, baki, akhir, pecahan, sejarah, aksi, nota }) {
  const pct = jumlah ? Math.min(100, Math.round(dibayar / jumlah * 100)) : 0, lunas = baki <= 0;
  return `
  <div class="kepala-niaga"><div><h1>Bayaran</h1><p class="redup">${esc(pakej)}${berlepas ? ' · berlepas ' + fTkh(berlepas, 1) : ''}</p></div></div>
  <div class="penyata-grid">
    <section class="penyata">
      <div class="py-atas"><span class="py-label">Baki perlu dibayar</span><span class="py-status ${lunas ? 'lunas' : 'belum'}">${lunas ? 'Lunas' : akhir ? 'Sebelum ' + fTkh(akhir) : 'Belum lunas'}</span></div>
      <b class="py-baki num">${rm(baki)}</b>
      <div class="py-meter" role="img" aria-label="${pct} peratus sudah dibayar"><span style="width:${pct}%"></span></div>
      <dl class="py-angka"><div><dt>Jumlah pakej</dt><dd class="num">${rm(jumlah)}</dd></div><div><dt>Sudah dibayar</dt><dd class="num">${rm(dibayar)}</dd></div><div><dt>Peratus</dt><dd class="num">${pct}%</dd></div></dl>
      ${aksi || ''}
      ${nota ? `<p class="kecil redup" style="margin:0">${nota}</p>` : ''}
      <a class="py-pautan" href="#/sejarah">${ic('resit')}Sejarah bayaran dan resit${ic('kanan')}</a>
    </section>
    <div class="stack" style="gap:20px">
      ${sejarah && sejarah.length ? `<section class="py-blok"><h2>Sejarah bayaran</h2><ol class="py-garis">${sejarah.map(([n, t, k, j]) => `<li><span class="py-titik"></span><span class="py-apa"><b>${esc(n)}</b><span class="kecil redup">${fTkh(t, 1)} · ${esc(k)}</span></span><b class="num">${rm(j)}</b></li>`).join('')}</ol></section>` : ''}
      <section class="py-blok"><h2>Pecahan harga</h2><dl class="py-pecahan">${pecahan.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd class="num">${v}</dd></div>`).join('')}<div class="py-jumlah"><dt>Jumlah</dt><dd class="num">${rm(jumlah)}</dd></div></dl></section>
    </div>
  </div>`;
}

// Peristiwa panduan ziarah (dipanggil dari aksiOta)
function aksiTempat(a, v) {
  if (a === 'tempat-kota') { S.tempatKota = v; render(false); return true; }
  if (a === 'ziarah-tanda') { const L = store.get('ziarah', []); const ada = L.includes(v); store.set('ziarah', ada ? L.filter(x => x !== v) : [...L, v]); toast(ada ? 'Tanda dibuang' : 'Ditanda sudah ziarah'); render(false); return true; }
  return false;
}
