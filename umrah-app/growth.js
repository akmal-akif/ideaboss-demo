/* Growth Engine MyJuara (apps)
   - Jejak aktiviti tanpa nama: ID peranti rawak, bukan nama atau telefon. Dipaut kepada akaun hanya bila log masuk.
   - "Untuk anda": pakej ikut minat setiap pengguna, dengan amaran seat sebenar dari sistem tempahan.
   - Panel staf "Laporan": ringkasan, corong jualan, prospek (Hot prospect dan Warm lead), sumber dan peranti, broadcast bersasar.
   - Panel staf "Pengguna": senarai semua akaun, carian, tapisan, CSV dan butiran minat setiap pengguna.
   Dimuat selepas app.js. Semua fungsi dipanggil dengan semakan typeof supaya apps tetap berjalan tanpa fail ini. */
const G = { q: [], t: null, hash: null, pakej: null, masuk: 0, pilih: {}, token: '', sSudah: false };
const G_SKOR = { pakej: 1, tarikh: 2, tempah: 5, bayar: 8, siap: 12 };

function gVid() {
  let v = store.get('vid');
  if (!/^[a-z0-9]{16,40}$/.test(v || '')) {
    v = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => (b % 36).toString(36)).join('') + Date.now().toString(36);
    store.set('vid', v);
  }
  return v;
}
// Sumber iklan pertama (first touch), disimpan 30 hari
function gSumber() {
  const s = store.get('gSumber');
  return s && Date.now() - s.masa < 30 * 864e5 ? s.d : null;
}
(function () {
  try {
    const q = new URLSearchParams(location.search), d = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'fbclid', 'gclid', 'ruj'].forEach(k => { const v = q.get(k); if (v) d[k] = v.slice(0, 200); });
    if (Object.keys(d).length && !gSumber()) store.set('gSumber', { masa: Date.now(), d });
  } catch (e) { /* abaikan */ }
})();
const gAktif = () => !!(typeof JT !== 'undefined' && JT.apiJuara) && !S.demo;

function gJejak(t, o = {}) {
  if (!gAktif()) return;
  const e = { t, ...o };
  G.q.push(e);
  if (typeof anEvent === 'function') anEvent(t, o);
  if (e.p && G_SKOR[t]) {
    const M = store.get('gMinat', {}), m = M[e.p] || { s: 0 };
    m.s += G_SKOR[t]; m.a = Date.now(); if (e.kat) m.kat = e.kat;
    M[e.p] = m;
    const atas = Object.entries(M).sort((a, b) => b[1].a - a[1].a).slice(0, 30);
    store.set('gMinat', Object.fromEntries(atas));
  }
  if (G.q.length >= 20) gHantar(); else if (!G.t) G.t = setTimeout(gHantar, 15000);
}
async function gHantar(pantas) {
  clearTimeout(G.t); G.t = null;
  if (!G.q.length) return;
  const e = G.q.splice(0, 40);
  const h = { 'Content-Type': 'application/json' };
  if (!pantas && S.user) { try { G.token = await S.user.getIdToken(); } catch (x) { /* tanpa log masuk */ } }
  if (S.user && G.token) h.Authorization = 'Bearer ' + G.token;
  const body = { v: gVid(), e, d: gPeranti() };
  if (!G.sSudah) { body.s = gSumber(); G.sSudah = true; }
  try { await fetch(JT.apiJuara.replace(/\/$/, '') + '/jejak', { method: 'POST', headers: h, body: JSON.stringify(body), keepalive: true }); } catch (x) { /* luar talian: abaikan */ }
}
// Jenis peranti sahaja (sistem, saiz skrin, apps dipasang). Tiada model atau ID perkakasan.
function gPeranti() {
  const ua = navigator.userAgent || '', ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const os = ipad ? 'iPad' : /iPhone|iPod/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Macintosh|Mac OS X/.test(ua) ? 'Mac' : 'Lain';
  const jenis = ipad || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'Tablet' : /Mobi|iPhone|Android/.test(ua) ? 'Telefon' : 'Komputer';
  let pasang = false; try { pasang = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (x) { /* abaikan */ }
  return { os, jenis, pasang };
}
function gTutupPakej() {
  if (G.pakej && G.masuk) {
    const s = Math.round((Date.now() - G.masuk) / 1000);
    if (s >= 5) gJejak('masa', { p: G.pakej, s });
  }
  G.pakej = null; G.masuk = 0;
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { gTutupPakej(); gHantar(true); }
  else if (laluan().nama === 'pakej' && laluan().args[0]) { G.pakej = laluan().args[0]; G.masuk = Date.now(); }
});
// Kembali dari halaman bayaran CHIP dengan status selesai
try { if (new URLSearchParams(location.search).get('bayar') === 'selesai') gJejak('siap', { p: store.get('gAkhirP') || '' }); } catch (e) { /* abaikan */ }

