'use strict';
/* JShop (barang), Point, panel staf untuk pesanan, serta peristiwa skrin tambahan.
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

/* ===== Selesai bayar (mod ujian): rekod pesanan di server, kemudian papar resit ===== */
async function selesaiNiaga(b) {
  b.menunggu = true; render(false);
  const laluanApi = '/kedai/pesan';
  try {
    if (S.demo || !JT.apiJuara) {
      // Paparan contoh: tiada server. Kira di telefon sahaja supaya aliran boleh dicuba.
      await new Promise(ok => setTimeout(ok, 500));
      const no = (b.jenis === 'kedai' ? 'JS' : 'JK') + hariIni().slice(2).replace(/-/g, '') + '-DEMO';
      if (b.jenis === 'kedai') { b.hasil = { id: 'c' + Date.now(), no: no + '-' + String(Date.now()).slice(-4), jumlah: b.jumlah, masa: new Date().toISOString() }; if (b.muatan.point) store.set('demoPointGuna', store.get('demoPointGuna', 0) + b.muatan.point); }
    } else {
      const h = { 'Content-Type': 'application/json' };
      if (S.user) { try { h.Authorization = 'Bearer ' + await S.user.getIdToken(); } catch (e) { /* tanpa log masuk */ } }
      const r = await fetch(apiUrl(laluanApi), { method: 'POST', headers: h, body: JSON.stringify({ ...b.muatan, resit: b.resit || '', kaedah: b.kaedah || '' }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.ralat || 'Rekod tidak dapat disimpan. Cuba lagi.');
      b.hasil = j.data;
    }
    selepasBeliKedai(b);
  } catch (e) { b.ralatNiaga = e.message; }
  b.menunggu = false; render();
}
function resitNiaga(b) {
  if (b.menunggu || (!b.hasil && !b.ralatNiaga)) return `<div class="kad kosong" style="max-width:480px;margin:0 auto"><div class="pemutar" aria-hidden="true"></div><h1 style="font-size:1.3rem">Merekod pesanan anda…</h1></div>`;
  if (b.ralatNiaga) return `<div class="kad kosong" style="max-width:520px;margin:0 auto">
    <span class="lencana amber">${ic('info')}Belum selesai</span>
    <h1 style="font-size:1.4rem">Pesanan belum direkod</h1>
    <p class="redup">${esc(b.ralatNiaga)}</p>
    <p class="kecil redup">Mod ujian: tiada wang sebenar ditolak.${b.resit ? ` Rujukan bayaran: ${esc(b.resit)}.` : ''}</p>
    <a class="btn" href="${esc(b.balik)}">${esc(b.labelBalik)}</a>
    <a href="${wa(`Assalamualaikum Juara Travel. Pesanan JShop saya tidak dapat direkod. Rujukan: ${b.resit || '-'}`)}" target="_blank" rel="noopener">Hubungi Juara</a>
  </div>`;
  const masa = new Date(b.hasil.masa || b.masa || Date.now()).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' });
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

/* ===== Panel staf: pesanan JShop ===== */
async function muatAdminNiaga(apa) {
  const kunci = 'adminPesanan';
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
/* ===== Peristiwa skrin tambahan. Dipanggil dahulu oleh pengendali dalam app.js; pulangkan true jika sudah diurus. ===== */
function simpanDrafSemasa() {
  const n = laluan().nama;
  if (n === 'tempah') { jmSimpan(); simpanDrafTu(); } else if (n === 'tempah-lawatan') { jmSimpan(); simpanDrafTl(); } else if (n === 'kedai') simpanDrafTroli();
}
function aksiTambahan(a, v, el, e) {
  if (a === 'main-media') mainMedia(el.dataset.kump, +v);
  else if (a === 'vc-simpan') { if (!vcDompet().includes(v)) store.set('voucher', [...vcDompet(), v]); toast('Voucher disimpan'); render(false); }
  else if (a === 'vc-buka') { simpanDrafSemasa(); bukaVoucher(v); }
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
  else if (aksiOta(a, v, el)) return true;
  else return false;
  return true;
}
function ubahTambahan(el) {
  if (ubahKedai(el)) return true;
  if (ubahOta(el)) return true;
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
  else if (hantarOta(f, e)) return true;
  else return false;
  return true;
}
