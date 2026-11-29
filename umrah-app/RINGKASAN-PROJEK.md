# Juara Apps — ringkasan projek

Baca fail ini dahulu pada sesi baharu. Ia menggantikan sejarah perbualan yang panjang.

## Lokasi dan URL

| Perkara | Nilai |
|---|---|
| Apps (klien) | `C:\juara\ideaboss-demo\umrah-app` (repo `ideaboss-demo`) |
| Server | `C:\juara\ideaboss-hq\juara-api` (repo `ideaboss-hq`, Firebase Functions) |
| Projek Firebase | `juaratravel-apps` (Blaze), rantau `asia-southeast1` |
| Pratonton | https://juaratravel-apps--revamp-e2t9jja3.web.app (saluran `revamp`, tamat 27 Dis 2026) |
| URL utama | https://juaratravel-apps.web.app (belum dilancar) |

## Peraturan tetap

- **Key TravelDesk:** jangan minta pengguna tampal dalam chat, dan jangan baca atau cetak key. Pengguna jalankan sendiri `firebase functions:secrets:set TRAVELDESK_KEY` di terminal.
- **Rahsia:** jangan commit sebarang key, fail rahsia, folder `public/` dalam juara-api, atau `functions/.env.*`.
- **Bahasa:** Bahasa Melayu ringkas. Elak gaya "AI slop".
- **Data jemaah:** jangan papar data peribadi jemaah sebenar dalam paparan contoh.

## Cara deploy

Jalankan dari `C:\juara\ideaboss-hq\juara-api`.

**Apps (klien):**
```
rm -rf public && cp -r ../../ideaboss-demo/umrah-app public && rm -rf public/.git
sed -i "s#apiJuara: ''#apiJuara: '/api'#" public/juara-tetapan.js
npx -y firebase-tools@13 hosting:channel:deploy revamp --project juaratravel-apps --only juaratravel-apps
```
Naikkan juga versi cache dalam `umrah-app/sw.js` (`juara-travel-vNN`, kini v32) setiap kali apps diubah.

**Server:**
```
npx -y firebase-tools@13 deploy --only functions:juaraApi --project juaratravel-apps
```
Fungsi lain: `hantarPeringatan` (setiap 10 minit) dan `bersihDokumen` (setiap hari 3 pagi).

**Ujian tempatan:** `.claude/launch.json` menjalankan `http-server` pada port 5173. Tiada API di tempatan, jadi apps guna `pakej-sebenar.js`. Untuk skrin jemaah, buka `#/contoh`.

## Struktur kod

- **`app.js`:** SPA vanilla. Setiap skrin ialah fungsi `vNama()` dalam peta `V`. Peristiwa melalui `data-aksi`, `data-borang`, `data-pilih` dan `data-f`. Ikon dalam `IKON`, guna `ic('nama')`.
- **`juara-tetapan.js`:** semua tetapan.
  - Nombor WhatsApp, deposit RM100 seorang, mod bayaran ujian.
  - Peraturan Mata Juara.
  - Kolam gambar pakej (`poolPakej`) dan peta `gambar`.
  - `fotoCawangan`: `pratonton: true` dan `sedia: false`.
- **`haji.js`:** pakej Haji 1448H (4 pakej, harga, hotel, kelebihan, manasik) dari poster rasmi Juara. Ubah di sini sahaja.
- **`lawatan-demo.js`:** 38 pakej pelancongan contoh (tarikh dan baki tempat rekaan), dipakai bila TravelCRM tidak dapat dihubungi.
- **`bahasa.js`:** pilihan bahasa BM/EN (butang di bahagian atas, disimpan dalam `jt.bahasa`). Teks apps kekal ditulis dalam BM; dalam mod English, teks dipaparkan diterjemah melalui kamus `EN` selepas skrin dilukis (nombor, tarikh dan harga ditukar ke `{0}`). Teks baharu dalam apps perlu ditambah ke kamus. Nama pakej dari TravelDesk tidak diterjemah. OTP WhatsApp dan SMS ikut bahasa yang dipilih.
- **`app.css`:** reka bentuk berlapis, dengan peraturan terkini di hujung fail. Fon Poppins, corak songket di `gambar/BR`.
- **Server `functions/`:**

| Fail | Tugas |
|---|---|
| `core.js` | Laluan `/api/*` |
| `pakej.js` | Pakej dari TravelDesk |
| `lawatan.js` | Pelancongan dari TravelCRM |
| `dokumen.js` | Pasport (OCR MRZ dengan Vision) |
| `otp.js` | Log masuk telefon |
| `wabot.js` | WhatsApp (belum disambung) |

## Ciri yang dah siap

- **Utama tetamu:** hero video Kaabah, panel carian, rel pakej dan pelancongan, dan "Tempat yang anda akan jejaki" (video).
- **Pakej:**
  - Penapis dropdown: bulan, jenis, orang, bajet.
  - Carian kosong menunjukkan tarikh sebenar yang paling hampir.
  - Butiran pakej: hero video, dropdown tarikh dan kumpulan, kad bilik, laluan perjalanan bervideo setiap tempat, hotel dan galeri.