// Dipanggil oleh render() setiap kali skrin dilukis
function gLaluan(nama, args) {
  if (!gAktif()) return;
  if ((nama === 'pakej' || nama === 'tempah') && args[0] && !S.data) return; // tunggu data pakej dimuat
  const p = nama === 'pakej' && args[0] ? cariPakej(args[0]) : null;
  // Pilih tarikh pada halaman pakej (tanpa tukar laluan)
  if (p && S.pilih && S.pilih[p.id] && S.pilih[p.id] !== G.pilih[p.id]) {
    G.pilih[p.id] = S.pilih[p.id];
    const t = p.tarikh.find(x => x.kod === S.pilih[p.id]);
    gJejak('tarikh', { p: p.id, k: S.pilih[p.id], b: t ? String(t.d).slice(0, 7) : '' });
  }
  if (location.hash === G.hash) return;
  G.hash = location.hash;
  gTutupPakej();
  if (p) { gJejak('pakej', { p: p.id, n: p.nama, kat: p.kat }); G.pakej = p.id; G.masuk = Date.now(); return; }
  if (nama === 'tempah' && args[0]) {
    const q = cariPakej(args[0]);
    store.set('gAkhirP', args[0]);
    return gJejak('tempah', { p: args[0], k: args[1] || '', n: q ? q.nama : '', kat: q ? q.kat : '', o: orangCari() });
  }
  if (nama === 'bayar' && S.bayar && S.bayar.id && !S.bayar.lawatan && !S.bayar.invois && !S.bayar.jenis) return gJejak('bayar', { p: S.bayar.id, k: S.bayar.kod || '', o: S.bayar.bil || 1 });
  gJejak('halaman', { h: nama || 'utama' });
}
// Tambahan pada borang tempahan: ID peranti dan sumber iklan (untuk laporan sumber jualan)
const gTambahDaftar = () => gAktif() ? { vid: gVid(), s: gSumber() } : {};

/* ===== "Untuk anda" di halaman utama ===== */
function gUntukAnda() {
  if (!S.data) return '';
  const M = store.get('gMinat', {}), had = Date.now() - 60 * 864e5, aktif = pakejAktif();
  const minat = Object.entries(M).filter(([, m]) => m.a > had).sort((a, b) => b[1].s - a[1].s);
  if (!minat.length) return '';
  const pilih = minat.map(([id]) => aktif.find(p => p.id === id)).filter(Boolean).slice(0, 3);
  // Lengkapkan dengan pakej sekategori yang belum dilihat
  const kat = (minat[0][1].kat) || (pilih[0] && pilih[0].kat);
  if (kat) for (const p of aktif.filter(x => x.kat === kat && !M[x.id]).sort((a, b) => a.tarikh[0].d.localeCompare(b.tarikh[0].d))) { if (pilih.length >= 3) break; pilih.push(p); }
  if (!pilih.length) return '';
  const ada = p => p.tarikh.filter(t => t.k > 0).sort((a, b) => a.d.localeCompare(b.d))[0];
  const tipis = pilih.filter(p => M[p.id]).map(p => ({ p, t: ada(p) })).find(x => x.t && x.t.k <= 5);
  return panel('Untuk anda', `
    <p class="kecil redup" style="margin:-6px 0 0">Berdasarkan pakej yang anda lihat sebelum ini.</p>
    ${tipis ? `<a class="nota" href="#/pakej/${esc(tipis.p.id)}" style="text-decoration:none">${ic('jam')}<span><b>${esc(tipis.p.nama)}</b> yang anda lihat tinggal <b>${tipis.t.k} seat</b> untuk ${fTkh(tipis.t.d, 1)}.</span></a>` : ''}
    <div class="grid-pakej">${pilih.map(kadPakej).join('')}</div>`, '<a href="#/pakej">Semua</a>');
}

