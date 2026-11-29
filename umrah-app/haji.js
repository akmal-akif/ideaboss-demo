/* Pakej Haji Juara 1448H / 2027M.
   Sumber: poster rasmi Juara Travel (data sama dengan landing page Haji, crm-haji/landing/haji/build/pakej-data.js).
   Ubah harga, hotel atau kelebihan di sini sahaja. */
const HAJI = (() => {
  const SALAM = [
    'Ziarah ke kota Taif',
    '1x bas Hop On Hop Off di Madinah',
    'Ziarah Muzium Wahyu, Makkah',
    'Ziarah Muzium As-Safiyah, Madinah',
    '1x perkhidmatan buggy untuk tawaf dan saie haji',
    'Tren laju Haramain (sehala)',
    '7x umrah bersama pembimbing',
    '3x ke Masjid Quba (pahala umrah)',
    'Program Jalan Subur Iman Makkah (8 tempat sejarah)',
    'Program Jalan Subur Iman Madinah (5 tempat sejarah)',
    'Ziarah luar kota suci Makkah (7 tempat)',
    'Ziarah luar kota suci Madinah (5 tempat)',
    'Jamuan istimewa Kabsah Hashi (nasi unta)'
  ];
  const FURQAN = [
    'Penginapan hotel semasa masyaeir (Aziziyah)',
    'Tarwiyah, tertakluk kelulusan Maktab Provider',
    'Makan bufet masakan tempatan semasa masyaeir',
    'Jarak ke Jamrat lebih dekat',
    'Tempat tidur lebih selesa pada hari tasyrik'
  ];
  const PMN = [
    'Bas khas sepanjang masyair haji',
    'Fasiliti khemah Mina dan Arafah naik taraf',
    'Khemah lebih kurang 450 m ke Jamarat',
    'Makan 3x sehari, sajian Asia secara bufet'
  ];
  const HOTEL = {
    elaf: { kota: 'Makkah', nama: 'Elaf Al Khair', kelas: 'Ekonomi', jarak: '±400 m ke dataran Masjidil Haram', gambar: 'HT-makkah-1' },
    safwah: { kota: 'Makkah', nama: 'Safwah Tower 3', kelas: '5 bintang', jarak: '±60 m ke dataran Masjidil Haram', gambar: 'IT-09p' },
    muna: { kota: 'Madinah', nama: 'Leader Muna Kareem', kelas: '4 bintang', jarak: '±180 m ke dataran Masjid Nabawi', gambar: 'HT-madinah-1' },
    oriens: { kota: 'Aziziyah', nama: 'Oriens Hotel', kelas: '3 bintang', jarak: '±540 m ke dataran Jamarat', gambar: 'HJ-jamrah' },
    pmn: { kota: 'Mina', nama: 'Khemah PMN (naik taraf)', kelas: '', jarak: '±450 m dari khemah ke Jamarat', gambar: 'HJ-mina-malam' }
  };
  const pakej = [
    {
      id: 'al-salam', nama: 'Al-Salam', lencana: 'Paling jimat', gambar: 'HJ-tawaf', poster: 'gambar/HJ/poster-alsalam.webp',
      harga: [['JTT01', 'Bilik ber-5', 5, 49900], ['JTT02', 'Bilik ber-4', 4, 53900], ['JTT03', 'Bilik ber-3', 3, 57900], ['JTT04', 'Bilik ber-2', 2, 68900]],
      nota: 'Bilik ber-5 di Makkah (terhad), bilik ber-4 di Madinah.',
      hotel: ['elaf', 'muna'],
      ringkas: ['13 kelebihan, termasuk 7x umrah bersama pembimbing', 'Ziarah Taif, Muzium Wahyu dan Muzium As-Safiyah', 'Buggy tawaf dan saie, tren laju Haramain (sehala)'],
      kelebihan: [['13 kelebihan pakej Al-Salam', SALAM]],
      manasik: ['Tiba di lapangan terbang Jeddah atau Madinah', 'Menginap di hotel Makkah', 'Bertolak ke Arafah (8 Zulhijjah), wukuf 9 Zulhijjah', 'Mabit atau murur Muzdalifah (malam 10 Zulhijjah)', 'Berkumpul dan berehat di Khemah Muasem, Mina', 'Melontar Jamrat Kubra (10 Zulhijjah)', 'Bercukur atau bergunting', 'Mabit di Khemah Muasem Mina (11, 12 dan 13 Zulhijjah)', 'Pulang ke Hotel Elaf Al Khair Makkah (13 Zulhijjah)', 'Tawaf haji', 'Saie haji']
    },
    {
      id: 'al-salam-plus', nama: 'Al-Salam Plus', lencana: 'Dengan khemah PMN', gambar: 'HJ-mina', poster: 'gambar/HJ/poster-alsalam-plus.webp',
      harga: [['JTT05', 'Bilik ber-5', 5, 56900], ['JTT06', 'Bilik ber-4', 4, 60900], ['JTT07', 'Bilik ber-3', 3, 64900], ['JTT08', 'Bilik ber-2', 2, 75900]],
      nota: 'Bilik ber-5 di Makkah (terhad), bilik ber-4 di Madinah. Harga sudah termasuk RM7,000 untuk Perkhidmatan Masyair Naik Taraf (PMN).',
      hotel: ['elaf', 'muna', 'pmn'],
      ringkas: ['Semua 13 kelebihan Al-Salam', 'Khemah PMN: bas khas sepanjang masyair, khemah Mina dan Arafah naik taraf', 'Khemah ±450 m ke Jamarat, makan bufet 3x sehari'],
      kelebihan: [['Kelebihan naik taraf khemah PMN', PMN], ['Termasuk semua 13 kelebihan Al-Salam', SALAM]],
      manasik: ['Tiba di lapangan terbang Jeddah atau Madinah', 'Menginap di hotel Makkah', 'Bertolak ke Arafah (8 Zulhijjah), wukuf 9 Zulhijjah', 'Mabit atau murur Muzdalifah (malam 10 Zulhijjah)', 'Pulang ke Hotel Elaf Al Khair Makkah', 'Tawaf haji', 'Saie haji', 'Bercukur atau bergunting', 'Bertolak ke Mina, melontar Jamrat Kubra (10 Zulhijjah)', 'Mabit di Khemah PMN (11, 12 dan 13 Zulhijjah)', 'Pulang ke Hotel Elaf Al Khair Makkah (13 Zulhijjah)']
    },
    {
      id: 'al-furqan', nama: 'Al-Furqan', lencana: 'Hotel 5 bintang ±60 m', gambar: 'IT-09p', poster: 'gambar/HJ/poster-alfurqan.webp',
      harga: [['JTT09', 'Bilik ber-4', 4, 62900], ['JTT10', 'Bilik ber-3', 3, 66900], ['JTT11', 'Bilik ber-2', 2, 75900]],
      nota: '',
      hotel: ['safwah', 'muna', 'oriens'],
      ringkas: ['18 kelebihan, termasuk semua kelebihan Al-Salam', 'Hotel 5 bintang Safwah Tower 3, ±60 m ke Masjidil Haram', 'Hotel di Aziziyah semasa masyaeir, Tarwiyah (tertakluk kelulusan Maktab)'],
      kelebihan: [['5 kelebihan tambahan Al-Furqan', FURQAN], ['Termasuk 13 kelebihan asas', SALAM]],
      manasik: ['Tiba di lapangan terbang Jeddah atau Madinah', 'Menginap di hotel Makkah atau Aziziyah', 'Bertolak ke Mina, Khemah Muasem (Tarwiyah, 8 Zulhijjah)', 'Bertolak ke Arafah (selepas Subuh 9 Zulhijjah)', 'Mabit atau murur Muzdalifah (malam 10 Zulhijjah)', 'Berkumpul dan berehat di Khemah Muasem, Mina', 'Melontar Jamrat Kubra (10 Zulhijjah)', 'Pulang ke Hotel Oriens Aziziyah (malam 11 Zulhijjah)', 'Bercukur atau bergunting', 'Mabit secara ulang-alik rehlah di dataran Jamrat (11, 12 dan 13 Zulhijjah)', 'Pulang ke Hotel Safwah Makkah (15 Zulhijjah)', 'Tawaf dan saie haji']
    },
    {
      id: 'al-furqan-plus', nama: 'Al-Furqan Plus', lencana: 'Paling lengkap', gambar: 'HJ-mina-malam', poster: 'gambar/HJ/poster-alfurqan-plus.webp',
      harga: [['JTT12', 'Bilik ber-4', 4, 69900], ['JTT13', 'Bilik ber-3', 3, 73900], ['JTT14', 'Bilik ber-2', 2, 82900]],
      nota: 'Harga sudah termasuk RM7,000 untuk Perkhidmatan Masyair Naik Taraf (PMN).',
      hotel: ['safwah', 'muna', 'oriens', 'pmn'],
      ringkas: ['Semua 18 kelebihan Al-Furqan', 'Khemah PMN dan Tarwiyah: bas khas dan khemah naik taraf', 'Hotel 5 bintang ±60 m, hotel Aziziyah dan khemah ±450 m ke Jamarat'],
      kelebihan: [['Kelebihan naik taraf khemah PMN', PMN], ['Termasuk semua 18 kelebihan Al-Furqan', FURQAN.concat(SALAM)]],
      manasik: ['Tiba di lapangan terbang Jeddah atau Madinah', 'Menginap di hotel Makkah atau Aziziyah', 'Bertolak ke Mina (Khemah PMN)', 'Bertolak ke Arafah (selepas Subuh 9 Zulhijjah)', 'Mabit atau murur Muzdalifah (malam 10 Zulhijjah)', 'Pulang ke Makkah, Masjidil Haram', 'Tawaf dan saie haji', 'Bercukur atau bergunting', 'Pulang ke hotel Aziziyah (10 Zulhijjah)', 'Mabit dan melontar Jamrat Kubra (10 Zulhijjah)', 'Mabit di Khemah PMN (11, 12 dan 13 Zulhijjah)', 'Pulang ke Hotel Safwah Makkah (15 Zulhijjah)']
    }
  ];
  return {
    musim: '1448H / 2027M', lesen: 'PJH 20/1448H', tutup: '2026-11-16',
    pjh: 23398,   // bayaran haji PJH yang didebit dari akaun Tabung Haji, sudah termasuk dalam harga
    semua: ['Kursus Haji Perdana 2 hari 1 malam sebelum berlepas', 'Kuliah manasik harian dipantau Bimbingan TH', 'Petugas di Tanah Suci 24 jam', 'Alat receiver untuk dengar pembimbing dengan jelas', 'Makan 3 kali sehari, masakan Malaysia atau Asia', 'Ziarah 20 tempat sirah di Makkah dan Madinah', 'Set cenderahati: beg, telekung atau ihram, buku doa, tikar Arafah', 'Penerbangan sewa khas, tarikh ikut ketentuan TH'],
    pilihan: [['Penerbangan komersil kelas perniagaan', 'Anggaran dari RM16,000, tertakluk kelulusan TH'], ['Naik taraf khemah masyaeir (PMN)', 'Tambahan RM7,000, tertakluk kelulusan Maktab Provider'], ['Naik taraf hotel masyaeir (PTM)', 'Dari RM7,500, tertakluk kekosongan'], ['Kerusi roda dan pendorong', 'Semasa tawaf, saie dan di masyaeir'], ['Kenderaan khas GMC, Hiace atau H1', 'Tertakluk kelulusan'], ['Penghantaran bagasi ke tanah air', 'Pos kargo']],
    hotel: HOTEL, pakej
  };
})();