- **Video tempat:** `video/tempat/*.mp4`, klip 6 saat tanpa bunyi. Diputar bila kelihatan di skrin, dan hanya poster bila pengguna minta kurang animasi atau dalam mod jimat data.
- **Tempah dan bayar:** pilih bilik, deposit dengan FPX, QR atau kad (mod ujian), resit, dan barisan emel.
- **Tambahan semasa tempah umrah:** takaful perjalanan dan tiket tren Haramain (`JT.insurans.umrah`, `JT.tren`). Dibayar bersama deposit. **Harga contoh**, tukar sebelum lancar. Pakej bernama "train" tidak ditawarkan tren.
- **Tempahan berkumpulan (umrah dan pelancongan):** pembayar isi maklumat hubungan sekali. Senarai jemaah: satu baris setiap orang, nama boleh diisi kemudian (imbas pasport selepas bayar), dan takaful atau tren ditanda setiap orang (`S.jm`, `lukisJemaah`). Disimpan sebagai `jemaah` dalam rekod pendaftaran, dipapar dalam panel staf, CSV dan emel resit.
- **Pusat bantuan (`#/bantuan`, ikon di bahagian atas):** Panduan Juara menjawab soalan biasa (senarai `PANDUAN`, padanan kata kunci, bukan AI) dan bawa ke skrin berkaitan. Soalan yang tak dapat dijawab dihantar ke HQ melalui borang aduan (`/api/bantuan/aduan`, koleksi Firestore `aduan`). Jemaah yang log masuk nampak status dan balasan dalam Aduan saya. Staf urus di panel staf, tab Aduan.
- **Itinerari hari demi hari:** `janaItinerari(p, sel)` menjana jadual contoh bergambar ikut tempoh, laluan, hotel, Taif, Badar, tren dan Turki. Dipapar dalam butiran pakej dan skrin Perjalanan contoh. Masa ditulis ikut waktu (Pagi, Petang) sahaja.
- **Haji (`#/haji`):** 4 pakej 1448H, perjalanan haji bergambar, perkhidmatan pilihan, poster rasmi dan borang daftar minat (jenis `haji` dalam `/api/daftar`, tab Haji di panel staf). Tiada bayaran dalam apps.
- **Log masuk:** Google, atau telefon dengan OTP SMS (Firebase Phone, dihadkan kepada Malaysia). Bertukar ke WhatsApp secara automatik bila `wabot.sedia = true`.
- **Skrin jemaah:**
  - Utama: ringkasan baki, hari berlepas dan mata.
  - Ganjaran: kad ahli dan kod rujukan.
  - Peti masuk, Akaun berkumpulan, Sejarah bayaran (`#/sejarah`), Resit (`#/resit/:id`) dan Maklumat peribadi (`#/profil`).
- **Paparan contoh (`#/contoh`):** pakej, tarikh dan kod sebenar dari TravelDesk. Nama dan bayaran rekaan.
- **Automasi:**
  - Status tempahan apps jadi "disahkan" bila rekod muncul dalam TravelDesk.
  - Pasport diterima automatik bila MRZ sah, nama sepadan dan pasport sah 6 bulan selepas berlepas.
  - Peringatan bayaran, barang dan hari berlepas.
- **Dokumen:** imbas pasport, gambar dan vaksin. Panel staf di `#/admin`.
- **Cawangan:** 25 dari API. 13 ada foto (`gambar/CW`), bertanda "Foto semakan".
- **Pelancongan:** pakej dari TravelCRM (salinan dalam Firestore, kemudian `lawatan-demo.js` jika gagal). Tempah dalam apps: bilangan peserta, takaful pilihan, bayar deposit, kemudian imbas pasport sahaja dengan kamera (`#/dokumen/pasport`).
- **Kod jemaah (29 Nov 2026):** ketua tempahan beri setiap jemaah kod sendiri di Utama (panel "Apps untuk setiap jemaah"). Ketua isi IC jemaah, server buat kod `JT-XXXXXX` (sekali guna, luput 30 hari, kunci 1 jam selepas 5 IC salah). Jemaah masuk di `#/masuk-kod/<kod>` dengan kod + IC. IC tidak disimpan, hanya HMAC. Server: `functions/jemputan.js`, koleksi `jemputan` dan `profil`, medan `sambung` dan `ahli` dalam `pendaftaran`. Jemaah nampak baris sendiri sahaja, bukan resit atau bayaran ketua.
- **IC dari pasport:** MRZ pasport Malaysia dibaca untuk nombor IC (digit semak mesti sah). Selepas imbas, apps terus cari rekod TravelDesk. Pasport yang diterima dengan nama sepadan juga dikira sebagai pengesahan pemilik rekod.
- **Ejen Juara:** senarai dari TravelDesk `GET /api/viewAgents` (963 aktif, cache 1 jam, hanya id, nama, cawangan, telefon dan emel disimpan dalam memori). Kod ejen `AG<id>`, pautan `?ejen=AG<id>` disimpan dan dihantar bersama setiap pendaftaran (`ejen` dalam Firestore, lajur CSV). Kotak "Ada kod ejen" dalam borang umrah, pelancongan, kursus dan haji. Panel ejen `#/ejen`: ejen log masuk dengan emel atau telefon yang sama seperti dalam TravelDesk. Server: `functions/ejen.js`.

