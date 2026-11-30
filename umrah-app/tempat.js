/* Tempat ziarah: sejarah, dalil dan ibrah untuk bacaan jemaah sebelum sampai, dan sebagai nota seragam mutawwif Juara.
   Kandungan disusun daripada al-Quran, hadis sahih dan kitab sirah yang muktabar. Terjemahan ayat ialah maksud ringkas.
   PERLU DISEMAK oleh pembimbing Juara sebelum lancar. Ubah teks di sini sahaja.
   vid = klip dalam video/tempat (rakaman jemaah Juara), gbr = kod gambar dalam JT.gambar. */
const TEMPAT = [
  {
    id: 'masjidil-haram', nama: 'Masjidil Haram dan Kaabah', kota: 'Makkah', vid: 'kaabah-siang', gbr: 'IT-09',
    ringkas: 'Rumah ibadah pertama di muka bumi dan kiblat seluruh umat Islam.',
    fakta: [['Dibina semula oleh', 'Nabi Ibrahim dan Nabi Ismail'], ['Fathu Makkah', '8 Hijrah'], ['Ganjaran solat', '100,000 kali ganda']],
    sejarah: [
      'Kaabah ialah rumah ibadah pertama yang didirikan untuk manusia menyembah Allah. Al-Quran merakam Nabi Ibrahim dan anaknya Nabi Ismail meninggikan asas binaannya sambil berdoa supaya amalan mereka diterima.',
      'Di sekelilingnya ada Hajarul Aswad, Maqam Ibrahim, Hijr Ismail dan telaga zam-zam. Zam-zam memancar ketika Siti Hajar berulang-alik tujuh kali antara Safa dan Marwah mencari air untuk anaknya yang masih kecil. Perjalanan beliau itulah yang kita ulang dalam ibadah saie.',
      'Selama berabad-abad Kaabah dikelilingi berhala. Pada tahun 8 Hijrah, Rasulullah SAW memasuki Makkah tanpa pertumpahan darah yang besar, membersihkan Kaabah, lalu memaafkan penduduk Makkah yang dahulu mengusir baginda.'
    ],
    dalil: [
      ['Sesungguhnya rumah ibadah yang mula-mula dibina untuk manusia ialah Baitullah di Bakkah (Makkah), yang diberkati dan menjadi petunjuk bagi seluruh alam.', 'Surah Ali Imran, ayat 96'],
      ['Dan ingatlah ketika Ibrahim bersama Ismail meninggikan asas Baitullah sambil berdoa: Wahai Tuhan kami, terimalah daripada kami. Sesungguhnya Engkau Maha Mendengar lagi Maha Mengetahui.', 'Surah Al-Baqarah, ayat 127'],
      ['Satu solat di Masjidil Haram lebih utama daripada seratus ribu solat di masjid yang lain.', 'Hadis riwayat Ahmad dan Ibn Majah']
    ],
    ibrah: [
      ['Usaha dahulu, kemudian tawakal', 'Siti Hajar tidak duduk menunggu. Beliau berlari mencari air, dan pertolongan Allah datang dari arah yang tidak disangka.'],
      ['Amal besar pun perlu doa supaya diterima', 'Nabi Ibrahim membina Kaabah, tetapi tetap merayu supaya amalan itu diterima. Jangan berasa cukup dengan amalan sendiri.'],
      ['Memaafkan ketika berkuasa', 'Rasulullah SAW mampu membalas, tetapi baginda memilih memaafkan penduduk Makkah.']
    ],
    adab: ['Kekalkan wuduk dan pakaian yang menutup aurat sepanjang berada di dalam masjid.', 'Jangan berasak untuk mengucup Hajarul Aswad. Isyarat dengan tangan sudah memadai.', 'Banyakkan tawaf sunat, solat dan doa. Kurangkan mengambil gambar ketika orang sedang beribadah.'],
    juara: 'Mutawwif Juara tunjukkan kedudukan Multazam, Maqam Ibrahim dan Hijr Ismail, dan bimbing tawaf serta saie kumpulan anda dari mula sampai tahallul.'
  },
  {
    id: 'masjid-nabawi', nama: 'Masjid Nabawi dan Raudhah', kota: 'Madinah', vid: 'nabawi', gbr: 'IT-03',
    ringkas: 'Masjid yang dibina oleh Rasulullah SAW sendiri, dan tempat baginda disemadikan.',
    fakta: [['Dibina', 'Tahun 1 Hijrah'], ['Ganjaran solat', '1,000 kali ganda'], ['Raudhah', 'Antara rumah dan mimbar Nabi']],
    sejarah: [
      'Sebaik tiba di Madinah selepas hijrah, Rasulullah SAW membina masjid di tempat unta baginda berhenti. Tanah itu milik dua anak yatim dan dibeli dengan harga yang adil. Baginda sendiri mengangkat batu bersama para sahabat.',
      'Masjid asalnya sangat sederhana: dinding bata tanah, tiang batang kurma dan bumbung pelepah. Dari sinilah baginda mengajar, bermesyuarat, menerima tetamu dan mempersaudarakan Muhajirin dengan Ansar.',
      'Di dalamnya terletak Raudhah, kawasan antara rumah baginda dan mimbar. Di bawah Kubah Hijau pula ialah makam Rasulullah SAW bersama dua sahabat baginda, Abu Bakar as-Siddiq dan Umar al-Khattab.'
    ],
    dalil: [
      ['Antara rumahku dan mimbarku ialah satu taman daripada taman-taman syurga.', 'Hadis riwayat al-Bukhari dan Muslim'],
      ['Satu solat di masjidku ini lebih baik daripada seribu solat di masjid yang lain, kecuali Masjidil Haram.', 'Hadis riwayat al-Bukhari dan Muslim'],
      ['Wahai orang yang beriman, janganlah kamu mengangkat suara melebihi suara Nabi.', 'Surah Al-Hujurat, ayat 2']
    ],
    ibrah: [
      ['Masjid ialah nadi masyarakat', 'Perkara pertama yang baginda bina di Madinah ialah masjid, bukan istana atau pasar.'],
      ['Persaudaraan mengatasi asal-usul', 'Muhajirin yang kehilangan harta disambut Ansar sebagai saudara. Begitulah sepatutnya hubungan sesama jemaah.'],
      ['Kesederhanaan tidak mengurangkan kemuliaan', 'Masjid berlantai pasir itu melahirkan generasi terbaik umat ini.']
    ],
    adab: ['Rendahkan suara, terutama berhampiran makam Rasulullah SAW.', 'Beri salam kepada Rasulullah SAW, kemudian kepada Abu Bakar dan Umar, dan teruskan berjalan.', 'Masuk ke Raudhah ikut giliran permit. Solat dua rakaat dan beri ruang kepada jemaah lain.'],
    juara: 'Permit Raudhah diuruskan oleh Juara. Mutawwif dan mutawwifah iring kumpulan lelaki dan wanita secara berasingan ikut waktu giliran.'
  },
  {
    id: 'masjid-quba', nama: 'Masjid Quba', kota: 'Madinah', vid: 'quba', gbr: 'IT-05',
    ringkas: 'Masjid pertama yang dibina dalam Islam, sebelum baginda masuk ke kota Madinah.',
    fakta: [['Dibina', 'Semasa hijrah, tahun 1 Hijrah'], ['Ganjaran', 'Seperti pahala umrah'], ['Amalan Nabi', 'Ziarah setiap hari Sabtu']],
    sejarah: [
      'Dalam perjalanan hijrah dari Makkah, Rasulullah SAW singgah beberapa hari di perkampungan Quba, di pinggir Madinah. Di sinilah baginda meletakkan batu asas masjid yang pertama dalam Islam.',
      'Selepas menetap di Madinah, baginda tetap datang ke Quba pada setiap hari Sabtu, adakalanya berjalan kaki dan adakalanya menunggang, lalu solat dua rakaat di dalamnya.'
    ],
    dalil: [
      ['Sesungguhnya masjid yang didirikan atas dasar takwa sejak hari pertama lebih patut engkau solat di dalamnya. Di dalamnya ada orang yang suka membersihkan diri, dan Allah menyukai orang yang membersihkan diri.', 'Surah At-Taubah, ayat 108'],
      ['Sesiapa yang bersuci di rumahnya, kemudian datang ke Masjid Quba lalu solat di dalamnya, baginya pahala seperti satu umrah.', 'Hadis riwayat Ibn Majah dan an-Nasai']
    ],
    ibrah: [
      ['Mulakan setiap perkara dengan takwa', 'Asas masjid ini dipuji Allah kerana niat pembinanya, bukan kerana besar atau cantiknya.'],
      ['Amalan kecil yang berterusan', 'Baginda mengulang ziarah ini setiap minggu. Istiqamah lebih disukai daripada amalan besar yang sekali sahaja.']
    ],
    adab: ['Ambil wuduk di hotel sebelum bertolak supaya dapat ganjaran seperti dalam hadis.', 'Solat sunat dua rakaat, kemudian beri laluan kepada jemaah lain.'],
    juara: 'Bas Juara bertolak dari hotel selepas jemaah berwuduk. Mutawwif ingatkan niat dan beri masa solat sebelum ke tempat ziarah seterusnya.'
  },
  {
    id: 'jabal-uhud', nama: 'Jabal Uhud', kota: 'Madinah', vid: 'uhud', gbr: 'IT-06',
    ringkas: 'Medan Perang Uhud dan tempat bersemadinya 70 orang syuhada.',
    fakta: [['Perang Uhud', '3 Hijrah'], ['Tentera Islam', 'Lebih kurang 700 orang'], ['Syuhada', '70 orang, termasuk Hamzah']],
    sejarah: [
      'Setahun selepas Badar, Quraisy datang dengan lebih kurang 3,000 tentera untuk membalas kekalahan. Rasulullah SAW keluar dengan lebih kurang 700 orang dan menempatkan 50 pemanah di sebuah bukit kecil, dengan pesanan jangan sesekali meninggalkan tempat itu.',
      'Pada awalnya tentera Islam menguasai medan. Apabila musuh berundur, sebahagian pemanah turun kerana menyangka perang sudah tamat. Pasukan berkuda Quraisy mengambil peluang menyerang dari belakang dan keadaan berubah.',
      'Rasulullah SAW cedera, dan 70 orang sahabat gugur syahid, termasuk bapa saudara baginda Hamzah bin Abdul Muttalib dan Musab bin Umair. Mereka dikebumikan di kaki bukit ini.'
    ],
    dalil: [
      ['Janganlah kamu berasa lemah dan janganlah bersedih hati, padahal kamulah yang paling tinggi darjatnya jika kamu benar-benar beriman.', 'Surah Ali Imran, ayat 139'],
      ['Uhud ialah gunung yang mencintai kita, dan kita mencintainya.', 'Hadis riwayat al-Bukhari dan Muslim']
    ],
    ibrah: [
      ['Patuh pada arahan walaupun nampak sudah menang', 'Satu arahan yang diabaikan mengubah keputusan seluruh pasukan.'],
      ['Dunia boleh melalaikan pada saat akhir', 'Ujian paling berat sering datang ketika kita rasa sudah berjaya.'],
      ['Bangkit selepas jatuh', 'Ayat-ayat tentang Uhud turun untuk memujuk dan mendidik, bukan untuk menghukum.']
    ],
    adab: ['Beri salam dan doakan para syuhada dari luar pagar makam.', 'Tidak perlu mengambil tanah atau batu sebagai kenangan.', 'Bawa topi atau payung. Kawasan ini terbuka dan panas.'],
    juara: 'Mutawwif Juara tunjukkan kedudukan Bukit Pemanah dan arah serangan, supaya jemaah nampak sendiri bagaimana peristiwa itu berlaku.'
  },
  {
    id: 'masjid-qiblatain', nama: 'Masjid Qiblatain', kota: 'Madinah', vid: '', gbr: 'IT-07',
    ringkas: 'Masjid dua kiblat, tempat turunnya perintah menghadap ke Kaabah.',
    fakta: [['Peristiwa', 'Pertukaran kiblat'], ['Tahun', '2 Hijrah'], ['Kiblat asal', 'Baitul Maqdis']],
    sejarah: [
      'Selama lebih kurang 16 bulan selepas hijrah, umat Islam solat menghadap Baitul Maqdis. Rasulullah SAW sering mendongak ke langit, mengharapkan kiblat ditukar ke Kaabah.',
      'Menurut riwayat, perintah itu turun ketika baginda sedang solat di perkampungan Bani Salimah. Baginda terus berpusing menghadap Makkah di tengah-tengah solat, dan para makmum mengikut tanpa bertanya. Sebab itulah masjid ini digelar masjid dua kiblat.'
    ],
    dalil: [
      ['Sungguh Kami melihat wajahmu kerap menengadah ke langit, maka Kami palingkan engkau ke kiblat yang engkau sukai. Maka hadapkanlah wajahmu ke arah Masjidil Haram.', 'Surah Al-Baqarah, ayat 144']
    ],
    ibrah: [
      ['Taat serta-merta', 'Para sahabat berpusing di tengah solat. Mereka tidak menunggu solat seterusnya.'],
      ['Allah tahu hajat yang belum diucap', 'Baginda hanya mendongak ke langit, dan Allah memperkenankannya.'],
      ['Satu kiblat, satu umat', 'Di mana pun kita berada, semua menghadap arah yang sama.']
    ],
    adab: ['Solat tahiyatul masjid dua rakaat jika masa mengizinkan.'],
    juara: 'Mutawwif terangkan arah kiblat lama dan baharu di dalam masjid.'
  },
  {
    id: 'bir-ali', nama: 'Bir Ali (Zulhulaifah)', kota: 'Madinah', vid: '', gbr: 'IT-02',
    ringkas: 'Miqat bagi jemaah yang bertolak dari Madinah ke Makkah.',
    fakta: [['Nama lain', 'Zulhulaifah'], ['Fungsi', 'Tempat berniat ihram'], ['Jarak', 'Lebih kurang 10 km dari Masjid Nabawi']],
    sejarah: [
      'Rasulullah SAW menetapkan beberapa tempat sebagai miqat, iaitu sempadan untuk berniat ihram. Zulhulaifah ialah miqat penduduk Madinah dan sesiapa yang melaluinya. Baginda sendiri berniat ihram di sini ketika menunaikan Haji Wada.',
      'Jemaah Juara yang masuk ke Madinah dahulu akan singgah di sini dalam perjalanan ke Makkah untuk berniat umrah.'
    ],
    dalil: [
      ['Miqat-miqat itu untuk penduduknya dan untuk sesiapa yang melaluinya daripada kalangan yang hendak menunaikan haji dan umrah.', 'Hadis riwayat al-Bukhari dan Muslim']
    ],
    ibrah: [
      ['Segala-galanya bermula dengan niat', 'Di sini kita tinggalkan urusan lain dan berniat semata-mata kerana Allah.'],
      ['Semua sama di hadapan Allah', 'Dua helai kain putih menghilangkan beza pangkat dan harta.'],
      ['Larangan ihram melatih disiplin', 'Perkara yang biasanya harus ditinggalkan seketika kerana taat.']
    ],
    adab: ['Mandi sunat ihram dan pakai kain ihram di hotel sebelum bertolak.', 'Solat sunat ihram dua rakaat, kemudian berniat umrah bersama mutawwif.', 'Selepas berniat, jaga larangan ihram dan banyakkan talbiah sepanjang perjalanan.'],
    juara: 'Mutawwif Juara pimpin lafaz niat dan talbiah secara berkumpulan, dan semak pakaian ihram setiap jemaah sebelum bas bergerak.'
  },
  {
    id: 'ladang-kurma', nama: 'Ladang kurma Madinah', kota: 'Madinah', vid: 'ladang-kurma', gbr: 'IT-08',
    ringkas: 'Madinah terkenal dengan kebun kurma sejak zaman Rasulullah SAW.',
    fakta: [['Jenis terkenal', 'Ajwa, Safawi, Sukkari'], ['Kisah berkaitan', 'Pembebasan Salman al-Farisi']],
    sejarah: [
      'Ketika Rasulullah SAW berhijrah, Madinah ialah kota pertanian yang dikelilingi kebun kurma. Kurma menjadi makanan harian baginda dan para sahabat, terutama ketika berbuka puasa.',
      'Antara kisah yang masyhur ialah pembebasan Salman al-Farisi. Tuannya meletakkan syarat menanam 300 batang pokok kurma. Rasulullah SAW mengajak para sahabat menyumbang anak pokok, dan baginda sendiri turun menanamnya bersama mereka.'
    ],
    dalil: [
      ['Dan goyanglah pangkal pohon kurma itu ke arahmu, nescaya ia menggugurkan buah kurma yang masak kepadamu.', 'Surah Maryam, ayat 25'],
      ['Tidakkah engkau melihat bagaimana Allah membuat perumpamaan kalimah yang baik seperti pohon yang baik, akarnya teguh dan cabangnya menjulang ke langit.', 'Surah Ibrahim, ayat 24']
    ],
    ibrah: [
      ['Rezeki datang bersama usaha', 'Maryam yang sedang lemah pun disuruh menggoyang pohon itu dahulu.'],
      ['Bantu saudara sampai selesai', 'Para sahabat bergotong-royong sehingga Salman merdeka.']
    ],
    adab: ['Beli secukupnya dan semak had berat bagasi anda.', 'Simpan resit jika mahu mengirim kurma melalui kargo.'],
    juara: 'Masa membeli diberi lebih kurang 45 minit. Tidak sempat beli? Kurma Ajwa dan Safawi juga ada di JShop.'
  },
  {
    id: 'jabal-rahmah', nama: 'Jabal Rahmah dan Padang Arafah', kota: 'Makkah', vid: 'jabal-rahmah', gbr: 'IT-11',
    ringkas: 'Tempat wukuf jemaah haji dan tempat Rasulullah SAW menyampaikan khutbah terakhir.',
    fakta: [['Hari wukuf', '9 Zulhijjah'], ['Khutbah Wada', '10 Hijrah'], ['Jarak', 'Lebih kurang 20 km dari Makkah']],
    sejarah: [
      'Arafah ialah padang luas di luar Makkah tempat jemaah haji berwukuf pada 9 Zulhijjah. Wukuf di sini ialah rukun haji yang paling utama.',
      'Pada tahun 10 Hijrah, Rasulullah SAW menyampaikan Khutbah Wada di sini kepada lebih seratus ribu jemaah. Baginda berpesan bahawa darah, harta dan maruah sesama Muslim wajib dipelihara, riba jahiliah dihapuskan, wanita hendaklah dilayan dengan baik, dan umat ini tidak akan sesat selagi berpegang kepada al-Quran dan sunnah.',
      'Jabal Rahmah ialah bukit kecil di tengah padang ini. Menurut riwayat yang masyhur dalam kalangan ahli sejarah, di sinilah Nabi Adam dan Hawa bertemu semula selepas diturunkan ke bumi. Tiada amalan khusus yang disyariatkan dengan mendaki bukit ini.'
    ],
    dalil: [
      ['Pada hari ini Aku sempurnakan untuk kamu agama kamu, Aku cukupkan nikmat-Ku kepada kamu, dan Aku reda Islam menjadi agama kamu.', 'Surah Al-Maidah, ayat 3 (turun di Arafah)'],
      ['Haji itu ialah Arafah.', 'Hadis riwayat at-Tirmizi dan an-Nasai']
    ],
    ibrah: [
      ['Semua manusia sama', 'Di Arafah tiada beza bangsa dan pangkat. Yang membezakan hanya takwa.'],
      ['Pesanan terakhir ialah amanah', 'Isi Khutbah Wada masih menjadi panduan kita: jaga hak orang lain dan pegang al-Quran.'],
      ['Tempat doa dimakbulkan', 'Gunakan masa di sini untuk berdoa bagi diri, keluarga dan umat.']
    ],
    adab: ['Berdoa menghadap kiblat, bukan menghadap tiang di puncak bukit.', 'Jangan menulis atau menggantung apa-apa pada batu dan tiang.', 'Mendaki ikut kemampuan. Tangga curam dan sesak pada waktu puncak.'],
    juara: 'Mutawwif Juara ceritakan isi Khutbah Wada di kaki bukit dan beri masa untuk jemaah berdoa sendiri.'
  },
  {
    id: 'jabal-nur', nama: 'Jabal Nur dan Gua Hira', kota: 'Makkah', vid: '', gbr: 'IT-13',
    ringkas: 'Tempat turunnya wahyu pertama kepada Rasulullah SAW.',
    fakta: [['Wahyu pertama', 'Surah Al-Alaq, ayat 1 hingga 5'], ['Umur baginda', '40 tahun'], ['Bulan', 'Ramadan']],
    sejarah: [
      'Sebelum diangkat menjadi rasul, Nabi Muhammad SAW sering menyendiri di sebuah gua kecil berhampiran puncak bukit ini untuk beribadah dan memikirkan keadaan kaumnya.',
      'Pada suatu malam dalam bulan Ramadan, ketika baginda berumur 40 tahun, malaikat Jibril datang membawa wahyu yang pertama. Baginda pulang dalam keadaan menggigil dan meminta diselimutkan.',
      'Isteri baginda, Khadijah, menenangkan baginda dengan menyebut kebaikan yang selalu baginda lakukan, lalu membawa baginda berjumpa Waraqah bin Naufal yang mengesahkan bahawa itu ialah wahyu seperti yang pernah turun kepada Nabi Musa.'
    ],
    dalil: [
      ['Bacalah dengan nama Tuhanmu yang menciptakan. Dia menciptakan manusia daripada segumpal darah. Bacalah, dan Tuhanmu Maha Pemurah, yang mengajar dengan pena, mengajar manusia apa yang tidak diketahuinya.', 'Surah Al-Alaq, ayat 1 hingga 5']
    ],
    ibrah: [
      ['Islam bermula dengan ilmu', 'Perintah pertama ialah membaca, sebelum perintah solat atau puasa.'],
      ['Pasangan yang menenangkan', 'Khadijah orang pertama yang percaya dan menguatkan hati baginda.'],
      ['Luangkan masa bermuhasabah', 'Menjauh seketika daripada kesibukan membantu kita melihat hidup dengan jelas.']
    ],
    adab: ['Mendaki ke gua bukan sebahagian daripada ibadah umrah.', 'Pendakian mengambil masa satu hingga dua jam. Tanya mutawwif dahulu jika anda ada masalah kesihatan.'],
    juara: 'Kumpulan Juara biasanya berhenti di kaki bukit untuk mendengar kisah wahyu pertama daripada mutawwif.'
  },
  {
    id: 'jabal-thur', nama: 'Jabal Thur', kota: 'Makkah', vid: '', gbr: 'IT-22',
    ringkas: 'Gua tempat Rasulullah SAW dan Abu Bakar berlindung semasa hijrah.',
    fakta: [['Peristiwa', 'Hijrah ke Madinah'], ['Tempoh berlindung', 'Tiga malam'], ['Bersama baginda', 'Abu Bakar as-Siddiq']],
    sejarah: [
      'Ketika Quraisy merancang membunuh baginda, Rasulullah SAW keluar dari Makkah bersama Abu Bakar. Mereka tidak terus ke utara ke arah Madinah, sebaliknya ke selatan dan bersembunyi di gua ini selama tiga malam.',
      'Perancangannya teliti. Abdullah bin Abu Bakar membawa berita dari Makkah setiap malam, Asma binti Abu Bakar menghantar makanan, dan Amir bin Fuhairah menggembala kambing di belakang mereka untuk memadam kesan tapak kaki.',
      'Pencari jejak Quraisy sampai ke mulut gua. Abu Bakar bimbang mereka akan terlihat, lalu baginda menenangkannya. Kisah sarang labah-labah dan burung merpati di mulut gua sangat masyhur, walaupun sanadnya diperselisihkan oleh ulama hadis.'
    ],
    dalil: [
      ['Ketika dia berkata kepada sahabatnya: Janganlah engkau bersedih, sesungguhnya Allah bersama kita.', 'Surah At-Taubah, ayat 40'],
      ['Apakah sangkaanmu, wahai Abu Bakar, terhadap dua orang yang Allah ialah yang ketiganya?', 'Hadis riwayat al-Bukhari dan Muslim']
    ],
    ibrah: [
      ['Tawakal datang bersama perancangan', 'Baginda yakin dengan pertolongan Allah, tetapi tetap merancang setiap langkah.'],
      ['Sahabat sejati di saat genting', 'Abu Bakar masuk ke gua dahulu untuk memastikan ia selamat.'],
      ['Setiap ahli keluarga ada peranan', 'Anak-anak muda dan seorang wanita memegang tugas penting dalam hijrah.']
    ],
    adab: ['Pendakian curam dan tidak termasuk dalam ibadah umrah. Kebanyakan kumpulan melihat dari bawah.'],
    juara: 'Mutawwif Juara ceritakan laluan hijrah dari Makkah ke Madinah dengan peta ringkas.'
  },
  {
    id: 'badar', nama: 'Medan Badar', kota: 'Antara Madinah dan Makkah', vid: '', gbr: 'IT-16',
    ringkas: 'Tempat berlakunya perang besar pertama dalam Islam.',
    fakta: [['Tarikh', '17 Ramadan, 2 Hijrah'], ['Tentera Islam', 'Lebih kurang 313 orang'], ['Tentera Quraisy', 'Lebih kurang 1,000 orang']],
    sejarah: [
      'Badar terletak lebih kurang 150 km dari Madinah. Pada Ramadan tahun kedua hijrah, lebih kurang 313 orang sahabat dengan kelengkapan yang sedikit berdepan dengan lebih kurang seribu tentera Quraisy.',
      'Sebelum perang, Rasulullah SAW bermesyuarat dengan para sahabat. Baginda menerima cadangan Hubab bin al-Munzir supaya berkhemah berhampiran telaga. Pada malamnya baginda berdoa bersungguh-sungguh sehingga kain rida baginda terjatuh dari bahu.',
      'Allah memberi kemenangan kepada kaum Muslimin. Hari itu digelar Yaumul Furqan, hari yang membezakan antara yang benar dan yang batil. Empat belas orang sahabat gugur syahid.'
    ],
    dalil: [
      ['Dan sungguh Allah telah menolong kamu dalam Perang Badar, padahal ketika itu kamu lemah. Maka bertakwalah kepada Allah supaya kamu bersyukur.', 'Surah Ali Imran, ayat 123'],
      ['Ketika kamu memohon pertolongan Tuhanmu, lalu Dia memperkenankan: Sesungguhnya Aku akan membantu kamu dengan seribu malaikat yang datang berturut-turut.', 'Surah Al-Anfal, ayat 9']
    ],
    ibrah: [
      ['Kemenangan bukan pada bilangan', 'Yang sedikit boleh menang apabila yakin dan bersatu.'],
      ['Pemimpin yang mendengar', 'Baginda menerima pandangan sahabat walaupun baginda seorang rasul.'],
      ['Doa ialah senjata', 'Usaha maksimum pada siang hari, doa bersungguh-sungguh pada malamnya.']
    ],
    adab: ['Beri salam dan doakan para syuhada Badar.', 'Perjalanan jauh. Bawa air dan makanan ringan.'],
    juara: 'Hanya dalam pakej Juara yang bertanda Ziarah Badar. Mutawwif tunjukkan kedudukan dua pasukan dan senarai nama syuhada.'
  },
  {
    id: 'taif', nama: 'Taif', kota: 'Lebih kurang 90 km dari Makkah', vid: '', gbr: 'IT-21',
    ringkas: 'Kota tanah tinggi yang menyaksikan kesabaran Rasulullah SAW ketika ditolak.',
    fakta: [['Peristiwa', 'Dakwah ke Bani Thaqif'], ['Tahun', 'Tahun ke-10 kenabian'], ['Bersama baginda', 'Zaid bin Harithah']],
    sejarah: [
      'Selepas kewafatan Abu Talib dan Khadijah, tekanan Quraisy semakin kuat. Rasulullah SAW ke Taif bersama Zaid bin Harithah dengan harapan Bani Thaqif mahu menerima Islam.',
      'Pemimpin Taif menolak, malah menghasut orang ramai melontar batu sehingga kaki baginda berdarah. Baginda berteduh di sebuah kebun anggur. Di situ seorang hamba bernama Addas menghidangkan anggur dan terharu apabila mendengar baginda menyebut nama Allah.',
      'Dalam perjalanan pulang, malaikat penjaga gunung menawarkan untuk menghempap penduduk Taif dengan dua bukit. Baginda menolak dan mendoakan keturunan mereka. Beberapa tahun kemudian, seluruh Taif memeluk Islam.'
    ],
    dalil: [
      ['Bahkan aku berharap Allah mengeluarkan daripada keturunan mereka orang yang menyembah Allah semata-mata dan tidak menyekutukan-Nya dengan sesuatu pun.', 'Hadis riwayat al-Bukhari dan Muslim']
    ],
    ibrah: [
      ['Balas kejahatan dengan doa', 'Baginda mendoakan orang yang mencederakan baginda.'],
      ['Hasil dakwah mungkin lambat', 'Yang menolak hari ini mungkin menjadi pembela esok.'],
      ['Mengadu hanya kepada Allah', 'Ketika paling lemah, baginda berdoa, bukan berputus asa.']
    ],
    adab: ['Cuaca Taif lebih sejuk daripada Makkah. Bawa baju tebal yang ringan.', 'Jika berniat umrah semula selepas ziarah, ikut panduan miqat daripada mutawwif.'],
    juara: 'Hanya dalam pakej Juara yang bertanda Ziarah Taif. Lawatan termasuk kebun ros dan masjid bersejarah di Taif.'
  }
];
