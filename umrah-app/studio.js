/* ===== Studio Posting ejen (#/ejen/studio) =====
   Ejen pilih pakej dan tarikh, pilih gaya caption, apps jana caption dan poster (dengan kod QR ke pautan ejen).
   Pautan ejen ditambah automatik untuk setiap platform (utm_source = platform, utm_content = kod ejen),
   jadi Panel ejen boleh tunjuk klik dan tempahan ikut platform. Kongsi satu sentuhan ke WhatsApp, Facebook,
   Telegram, Threads dan X; Instagram dan TikTok melalui menu kongsi telefon (gambar dan caption sedia).
   Ejen juga boleh hantar notifikasi kepada pelanggan sendiri yang beri izin (had sekali sehari). */
const ST_PLATFORM = [
  ['whatsapp', 'WhatsApp'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'],
  ['threads', 'Threads'], ['telegram', 'Telegram'], ['x', 'X']
];
const ST_GAYA = [
  ['seat', 'Seat terhad'], ['keluarga', 'Bawa keluarga'], ['soalan', 'Soalan pembuka'],
  ['rindu', 'Rindu Tanah Suci'], ['nilai', 'Apa yang anda dapat'], ['ringkas', 'Ringkas untuk Status']
];
const ST_SAIZ = [['feed', 'Feed 4:5'], ['story', 'Story 9:16']];
const ST_REKA = [['merah', 'Merah Juara'], ['foto', 'Malam Haramain'], ['krim', 'Gerbang emas']];
// Idea posting 7 hari: gaya dan cara pilih pakej untuk setiap hari
const ST_MINGGU = [
  ['Isnin', 'seat', 'seat'], ['Selasa', 'keluarga', 'murah'], ['Rabu', 'soalan', 'awal'], ['Khamis', 'rindu', 'awal'],
  ['Jumaat', 'nilai', 'murah'], ['Sabtu', 'keluarga', 'seat'], ['Ahad', 'ringkas', 'seat']
];

const stEjen = () => S.ejenSaya && S.ejenSaya.kod ? S.ejenSaya : (S.demo ? DEMO_EJEN() : null);
function stPakej() {
  const L = pakejAktif().map(p => ({ p, T: p.tarikh.filter(t => t.k > 0).sort((a, b) => a.d.localeCompare(b.d)) })).filter(x => x.T.length);
  return L.sort((a, b) => a.T[0].d.localeCompare(b.T[0].d));
}
function stKeadaan() {
  const st = S.st = S.st || { gaya: 'seat', saiz: 'feed', reka: 'merah', tag: true, siap: {}, foto: [], latar: null };
  const L = stPakej();
  if (!st.pid || !L.some(x => x.p.id === st.pid)) st.pid = L[0] ? L[0].p.id : '';
  const x = L.find(y => y.p.id === st.pid);
  if (x && (!st.kod || !x.T.some(t => t.kod === st.kod))) st.kod = x.T[0].kod;
  return { st, L, x, t: x ? x.T.find(t => t.kod === st.kod) || x.T[0] : null };
}
const stHarga = t => { const v = Object.values(t.bilik || {}).filter(Boolean); return v.length ? Math.min(...v) : t.harga; };
const stHotel = h => h && h.nama ? h.nama + (h.b && h.b.find(x => /m$/.test(x)) ? ' (' + h.b.find(x => /m$/.test(x)) + ' ke masjid)' : '') : '';
function stPautan(e, platform, pid) {
  const q = new URLSearchParams({ ejen: e.kod, utm_source: platform, utm_medium: 'ejen', utm_content: e.kod });
  return location.origin + location.pathname + '?' + q.toString() + (pid ? '#/pakej/' + encodeURIComponent(pid) : '');
}
function stCaption(gaya, p, t) {
  const n = p.nama, h = rm(stHarga(t)), d = fTkh(t.d, 1), mk = stHotel(t.makkah), md = stHotel(t.madinah);
  const k = t.k, dep = rm((JT.depositSeorang || 100));
  const hotel = [mk && 'Hotel Makkah: ' + mk, md && 'Hotel Madinah: ' + md, t.syarikat && 'Penerbangan: ' + t.syarikat].filter(Boolean).join('\n');
  const C = {
    seat: `Tinggal ${k} seat untuk ${n}.\n\nBerlepas ${d}, ${p.hari}. Dari ${h} seorang.\n\n${hotel}\n\nSemak bilik dan tempah terus dalam apps MyJuara. Deposit ${dep} seorang untuk kunci tempat anda.`,
    keluarga: `Umrah bersama mak ayah, pasangan atau anak-anak, dalam satu tempahan.\n\n${n}\nBerlepas ${d}\nBilik dari ${h} seorang\n\nPilih bilik, isi nama setiap jemaah dan bayar deposit terus dalam apps. Saya bantu sampai hari berlepas.`,
    soalan: `Bila kali terakhir anda rancang umrah dengan serius?\n\nKalau tahun ini masanya, ini satu pilihan:\n${n}, berlepas ${d}, dari ${h} seorang.\n\nBaki seat dan jenis bilik boleh disemak sendiri dalam apps, 24 jam.`,
    rindu: `Ada yang simpan niat ke Tanah Suci bertahun-tahun, menunggu masa yang sesuai.\n\nMungkin masa itu sudah dekat.\n\n${n}\nBerlepas ${d}, ${p.hari}\nDari ${h} seorang\n\nLihat pakej penuh dan tempah dalam apps MyJuara.`,
    nilai: `Umrah ${p.hari}, dari ${h} seorang.\n\nApa yang anda dapat:\n${hotel.split('\n').map(x => '- ' + x).join('\n')}\n\nBayar dengan FPX, DuitNow QR atau kad terus dalam apps. Resit dan baki bayaran sentiasa boleh disemak.`,
    ringkas: `${n}\n${d} · dari ${h}\nTinggal ${k} seat`
  };
  return C[gaya] || C.seat;
}
const stTag = '#UmrahJuara #JuaraTravel #MenujuMabrur';
function stTeks(st, e, platform) {
  const asas = (st.cap != null ? st.cap : '').trim();
  return asas + (st.tag && platform !== 'whatsapp' ? '\n\n' + stTag : '') + '\n\n' + (platform === 'facebook' ? '' : 'Tempah: ' + stPautan(e, platform, st.pid));
}

function vStudio() {
  const e = stEjen();
  if (!e) return vEjen();
  if (!S.data) return '<h1>Studio Posting</h1>' + rangka(2, 160);
  const { st, L, x, t } = stKeadaan();
  if (!x) return kosong('IL-07', 'Studio Posting', 'Tiada pakej dibuka', 'Tiada tarikh umrah yang masih ada seat buat masa ini.', '<a class="btn" href="#/ejen">Kembali</a>');
  const kunciCap = x.p.id + '|' + t.kod + '|' + st.gaya;
  if (st.capKunci !== kunciCap) { st.cap = stCaption(st.gaya, x.p, t); st.capKunci = kunciCap; }
  const siap = ST_PLATFORM.filter(([k]) => st.siap[k]).length;
  if (!S.stPrestasi && !S.stPrestasiMuat) stMuatPrestasi();
  setTimeout(stLukis, 0);
  const cips = (L2, kunci, nilai) => L2.map(([k, l]) => `<button type="button" class="cip" aria-pressed="${nilai === k}" data-aksi="st-set" data-k="${kunci}" data-nilai="${esc(k)}">${esc(l)}</button>`).join('');
  return `
  <div class="stack" style="gap:4px"><a class="pautan-kecil" href="#/ejen">${ic('kembali')}Panel ejen</a><h1>Studio Posting</h1>
    <p class="redup" style="margin:0">Pilih pakej, apps sediakan caption dan poster. Pautan ejen anda ditambah automatik untuk setiap platform.</p></div>
  <div class="st-grid">
    <div class="stack" style="gap:16px">
      ${panel('1. Pilih pakej dan tarikh', `
        <select class="input" data-st="pid" aria-label="Pakej">${L.map(y => `<option value="${esc(y.p.id)}"${y.p.id === st.pid ? ' selected' : ''}>${esc(y.p.nama)} · ${fTkh(y.T[0].d)} · dari ${rm(stHarga(y.T[0]))}</option>`).join('')}</select>
        <div class="cips st-cips" role="group" aria-label="Tarikh">${x.T.slice(0, 8).map(y => `<button type="button" class="cip" aria-pressed="${y.kod === t.kod}" data-aksi="st-set" data-k="kod" data-nilai="${esc(y.kod)}">${fTkh(y.d)} · ${y.k} seat</button>`).join('')}</div>`)}
      ${panel('2. Gaya caption', `
        <div class="cips st-cips" role="group" aria-label="Gaya caption">${cips(ST_GAYA, 'gaya', st.gaya)}</div>
        <label class="medan">Caption (boleh diubah)<textarea class="input" id="st-cap" rows="9">${esc(st.cap)}</textarea></label>
        <label class="st-tanda"><input type="checkbox" data-st="tag"${st.tag ? ' checked' : ''}> Tambah hashtag ${esc(stTag)}</label>
        <p class="kecil redup" style="margin:0">Pautan tempahan ejen anda ditambah di hujung caption secara automatik.</p>`)}
      ${panel('3. Poster', `
        <div class="cips st-cips" role="group" aria-label="Saiz">${cips(ST_SAIZ, 'saiz', st.saiz)}</div>
        <div class="cips st-cips" role="group" aria-label="Reka bentuk">${cips(ST_REKA, 'reka', st.reka)}</div>
        <div class="grid-2">
          <label class="btn garis">${ic('imej')}Guna gambar sendiri<input type="file" accept="image/*" data-st="latar" hidden></label>
          <label class="btn garis">${ic('tambah')}Tambah gambar lain<input type="file" accept="image/*" multiple data-st="foto" hidden></label>
        </div>
        ${st.latar ? '<button type="button" class="pautan-kecil" data-aksi="st-latar-buang">Guna semula gambar pakej</button>' : ''}
        ${st.foto.length ? `<div class="st-foto">${st.foto.map((f, i) => `<span><img src="${esc(f.url)}" alt="Gambar tambahan ${i + 1}"><button type="button" data-aksi="st-foto-buang" data-nilai="${i}" aria-label="Buang gambar">${ic('tutup')}</button></span>`).join('')}</div><p class="kecil redup" style="margin:0">${st.foto.length} gambar tambahan dikongsi bersama poster (carousel).</p>` : ''}`)}
    </div>
    <div class="stack" style="gap:16px">
      <section class="panel st-pratonton"><canvas id="st-kanvas" aria-label="Pratonton poster"></canvas></section>
      ${panel('4. Kongsi', `
        <button type="button" class="btn penuh" data-aksi="st-kongsi" data-nilai="lain">${ic('kongsi')}Kongsi poster dan caption</button>
        <p class="kecil redup" style="margin:0">Buka menu kongsi telefon: pilih Instagram, TikTok, Facebook, WhatsApp atau mana-mana apps.</p>
        <div class="st-platform">${ST_PLATFORM.map(([k, l]) => `<button type="button" class="st-pl${st.siap[k] ? ' siap' : ''}" data-aksi="st-kongsi" data-nilai="${k}">${st.siap[k] ? ic('betul') : ic('kongsi')}<span>${l}</span></button>`).join('')}</div>
        <div class="st-kemajuan"><span style="width:${Math.round(siap / ST_PLATFORM.length * 100)}%"></span></div>
        <p class="kecil redup" style="margin:0">${siap ? `${siap} daripada ${ST_PLATFORM.length} platform sudah dikongsi untuk posting ini.` : 'Sentuh setiap platform satu demi satu. Setiap platform dapat pautan sendiri supaya anda tahu dari mana pelanggan datang.'}</p>
        <div class="grid-2"><button type="button" class="btn garis" data-aksi="st-simpan">${ic('fail')}Simpan poster</button><button type="button" class="btn garis" data-aksi="st-salin">${ic('salin')}Salin caption</button></div>`)}
    </div>
  </div>
  ${panel('Idea posting minggu ini', `<div class="st-minggu">${stMinggu(L).map(m => `<button type="button" class="st-hari" data-aksi="st-guna" data-pid="${esc(m.p.id)}" data-gaya="${m.gaya}"><b>${m.hari}</b><span>${esc((ST_GAYA.find(g => g[0] === m.gaya) || [])[1])}</span><span class="kecil redup">${esc(m.p.nama)}</span></button>`).join('')}</div>
    <p class="kecil redup" style="margin:6px 0 0">Satu posting sehari sudah cukup. Sentuh satu hari untuk isi caption dan poster terus.</p>`)}
  ${stPanelPrestasi()}
  ${stPanelNotifikasi(e, x, t)}`;
}
function stMinggu(L) {
  const ikut = { seat: [...L].sort((a, b) => a.T[0].k - b.T[0].k), murah: [...L].sort((a, b) => stHarga(a.T[0]) - stHarga(b.T[0])), awal: L };
  const guna = {};
  return ST_MINGGU.map(([hari, gaya, cara]) => {
    const senarai = ikut[cara]; guna[cara] = guna[cara] || 0;
    const y = senarai[guna[cara]++ % senarai.length];
    return { hari, gaya, p: y.p };
  });
}

/* Prestasi pautan ejen */
async function stMuatPrestasi() {
  if (S.demo) { S.stPrestasi = { contoh: true, klik: 0, klik30: 0, platform: {}, pelanggan: 0, izin: 0, minat: [] }; return; }
  if (!S.user || !JT.apiJuara) return;
  S.stPrestasiMuat = true;
  try {
    const r = await fetch(apiUrl('/ejen/prestasi'), { headers: { Authorization: 'Bearer ' + await S.user.getIdToken() } }), j = await r.json().catch(() => ({}));
    S.stPrestasi = r.ok ? j.data : { ralat: j.ralat || 'Prestasi tidak dapat dimuat.' };
  } catch (e) { S.stPrestasi = { ralat: 'Tiada internet. Cuba lagi.' }; }
  S.stPrestasiMuat = false;
  if (laluan().nama === 'ejen') render(false);
}
function stPanelPrestasi() {
  const P = S.stPrestasi;
  if (!P) return panel('Prestasi posting anda', rangka(1, 80));
  if (P.ralat) return panel('Prestasi posting anda', `<p class="redup" style="margin:0">${esc(P.ralat)}</p><button type="button" class="btn garis" data-aksi="st-prestasi">Cuba lagi</button>`);
  const baris = Object.entries(P.platform || {}).sort((a, b) => b[1].klik - a[1].klik);
  const nama = k => (ST_PLATFORM.find(p => p[0] === k) || [0, k === 'poster' ? 'Kod QR poster' : k])[1];
  return panel('Prestasi posting anda', `
    <div class="statistik-ejen"><span><b class="num">${P.klik || 0}</b>Klik pautan</span><span><b class="num">${P.klik30 || 0}</b>30 hari</span><span><b class="num">${P.pelanggan || 0}</b>Pelanggan</span><span><b class="num">${P.izin || 0}</b>Boleh dihubungi</span></div>
    ${baris.length ? `<table class="st-jadual"><thead><tr><th>Platform</th><th>Klik</th><th>Mula tempah</th><th>Bayar</th></tr></thead><tbody>${baris.map(([k, v]) => `<tr><td>${esc(nama(k))}</td><td class="num">${v.klik}</td><td class="num">${v.tempah}</td><td class="num">${v.bayar}</td></tr>`).join('')}</tbody></table>`
      : '<p class="kecil redup" style="margin:0">Belum ada klik. Kongsi posting pertama anda, angka akan muncul di sini ikut platform.</p>'}
    ${(P.minat || []).length ? `<div class="stack" style="gap:6px"><b>Pakej yang sedang dilihat pelanggan anda</b>${P.minat.map(m => `<div class="baris"><span>${esc(m.nama)}</span><span class="lencana">${m.orang} orang</span></div>`).join('')}</div>` : ''}
    <p class="kecil redup" style="margin:0">Angka ialah kiraan sahaja. Nama pelanggan tidak dipaparkan di sini.</p>`);
}

/* Notifikasi kepada pelanggan sendiri */
function stPanelNotifikasi(e, x, t) {
  const N = S.stNotif = S.stNotif || {};
  if (N.pid !== x.p.id) { N.pid = x.p.id; N.tajuk = `Tinggal ${t.k} seat: ${x.p.nama}`.slice(0, 80); N.isi = `Berlepas ${fTkh(t.d, 1)}, dari ${rm(stHarga(t))} seorang. Sentuh untuk lihat dan tempah.`; N.semak = null; }
  return panel('Notifikasi kepada pelanggan anda', `
    <p class="kecil redup" style="margin:0">Dihantar terus ke telefon pelanggan yang pernah daftar melalui anda dan beri izin terima tawaran. Sekali sehari sahaja, supaya pelanggan tidak rasa terganggu.</p>
    <label class="medan">Tajuk<input class="input" id="st-n-tajuk" maxlength="80" value="${esc(N.tajuk)}"></label>
    <label class="medan">Mesej<textarea class="input" id="st-n-isi" rows="3" maxlength="240">${esc(N.isi)}</textarea></label>
    <label class="st-tanda"><input type="checkbox" id="st-n-minat"${N.minat ? ' checked' : ''}> Hanya pelanggan yang pernah lihat pakej ini</label>
    ${N.semak ? `<div class="nota">${ic('info')}<span>${N.semak.ralat ? esc(N.semak.ralat) : N.semak.tunggu > 0 ? `Anda boleh hantar lagi dalam ${Math.ceil(N.semak.tunggu / 3600e3)} jam.` : `${N.semak.boleh} daripada ${N.semak.pelanggan} pelanggan boleh menerima notifikasi ini.`}</span></div>` : ''}
    <div class="grid-2"><button type="button" class="btn garis" data-aksi="st-n-semak">Semak penerima</button><button type="button" class="btn" data-aksi="st-n-hantar"${N.semak && !N.semak.ralat && N.semak.boleh && !(N.semak.tunggu > 0) ? '' : ' disabled'}>${ic('loceng')}Hantar notifikasi</button></div>`);
}
async function stNotif(uji) {
  const N = S.stNotif;
  N.tajuk = ($('st-n-tajuk') || {}).value || N.tajuk; N.isi = ($('st-n-isi') || {}).value || N.isi; N.minat = !!($('st-n-minat') || {}).checked;
  if (S.demo) { N.semak = uji ? { pelanggan: 3, boleh: 2, tunggu: 0 } : null; if (!uji) toast('Contoh sahaja: notifikasi tidak dihantar.'); render(false); return; }
  if (!uji && !confirm(`Hantar notifikasi kepada ${N.semak ? N.semak.boleh : 0} pelanggan sekarang?`)) return;
  try {
    const r = await fetch(apiUrl('/ejen/hantar'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await S.user.getIdToken() }, body: JSON.stringify({ uji, tajuk: N.tajuk, isi: N.isi, pakej: N.minat ? N.pid : '' }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) N.semak = { ralat: j.ralat || 'Tidak berjaya. Cuba lagi.' };
    else if (uji) N.semak = j.data;
    else { N.semak = null; toast(`Notifikasi dihantar ke ${j.data.dihantar} telefon`); }
  } catch (e) { N.semak = { ralat: 'Tiada internet. Cuba lagi.' }; }
  render(false);
}

/* Poster */
function stMuatImej(src) {
  return new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
}
function stBalut(c, teks, lebar) {
  const kata = String(teks).split(/\s+/), baris = []; let b = '';
  for (const k of kata) { const cuba = b ? b + ' ' + k : k; if (c.measureText(cuba).width > lebar && b) { baris.push(b); b = k; } else b = cuba; }
  if (b) baris.push(b); return baris;
}
function stIsiCover(c, img, x, y, w, h) {
  const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); c.restore();
}
function stBulat(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
let stLukisNo = 0;
async function stLukis() {
  const cv = $('st-kanvas'); if (!cv) return;
  const no = ++stLukisNo, e = stEjen(), { st, x, t } = stKeadaan(); if (!x) return;
  const W = 1080, H = st.saiz === 'story' ? 1920 : 1350;
  cv.width = W; cv.height = H;
  try { await document.fonts.load('700 60px Poppins'); await document.fonts.load('500 30px Poppins'); } catch (err) { /* guna font sistem */ }
  const kod = kodPakej(x.p)[0], src = st.latar || (JT.gambar && JT.gambar[kod]);
  const [foto, logo] = await Promise.all([src ? stMuatImej(src).catch(() => null) : null, stMuatImej('logo-juara.png').catch(() => null)]);
  await muatQr().catch(() => null);
  if (no !== stLukisNo) return;
  const c = cv.getContext('2d'), MERAH = '#C8151B', GELAP = '#7A0E13', KRIM = '#FBF6EE', EMAS = '#C9A45C', HITAM = '#1C1315';
  const F = (b, s) => `${b} ${s}px Poppins, system-ui, sans-serif`;
  const pautan = stPautan(e, 'poster', x.p.id), story = st.saiz === 'story';
  const STRIP = 64, kadH = 200, kadY = H - STRIP - (story ? 56 : 36) - kadH;
  const harga = rm(stHarga(t)), tarikh = fTkh(t.d, 1), kicker = `Umrah ${x.p.kat}`;
  const tulis = (s, px, py, font, warna, al = 'left') => { c.font = font; c.fillStyle = warna; c.textAlign = al; c.fillText(s, px, py); c.textAlign = 'left'; };
  const bayang = (on) => { c.shadowColor = on ? 'rgba(0,0,0,.22)' : 'transparent'; c.shadowBlur = on ? 34 : 0; c.shadowOffsetY = on ? 12 : 0; };
  const saizTajuk = (saiz, lebar, maks) => { for (const s of saiz) { c.font = F(700, s); const L = stBalut(c, x.p.nama, lebar); if (L.length <= maks || s === saiz[saiz.length - 1]) return { s, L: L.slice(0, maks), lh: Math.round(s * 1.14) }; } };
  const pelekat = (cx, cy, r) => {
    if (!(t.k <= 9)) return;
    c.save(); c.translate(cx, cy); c.rotate(-0.17); bayang(true);
    c.fillStyle = EMAS; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); bayang(false);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r - 10, 0, Math.PI * 2); c.stroke();
    tulis('Tinggal', 0, -8, F(600, 22), '#5A2A0A', 'center'); tulis(`${t.k} seat`, 0, 32, F(700, 34), '#3A1505', 'center');
    c.restore();
  };
  const logoDi = (lx, ly, lh, cip) => {
    if (!logo) return 0; const lw = logo.width * lh / logo.height;
    if (cip) { c.fillStyle = '#fff'; stBulat(c, lx - 22, ly - 14, lw + 44, lh + 28, 22); c.fill(); }
    c.drawImage(logo, lx, ly, lw, lh); return lw;
  };
  const hargaKumpul = (cx, by, wHarga, wKecil, sz) => { // "Dari RM9,890 seorang" di tengah
    c.font = F(500, wKecil); const a = c.measureText('Dari ').width, b = c.measureText(' seorang').width;
    c.font = F(700, sz); const h = c.measureText(harga).width, x0 = cx - (a + h + b) / 2;
    return { x0, a, h, b };
  };
  if (st.reka === 'foto') {
    // Malam Haramain: foto penuh, bingkai emas berganda, teks di tengah
    c.fillStyle = GELAP; c.fillRect(0, 0, W, H);
    if (foto) stIsiCover(c, foto, 0, 0, W, H - STRIP);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(32,8,10,.7)'); g.addColorStop(0.2, 'rgba(32,8,10,.45)'); g.addColorStop(0.34, 'rgba(32,8,10,.25)'); g.addColorStop(0.55, 'rgba(32,8,10,.86)'); g.addColorStop(1, 'rgba(24,6,8,.97)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = EMAS; c.lineWidth = 2; c.strokeRect(30, 30, W - 60, H - 60 - STRIP + 20); c.strokeRect(42, 42, W - 84, H - 84 - STRIP + 20);
    for (const [px, py] of [[36, 36], [W - 36, 36], [36, H - STRIP - 16], [W - 36, H - STRIP - 16]]) stBerlian(c, px, py, 9, EMAS);
    const lw = logo ? logo.width * 60 / logo.height : 0; logoDi((W - lw) / 2, 84, 60, true);
    tulis('Menuju Mabrur', W / 2, 206, F('italic 600', 32), EMAS, 'center');
    if (t.k <= 9) { c.font = F(600, 26); const s = `Tinggal ${t.k} seat`, pw = c.measureText(s).width + 40; c.fillStyle = EMAS; stBulat(c, W - 74 - pw, 76, pw, 52, 26); c.fill(); tulis(s, W - 74 - pw / 2, 111, F(600, 26), '#3A1505', 'center'); }
    const T = saizTajuk([74, 66, 58, 52], W - 200, 3);
    const blok = 40 + 34 + T.L.length * T.lh + 22 + 40 + 36 + 100;
    let y = kadY - 54 - blok;
    c.font = F(600, 28); const kt = `${kicker} · ${x.p.hari}`, kw = c.measureText(kt).width;
    tulis(kt, W / 2, y + 30, F(600, 28), EMAS, 'center');
    c.fillStyle = EMAS; c.fillRect(W / 2 - kw / 2 - 96, y + 20, 72, 2); c.fillRect(W / 2 + kw / 2 + 24, y + 20, 72, 2);
    y += 40 + 34;
    T.L.forEach((b, i) => tulis(b, W / 2, y + T.lh * (i + 0.8), F(700, T.s), '#FFFFFF', 'center'));
    y += T.L.length * T.lh + 22;
    tulis('Berlepas ' + tarikh + (t.syarikat ? ' · ' + t.syarikat : ''), W / 2, y + 30, F(500, 30), 'rgba(255,255,255,.86)', 'center');
    y += 40 + 36;
    const k = hargaKumpul(W / 2, y, 0, 28, 96);
    tulis('Dari', k.x0, y + 80, F(500, 28), 'rgba(255,255,255,.8)'); tulis(harga, k.x0 + k.a, y + 84, F(700, 96), EMAS); tulis('seorang', k.x0 + k.a + k.h + 12, y + 80, F(500, 28), 'rgba(255,255,255,.8)');
  } else if (st.reka === 'krim') {
    // Gerbang emas: latar merah bercorak, foto dalam gerbang berbingkai putih
    const rg = c.createRadialGradient(W / 2, H * 0.32, 60, W / 2, H * 0.4, H * 0.85); rg.addColorStop(0, '#D11A22'); rg.addColorStop(1, '#6A0A0F');
    c.fillStyle = rg; c.fillRect(0, 0, W, H);
    stCorak(c, 0, 0, W, H, 'rgba(255,255,255,.07)', 124);
    logoDi(82, 64, 62, true);
    tulis('Menuju Mabrur', W - 64, 108, F('italic 600', 34), '#FFFFFF', 'right'); c.fillStyle = EMAS; c.fillRect(W - 64 - 170, 124, 170, 3);
    const T = saizTajuk([64, 58, 52, 46], W - 160, 3);
    const blok = 36 + 30 + T.L.length * T.lh + 18 + 40 + 34 + 112;
    const aw = story ? 760 : 600, ay = story ? 240 : 196;
    const ah = Math.max(story ? 520 : 330, Math.min(story ? 860 : 520, kadY - 50 - blok - 60 - ay));
    const ax = (W - aw) / 2;
    bayang(true); c.fillStyle = '#FFFFFF'; stGerbang(c, ax - 16, ay - 16, aw + 32, ah + 32); c.fill(); bayang(false);
    c.save(); stGerbang(c, ax, ay, aw, ah); c.clip(); c.fillStyle = '#E7E2DA'; c.fillRect(ax, ay, aw, ah); if (foto) stIsiCover(c, foto, ax, ay, aw, ah); c.restore();
    c.strokeStyle = EMAS; c.lineWidth = 3; stGerbang(c, ax + 14, ay + 14, aw - 28, ah - 28); c.stroke();
    pelekat(ax + aw - 6, ay + aw * 0.42, 80);
    let y = ay + ah + 16 + 60;
    tulis(`${kicker} · ${x.p.hari}`, W / 2, y + 28, F(600, 28), EMAS, 'center'); stHiasan(c, W / 2, y + 52, 120, EMAS);
    y += 36 + 30;
    T.L.forEach((b, i) => tulis(b, W / 2, y + T.lh * (i + 0.8), F(700, T.s), '#FFFFFF', 'center'));
    y += T.L.length * T.lh + 18;
    tulis('Berlepas ' + tarikh + (t.syarikat ? ' · ' + t.syarikat : ''), W / 2, y + 30, F(500, 30), 'rgba(255,255,255,.88)', 'center');
    y += 40 + 34;
    const k = hargaKumpul(W / 2, y, 0, 28, 68), pw = k.a + k.h + k.b + 80;
    bayang(true); c.fillStyle = '#FFFFFF'; stBulat(c, W / 2 - pw / 2, y - 6, pw, 104, 52); c.fill(); bayang(false);
    tulis('Dari', k.x0, y + 60, F(500, 28), '#6B5B5E'); tulis(harga, k.x0 + k.a, y + 68, F(700, 68), MERAH); tulis('seorang', k.x0 + k.a + k.h + 10, y + 60, F(500, 28), '#6B5B5E');
  } else {
    // Merah Juara: krim bercorak, foto dalam gerbang di kanan, kotak harga merah bertindih
    c.fillStyle = KRIM; c.fillRect(0, 0, W, H);
    stCorak(c, 0, 0, W, H, 'rgba(200,21,27,.075)', 120);
    logoDi(64, 54, 70, false);
    tulis('Menuju Mabrur', W - 60, 100, F('italic 600', 34), MERAH, 'right'); c.fillStyle = EMAS; c.fillRect(W - 60 - 170, 116, 170, 3);
    const aw = 520, ax = W - 60 - aw, ay = story ? 230 : 170, ah = story ? 1000 : 690;
    c.fillStyle = MERAH; stGerbang(c, ax + 26, ay + 26, aw, ah); c.fill();
    c.save(); stGerbang(c, ax, ay, aw, ah); c.clip(); c.fillStyle = '#E7E2DA'; c.fillRect(ax, ay, aw, ah); if (foto) stIsiCover(c, foto, ax, ay, aw, ah); c.restore();
    c.strokeStyle = EMAS; c.lineWidth = 3; stGerbang(c, ax + 16, ay + 16, aw - 32, ah - 32); c.stroke();
    pelekat(ax + aw - 34, ay + aw * 0.66, 78);
    const kx = 64, kw = ax - kx - 44;
    let y = ay + (story ? 80 : 30);
    c.font = F(600, 26); const pw = c.measureText(kicker).width + 44;
    c.fillStyle = MERAH; stBulat(c, kx, y, pw, 54, 27); c.fill(); tulis(kicker, kx + 22, y + 37, F(600, 26), '#FFFFFF');
    y += 54 + 30;
    const T = saizTajuk([58, 52, 46, 42], kw, 5);
    T.L.forEach((b, i) => tulis(b, kx, y + T.lh * (i + 0.8), F(700, T.s), HITAM));
    y += T.L.length * T.lh + 18;
    tulis(x.p.hari, kx, y + 26, F(500, 28), '#57534E');
    y += 56; stHiasan(c, kx + 74, y, 74, EMAS);
    y += 50; tulis('Berlepas', kx, y, F(500, 26), '#6B5B5E');
    y += 46; tulis(tarikh, kx, y, F(700, 36), HITAM);
    if (t.syarikat) { y += 40; tulis(t.syarikat, kx, y, F(500, 26), '#6B5B5E'); }
    c.font = F(700, 84); const hw = c.measureText(harga).width; c.font = F(500, 28); const sw = c.measureText('seorang').width;
    const bw = Math.max(440, 40 + hw + 16 + sw + 44), bh = 170;
    let by = Math.max(ay + ah - 150, y + 40); by = Math.min(by, kadY - bh - 30);
    bayang(true); c.fillStyle = MERAH; stBulat(c, kx, by, bw, bh, 28); c.fill(); bayang(false);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; stBulat(c, kx + 10, by + 10, bw - 20, bh - 20, 22); c.stroke();
    tulis('Dari', kx + 40, by + 58, F(500, 28), 'rgba(255,255,255,.85)');
    tulis(harga, kx + 40, by + 138, F(700, 84), '#FFFFFF'); tulis('seorang', kx + 40 + hw + 16, by + 136, F(500, 28), 'rgba(255,255,255,.85)');
  }
  // Kad ejen dan kod QR
  bayang(true); c.fillStyle = '#FFFFFF'; stBulat(c, 50, kadY, W - 100, kadH, 26); c.fill(); bayang(false);
  c.fillStyle = MERAH; stBulat(c, 50, kadY + 36, 8, kadH - 72, 4); c.fill();
  if (typeof qrcode === 'function') {
    const q = qrcode(0, 'M'); q.addData(pautan); q.make();
    const n = q.getModuleCount(), sel = Math.floor(160 / n), qs = sel * n, qx = W - 84 - qs, qy = kadY + (kadH - qs) / 2;
    c.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(qx + k * sel, qy + r * sel, sel, sel);
  }
  tulis('Tempah bersama ejen Juara', 92, kadY + 56, F(500, 26), '#6B5B5E');
  c.font = F(700, 40); tulis(stBalut(c, e.nama, W - 420)[0], 92, kadY + 110, F(700, 40), HITAM);
  tulis('Imbas kod QR untuk tempah dalam apps MyJuara', 92, kadY + 160, F(600, 25), MERAH);
  // Jalur jenama di bawah
  c.fillStyle = st.reka === 'foto' ? '#3A0B0F' : st.reka === 'krim' ? HITAM : MERAH; c.fillRect(0, H - STRIP, W, STRIP);
  tulis('Haji · Umrah · Pelancongan · Tiket', 60, H - STRIP / 2 + 9, F(500, 24), '#FFFFFF');
  tulis('www.juaratravel.com.my', W - 60, H - STRIP / 2 + 9, F(600, 24), st.reka === 'merah' || !st.reka ? '#FFFFFF' : EMAS, 'right');
}
// Corak bintang lapan bucu (geometri Islamik ringkas)
function stCorak(c, x0, y0, w, h, warna, s) {
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.strokeStyle = warna; c.lineWidth = 2;
  for (let j = 0, y = y0; y < y0 + h + s; j++, y += s * 0.86) for (let x = x0 + (j % 2 ? s / 2 : 0); x < x0 + w + s; x += s) {
    c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? s * 0.2 : s * 0.32; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); c.stroke();
  }
  c.restore();
}
// Bentuk gerbang (mihrab) dengan puncak runcing
function stGerbang(c, x, y, w, h) {
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w * 0.55);
  c.quadraticCurveTo(x, y + w * 0.1, x + w / 2, y); c.quadraticCurveTo(x + w, y + w * 0.1, x + w, y + w * 0.55);
  c.lineTo(x + w, y + h); c.closePath();
}
function stBerlian(c, x, y, r, warna) { c.fillStyle = warna; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fill(); }
function stHiasan(c, cx, y, p, warna) { c.fillStyle = warna; c.fillRect(cx - p, y - 1, p - 16, 2); c.fillRect(cx + 16, y - 1, p - 16, 2); stBerlian(c, cx, y, 7, warna); }
function measure(c, font, teks) { const lama = c.font; c.font = font; const w = c.measureText(teks).width; c.font = lama; return w; }
function stBlob() {
  const cv = $('st-kanvas');
  return new Promise(ok => cv ? cv.toBlob(b => ok(b), 'image/jpeg', 0.92) : ok(null));
}
async function stFail() {
  const b = await stBlob(), { x } = stKeadaan();
  const nama = 'juara-' + (x ? x.p.id.slice(0, 40) : 'poster') + '.jpg';
  const F = b ? [new File([b], nama, { type: 'image/jpeg' })] : [];
  for (const [i, f] of (S.st.foto || []).entries()) F.push(new File([f.blob], `juara-gambar-${i + 1}.${(f.blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg')}`, { type: f.blob.type }));
  return F;
}
function stMuatTurun(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
const stSalin = teks => navigator.clipboard ? navigator.clipboard.writeText(teks).catch(() => null) : Promise.resolve();
async function stKongsi(platform) {
  const e = stEjen(), st = S.st, cap = ($('st-cap') || {}).value; if (cap != null) st.cap = cap;
  const teks = stTeks(st, e, platform === 'lain' ? 'kongsi' : platform), pautan = stPautan(e, platform, st.pid), enc = encodeURIComponent;
  const buka = u => window.open(u, '_blank', 'noopener');
  const tanda = () => { if (platform !== 'lain') { st.siap[platform] = true; render(false); } };
  if (platform === 'whatsapp') { buka('https://wa.me/?text=' + enc(teks)); return tanda(); }
  if (platform === 'telegram') { buka('https://t.me/share/url?url=' + enc(pautan) + '&text=' + enc(stTeks(st, e, 'facebook').trim())); return tanda(); }
  if (platform === 'x') { buka('https://twitter.com/intent/tweet?text=' + enc((st.cap || '').split('\n')[0].slice(0, 200) + '\n\n' + pautan)); return tanda(); }
  if (platform === 'threads') { buka('https://www.threads.net/intent/post?text=' + enc(teks)); return tanda(); }
  if (platform === 'facebook') {
    await stSalin(teks.trim());
    // Telefon: kongsi gambar terus ke Facebook melalui menu kongsi. Komputer: pemapar kongsi Facebook dengan pautan.
    const F = await stFail();
    if (navigator.canShare && navigator.canShare({ files: F })) { try { await navigator.share({ files: F, text: teks }); toast('Caption juga disalin. Tampal jika perlu.'); return tanda(); } catch (err) { if (err.name === 'AbortError') return; } }
    buka('https://www.facebook.com/sharer/sharer.php?u=' + enc(pautan)); toast('Caption disalin. Tampal dalam posting Facebook.'); return tanda();
  }
  // Instagram, TikTok dan menu kongsi umum: gambar dan caption melalui menu kongsi telefon
  const F = await stFail();
  await stSalin(teks);
  if (navigator.canShare && F.length && navigator.canShare({ files: F })) {
    try { await navigator.share({ files: F, text: teks, title: 'Juara Travel' }); return tanda(); }
    catch (err) { if (err.name === 'AbortError') return; }
  }
  F.forEach(stMuatTurun);
  toast(platform === 'instagram' || platform === 'tiktok' ? `Gambar disimpan dan caption disalin. Buka ${platform === 'tiktok' ? 'TikTok' : 'Instagram'}, pilih gambar dan tampal caption.` : 'Gambar disimpan dan caption disalin.');
  if (platform === 'instagram') buka('https://www.instagram.com/');
  if (platform === 'tiktok') buka('https://www.tiktok.com/upload');
  tanda();
}

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-aksi^="st-"]'); if (!b) return;
  const a = b.dataset.aksi, st = S.st || {};
  const cap = $('st-cap'); if (cap) st.cap = cap.value;
  if (a === 'st-set') { st[b.dataset.k] = b.dataset.nilai; if (b.dataset.k === 'gaya') st.capKunci = null; if (b.dataset.k === 'gaya' || b.dataset.k === 'kod') st.siap = {}; render(false); }
  else if (a === 'st-guna') { st.pid = b.dataset.pid; st.kod = ''; st.gaya = b.dataset.gaya; st.capKunci = null; st.siap = {}; render(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  else if (a === 'st-kongsi') stKongsi(b.dataset.nilai);
  else if (a === 'st-simpan') stFail().then(F => { F.slice(0, 1).forEach(stMuatTurun); toast('Poster disimpan'); });
  else if (a === 'st-salin') stSalin(stTeks(st, stEjen(), 'kongsi')).then(() => toast('Caption dan pautan disalin'));
  else if (a === 'st-latar-buang') { st.latar = null; render(false); }
  else if (a === 'st-foto-buang') { const f = st.foto.splice(+b.dataset.nilai, 1)[0]; if (f) URL.revokeObjectURL(f.url); render(false); }
  else if (a === 'st-prestasi') { S.stPrestasi = null; render(false); }
  else if (a === 'st-n-semak') stNotif(true);
  else if (a === 'st-n-hantar') stNotif(false);
});
document.addEventListener('change', ev => {
  const el = ev.target.closest('[data-st]'); if (!el) return;
  const st = S.st || {}, k = el.dataset.st, cap = $('st-cap'); if (cap) st.cap = cap.value;
  if (k === 'pid') { st.pid = el.value; st.kod = ''; st.siap = {}; render(false); }
  else if (k === 'tag') { st.tag = el.checked; }
  else if (k === 'latar' && el.files[0]) { st.latar = URL.createObjectURL(el.files[0]); render(false); }
  else if (k === 'foto') { for (const f of [...el.files].slice(0, 9 - st.foto.length)) st.foto.push({ blob: f, url: URL.createObjectURL(f) }); render(false); }
});
document.addEventListener('input', ev => { if (ev.target.id === 'st-cap' && S.st) S.st.cap = ev.target.value; });
