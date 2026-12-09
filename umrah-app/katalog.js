/* Katalog niaga Juara: voucher, badal dan barang JShop.
   Fail ini dikongsi oleh apps (paparan) dan server (kiraan harga yang sebenar).
   Selepas ubah: salin ke juara-api/functions/katalog.js, kemudian deploy server DAN apps.
   SEMUA HARGA, VOUCHER DAN SASARAN DI SINI IALAH CONTOH. Tukar ikut keputusan Juara sebelum lancar. */
const KATALOG = {
  /* Voucher.
     jenis: 'rm' (potongan tetap), 'seorang' (RM bagi setiap jemaah), 'peratus' (dengan had maks)
     untuk: 'umrah', 'lawatan', 'kedai'
     min: belanja minimum (RM), minOrang: bilangan orang minimum
     had: jumlah guna keseluruhan, sekali: seorang pelanggan sekali sahaja
     sulit: true = tidak dipapar dalam senarai, hanya untuk yang tahu kodnya (contoh: diberi semasa kursus) */
  voucher: [
    { kod: 'SALAMJUARA', tajuk: 'RM100 untuk tempahan umrah pertama', ringkas: 'Potongan RM100', jenis: 'rm', nilai: 100, untuk: ['umrah'], min: 0, tamat: '2027-03-31', had: 500, sekali: true, syarat: 'Untuk tempahan umrah yang dibayar deposit dalam apps. Sekali bagi setiap pelanggan.' },
    { kod: 'KELUARGA4', tajuk: 'RM50 seorang untuk rombongan 4 orang ke atas', ringkas: 'RM50 seorang', jenis: 'seorang', nilai: 50, untuk: ['umrah'], minOrang: 4, tamat: '2027-03-31', had: 300, sekali: true, syarat: 'Sekurang-kurangnya 4 jemaah dalam satu tempahan umrah.' },
    { kod: 'CUTI5', tajuk: '5% untuk pakej percutian', ringkas: 'Potongan 5%', jenis: 'peratus', nilai: 5, maks: 200, untuk: ['lawatan'], min: 1000, tamat: '2027-02-28', had: 300, sekali: true, syarat: 'Pakej percutian RM1,000 ke atas. Potongan maksimum RM200.' },
    { kod: 'JSHOP10', tajuk: 'RM10 untuk belian JShop', ringkas: 'Potongan RM10', jenis: 'rm', nilai: 10, untuk: ['kedai'], min: 80, tamat: '2027-03-31', had: 1000, sekali: false, syarat: 'Belian barang RM80 ke atas, tidak termasuk kos pos.' },
    { kod: 'KURSUS50', tajuk: 'RM50 untuk peserta kursus umrah', ringkas: 'Potongan RM50', jenis: 'rm', nilai: 50, untuk: ['umrah'], min: 0, tamat: '2027-06-30', had: 2000, sekali: true, sulit: true, syarat: 'Kod diberi kepada peserta kursus umrah Juara.' }
  ],

  /* Badal umrah dan badal haji. HARGA DAN BUTIRAN IALAH CONTOH: tukar ikut senarai harga sebenar Juara.
     Tempahan badal disimpan sebagai permintaan. Staf sahkan harga dan cara bayar sebelum kutip bayaran. */
  badal: [
    { id: 'umrah', nama: 'Badal Umrah', harga: 800, ringkas: 'Umrah bagi pihak insan tersayang', butir: ['Dilaksanakan oleh petugas Juara di Tanah Suci', 'Anda dimaklumkan bila umrah selesai dilaksanakan', 'Boleh pilih bulan pelaksanaan'] },
    { id: 'haji', nama: 'Badal Haji', harga: 4500, ringkas: 'Haji bagi pihak insan tersayang', butir: ['Dilaksanakan pada musim haji yang dipilih', 'Pelaksana telah menunaikan haji untuk dirinya sendiri', 'Anda dimaklumkan bila haji selesai dilaksanakan'] }
  ],

  /* JShop. harga dalam RM. berat (kg) untuk rujukan staf. Gambar hiasan, tukar dengan foto barang Juara sendiri. */
  kedai: { pos: 10, posPercuma: 150, pointMaksPeratus: 50, maksSatuBarang: 10 },
  /* Barang JShop. Gambar dalam gambar/KD ialah visual untuk semakan Juara (nisbah 1:1).
     HARGA, SAIZ, BERAT DAN STOK IALAH CONTOH: isi daripada katalog sebenar Juara sebelum lancar.
     varian: pilihan (saiz atau warna). maks: had beli setiap pesanan. hargaAsal: harga sebelum potongan (pilihan, hanya jika benar). */
  produk: [
    { id: 'bagasi-juara', nama: 'Bagasi Juara', kat: 'Beg', harga: 199, gambar: 'gambar/KD/bagasi-juara.webp', ringkas: 'Bagasi cangkerang keras bercorak Juara, mudah dicam di lapangan terbang', butir: ['Cangkerang keras dengan corak merah Juara', 'Empat roda berkembar, mudah ditolak', 'Pemegang tarik boleh laras', 'Mudah dicam di karusel bagasi bersama kumpulan Juara'] },
    { id: 'beg-galas-juara', nama: 'Beg galas Juara', kat: 'Beg', harga: 69, gambar: 'gambar/KD/beg-galas-juara.webp', ringkas: 'Beg galas untuk ziarah dan perjalanan harian', butir: ['Ruang utama berzip', 'Tali bahu boleh laras', 'Sesuai dibawa semasa ziarah'] },
    { id: 'beg-serut-juara', nama: 'Beg serut Juara', kat: 'Beg', harga: 19, gambar: 'gambar/KD/beg-serut-juara.webp', ringkas: 'Ringan, untuk selipar dan botol air semasa ke masjid', butir: ['Tali serut, mudah dibuka dan ditutup', 'Ringan dan boleh dilipat', 'Sesuai untuk simpan selipar semasa di masjid'] },
    { id: 'pouch-juara', nama: 'Pouch Juara', kat: 'Beg', harga: 29, gambar: 'gambar/KD/pouch-juara.webp', ringkas: 'Untuk pasport, ubat dan barang kecil', butir: ['Ruang berzip dengan pemegang tangan', 'Poket depan berzip', 'Muat pasport, ubat dan pengecas'] },
    { id: 'kain-ihram', nama: 'Kain ihram', kat: 'Ibadah', harga: 59, gambar: 'gambar/KD/kain-ihram.webp', ringkas: 'Sepasang kain ihram lelaki', butir: ['Sepasang: izar (bawah) dan rida (atas)', 'Kain tuala, menyerap peluh', 'Basuh sebelum dipakai kali pertama'] },
    { id: 'buku-umrah', nama: 'Buku panduan umrah', kat: 'Buku', harga: 15, gambar: 'gambar/KD/buku-umrah.webp', ringkas: 'Panduan umrah langkah demi langkah, saiz mudah dibawa', butir: ['Langkah umrah dari niat hingga tahallul', 'Doa pilihan bersama terjemahan', 'Versi digital percuma ada dalam apps, di tab Panduan'] },
    { id: 'buku-saku', nama: 'Buku saku jemaah', kat: 'Buku', harga: 10, gambar: 'gambar/KD/bahan-cetakan-hijau.webp', ringkas: 'Buku saku nipis untuk rujukan pantas', butir: ['Saiz saku, muat dalam beg silang', 'Rujukan pantas semasa di Tanah Suci'] },
    { id: 'air-zamzam', nama: 'Air zam-zam 5 liter', kat: 'Dari Tanah Suci', harga: 85, gambar: 'gambar/KD/air-zamzam.webp', ringkas: 'Botol 5 liter berkotak', butir: ['Satu botol 5 liter bersama kotak', 'Dihantar dari stok Juara di Malaysia', 'Had 2 botol setiap pesanan'], maks: 2 },
    { id: 'kurma', nama: 'Kurma', kat: 'Dari Tanah Suci', harga: 45, gambar: 'gambar/KD/kurma.webp', ringkas: 'Buah tangan untuk keluarga', butir: ['Sesuai untuk hadiah atau kegunaan sendiri', 'Simpan di tempat sejuk dan kering'] },
    { id: 'tshirt-juara', nama: 'T-shirt Juara', kat: 'Pakaian', harga: 35, gambar: 'gambar/KD/tshirt-juara.webp', ringkas: 'T-shirt kumpulan untuk ziarah dan aktiviti', butir: ['Kain selesa untuk cuaca panas', 'Sesuai dipakai beramai-ramai semasa ziarah'], varian: ['S', 'M', 'L', 'XL', 'XXL'] }
  ]
};
if (typeof module !== 'undefined') module.exports = KATALOG;
