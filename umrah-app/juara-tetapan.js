/* =========================================================
   Tetapan apps Juara Travel. Tukar nilai di sini sahaja.
   ========================================================= */
const JT = {
  // Alamat server Juara (data pakej, seat dan jemaah). Kosong = guna salinan pakej dalam apps.
  // deploy.sh menukar nilai ini kepada '/api' semasa deploy ke Firebase.
  apiJuara: '',

  // Analitik (hanya dimuat selepas pengguna setuju pada jalur izin). Lihat analitik.js.
  // metaPixel: dataset "Umrah Juara Travel" dalam akaun iklan Meta Juara. clarity: ID projek Microsoft Clarity (kosong = tidak dimuat).
  metaPixel: '1297511271761023',
  clarity: 'zrs2smw0ei',

  // Nombor WhatsApp khidmat pelanggan Juara (seperti di laman juaratravel.com.my)
  waJuara: '601157824603',

  // Deposit untuk setiap jemaah (RM)
  depositSeorang: 100,

  // Komisen ejen (Panel ejen). CADANGAN: sahkan kadar dengan pengurusan Juara sebelum lancar.
  // - Berperingkat seperti cukai: pax ke-1 hingga 20 dapat RM150 seorang, pax ke-21 hingga 40 RM200, dan seterusnya.
  //   Pax awal tidak dikira semula bila ejen naik tier, jadi kos Juara terkawal dan ejen tetap untung setiap naik tier.
  // - Kiraan pax bermula semula setiap 1 Januari (ikut tarikh daftar), supaya setiap tahun ada sasaran baru.
  // - Dikira: tempahan umrah yang deposit sudah dibayar. "Layak" bila status disahkan, "menunggu" sebelum itu.
  //   Invois belum bayar dan tempahan batal tidak dikira.
  komisen: {
    jenis: ['tempah'],
    tier: [
      { nama: 'Perak', dari: 1, kadar: 150 },
      { nama: 'Emas', dari: 21, kadar: 200 },
      { nama: 'Platinum', dari: 41, kadar: 250 },
      { nama: 'Juara', dari: 101, kadar: 300 }
    ]
  },

  // Insurans perjalanan, ditawarkan semasa tempah pakej pelancongan (dibayar penuh bersama deposit).
  // HARGA CONTOH untuk demo. Tukar ikut sebut harga penyedia takaful sebelum lancar.
  insurans: {
    nama: 'Takaful perjalanan',
    liputan: 'Perubatan kecemasan di luar negara, pembatalan perjalanan dan kehilangan bagasi. Terma ikut polisi penyedia.',
    // Senarai perlindungan yang dipapar dalam kad tambahan. Ikut polisi sebenar penyedia takaful.
    perkara: ['Kos perubatan kecemasan semasa di luar negara', 'Pembatalan perjalanan atas sebab yang dilindungi', 'Kehilangan bagasi semasa perjalanan'],
    harga: { domestik: 15, asia: 45, jauh: 85 },          // seorang, ikut destinasi
    jauh: ['Eropah', 'Turkiye', 'Asia Tengah'],          // negara dalam senarai ini guna harga 'jauh'
    umrah: 45                                             // pakej umrah (Arab Saudi), seorang
  },

  // Tiket tren laju Haramain, tambahan pilihan semasa tempah umrah. HARGA CONTOH, tukar ikut harga sebenar.
  // Pakej yang namanya ada "train" sudah termasuk tren, jadi tawaran ini tidak dipaparkan.
  tren: {
    nama: 'Tiket tren laju Haramain',
    liputan: 'Sehala antara Madinah dan Makkah, kelas ekonomi. Perjalanan lebih kurang 2 jam 30 minit, ganti perjalanan bas.',
    harga: 250,                                           // seorang
    // Perbandingan dalam kad tambahan. Anggaran sahaja, bergantung pada jadual dan trafik.
    jarak: 'Lebih kurang 450 km',
    masaTren: 'Lebih kurang 2 jam 30 minit',
    masaBas: 'Biasanya 5 hingga 6 jam'
  },

  // Foto premis cawangan, dipadankan dengan id cawangan dari API (bukan susunan senarai).
  // sedia: true hanya selepas Juara sahkan lokasi semasa DAN izin guna foto.
  // pratonton: true = foto yang belum diluluskan dipapar dengan tanda "Foto semakan" (pratonton dalaman sahaja).
  // Tukar pratonton kepada false sebelum lancar ke apps awam.
  fotoCawangan: {
    pratonton: true,
    // Foto dari listing Google Maps dan Google Images. Lesen guna semula belum disahkan: sedia kekal false.
    senarai: {
      "7": {"fail":"gambar/CW/7-temerloh.webp","nama":"Temerloh","alt":"Premis Juara Travel Temerloh","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLeiTW8WRMRkiGSqhGeFxSqE6qXAWx8ynyCkOrULIqti9TxwMJfNGVxZD7ZWHkez-T_kkIV_dYd2D8nlsaGPJKe3iYRXoVjRYq1OVYH6u4_f4pr8UHjWk2CjAcpejzSZEB6Idyv0ng=w1400-k-no","platform":"Google Maps","nota":""},
      "11": {"fail":"gambar/CW/11-muadzam-shah.webp","nama":"Muadzam Shah","alt":"Premis Juara Travel Muadzam Shah","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLfpN2rlbm2lnepAa7lf8GTvwOE9FahG2s4O89DMmW0w_XxOsH1_rDG8JbxArn3uxqm9-9qVm2d9YCptnX7L5XnWF06JzjKpZZJxIt520utQa9rErYL5FJUfTmTYgC-_ZwEtlsDIuA=w1400-k-no","platform":"Google Maps","nota":""},
      "22": {"fail":"gambar/CW/22-puchong.webp","nama":"Puchong","alt":"Premis Juara Travel Puchong","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLfJznrrCq7djsp1iz1FxhOrpLfzAormiDMIu8xPC5QUiWuHNQqkhEpYYCfYfLTH1MF7Z9ABjOSBojyUkvNnR4J8CKthl6xzO-AiiYRmhFgrhBiEbcKJx7h7wdhdB8dEb5Eg5tJtSw=w1400-k-no","platform":"Google Maps","nota":""},
      "23": {"fail":"gambar/CW/23-parit-sulong.webp","nama":"Parit Sulong","alt":"Premis Juara Travel Parit Sulong","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLcbjUyM9zQJdvEogBYg5nQu3L3x3TwameVOfqVBhSYoYXydVqwCfLYq-phhEMup17npD6J_tvebCb11_TGy_xDuOlPiRRTEW0uRb6AMzGXu49hut1RS9lO0c_4WcaL-tr8TnfSqH_gypNwC=w1400-k-no","platform":"Google Maps","nota":""},
      "24": {"fail":"gambar/CW/24-bandar-baru-bangi.webp","nama":"Bandar Baru Bangi","alt":"Premis Juara Travel Bandar Baru Bangi","sedia":false,"sumber":"https://www.mudah.my/prime-area-level-1-office-lot-seksyen-9-bandar-baru-bangi-113628109.htm","platform":"Google Images / Mudah","nota":"Foto menunjukkan papan tanda Cawangan Bandar Baru Bangi di Seksyen 9. Listing Maps yang ditemui beralamat lain. Semak lokasi terkini sebelum memberi arah."},
      "35": {"fail":"gambar/CW/35-kerteh.webp","nama":"Kerteh","alt":"Premis Juara Travel Kerteh","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLconVdYvH1dPGDw-dHO_0F7L3zjeddr2iySLdl4Ks6DwJGcSxSLQA22D-fl2MmTlLZcLmnev-gae04K3yzTmOAYy0yo_4elLqKsJqkazz7vxakM_WNE9pixcG5_dNFhIFpi2wbuYKv3iS8=w1400-k-no","platform":"Google Maps","nota":""},
      "36": {"fail":"gambar/CW/36-gemas.webp","nama":"Gemas","alt":"Premis Juara Travel Gemas","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLcpGfWGYVg8cg8FK9crhfKL2aNGRFiUlfhaw8BlgvkgHMXEJblThpLOZUzQmE7JJQcELlttp5hQzTpSoPPiznP_l3JVuO085mBOCcxRrwRMfKIG-bdQtW3I-zXxgd_KbwjRcdWWvObjPnKt=w1400-k-no","platform":"Google Maps","nota":""},
      "40": {"fail":"gambar/CW/40-batang-kali.webp","nama":"Batang Kali","alt":"Premis Juara Travel Batang Kali","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLfjYrOBV_snCChHsnB-Hm7gL7GuKzUehj4uJqJchSyZNqexoZ51d0AeCaowp684hTVxt90MMTp_lcadvtA70Z_-0r9_yNrvrJ3MXpjguhidy303LxMkj9jAyz4Sky54N_EGX5bv_0BDXIVM=w1400-k-no","platform":"Google Maps","nota":""},
      "44": {"fail":"gambar/CW/44-tanah-merah.webp","nama":"Tanah Merah","alt":"Premis Juara Travel Tanah Merah","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLclEGb_2Is0MEglhyadu_3mQqG_eUN9wYzXrHk94xOViFKO2gU1zsrD0N9HsQxwfjLO8xpYe1If3xOXNm19H76dhh-wRxdIaOBLppciKD5LHnQzsmJ2axraRsM0xkgoens3c-xn=w1400-k-no","platform":"Google Maps","nota":""},
      "45": {"fail":"gambar/CW/45-maran.webp","nama":"Maran","alt":"Premis Juara Travel Maran","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLfuuZ4b58UPPZBvCY5uNL-cLO_Ad4_3mlGRBQ8Ms_wKI03xuIm91hI0VPPQR5QDL172Xpq7Vp1jgB00Ev2GV_Ow7v_yWD3OkZ0kHx713S0qqmvTTRM1gb63aKNvKhGMG-ZAEmehMw=w1400-k-no","platform":"Google Maps","nota":""},
      "53": {"fail":"gambar/CW/53-kuala-berang.webp","nama":"Kuala Berang","alt":"Premis Juara Travel Kuala Berang","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLf1dnHG8NV1BqVj-uxyXb-YPywbhOV-Kf0fxiJMLl44LU5x7_Z06V5FkIecrKaQH4xeskxnq5gOvkIOUtWz7gwZpZlSVkB-Mwag44OrhIaA8_x-eDj8ykvBLWbTV073PNNCCbkS=w1400-k-no","platform":"Google Maps","nota":""},
      "54": {"fail":"gambar/CW/54-kuala-nerus.webp","nama":"Kuala Nerus","alt":"Premis Juara Travel Kuala Nerus","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLfIqUnpjCruMUfnsL5DAP8wW_tSTWms08rQ1Za0FIFiUlx3j_aGdtRyNhzVVgXbzxylP_k2xfJfpi9eq6I_701Dvw_Eb-yKz3KekQMwdvJ65ZX534DO0d57PAcsfhDvLDRghc51=w1400-k-no","platform":"Google Maps","nota":""},
      "55": {"fail":"gambar/CW/55-sandakan.webp","nama":"Sandakan","alt":"Premis Juara Travel Sandakan","sedia":false,"sumber":"https://lh3.googleusercontent.com/grass-cs/AABkmLdIjQ-I7o_B-d9y8izZPd3LU8AT_fKdcMplljqGxTyT_ntDCgTtaXa1aBHTivGGMRN9KstBSzREFzL5wG-Dj1RKtsyndqPMOpUFm_QOcj-ZCwPQpMY_OoOMFvJFUTnamuZPK7bRoskYWcw=w1400-k-no","platform":"Google Maps","nota":""}
    }
  },

  // Kulit pakej: setiap pakej dapat satu foto jemaah yang berbeza (bukan staf). Tambah lagi jika pakej bertambah.
  poolPakej: ['JR-melambai', 'JP-02', 'JR-08', 'JP-04', 'JR-nabawi-payung', 'JP-05', 'JR-05', 'JP-18', 'JR-kumpulan-quba', 'JP-03', 'JR-06', 'JP-11', 'JR-tren', 'JP-16', 'JR-07', 'JP-17', 'JR-ziarah-makkah', 'JP-06', 'JR-cerita-poster', 'JP-12', 'JR-madinah-poster', 'JP-19', 'JP-01', 'JP-20', 'JP-07', 'JP-21', 'JP-08', 'JP-13', 'JP-09', 'JP-14', 'JP-10', 'JP-15', 'JP-22', 'JP-23', 'JP-24', 'JP-25', 'JP-26', 'JP-27'],

  // Log masuk Apple di web. Hidupkan (true) selepas Apple disambung dalam Firebase Console. Dalam apps iPhone butang ini sentiasa dipapar.
  masukApple: false,
  // Alamat apps yang dikongsi kepada orang lain (apps iPhone guna alamat web ini)
  pautanAsas: 'https://juaratravel-apps.web.app/',

  // Gerbang pembayaran. penyedia: '' = skrin bayaran contoh (tiada caj). 'chip' = CHIP Collect untuk umrah, percutian dan invois ejen
  // (server mesti ada CHIP_API=ya, CHIP_BRAND_ID dan rahsia CHIP_KEY). mod 'ujian' = papar jalur ujian (kunci ujian CHIP, kad ujian).
  // JShop dan Juara Kasih kekal dengan skrin contoh (ditahan). Badal dan DIY Trip dihantar sebagai permintaan bila penyedia 'chip'.
  // bank: akaun Juara untuk pindahan bila gerbang ada gangguan. Isi bila Juara sahkan; kosong = butang minta butiran melalui WhatsApp.
  // Terma dan syarat tempahan yang dipaparkan sebelum bayar. DRAF: ganti dengan terma rasmi Juara Travel.
  terma: [
    'Deposit RM100 seorang dibayar untuk membuat tempahan. Tempat disahkan oleh staf Juara selepas deposit diterima dan dokumen disemak.',
    'Baki harga pakej dibayar sebelum tarikh berlepas, mengikut jadual bayaran yang dipaparkan dalam apps.',
    'Harga mengikut jenis bilik dan tarikh yang dipilih. Tambahan pilihan seperti takaful perjalanan dan tiket tren dicaj berasingan.',
    'Nama dan maklumat setiap jemaah mesti sama seperti dalam pasport. Pasport mesti sah sekurang-kurangnya 6 bulan dari tarikh berlepas.',
    'Pertukaran tarikh dan pembatalan diuruskan oleh staf Juara mengikut polisi tempahan Juara Travel. Sila hubungi Juara dahulu jika ada soalan sebelum membuat bayaran.',
    'Maklumat peribadi digunakan untuk urusan tempahan, visa dan perjalanan sahaja, mengikut notis privasi Juara Travel.'
  ],
  bayaran: { mod: 'ujian', penyedia: 'chip', akhirHari: 45, bank: { nama: '', bank: '', akaun: '' } },

  // Mata Juara (loyalty). Cadangan awal, tukar ikut keputusan Juara.
  mata: { rmSeMata: 10, rmSe100: 10, bonusRujukan: 1000, bonusKursus: 100, bonusTestimoni: 200 },

  // Video. src = fail dalam apps, yt = id video di saluran YouTube rasmi Juara. pendek: true = video menegak (Shorts).
  // testimoni: 9 video mengisi grid paparan utama (1 besar, 8 kecil). podcast dan haji dipapar di halaman Haji.
  video: {
    saluran: 'https://www.youtube.com/@juaratravelofficial',
    testimoni: [
      { src: 'video/cerita-jemaah-1.mp4', poster: 'JR-cerita-poster', masa: '0:41', tajuk: 'Jemaah Juara berkongsi pengalaman' },
      { yt: 'UhuPV_MVCnE', tajuk: 'Maklum balas umrah bersama Juara Travel', pendek: true },
      { yt: 'Y9C-BaHGaA0', masa: '8:42', tajuk: 'Testimoni pelanggan Juara Travel' },
      { yt: 'DX9Vwf10uh4', masa: '0:22', tajuk: 'Taklimat umrah di hotel' },
      { yt: 'AkgAzB7JBss', tajuk: 'Prestasi Juara Travel mengurus jemaah', pendek: true },
      { yt: 'AjUcyT3OMis', masa: '0:34', tajuk: 'Selamat datang ke Tanah Suci, jemaah umrah Juara' },
      { yt: 'v42CX-3ffXc', masa: '4:15', tajuk: 'Umrah ziarah Taif bersama Juara' },
      { yt: 'iMVIVKzjwl0', masa: '0:51', tajuk: 'Labbaikallah' },
      { src: 'video/suasana-madinah.mp4', poster: 'JR-madinah-poster', masa: '0:10', tajuk: 'Suasana di Madinah' }
    ],
    podcast: [
      { yt: 'rI2-3icfL-c', masa: '1:33:42', label: 'The Call · Episod 1', tajuk: 'Ustazah Hjh Yusnah binti Yusuf', tetamu: 'Bersama Mualim Muda Asyraf' },
      { yt: '1lij8hFkUqg', masa: '2:10:09', label: 'The Call · Episod 2', tajuk: 'Ustaz Hj Firdaus Rock', tetamu: 'Bersama Mualim Muda Asyraf' },
      { yt: 'G6hw9K2DZ74', masa: '1:43:32', label: 'The Call · Episod 3', tajuk: 'Ustaz Hj. Mohamad Hasnil bin Abu Bakar', tetamu: 'Bersama Mualim Muda Asyraf' },
      { yt: 'JsLVcoyPdng', masa: '1:22:33', label: 'The Call · Episod 4', tajuk: 'Ustaz Hj. Muhammad Nasib bin Zawawi', tetamu: 'Bersama Mualim Muda Asyraf' },
      { yt: 'JQvlygeAIpA', masa: '1:10:15', label: 'The Call · Episod 5', tajuk: 'Ust Dato Hj. Mohd Nizam bin Kamaruzaman', tetamu: 'Bersama Mualim Muda Asyraf' }
    ],
    haji: [
      { yt: 'owKBsApcuE0', masa: '2:00', tajuk: 'Pengalaman jemaah haji bersama Juara Travel' },
      { yt: 'lnmXg1pxwUc', masa: '2:01', tajuk: 'Perjalanan haji dari kaca mata jemaah' },
      { yt: 'pUoqh34rgkU', masa: '1:03', tajuk: 'Cerita sebenar selepas menunaikan haji' },
      { yt: 'ev5tPSq-d24', masa: '1:30', tajuk: 'Tangisan Arafah, jemaah haji Juara 1444H' }
    ]
  },

  // Nombor lesen KPK. Kosong = tidak dipaparkan sehingga disahkan.
  lesenKPK: '',

  // Konfigurasi web Firebase (awam, bukan rahsia) untuk log masuk jemaah
  firebase: {
    apiKey: 'AIzaSyAo1UkKuMjAsD8gBkd1dIASP7bB0xSPkzc',
    authDomain: 'juaratravel-apps.firebaseapp.com',
    projectId: 'juaratravel-apps',
    messagingSenderId: '878219715391',
    appId: '1:878219715391:web:a2254cd2773ea9bfd2e98a'
  },

  // Sesi kursus umrah akan datang (diisi staf sehingga jadual TravelDesk disambung).
  // Contoh: { tajuk: 'Kursus Umrah Perdana', tarikh: '2026-12-06', masa: '9:00 pagi', tempat: 'Juara Travel Shah Alam' }
  kursus: [],

  // Senarai cawangan diambil terus dari sistem TravelDesk melalui /api/cawangan (sama seperti laman juaratravel.com.my).

  // Gambar sebenar ikut kod brief gambar. Kosong = kotak bertanda kod dipaparkan.
  // Contoh: 'PK-01': 'gambar/pk/pk-01-ekonomi-1.webp'
  // Gambar sementara dari Wikimedia Commons (kredit di skrin Kredit gambar) sehingga gambar Juara sendiri siap.
  gambar: {
    // Foto jemaah dan petugas Juara sendiri (dari laman umrah.juaratravel.com.my)
    'JR-01': 'gambar/JR/jr-01.webp', 'JR-02': 'gambar/JR/jr-02.webp', 'JR-03': 'gambar/JR/jr-03.webp', 'JR-04': 'gambar/JR/jr-04.webp',
    'JR-05': 'gambar/JR/jr-05.webp', 'JR-06': 'gambar/JR/jr-06.webp', 'JR-07': 'gambar/JR/jr-07.webp', 'JR-08': 'gambar/JR/jr-08.webp',
    // Bingkai dari rakaman jemaah Juara (folder RAW - UMRAH)
    'JR-melambai': 'gambar/JR/jr-melambai.webp', 'JR-kaabah-siang': 'gambar/JR/jr-kaabah-siang.webp', 'JR-kaabah-malam': 'gambar/JR/jr-kaabah-malam.webp',
    'JR-nabawi-payung': 'gambar/JR/jr-nabawi-payung.webp', 'JR-tren': 'gambar/JR/jr-tren.webp', 'JR-ziarah-makkah': 'gambar/JR/jr-ziarah-makkah.webp',
    'JR-kumpulan-quba': 'gambar/JR/jr-kumpulan-quba.webp', 'JR-cerita-poster': 'gambar/JR/jr-cerita-poster.webp', 'JR-madinah-poster': 'gambar/JR/jr-madinah-poster.webp',
    // Bingkai jemaah tambahan (rakaman RAW - UMRAH), untuk kulit pakej yang tidak berulang
    'JP-01': 'gambar/JP/jp-01.webp', 'JP-02': 'gambar/JP/jp-02.webp', 'JP-03': 'gambar/JP/jp-03.webp', 'JP-04': 'gambar/JP/jp-04.webp', 'JP-05': 'gambar/JP/jp-05.webp', 'JP-06': 'gambar/JP/jp-06.webp', 'JP-07': 'gambar/JP/jp-07.webp', 'JP-08': 'gambar/JP/jp-08.webp', 'JP-09': 'gambar/JP/jp-09.webp', 'JP-10': 'gambar/JP/jp-10.webp', 'JP-11': 'gambar/JP/jp-11.webp', 'JP-12': 'gambar/JP/jp-12.webp', 'JP-13': 'gambar/JP/jp-13.webp', 'JP-14': 'gambar/JP/jp-14.webp', 'JP-15': 'gambar/JP/jp-15.webp', 'JP-16': 'gambar/JP/jp-16.webp', 'JP-17': 'gambar/JP/jp-17.webp', 'JP-18': 'gambar/JP/jp-18.webp', 'JP-19': 'gambar/JP/jp-19.webp', 'JP-20': 'gambar/JP/jp-20.webp', 'JP-21': 'gambar/JP/jp-21.webp', 'JP-22': 'gambar/JP/jp-22.webp', 'JP-23': 'gambar/JP/jp-23.webp', 'JP-24': 'gambar/JP/jp-24.webp', 'JP-25': 'gambar/JP/jp-25.webp', 'JP-26': 'gambar/JP/jp-26.webp', 'JP-27': 'gambar/JP/jp-27.webp',
    // Kulit pakej: foto jemaah Juara (bergilir ikut pakej). Gambar destinasi kekal dalam galeri.
    'PK-01': 'gambar/JR/jr-06.webp',
    'PK-01b': 'gambar/JR/jr-08.webp',
    'PK-01c': 'gambar/JR/jr-07.webp',
    'PK-01d': 'gambar/JR/jr-05.webp',
    'PK-02': 'gambar/JR/jr-07.webp',
    'PK-03': 'gambar/JR/jr-08.webp',
    'PK-04': 'gambar/JR/jr-05.webp',
    'PK-05': 'gambar/JR/jr-06.webp',
    'PK-06': 'gambar/JR/jr-03.webp',
    'IT-02': 'gambar/IT/it-02-bir-ali.webp',
    'IT-03': 'gambar/IT/it-03-nabawi-siang.webp',
    'IT-04': 'gambar/IT/it-04-kubah-hijau.webp',
    'IT-05': 'gambar/IT/it-05-quba.webp',
    'IT-06': 'gambar/IT/it-06-uhud.webp',
    'IT-07': 'gambar/IT/it-07-qiblatain.webp',
    'IT-08': 'gambar/IT/it-08-kurma.webp',
    'IT-09': 'gambar/IT/it-09-kaabah.webp',
    'IT-10': 'gambar/IT/it-10-saie.webp',
    'IT-11': 'gambar/IT/it-11-arafah.webp',
    'IT-12': 'gambar/IT/it-12-mina.webp',
    'IT-13': 'gambar/IT/it-13-nur.webp',
    'IT-14': 'gambar/IT/it-14-tanim.webp',
    'IT-15': 'gambar/IT/it-15-taif-ros.webp',
    'IT-16': 'gambar/IT/it-16-badar.webp',
    'IT-17': 'gambar/IT/it-17-jeddah.webp',
    'IT-18': 'gambar/IT/it-18-haramain.webp',
    'IT-20': 'gambar/IT/it-20-turki-2.webp',
    // Hotel: HT-<nama-hotel-slug>-1 (fasad), -2 (bilik), -3 (laluan ke masjid). Tambah bila gambar hotel sebenar diterima.
    'HT-kompleks-menara-jam-1': 'gambar/HT/ht-menara-jam.jpg',
    // Gambar hiasan hotel (Wikimedia) bila gambar hotel sebenar belum ada
    'HT-makkah-1': 'gambar/HT/ht-makkah-1.webp', 'HT-madinah-1': 'gambar/HT/ht-madinah-1.webp', 'HT-madinah-2': 'gambar/HT/ht-madinah-2.webp', 'HT-madinah-3': 'gambar/HT/ht-madinah-3.webp',
    'IT-09p': 'gambar/IT/it-09-pintu-haram.webp',
    // Itinerari harian dan Haji (Wikimedia Commons, kredit dalam gambar/Kredit-dan-sumber.csv)
    'IT-01': 'gambar/IT/it-01-klia.webp', 'IT-19': 'gambar/IT/it-19-pesawat.webp', 'IT-21': 'gambar/IT/it-21-taif-hada.webp',
    'IT-22': 'gambar/IT/it-22-thawr.webp', 'IT-23': 'gambar/IT/it-23-stesen-haramain.webp',
    'HJ-mina': 'gambar/HJ/hj-mina.webp', 'HJ-mina-malam': 'gambar/HJ/hj-mina-malam.webp', 'HJ-muzdalifah': 'gambar/HJ/hj-muzdalifah.webp',
    'HJ-jamrah': 'gambar/HJ/hj-jamrah.webp', 'HJ-tawaf': 'gambar/HJ/hj-tawaf.webp',
    'IL-07': 'gambar/IL/il-07-tiada-tempahan.svg',
    'IL-14': 'gambar/IL/il-14-dokumen.svg',
    'IL-08': 'gambar/IL/il-08-tiada-internet.svg',
    'IL-09': 'gambar/IL/il-09-ralat-sistem.svg'
  }
};