- **Persetujuan PDPA:** pengguna yang log masuk mesti setuju notis privasi dan tandatangan di skrin sebelum guna apps (`#/persetujuan`). Pemasaran (WhatsApp/SMS, emel, telefon) pilihan berasingan, boleh ditukar di `#/privasi`. Tandatangan PNG dalam Storage `persetujuan/<uid>/`, rekod dalam `profil/<uid>.persetujuan` dan audit `persetujuanLog`. Senarai staf: `/api/admin/persetujuan?format=csv`. Teks notis perlu disemak pegawai PDPA Juara.
- **Imbas IC:** `/dokumen/baca-ic` baca nombor IC dari gambar MyKad (gambar tidak disimpan) untuk hubungkan tempahan.
- **Ejen kekal:** pautan ejen tiada had masa; pelanggan yang log masuk diikat kepada ejen pertama (`profil/<uid>.ejen`). Staf (ADMIN_EMAILS) yang bukan ejen guna kod HQ `AG0` (Pasukan HQ Juara).

## Belum siap atau menunggu keputusan

1. **Penghantar emel (Resend):** kod siap (`functions/emel.js`, fungsi `hantarEmel` setiap 5 minit). Tinggal: akaun Resend, sahkan domain, `firebase functions:secrets:set RESEND_KEY`, isi `EMEL_DARI` dalam `functions/.env.juaratravel-apps`, deploy.
2. **Wabot:** dah diperbaharui (Wabot Plus hingga 29 Dis 2026). Kod siap (`functions/wabot.js`, `POST app.wabot.io/api/send`). Peranan *Service Account Token Creator* dah diberi kepada akaun servis compute. **OTP WhatsApp live dan diuji (28 Nov 2026):** template AUTHENTICATION `kod_juara` (ms) aktif, dihantar melalui endpoint Graph Wabot `/api/cloud/v23.0/{instance}/messages`, `WABOT_TOKEN` diset, `WABOT_AKTIF=ya`. Tinggal: peringatan berjadual masih tutup (`WABOT_PERINGATAN=tidak`); teks biasa hanya sampai dalam tetingkap 24 jam, jadi perlu template UTILITY peringatan dulu.
3. **Harga sebenar takaful perjalanan dan tiket tren Haramain** (kini harga contoh dalam `juara-tetapan.js`).
4. **Gerbang bayaran sebenar dan nombor akaun bank rasmi Juara.** Jangan guna key OneBytes yang tersebar di laman awam.
5. **Izin guna gambar:** wajah jemaah dalam video dan foto, serta foto cawangan. Kemudian tukar `sedia: true` dan `pratonton: false`.
6. **Foto 12 cawangan lagi.** Foto Puchong ialah sepanduk "akan dibuka". Alamat Bangi perlu disahkan.
7. **Video Taif, Badar dan Turki:** belum ada. Kini guna gambar.
8. **Sebelum lancar ke URL utama:**
   - tetapkan `ADMIN_EMAILS` (emel staf)
   - ~~tutup laluan `/api/jemaah`~~ (siap: pulangkan 410; `ADMIN_EMAILS` sudah berisi)
   - padam rekod ujian "UJIAN SISTEM (padam)" (termasuk tempahan ujian kod jemaah 29 Nov dan 2 akaun ujian UJIAN DUA, UJIAN TIGA dalam Firebase Auth)
   - sahkan nombor WhatsApp +60 11 5782 4603

## Pakej baharu

Tiada kerja manual. Pakej dibaca terus dari TravelDesk (`/api/pakej`, cache 15 minit).

- **Harga, tarikh, tempat dan hotel:** dikemas kini sendiri.
- **Gambar pakej:** diberi automatik dari `poolPakej` (38 gambar jemaah, berulang jika pakej lebih).
- **Laluan perjalanan:** Taif, Badar, tren dan Turki dikesan dari nama pakej.
- **Jenis pakej baharu:** muncul sendiri dalam dropdown jenis.
- **Fail `.md`:** tidak di-deploy ke Hosting kerana diabaikan dalam `firebase.json`.
- **Gambar khusus untuk pakej tertentu:** tambah fail ke `gambar/JR` atau `gambar/JP`, daftar dalam `juara-tetapan.js` (`gambar` dan `poolPakej`), kemudian deploy apps.