/* ===== Panel staf: Laporan dan Pengguna ===== */
async function gMuat(hari) {
  if (gMuat.sedang) return; gMuat.sedang = true;
  try { S.growth = { hari, d: await apiDok('/admin/growth?hari=' + hari) }; }
  catch (e) { S.growth = { hari, ralat: e.message }; }
  gMuat.sedang = false; render(false);
}
const gPeratus = (a, b) => b ? Math.round(a / b * 1000) / 10 + '%' : '–';
const gWa = (tel, mesej) => `https://wa.me/${String(tel || '').replace(/\D/g, '').replace(/^0/, '60')}?text=${encodeURIComponent(mesej)}`;
const gMasa = s => s ? new Date(s).toLocaleString('ms-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
const gTkh = s => s ? new Date(s).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const gNum = n => Number(n || 0).toLocaleString('en-MY');
const gSel = c => `<td style="padding:10px 12px;border-bottom:1px solid var(--garis);vertical-align:top">${c}</td>`;
const gJadual = (kepala, baris, kosongTeks, min = 640) => `<div class="kad" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px;min-width:${min}px">
  <thead><tr style="text-align:left;color:var(--kelabu)">${kepala.map(h => `<th style="padding:10px 12px;border-bottom:1px solid var(--garis);font-weight:500">${h}</th>`).join('')}</tr></thead>
  <tbody>${baris.join('') || `<tr><td colspan="${kepala.length}" style="padding:16px" class="redup">${kosongTeks}</td></tr>`}</tbody></table></div>`;
const gTile = (lbl, n, sub, warna) => `<div class="kad pad"><span class="kecil redup">${lbl}</span><br><b class="num" style="font-size:26px${warna ? ';color:' + warna : ''}">${typeof n === 'string' ? n : gNum(n)}</b>${sub ? `<br><span class="kecil redup">${sub}</span>` : ''}</div>`;
const gGrid = (isi, min = 170) => `<div class="grid-2" style="grid-template-columns:repeat(auto-fit,minmax(${min}px,1fr));gap:12px">${isi}</div>`;
const gTajuk = (t, sub) => `<h3 style="margin:24px 0 ${sub ? 2 : 8}px">${t}</h3>${sub ? `<p class="kecil redup" style="margin:0 0 10px">${sub}</p>` : ''}`;
const gCip = (aksi, k, n, aktif) => `<button type="button" class="cip" aria-pressed="${aktif}" data-aksi="${aksi}" data-nilai="${k}">${n}</button>`;
// Bar mendatar ringkas untuk pecahan (sumber, peranti)
function gBar(L, jumlah) {
  if (!L.length) return '<p class="kecil redup" style="margin:0">Belum ada data.</p>';
  return L.map(([k, n]) => `<div style="margin:0 0 10px"><div class="baris" style="justify-content:space-between;font-size:14px"><span>${esc(k)}</span><span class="num">${gNum(n)} <span class="redup">(${gPeratus(n, jumlah)})</span></span></div>
    <div style="height:8px;border-radius:4px;background:var(--garis);margin-top:4px"><div style="height:8px;border-radius:4px;background:var(--merah,#C8151B);width:${jumlah ? Math.max(2, n / jumlah * 100) : 0}%"></div></div></div>`).join('');
}

const G_SUB = [['ringkasan', 'Ringkasan'], ['jualan', 'Jualan'], ['lead', 'Prospek'], ['sumber', 'Sumber dan peranti'], ['broadcast', 'Broadcast']];
function vAdminGrowth() {
  const hari = (S.growth && S.growth.hari) || 7, sub = S.gSub || 'ringkasan';
  if (!S.growth || (!S.growth.d && !S.growth.ralat)) { gMuat(hari); return rangka(4, 80); }
  if (S.growth.ralat) return `<p class="vc-ralat">${esc(S.growth.ralat)}</p>`;
  const d = S.growth.d;
  const tempoh = hari === 1 ? 'hari ini' : `${hari} hari lepas`;
  const isi = sub === 'jualan' ? gLapJualan(d) : sub === 'lead' ? gLapLead(d) : sub === 'sumber' ? gLapSumber(d) : sub === 'broadcast' ? gLapBroadcast() : gLapRingkasan(d, tempoh);
  return `
  <div class="baris" style="flex-wrap:wrap;gap:10px;justify-content:space-between;margin:8px 0">
    <h2 style="margin:0">Laporan</h2>
    <div class="baris" style="gap:8px;flex-wrap:wrap">
      <div class="cips" role="group" aria-label="Tempoh">${[[1, 'Hari ini'], [7, '7 hari'], [30, '30 hari'], [90, '90 hari']].map(([k, n]) => gCip('g-hari', k, n, hari === k)).join('')}</div>
      <button type="button" class="btn garis kecil" data-aksi="g-muat">${ic('jam')} Muat semula</button>
    </div>
  </div>
  <p class="kecil redup" style="margin:0 0 12px">Tempoh dipilih digunakan untuk semua bahagian laporan. Aktiviti direkod tanpa nama sehingga pengguna log masuk atau membuat tempahan.</p>
  <div class="cips" role="tablist" style="margin:0 0 6px">${G_SUB.map(([k, n]) => gCip('g-sub', k, n, sub === k)).join('')}</div>
  ${isi}`;
}

function gLapRingkasan(d, tempoh) {
  const c = d.corong, p = d.pengguna;
  const siri = (d.siri || []).slice().reverse();
  return `
  ${gTajuk('Pengguna berdaftar')}
  ${p ? gGrid(gTile('Semua pengguna', p.jumlah, p.staf ? `termasuk ${p.staf} akaun staf` : '', 'var(--merah,#C8151B)')
    + gTile('Daftar baru', p.baru, tempoh) + gTile('Log masuk', p.aktif, tempoh)
    + gTile('Notifikasi dihidupkan', p.notifikasi, gPeratus(p.notifikasi, p.jumlah) + ' daripada pengguna')
    + gTile('Izin terima tawaran', p.izin, gPeratus(p.izin, p.jumlah) + ' daripada pengguna')) : '<p class="kecil redup">Data pengguna tidak dapat dibaca buat masa ini.</p>'}
  ${gTajuk('Aktiviti dalam apps', tempoh)}
  ${gGrid(gTile('Pelawat aktif', d.aktif) + gTile('Pelawat baru', c.pelawat) + gTile('Lihat pakej', c.pakej)
    + gTile('Mula tempah', c.tempah, gPeratus(c.tempah, c.pakej) + ' daripada lihat pakej')
    + gTile('Dibayar (CHIP)', c.dibayar, c.nilai ? rm(Math.round(c.nilai)) : '', 'var(--hijau,#15803d)'))}
  ${gTajuk('Trend harian')}
  ${gJadual(['Tarikh', 'Pelawat aktif', 'Pelawat baru', 'Lihat pakej', 'Mula tempah', 'Ke halaman bayar', 'Dibayar'],
    siri.map(x => `<tr>${[fTkh(x.hari, 1), x.aktif, x.pelawat, x.pakej, x.tempah, x.bayar, x.dibayar].map((v, i) => gSel(i ? gNum(v) : v)).join('')}</tr>`), 'Belum ada data.', 640)}`;
}

function gLapJualan(d) {
  const c = d.corong;
  return `
  ${gTajuk('Corong jualan', 'Berapa ramai bergerak dari melihat pakej hingga membayar deposit.')}
  ${gGrid(gTile('Lihat pakej', c.pakej) + gTile('Mula tempah', c.tempah, gPeratus(c.tempah, c.pakej) + ' daripada lihat pakej')
    + gTile('Ke halaman bayar', c.bayar, gPeratus(c.bayar, c.tempah) + ' daripada mula tempah')
    + gTile('Dibayar (CHIP)', c.dibayar, c.nilai ? rm(Math.round(c.nilai)) : '', 'var(--hijau,#15803d)'))}
  ${gTajuk('Pakej paling diminati')}
  ${gJadual(['Pakej', 'Dilihat', 'Mula tempah', 'Kadar tempah', 'Peminat'], (d.pakejPopular || []).map(p => `<tr>${[`<a href="#/pakej/${esc(p.p)}">${esc(p.nama)}</a>`, p.lihat, p.tempah, gPeratus(p.tempah, p.lihat), p.minat].map(gSel).join('')}</tr>`), 'Belum ada data. Data mula dikumpul selepas apps digunakan.')}
  ${gTajuk(`Tempahan tergantung lebih 24 jam (${(d.tergantung || []).length})`, 'Pelanggan sudah isi borang tetapi belum bayar deposit. Apps sudah hantar notifikasi selepas 1 jam. Sekarang giliran staf atau ejen.')}
  ${gJadual(['Masa', 'Nama', 'Pakej', 'Ejen', ''], (d.tergantung || []).map(v => `<tr>${[gMasa(v.masa), esc(v.nama) + (v.ujian ? ' <span class="kecil redup">(ujian)</span>' : ''), esc(v.pakej) + `<br><span class="kecil redup">${v.tarikh ? fTkh(v.tarikh, 1) : ''} · ${v.bil || 1} orang</span>`, esc(v.ejen || '–'),
    v.tel ? `<a class="btn kecil" target="_blank" rel="noopener" href="${esc(gWa(v.tel, `Assalamualaikum ${String(v.nama || '').split(' ')[0]}. Saya dari Juara Travel. Tempahan anda untuk ${v.pakej} belum selesai. Ada apa-apa isu yang boleh kami bantu? Tempat masih kami simpan untuk anda.`))}">WhatsApp</a>` : ''].map(gSel).join('')}</tr>`), 'Tiada tempahan tergantung.', 700)}`;
}

const gTahap = (t, label) => `<span class="lencana tahap-${esc(t || 'cold')}">${esc(label || ({ hot: 'Hot prospect', warm: 'Warm lead' }[t] || 'Cold lead'))}</span>`;
function gLapLead(d) {
  const L = d.prospek || [], hot = L.filter(l => l.tahap === 'hot').length;
  return `
  ${gGrid(gTile('Hot prospect', hot, 'Hubungi hari ini') + gTile('Warm lead', L.length - hot, 'Susul dalam minggu ini'), 180)}
  ${gTajuk(`Prospek (${L.length})`, 'Dinilai ikut tindakan pada satu pakej, bukan berapa banyak pakej dilihat. Hot prospect dahulu, kemudian Warm lead.')}
  ${gJadual(['Tahap', 'Nama', 'Pakej dan sebab', 'Sumber', 'Aktif', ''], L.map(l => `<tr>${[
    gTahap(l.tahap, l.label),
    esc(l.nama || '(tanpa nama)') + (l.pasaran ? '' : '<br><span class="kecil redup">Tiada izin tawaran</span>') + (l.orang > 1 ? `<br><span class="kecil redup">${l.orang} orang</span>` : ''),
    `<b>${esc(l.pakej)}</b>` + (l.sebab ? `<br><span class="kecil redup">${esc(l.sebab)}</span>` : ''), esc(l.sumber), gMasa(l.akhir),
    l.tel ? `<a class="btn kecil" target="_blank" rel="noopener" href="${esc(gWa(l.tel, `Assalamualaikum ${l.nama ? l.nama.split(' ')[0] : ''}. Saya dari Juara Travel. Kami nampak anda berminat dengan pakej ${l.pakej}. Ada apa-apa soalan yang boleh kami bantu?`))}">WhatsApp</a>` : ''
  ].map(gSel).join('')}</tr>`), 'Tiada prospek dalam tempoh ini.', 760)}
  <p class="kecil redup" style="margin:10px 0 0"><b>Hot prospect:</b> dalam 7 hari, tekan Tempah atau buka halaman bayar tetapi belum bayar, atau pilih tarikh dan kembali melihat pakej yang sama. <b>Warm lead:</b> dalam 14 hari, pilih tarikh, lihat pakej yang sama pada 3 hari berbeza, atau baca 3 minit ke atas. Yang hanya melihat-lihat tidak disenaraikan.</p>`;
}

function gLapSumber(d) {
  const sumber = Object.entries(d.sumber || {}).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k.replace(/_/g, '/'), n]);
  const jumS = sumber.reduce((s, x) => s + x[1], 0), P = d.peranti || { ada: 0, os: {}, jenis: {} };
  const susun = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1]);
  return `
  ${gTajuk('Sumber pelawat baru', 'Dari mana pelawat datang kali pertama: iklan Facebook, Google, pautan ejen atau terus.')}
  <div class="kad pad">${gBar(sumber, jumS)}</div>
  ${gJadual(['Sumber', 'Pelawat baru', 'Bayaran'], sumber.map(([k, n]) => `<tr>${[esc(k), gNum(n), gNum((d.bayarSumber || {})[k.replace(/\//g, '_')] || 0)].map(gSel).join('')}</tr>`), 'Belum ada data.', 420)}
  ${gTajuk('Peranti', `Daripada ${gNum(P.ada)} pelawat aktif yang peranti mereka dikenal pasti.`)}
  ${gGrid(gTile('Pasang apps ke skrin utama', P.pasang || 0, gPeratus(P.pasang || 0, P.ada) + ' daripada pelawat')
    + gTile('Telefon', (P.jenis || {}).Telefon || 0) + gTile('Tablet', (P.jenis || {}).Tablet || 0) + gTile('Komputer', (P.jenis || {}).Komputer || 0))}
  <div class="kad pad" style="margin-top:12px"><b style="display:block;margin-bottom:10px">Sistem</b>${gBar(susun(P.os), P.ada)}</div>`;
}

function gLapBroadcast() {
  const B = S.gBroad || {};
  const pilihan = pakejAktif().map(p => `<option value="${esc(p.id)}"${B.pakej === p.id ? ' selected' : ''}>${esc(p.nama)}</option>`).join('');
  return `
  ${gTajuk('Broadcast bersasar', 'Hantar notifikasi kepada pengguna yang pernah melihat pakej tertentu. Hanya dihantar kepada yang beri izin terima tawaran dan hidupkan notifikasi.')}
  <form class="kad pad stack" data-borang="g-broadcast" style="gap:10px;max-width:620px" novalidate>
    <label class="medan">Pengguna yang melihat<select class="input" name="pakej"><option value="">Semua pakej umrah</option>${pilihan}</select></label>
    <label class="medan">Dalam tempoh<select class="input" name="hari">${[[7, '7 hari lepas'], [30, '30 hari lepas'], [90, '90 hari lepas']].map(([k, n]) => `<option value="${k}"${(+B.hari || 30) === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="medan">Tajuk<input class="input" name="tajuk" maxlength="80" value="${esc(B.tajuk || '')}" placeholder="Contoh: Seat Mac hampir penuh"></label>
    <label class="medan">Mesej<textarea class="input" name="isi" rows="3" maxlength="240" placeholder="Contoh: Pakej yang anda lihat tinggal 5 seat. Tempah dengan deposit RM100 sahaja.">${esc(B.isi || '')}</textarea></label>
    ${B.kira ? `<p class="nota">${ic('info')}<span>${B.kira.minat} pelawat berminat, ${B.kira.akaun} ada akaun, <b>${B.kira.boleh} boleh dihantar</b> (izin tawaran diberi).</span></p>` : ''}
    ${B.hasil ? `<p class="nota">${ic('perisai')}<span>Dihantar ke ${B.hasil.dihantar} telefon (${B.hasil.sasaran} akaun).</span></p>` : ''}
    ${B.ralat ? `<p class="vc-ralat" role="alert">${esc(B.ralat)}</p>` : ''}
    <div class="baris" style="gap:8px;flex-wrap:wrap">
      <button class="btn garis" type="submit" name="aksi" value="kira"${B.proses ? ' disabled' : ''}>Kira sasaran</button>
      <button class="btn" type="submit" name="aksi" value="hantar"${B.proses || !B.kira || !B.kira.boleh ? ' disabled' : ''}>${B.proses ? 'Menghantar…' : 'Hantar notifikasi'}</button>
    </div>
  </form>`;
}

/* ----- Tab Pengguna: senarai semua akaun apps dengan carian, tapisan, susunan dan muat turun CSV ----- */
async function gpMuat() {
  if (gpMuat.sedang) return; gpMuat.sedang = true;
  const lama = S.gP || {};
  try { const d = await apiDok('/admin/growth/pengguna'); S.gP = { ...lama, L: d.pengguna || [], kemas: d.kemas, ralat: '' }; }
  catch (e) { S.gP = { ...lama, ralat: e.message }; }
  gpMuat.sedang = false; render(false);
}
async function gpButiran(uid) {
  S.gP.pilih = uid; S.gP.b = null; render(false);
  try { S.gP.b = await apiDok('/admin/growth/pengguna/' + encodeURIComponent(uid)); }
  catch (e) { S.gP.b = { ralat: e.message }; }
  if (S.gP.pilih === uid) render(false);
}
const GP_TAPIS = [['semua', 'Semua'], ['tempah', 'Ada tempahan'], ['bayar', 'Sudah bayar'], ['belum', 'Belum tempah'], ['minat', 'Hot prospect dan Warm lead'], ['izin', 'Izin tawaran'], ['notif', 'Notifikasi aktif'], ['staf', 'Staf']];
const GP_SUSUN = [['daftar', 'Daftar terbaru'], ['aktif', 'Aktif terkini'], ['skor', 'Tahap prospek'], ['bayar', 'Bayaran tertinggi'], ['nama', 'Nama A hingga Z']];
function gpTapis() {
  const P = S.gP || {}, q = String(P.cari || '').toLowerCase().trim(), t = P.tapis || 'semua', s = P.susun || 'daftar';
  let L = (P.L || []).filter(u => t === 'semua' || (t === 'tempah' && u.tempahan) || (t === 'bayar' && u.dibayar > 0) || (t === 'belum' && !u.tempahan)
    || (t === 'minat' && (u.tahap === 'hot' || u.tahap === 'warm')) || (t === 'izin' && u.izin) || (t === 'notif' && u.notifikasi) || (t === 'staf' && u.staf));
  if (q) L = L.filter(u => [u.nama, u.emel, u.tel, u.minat].some(x => String(x || '').toLowerCase().includes(q)));
  const k = { daftar: u => u.dicipta, aktif: u => u.aktif || u.masuk || '', skor: u => ({ hot: 2, warm: 1 }[u.tahap] || 0) * 1e13 + (Date.parse(u.aktif || 0) || 0), bayar: u => u.dibayar + u.jshopRm };
  return s === 'nama' ? L.sort((a, b) => (a.nama || '~').localeCompare(b.nama || '~')) : L.sort((a, b) => { const x = k[s](a), y = k[s](b); return typeof x === 'number' ? y - x : String(y).localeCompare(String(x)); });
}
function gpBaris(L) {
  const had = (S.gP && S.gP.had) || 100;
  const rows = L.slice(0, had).map(u => `<tr data-aksi="gp-buka" data-nilai="${esc(u.uid)}" style="cursor:pointer">${[
    `<b>${esc(u.nama || '(tanpa nama)')}</b>${u.staf ? ' <span class="lencana">Staf</span>' : ''}<br><span class="kecil redup">${esc(u.emel || u.tel || '')}</span>`,
    esc(u.kaedah),
    u.minat ? `${gTahap(u.tahap, u.tahapLabel)}<br>${esc(u.minat)}` : '<span class="redup">–</span>',
    u.tempahan ? `${u.tempahan}${u.dibayar ? `<br><span class="kecil redup">${rm(u.dibayar)} dibayar</span>` : ''}` : '<span class="redup">0</span>',
    u.jshop ? `${u.jshop}<br><span class="kecil redup">${rm(u.jshopRm)}</span>` : '<span class="redup">0</span>',
    u.notifikasi ? 'Aktif' : '<span class="redup">Tidak</span>',
    u.izin ? 'Ya' : '<span class="redup">Tidak</span>',
    gTkh(u.dicipta), gMasa(u.aktif || u.masuk) || '<span class="redup">–</span>'
  ].map(gSel).join('')}</tr>`);
  const lagi = L.length > had ? `<tr><td colspan="9" style="padding:12px;text-align:center"><button type="button" class="btn garis kecil" data-aksi="gp-lagi">Tunjuk ${Math.min(100, L.length - had)} lagi (${gNum(L.length - had)} berbaki)</button></td></tr>` : '';
  return gJadual(['Pengguna', 'Cara daftar', 'Minat utama', 'Tempahan', 'JShop', 'Notifikasi', 'Izin tawaran', 'Daftar', 'Aktif terakhir'], rows, 'Tiada pengguna sepadan.', 1040).replace('</tbody>', lagi + '</tbody>');
}
function vAdminPengguna() {
  if (!S.gP || (!S.gP.L && !S.gP.ralat)) { S.gP = S.gP || {}; gpMuat(); return rangka(4, 60); }
  if (S.gP.ralat && !S.gP.L) return `<p class="vc-ralat">${esc(S.gP.ralat)}</p>`;
  if (S.gP.pilih) return vPenggunaButiran();
  const P = S.gP, A = P.L, L = gpTapis(), minggu = Date.now() - 7 * 864e5, bulan = Date.now() - 30 * 864e5;
  const aktif30 = A.filter(u => Date.parse(u.aktif || u.masuk || 0) >= bulan).length;
  return `
  <div class="baris" style="flex-wrap:wrap;gap:10px;justify-content:space-between;margin:8px 0">
    <div><h2 style="margin:0">Pengguna</h2><p class="kecil redup" style="margin:2px 0 0">Semua akaun yang daftar dalam MyJuara. Sentuh satu baris untuk lihat minat dan tempahan pengguna itu.</p></div>
    <div class="baris" style="gap:8px">
      <button type="button" class="btn garis kecil" data-aksi="gp-muat">${ic('jam')} Muat semula</button>
      <button type="button" class="btn kecil" data-aksi="gp-csv">Muat turun CSV</button>
    </div>
  </div>
  ${gGrid(gTile('Semua pengguna', A.length, '', 'var(--merah,#C8151B)') + gTile('Daftar 7 hari', A.filter(u => Date.parse(u.dicipta) >= minggu).length)
    + gTile('Aktif 30 hari', aktif30, gPeratus(aktif30, A.length)) + gTile('Pernah tempah', A.filter(u => u.tempahan).length)
    + gTile('Sudah bayar', A.filter(u => u.dibayar > 0).length, rm(A.reduce((s, u) => s + u.dibayar, 0)), 'var(--hijau,#15803d)'))}
  <div class="baris" style="flex-wrap:wrap;gap:10px;margin:16px 0 10px;align-items:center">
    <input class="input" type="search" data-gp="cari" value="${esc(P.cari || '')}" placeholder="Cari nama, emel, telefon atau pakej" style="flex:1;min-width:220px;max-width:380px">
    <label class="kecil redup baris" style="gap:6px;align-items:center">Susun<select class="input" data-gp="susun" style="width:auto">${GP_SUSUN.map(([k, n]) => `<option value="${k}"${(P.susun || 'daftar') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
  </div>
  <div class="cips" role="group" aria-label="Tapis" style="margin:0 0 10px">${GP_TAPIS.map(([k, n]) => gCip('gp-tapis', k, n, (P.tapis || 'semua') === k)).join('')}</div>
  <p class="kecil redup" style="margin:0 0 8px" id="gp-kira">${gNum(L.length)} pengguna${P.kemas ? ` · dikemas ${gMasa(P.kemas)}` : ''}</p>
  <div id="gp-jadual">${gpBaris(L)}</div>`;
}
function vPenggunaButiran() {
  const b = S.gP.b, balik = `<button type="button" class="btn garis kecil" data-aksi="gp-tutup" style="margin:8px 0">Kembali ke senarai</button>`;
  if (!b) return balik + rangka(3, 60);
  if (b.ralat) return balik + `<p class="vc-ralat">${esc(b.ralat)}</p>`;
  const dibayar = b.tempahan.reduce((s, t) => s + (+t.dibayar || 0), 0);
  const saluran = Object.entries(b.pemasaran || {}).filter(([, v]) => v === true).map(([k]) => ({ whatsapp: 'WhatsApp', emel: 'Emel', telefon: 'Panggilan' }[k] || k));
  const info = [['Cara daftar', b.kaedah], ['Tarikh daftar', gMasa(b.dicipta)], ['Log masuk terakhir', gMasa(b.masuk) || '–'], ['Aktif dalam apps', gMasa(b.aktif) || '–'],
    ['Pertama kali buka apps', gMasa(b.mula) || '–'], ['Sumber', b.sumber || '–'],
    ['Peranti', b.peranti.length ? b.peranti.map(p => `${p.os} (${p.jenis})${p.pasang ? ', apps dipasang' : ''}`).join('; ') : '–'],
    ['Notifikasi', b.notifikasi.length ? `Aktif pada ${b.notifikasi.length} peranti` : 'Tidak'], ['Izin terima tawaran', saluran.length ? saluran.join(', ') : 'Tidak'],
    ['Bulan diminati', Object.entries(b.bulan || {}).sort((a, c) => c[1] - a[1]).slice(0, 3).map(([k]) => fTkh(k + '-01', 1).replace(/^\d+\s/, '')).join(', ') || '–'],
    ['Dokumen dimuat naik', b.dokumen], ['Point telah diguna', gNum(b.point)]];
  return `${balik}
  <div class="kad pad" style="margin:4px 0 12px">
    <div class="baris" style="justify-content:space-between;flex-wrap:wrap;gap:10px">
      <div><h2 style="margin:0">${esc(b.nama || '(tanpa nama)')}${b.staf ? ' <span class="lencana">Staf</span>' : ''}</h2>
        <p class="kecil redup" style="margin:4px 0 0">${[b.emel, b.tel].filter(Boolean).map(esc).join(' · ') || 'Tiada emel atau telefon'}</p></div>
      ${b.tel ? `<a class="btn kecil" target="_blank" rel="noopener" href="${esc(gWa(b.tel, `Assalamualaikum ${b.nama ? b.nama.split(' ')[0] : ''}. Saya dari Juara Travel.`))}">WhatsApp</a>` : ''}
    </div>
  </div>
  ${gGrid(gTile('Tahap prospek', b.tahapLabel || 'Cold lead') + gTile('Tempahan', b.tempahan.length) + gTile('Dibayar', rm(dibayar), '', 'var(--hijau,#15803d)') + gTile('Pesanan JShop', b.jshop.length), 150)}
  ${gTajuk('Maklumat')}
  <div class="kad pad"><dl style="display:grid;grid-template-columns:minmax(140px,220px) 1fr;gap:8px 16px;margin:0;font-size:14px">${info.map(([k, v]) => `<dt class="redup">${k}</dt><dd style="margin:0">${typeof v === 'number' ? gNum(v) : esc(v)}</dd>`).join('')}</dl></div>
  ${gTajuk('Pakej yang diminati', 'Disusun ikut tahap prospek. Masa membaca dikira bila pengguna kekal di halaman pakej.')}
  ${gJadual(['Pakej', 'Tahap', 'Dilihat', 'Masa membaca', 'Tindakan', 'Terakhir'], b.minat.map(m => `<tr>${[
    `<a href="#/pakej/${esc(m.p)}">${esc(m.nama)}</a>` + (m.sebab ? `<br><span class="kecil redup">${esc(m.sebab)}</span>` : ''), gTahap(m.tahap, m.label),
    gNum(m.lihat) + (m.hari > 1 ? `<br><span class="kecil redup">${m.hari} hari berbeza</span>` : ''), m.saat >= 60 ? Math.round(m.saat / 60) + ' minit' : (m.saat || 0) + ' saat',
    m.siap ? '<span class="lencana">Sudah bayar</span>' : m.bayar ? '<span class="lencana">Ke halaman bayar</span>' : m.tempah ? '<span class="lencana">Mula tempah</span>' : '<span class="redup">Lihat sahaja</span>', gMasa(m.akhir)].map(gSel).join('')}</tr>`), 'Belum ada aktiviti pakej direkod untuk pengguna ini.', 680)}
  ${gTajuk('Tempahan')}
  ${gJadual(['Masa', 'Pakej', 'Tarikh', 'Status', 'Jumlah', 'Dibayar'], b.tempahan.map(t => `<tr>${[gMasa(t.masa), esc(t.pakej || t.jenis) + `<br><span class="kecil redup">${t.bil} orang${t.resit ? ' · ' + esc(t.resit) : ''}</span>`,
    t.tarikh ? fTkh(t.tarikh, 1) : '–', esc(t.status || '–'), t.jumlah ? rm(t.jumlah) : '–', t.dibayar ? rm(t.dibayar) : '–'].map(gSel).join('')}</tr>`), 'Tiada tempahan.', 680)}
  ${b.jshop.length ? gTajuk('Pesanan JShop') + gJadual(['Masa', 'No pesanan', 'Barang', 'Status', 'Jumlah'], b.jshop.map(j => `<tr>${[gMasa(j.masa), esc(j.no), j.barang, esc(j.status), rm(j.jumlah)].map(gSel).join('')}</tr>`), '', 560) : ''}`;
}
function gpCsv() {
  const L = gpTapis(), kol = [['nama', 'Nama'], ['emel', 'Emel'], ['tel', 'Telefon'], ['kaedah', 'Cara daftar'], ['dicipta', 'Tarikh daftar'], ['masuk', 'Log masuk terakhir'], ['aktif', 'Aktif terakhir'],
    ['minat', 'Minat utama'], ['tahapLabel', 'Tahap prospek'], ['sebab', 'Sebab'], ['tempahan', 'Tempahan'], ['dibayar', 'Dibayar (RM)'], ['jshop', 'Pesanan JShop'], ['notifikasi', 'Notifikasi'], ['izin', 'Izin tawaran'], ['sumber', 'Sumber'], ['staf', 'Staf']];
  const sel = v => { const s = typeof v === 'boolean' ? (v ? 'Ya' : 'Tidak') : String(v ?? ''); return /^[=+\-@]/.test(s) ? `"'${s.replace(/"/g, '""')}"` : `"${s.replace(/"/g, '""')}"`; };
  const csv = '﻿' + [kol.map(k => sel(k[1])).join(','), ...L.map(u => kol.map(([k]) => sel(k === 'notifikasi' ? u.notifikasi > 0 : u[k])).join(','))].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `pengguna-myjuara-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function gpLukisJadual() {
  const L = gpTapis(), j = document.getElementById('gp-jadual'), k = document.getElementById('gp-kira');
  if (j) j.innerHTML = gpBaris(L);
  if (k) k.textContent = `${gNum(L.length)} pengguna${S.gP.kemas ? ` · dikemas ${gMasa(S.gP.kemas)}` : ''}`;
}
document.addEventListener('input', e => {
  const el = e.target;
  if (!el.dataset || el.dataset.gp !== 'cari') return;
  S.gP.cari = el.value; S.gP.had = 100; gpLukisJadual();
});
document.addEventListener('change', e => {
  const el = e.target;
  if (!el.dataset || el.dataset.gp !== 'susun') return;
  S.gP.susun = el.value; gpLukisJadual();
});
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('[data-aksi^="g"]');
  if (!el || (e.target.closest('a') && el.tagName === 'TR')) return;
  const a = el.dataset.aksi, v = el.dataset.nilai;
  if (a === 'g-hari') { S.growth = { hari: +v }; return render(false); }
  if (a === 'g-sub') { S.gSub = v; return render(false); }
  if (a === 'g-muat') { S.growth = { hari: (S.growth && S.growth.hari) || 7 }; return render(false); }
  if (a === 'gp-muat') { S.gP = { ...S.gP, L: null, ralat: '' }; return render(false); }
  if (a === 'gp-csv') return gpCsv();
  if (a === 'gp-tapis') { S.gP.tapis = v; S.gP.had = 100; return render(false); }
  if (a === 'gp-lagi') { S.gP.had = ((S.gP.had || 100) + 100); return gpLukisJadual(); }
  if (a === 'gp-buka') { gpButiran(v); return window.scrollTo(0, 0); }
  if (a === 'gp-tutup') { S.gP.pilih = null; S.gP.b = null; return render(false); }
});
document.addEventListener('submit', async e => {
  const f = e.target;
  if (!f.dataset || f.dataset.borang !== 'g-broadcast') return;
  e.preventDefault(); e.stopImmediatePropagation();
  const aksi = (e.submitter && e.submitter.value) || 'kira', x = Object.fromEntries(new FormData(f));
  const B = S.gBroad = { ...x, hari: +x.hari, kira: S.gBroad && S.gBroad.pakej === x.pakej && +S.gBroad.hari === +x.hari ? S.gBroad.kira : null, proses: true };
  if (aksi === 'hantar') {
    if (!x.tajuk.trim() || !x.isi.trim()) { B.proses = false; B.ralat = 'Isi tajuk dan mesej.'; return render(false); }
    if (!confirm(`Hantar notifikasi ini kepada ${B.kira ? B.kira.boleh : 0} pengguna?`)) { B.proses = false; return render(false); }
  }
  render(false);
  try {
    const d = await apiDok('/admin/growth/hantar', { method: 'POST', body: JSON.stringify({ pakej: x.pakej, hari: +x.hari, tajuk: x.tajuk, isi: x.isi, uji: aksi !== 'hantar' }) });
    if (aksi === 'hantar') { B.hasil = d; B.kira = null; } else { B.kira = d; B.hasil = null; }
    B.ralat = '';
  } catch (err) { B.ralat = err.message; }
  B.proses = false; render(false);
}, true);

// Rekod halaman pertama (render awal mungkin berlaku sebelum fail ini dimuat)
try { if (S.data) { const { nama, args } = laluan(); gLaluan(nama, args); } } catch (e) { /* abaikan */ }
