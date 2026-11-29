'use strict';
/* Bahasa apps: Bahasa Melayu (asal) atau English.
   Teks apps ditulis dalam BM. Dalam mod English, setiap teks yang dipaparkan diterjemah
   menggunakan kamus di bawah selepas skrin dilukis. Nilai berubah (tarikh, harga, nombor)
   ditukar kepada {0}, {1} ... sebelum dicari dalam kamus, kemudian dimasukkan semula.
   Teks yang tiada dalam kamus (nama pakej, hotel, data TravelDesk) dibiarkan seperti asal.
   Tambah terjemahan baharu: masukkan baris "teks BM": "English" dalam EN di bawah. */
(function () {
  let simpan = 'ms';
  try { simpan = JSON.parse(localStorage.getItem('jt.bahasa')) || 'ms'; } catch (e) { /* storan tidak tersedia */ }
  const BAHASA = simpan === 'en' ? 'en' : 'ms';
  window.JT_BAHASA = BAHASA;
  document.documentElement.lang = BAHASA;
  window.tukarBahasa = b => { try { localStorage.setItem('jt.bahasa', JSON.stringify(b)); } catch (e) { /* abaikan */ } location.reload(); };
  if (BAHASA !== 'en') return;

  /* ===== Tarikh dan masa ===== */
  const BLN_MS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
  const BLN_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const BLNP_MS = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const BLNP_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const HARI_MS = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
  const HARI_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const PERKATAAN = {};
  BLNP_MS.forEach((b, i) => { PERKATAAN[b.toLowerCase()] = BLNP_EN[i]; });
  BLN_MS.forEach((b, i) => { PERKATAAN[b.toLowerCase()] = PERKATAAN[b.toLowerCase()] && b.length > 3 ? PERKATAAN[b.toLowerCase()] : BLN_EN[i]; });
  PERKATAAN.mac = 'Mar'; PERKATAAN.mei = 'May'; PERKATAAN.jun = 'Jun';
  HARI_MS.forEach((h, i) => { PERKATAAN[h.toLowerCase()] = HARI_EN[i]; });
  const kes = (asal, baru) => asal === asal.toUpperCase() && /[A-Z]/.test(asal) ? baru.toUpperCase() : baru;
  const PENUH = { mac: 'March', mei: 'May', jun: 'June' };
  const nilaiEN = v => v
    .replace(/^(Mac|Mei|Jun)( \d{4})$/i, (m, b, y) => kes(b, PENUH[b.toLowerCase()]) + y)
    .replace(/\b(Januari|Februari|Mac|April|Mei|Jun|Julai|Ogos|September|Oktober|November|Disember|Jan|Feb|Apr|Ogo|Okt|Dis|Ahd|Isn|Sel|Rab|Kha|Jum|Sab)\b/gi, w => kes(w, PERKATAAN[w.toLowerCase()] || w))
    .replace(/\s?\b(PTG|petang|malam)\b/g, ' pm').replace(/\s?\btengah hari\b/g, ' pm').replace(/\s?\b(PG|pagi)\b/g, ' am')
    .replace(/(\d)\s+(am|pm)\b/g, '$1 $2');

  const BULAN = 'Januari|Februari|Mac|April|Mei|Jun|Julai|Ogos|September|Oktober|November|Disember|January|March|May|June|July|August|October|December|Jan|Feb|Mar|Apr|Ogo|Aug|Okt|Oct|Nov|Dis|Dec|Jul|Sep';
  const HARI = 'Ahd|Isn|Sel|Rab|Kha|Jum|Sab|Sun|Mon|Tue|Wed|Thu|Fri|Sat';
  const MASA = '\\d{1,2}[:.]\\d{2}(?:\\s?(?:PTG|PG|pagi|petang|malam|tengah hari|am|pm|AM|PM))?';
  const TOKEN = new RegExp([
    `(?:\\b(?:${HARI}), )?\\b\\d{1,2} (?:${BULAN})\\b(?: \\d{4})?(?:,? ${MASA})?`,
    `\\b(?:${BULAN}) \\d{4}\\b`,
    MASA,
    '\\b\\d{4}-\\d{2}-\\d{2}\\b',
    'RM ?\\d[\\d,]*(?:\\.\\d+)?',
    '[+±-]?\\d(?:[\\d,.]*\\d)?k?'
  ].join('|'), 'gi');

  /* ===== Kamus ===== */
  // Nilai boleh jadi fungsi untuk bilangan tunggal/jamak, contoh j('person', 'people')
  const bil = v => Number(String(v).replace(/[^\d.]/g, ''));
  const j = (satu, banyak, pre = '') => n => `${pre}${n[0]} ${bil(n[0]) === 1 ? satu : banyak}`;
  const EN = {
    // Kerangka, menu dan pautan
    'Langkau ke kandungan': 'Skip to content',
    'Utama': 'Home', 'Umrah': 'Umrah', 'Ganjaran': 'Rewards', 'Percutian': 'Holidays', 'Cawangan': 'Branches',
    'Mata Juara': 'Juara Points', 'Log masuk': 'Log in', 'Log keluar': 'Log out', 'Kursus': 'Course', 'Dokumen': 'Documents',
    'Bayaran': 'Payments', 'Akaun': 'Account', 'Peti masuk': 'Inbox', 'Notifikasi': 'Notifications',
    'Menu utama': 'Main menu', 'Pautan kaki': 'Footer links', 'Juara Travel, utama': 'Juara Travel, home',
    'Pakej umrah': 'Umrah packages', 'Kursus umrah': 'Umrah course', 'Kredit gambar': 'Image credits',
    'Juara Pilihan Kami': 'Juara, Our Choice', 'Akses pantas': 'Quick access', 'Kembali': 'Back', 'Keluar': 'Exit',
    'Cuba lagi': 'Try again', 'Ralat': 'Error', 'Tiada': 'None', 'Belum': 'Not yet', 'Semua': 'All',
    'Lesen KPL {0}': 'KPL Licence {0}',
    // Laman utama
    '{0} tahun membawa tetamu Allah ke Tanah Suci': '{0} years of bringing the guests of Allah to the Holy Land',
    '{0} tahun berpengalaman': '{0} years of experience',
    'Bulan berlepas': 'Departure month', 'Semua bulan': 'All months', 'Berapa orang?': 'How many travellers?',
    '{0} orang': j('person', 'people'), 'Cari pakej': 'Search packages', 'Cari pakej umrah': 'Search umrah packages',
    '{0} pakej': j('package', 'packages'), 'Dari {0}': 'From {0}',
    'Ekonomi': 'Economy', 'Menara Jam': 'Clock Tower', 'Plus Turki': 'Plus Turkey', 'Ramadhan': 'Ramadan',
    'Syaaban': "Sha'ban", 'Syawal': 'Syawal', 'Cuti sekolah': 'School holidays',
    'Tempat yang anda akan jejaki': 'Places you will visit',
    'Rakaman jemaah Juara sendiri di Tanah Suci.': 'Filmed by Juara pilgrims in the Holy Land.',
    'Ladang kurma': 'Date farm', 'Tren Haramain': 'Haramain train', 'Madinah ke Makkah': 'Madinah to Makkah',
    'Percutian bersama Juara': 'Holidays with Juara', 'Lihat pakej pelancongan': 'View tour packages',
    'Terbuka kepada semua': 'Open to all', 'Kursus umrah percuma': 'Free umrah course',
    'Belajar cara buat umrah sebelum berangkat. Ada sesi di negeri anda.': 'Learn how to perform umrah before you travel. Sessions are held in your state.',
    'Lihat jadual': 'View schedule', 'Cerita jemaah Juara': 'Stories from Juara pilgrims',
    'Jemaah Juara berkongsi': 'Juara pilgrims share their experience', 'Main video: Jemaah Juara berkongsi': 'Play video: Juara pilgrims share their experience',
    'Suasana di Madinah': 'Scenes from Madinah', 'Main video: Suasana di Madinah': 'Play video: Scenes from Madinah',
    'Bersama jemaah Juara': 'With Juara pilgrims',
    'Petugas Juara ada bersama anda dari kaunter KLIA sampai pulang. Setiap kumpulan ada mutawwif sendiri sepanjang di Tanah Suci.': 'Juara staff accompany you from the KLIA counter until you return home. Every group has its own mutawwif throughout the stay in the Holy Land.',
    'Cari cawangan terdekat': 'Find the nearest branch', 'Kursus umrah bersama Juara': 'Umrah course with Juara',
    'Jemaah Juara melambai ke kamera': 'Juara pilgrims waving to the camera',
    // Senarai pakej
    'Salinan data pada {0}. Sahkan seat dengan kami sebelum tempah.': 'Data as at {0}. Please confirm seat availability with us before booking.',
    'Jenis pakej': 'Package type', 'Semua jenis': 'All types', 'Bajet seorang': 'Budget per person', 'Semua bajet': 'Any budget',
    'Bawah {0}': 'Under {0}', 'Hanya tarikh yang ada tempat': 'Only dates with available seats',
    '{0} tarikh': j('date', 'dates'), '{0} tarikh · {1} pakej': '{0} dates · {1} packages', 'Lihat butiran': 'View details',
    '{0} kumpulan': j('group', 'groups'), '{0} m': '{0} m', '{0} tarikh lain': n => `${n[0]} more ${bil(n[0]) === 1 ? 'date' : 'dates'}`, '{0} hari {1} malam': '{0} days {1} nights',
    '{0} m ke Haram': '{0} m to the Haram', '{0} m ke Masjidil Haram': '{0} m to Masjidil Haram', '{0} m ke Masjid Nabawi': '{0} m to Masjid Nabawi',
    'Dari, seorang': 'From, per person', 'Dari, seorang dewasa': 'From, per adult',
    'Baki {0} tempat': '{0} seats left', 'Baki {0}': '{0} left', 'Butiran': 'Details', 'Tempah': 'Book', 'Penuh': 'Full',
    'Tapis pakej': 'Filter packages',
    'Ini tarikh sebenar yang paling hampir dengan carian anda.': 'These are the actual dates closest to your search.',
    'Buang tapisan:': 'Clear filters:',
    'Tak jumpa yang sesuai? Staf Juara boleh cadangkan tarikh untuk keluarga anda.': 'Cannot find a suitable date? Juara staff can recommend dates for your family.',
    'Lihat semua pakej': 'View all packages', 'Semua pakej': 'All packages', 'Senarai pakej': 'Package list',
    'yang sepadan': 'matching', 'penerbangan terus': 'direct flight', 'Data pakej belum tersedia.': 'Package data is not available yet.',
    // Butiran pakej
    'Sekilas pakej': 'Package overview', '{0} kali sajian': '{0} meals a day', 'menu Malaysia': 'Malaysian menu',
    '{0} tarikh berlepas': j('departure date', 'departure dates'), 'Tarikh dan harga': 'Dates and prices', 'Tarikh berlepas': 'Departure date',
    'Kumpulan ({0} kumpulan berlepas tarikh ini)': 'Groups ({0} groups depart on this date)',
    'Berlepas': 'Departure', 'Pulang': 'Return', 'Tempat': 'Seats', 'Kod kumpulan': 'Group code',
    '{0} orang sebilik': '{0} per room', 'seorang': 'per person', '{0} sebilik': '{0} per room',
    'Harga seorang. Sentuh bilik untuk kira jumlah. Deposit {0} seorang untuk simpan tempat.': 'Price per person. Tap a room type to calculate the total. A deposit of {0} per person secures your seat.',
    'Perjalanan anda': 'Your journey', 'Berlepas dari KLIA': 'Departure from KLIA',
    'Umrah bersama mutawwif, kemudian ibadah di Masjidil Haram sepanjang di Makkah.': 'Perform umrah with the mutawwif, followed by worship at Masjidil Haram throughout your stay in Makkah.',
    'Ziarah Taif': 'Taif tour', 'Bandar tanah tinggi berhampiran Makkah.': 'A highland city near Makkah.',
    'Ziarah Badar': 'Badr tour', 'Tapak Perang Badar, di laluan antara Madinah dan Makkah.': 'Site of the Battle of Badr, on the route between Madinah and Makkah.',
    'Solat berjemaah di Masjid Nabawi dan ziarah Raudhah mengikut giliran permit.': 'Congregational prayers at Masjid Nabawi and a Raudhah visit according to the permit schedule.',
    'Pulang ke Malaysia': 'Return to Malaysia', 'Bermalam di Taif': 'Overnight stay in Taif',
    'Kereta api laju Haramain': 'Haramain high-speed rail',
    'Perjalanan antara Madinah dan Makkah dengan tren Haramain.': 'Travel between Madinah and Makkah on the Haramain train.',
    'Ziarah di Istanbul sebelum pulang.': 'Tour of Istanbul before returning home.', 'Istanbul, Turki': 'Istanbul, Turkey',
    'Video daripada rakaman jemaah Juara. Senarai ziarah dan jadual harian yang tepat ada dalam itinerari kumpulan anda.': 'Videos filmed by Juara pilgrims. The exact list of visits and daily schedule are in your group itinerary.',
    'Hotel': 'Hotel', 'Gambar hiasan': 'Illustrative image', 'atau setaraf': 'or equivalent', 'Lihat hotel di peta': 'View hotel on map',
    'Gambar': 'Photos', 'Kawasan hotel': 'Hotel area', 'Laluan ke Haram': 'Route to the Haram', 'Laluan ke Nabawi': 'Route to Masjid Nabawi',
    'Seorang, bilik quad': 'Per person, quad room', 'Bilik': 'Room', 'Pilih bilik': 'Choose room', 'Bilangan jemaah': 'Number of pilgrims',
    'Jumlah anggaran': 'Estimated total', 'Deposit': 'Deposit', 'Tempah {0}': 'Book {0}', 'Seorang, {0}': 'Per person, {0}',
    'Tanya melalui WhatsApp': 'Ask via WhatsApp', 'Ringkasan tempahan': 'Booking summary', 'Tarikh ini penuh': 'This date is full',
    'Pilih tarikh': 'Choose a date', 'Harga seorang': 'Price per person',
    // Tempah dan bayar
    'Tempah tarikh ini': 'Book this date', '{0} hingga {1}': '{0} to {1}',
    '{0} seorang × {1} jemaah': n => `${n[0]} per person × ${n[1]} ${bil(n[1]) === 1 ? 'pilgrim' : 'pilgrims'}`, 'Deposit untuk {0} jemaah': j('pilgrim', 'pilgrims', 'Deposit for '),
    'Ubah tarikh atau pakej': 'Change date or package', 'Maklumat anda': 'Your details', 'Nama penuh': 'Full name',
    'Nombor telefon (WhatsApp)': 'Phone number (WhatsApp)', 'Emel (untuk resit)': 'Email (for receipt)',
    'Kod rujukan (pilihan)': 'Referral code (optional)', 'Nota (pilihan)': 'Notes (optional)',
    'Contoh: JT4K9Q2A': 'Example: JT4K9Q2A', 'Contoh: warga emas, perlu kerusi roda': 'Example: senior citizen, requires a wheelchair',
    'Staf Juara akan semak tempat dan sahkan tempahan selepas deposit diterima.': 'Juara staff will check seat availability and confirm your booking once the deposit is received.',
    'Bayar deposit {0}': 'Pay deposit {0}', 'Teruskan ke WhatsApp tanpa bayar dahulu': 'Continue to WhatsApp without paying first',
    'Hantar mesej WhatsApp untuk lengkapkan tempahan': 'Send a WhatsApp message to complete your booking',
    'WhatsApp dibuka dengan butiran tempahan anda. Tekan Hantar di WhatsApp. Staf Juara akan semak tempat dan sahkan tempahan selepas deposit diterima.': 'WhatsApp has opened with your booking details. Press Send in WhatsApp. Juara staff will check seat availability and confirm your booking once the deposit is received.',
    'Buka WhatsApp semula': 'Open WhatsApp again', 'Kembali ke pakej': 'Back to package',
    'Dalam mod sebenar, anda dibawa ke halaman selamat penyedia pembayaran untuk isi butiran kad. Apps Juara tidak menyimpan nombor kad.': 'In live mode, you will be taken to the payment provider’s secure page to enter your card details. The Juara app does not store card numbers.',
    'DuitNow QR · CONTOH': 'DuitNow QR · SAMPLE',
    "Imbas dengan Touch 'n Go, Boost, GrabPay, MAE atau apps bank.": "Scan with Touch 'n Go, Boost, GrabPay, MAE or your banking app.",
    'Kod ini contoh sahaja dan tidak boleh digunakan untuk bayar.': 'This code is a sample only and cannot be used for payment.',
    'Mod ujian.': 'Test mode.',
    'Ini paparan contoh gerbang pembayaran. Tiada wang sebenar ditolak dan tiada maklumat bank diminta.': 'This is a sample payment gateway screen. No money is deducted and no bank details are requested.',
    'Bayar kepada Juara Travel & Tours Sdn Bhd': 'Pay to Juara Travel & Tours Sdn Bhd', 'Kaedah bayaran': 'Payment method',
    'Kembali ke tempahan': 'Back to booking', 'Resit ujian.': 'Test receipt.', 'Tiada wang sebenar dibayar.': 'No actual payment was made.',
    'Bayaran berjaya': 'Payment successful', 'Deposit {0} jemaah · mod ujian, tiada wang sebenar': n => `Deposit for ${n[0]} ${bil(n[0]) === 1 ? 'pilgrim' : 'pilgrims'} · test mode, no actual payment`,
    'No resit': 'Receipt no.', 'Tarikh bayar': 'Payment date', 'Kaedah': 'Method', 'Deposit dibayar': 'Deposit paid', 'Baki anggaran': 'Estimated balance',
    'Log masuk untuk semak status': 'Log in to check status', 'Simpan resit (PDF)': 'Save receipt (PDF)', 'Lihat pakej lain': 'View other packages',
    'Tiada bayaran untuk diproses': 'No payment to process', 'Mulakan dari halaman pakej.': 'Please start from the package page.',
    'Resit ini dijana oleh apps Juara Travel. Simpan untuk rujukan semasa bayaran baki.': 'This receipt was generated by the Juara Travel app. Please keep it for reference when paying the balance.',
    'Simpan PDF': 'Save PDF', 'Kongsi ke Juara': 'Share with Juara', 'Pakej': 'Package', 'Nama': 'Name', 'Jumlah': 'Total',
    // Kursus
    'Terbuka kepada semua, walaupun belum tempah pakej. Pilih sesi, daftar, dan kami hantar lokasi serta peringatan melalui WhatsApp.': 'Open to everyone, even if you have not booked a package. Choose a session and register, and we will send the location and reminders via WhatsApp.',
    'Dibimbing ustaz berpengalaman': 'Guided by experienced ustaz', 'Ustaz yang dah lama membimbing jemaah Juara': 'Ustaz who have guided Juara pilgrims for many years',
    'Sesi di seluruh Malaysia': 'Sessions throughout Malaysia', 'Di masjid dan surau berhampiran anda': 'At mosques and surau near you',
    'Belajar cara buat umrah dengan betul': 'Learn to perform umrah correctly', 'Niat, ihram, tawaf, saie, tahallul dan persediaan': "Intention, ihram, tawaf, sa'i, tahallul and preparation",
    'Lokasi dan peringatan WhatsApp': 'Location and WhatsApp reminders', 'Malam sebelum dan {0} jam sebelum kursus': 'The night before and {0} hours before the course',
    '{0}. Pilih sesi kursus': '{0}. Choose a course session', 'Negeri': 'State', 'Semua negeri': 'All states',
    'Jadual kursus belum tersedia dalam paparan ini.': 'The course schedule is not available in this view.',
    'Jadual kursus tidak dapat dimuat. Cuba lagi.': 'The course schedule could not be loaded. Please try again.',
    'Tiada sesi yang sesuai': 'No suitable session', 'Hubungi saya untuk cadangan sesi terdekat': 'Contact me with the nearest session',
    '{0}. Maklumat anda': '{0}. Your details', 'No telefon (WhatsApp)': 'Phone no. (WhatsApp)', 'Bilangan peserta': 'Number of participants',
    'Anggaran bila mahu pergi umrah?': 'When do you plan to perform umrah?', 'Pilih bulan': 'Choose a month', 'Belum pasti': 'Not sure yet',
    'Saya bersetuju maklumat ini digunakan oleh Juara Travel untuk menghubungi saya tentang kursus dan pakej umrah, mengikut Akta Perlindungan Data Peribadi 2010.': 'I agree to Juara Travel using this information to contact me about umrah courses and packages, in accordance with the Personal Data Protection Act 2010.',
    'Daftar kursus': 'Register for course', 'Selepas mendaftar': 'After registration', 'Pengesahan WhatsApp bersama lokasi': 'WhatsApp confirmation with the location',
    'Nota kursus umrah (PDF)': 'Umrah course notes (PDF)', 'Peringatan malam sebelum dan pagi kursus': 'Reminders the night before and on the morning of the course',
    'Apa yang anda pelajari': 'What you will learn', 'Niat dan pakaian ihram': 'Intention and ihram garments', 'Tawaf, saie dan tahallul': "Tawaf, sa'i and tahallul",
    'Ziarah Makkah dan Madinah': 'Visits in Makkah and Madinah', 'Persediaan dokumen dan barang': 'Preparing documents and belongings',
    'Kami akan WhatsApp pengesahan, lokasi dan nota kursus. Peringatan dihantar malam sebelum dan {0} jam sebelum kursus.': 'We will send the confirmation, location and course notes via WhatsApp. Reminders are sent the night before and {0} hours before the course.',
    'Staf Juara akan hubungi anda untuk cadangkan sesi kursus yang paling dekat.': 'Juara staff will contact you to recommend the nearest course session.',
    'Lihat pakej umrah': 'View umrah packages', 'Lihat peta': 'View map',
    'Tiada sesi akan datang di negeri ini. Pilih "Hubungi saya" di bawah dan staf kami akan cadangkan sesi terdekat.': 'There are no upcoming sessions in this state. Choose "Contact me" below and our staff will recommend the nearest session.',
    'Pendaftaran belum tersedia dalam paparan ini.': 'Registration is not available in this view.', 'Pendaftaran gagal. Cuba lagi.': 'Registration failed. Please try again.',
    'Kursus seterusnya': 'Next course', 'Sesi {0} daripada {1}': 'Session {0} of {1}', 'Amali tawaf dan saie': "Tawaf and sa'i practical",
    // Cawangan dan solat
    'Datang ke cawangan atau hubungi kami.': 'Visit a branch or contact us.', 'Tidak dapat memuat cawangan': 'Unable to load branches',
    'Tidak dapat memuat cawangan.': 'Unable to load branches.', 'Senarai cawangan belum tersedia dalam paparan ini.': 'The branch list is not available in this view.',
    'Tanya cawangan terdekat': 'Ask the nearest branch', 'Foto semakan': 'Photo for review', 'Premis Juara Travel': 'Juara Travel premises',
    'Waktu solat': 'Prayer times', 'Kuala Lumpur · kaedah JAKIM': 'Kuala Lumpur · JAKIM method', 'Lokasi': 'Location',
    'Subuh': 'Subuh', 'Syuruk': 'Syuruk', 'Zohor': 'Zohor', 'Asar': 'Asar', 'Maghrib': 'Maghrib', 'Isyak': 'Isyak',
    'Waktu dikira dalam apps. Rujuk jadual rasmi masjid tempatan jika berbeza.': 'Times are calculated in the app. Please refer to the official schedule of your local mosque if they differ.',
    // Log masuk
    'Log masuk jemaah': 'Pilgrim login', 'Lihat tempahan, bayaran, dokumen dan jadual perjalanan anda.': 'View your bookings, payments, documents and travel schedule.',
    'Log masuk dengan Google': 'Log in with Google', 'Log masuk dengan telefon': 'Log in with phone',
    'Tiada emel dalam rekod Juara? Guna nombor telefon yang anda beri semasa tempahan. Kod {0} digit akan dihantar ke telefon anda.': 'No email in Juara’s records? Use the phone number you provided when booking. A {0}-digit code will be sent to your phone.',
    'Lihat contoh paparan': 'View sample screens', 'Bantuan WhatsApp': 'WhatsApp support',
    'Guna nombor telefon yang anda beri kepada Juara semasa tempahan. Kami hantar kod {0} digit melalui SMS.': 'Use the phone number you provided to Juara when booking. We will send a {0}-digit code via SMS.',
    'Guna nombor telefon yang anda beri kepada Juara semasa tempahan. Kami hantar kod {0} digit melalui WhatsApp.': 'Use the phone number you provided to Juara when booking. We will send a {0}-digit code via WhatsApp.',
    'Nombor telefon': 'Phone number', 'Hantar kod': 'Send code', 'Masukkan kod': 'Enter code', 'Kod pengesahan': 'Verification code',
    'Tukar nombor atau hantar semula': 'Change number or resend', 'Nombor dalam rekod Juara:': 'Number in Juara’s records:',
    'Kod hanya untuk log masuk. Staf Juara tidak akan minta kod ini.': 'This code is for logging in only. Juara staff will never ask for it.',
    'Log masuk belum tersedia.': 'Login is not available yet.', 'Nombor telefon tidak sah. Contoh: {0} {1} {2}': 'Invalid phone number. Example: {0} {1} {2}',
    'Kod tidak dapat dihantar. Cuba lagi.': 'The code could not be sent. Please try again.', 'Masukkan kod {0} digit.': 'Please enter the {0}-digit code.',
    'Kod tidak dapat disahkan. Cuba lagi.': 'The code could not be verified. Please try again.', 'Nombor telefon disahkan': 'Phone number verified',
    'Log masuk staf diperlukan': 'Staff login required', 'Log masuk dengan akaun Google staf Juara.': 'Log in with a Juara staff Google account.',
    // Kredit gambar
    'Gambar lokasi di bawah daripada Wikimedia Commons dan digunakan mengikut lesen masing-masing. Ikon daripada Lucide (lesen ISC).': 'The location images below are from Wikimedia Commons and are used under their respective licences. Icons are from Lucide (ISC licence).',
    'Halaman sumber': 'Source page', 'Dipotong ke {0} dan ditukar ke WebP': 'Cropped to {0} and converted to WebP', 'Dipotong ke {0}:{1} dan ditukar ke WebP': 'Cropped to {0}:{1} and converted to WebP', 'Juara Travel [cawangan]': 'Juara Travel [branch]',
    'ISC / MIT mengikut komponen': 'ISC / MIT by component', 'Warna disesuaikan': 'Colours adjusted', 'Aset jenama Juara': 'Juara brand asset',
    'Dikecilkan ke {0} px': 'Resized to {0} px', 'Gambar hiasan hotel. Dikecilkan dan ditukar ke WebP': 'Illustrative hotel image. Resized and converted to WebP',
    // Mata Juara
    'Ahli baru': 'New member', 'Log masuk untuk mula kumpul mata': 'Log in to start collecting points', 'Mata': 'Points', 'mata': 'points',
    'Log masuk untuk lihat': 'Log in to view', 'Tahap': 'Tier', 'Kongsi kod': 'Share code', 'Sejarah': 'History', 'Tebus': 'Redeem',
    'Guna mata': 'Use points', 'Potongan pakej': 'Package discount', '{0} mata = {1}': '{0} points = {1}', 'Naik taraf bilik': 'Room upgrade',
    'Quad ke Triple atau Double, jika ada': 'Quad to Triple or Double, subject to availability', 'Tambahan perjalanan': 'Trip add-ons',
    'Ziarah Taif atau tiket tren Haramain': 'Taif tour or Haramain train ticket', 'Tabung umrah asnaf': 'Asnaf umrah fund',
    'Sumbang mata untuk jemaah yang memerlukan': 'Donate points to pilgrims in need', 'Cara kumpul mata': 'How to collect points',
    'Setiap {0} dibayar untuk pakej': 'Every {0} paid for a package', 'Dikira selepas pulang': 'Credited after you return', '{0} mata': j('point', 'points'),
    'Keluarga atau kawan tempah guna kod anda': 'Family or friends book using your code', 'Dikira bila mereka berlepas': 'Credited when they depart',
    'Hadir kursus umrah Juara': 'Attend a Juara umrah course', 'Bayar penuh {0} hari sebelum berlepas': 'Pay in full {0} days before departure',
    'Kongsi video pengalaman umrah': 'Share a video of your umrah experience', 'Tahap ahli': 'Membership tiers', 'Jemaah': 'Pilgrim',
    '{0} kali umrah': j('umrah trip', 'umrah trips'), 'Dapat mata setiap kali umrah': 'Earn points on every umrah trip', 'Kod rujukan sendiri': 'Personal referral code',
    'Jemaah Setia': 'Loyal Pilgrim', 'Simpan tempat {0} jam tanpa deposit': 'Hold a seat for {0} hours without a deposit',
    'Keutamaan pilih bilik': 'Priority room selection', 'Duta Juara': 'Juara Ambassador', '{0} kali umrah atau {1} rujukan': '{0} umrah trips or {1} referrals',
    'Keutamaan tarikh puncak (Ramadhan, cuti sekolah)': 'Priority for peak dates (Ramadan, school holidays)',
    'Kursus ulangan percuma untuk keluarga': 'Free refresher course for family members', 'Hadiah khas setiap rujukan berjaya': 'A special gift for every successful referral',
    'Nilai mata tetap, tiada cabutan bertuah. Mata sah selama {0} tahun dan boleh dikongsi dengan keluarga. Terma penuh akan dimaklumkan oleh Juara.': 'Point values are fixed, with no lucky draws. Points are valid for {0} years and may be shared with family members. Full terms will be announced by Juara.',
    '{0} kali umrah lagi ke Duta Juara': n => `${n[0]} more umrah ${bil(n[0]) === 1 ? 'trip' : 'trips'} to Juara Ambassador`, 'bernilai {0}': 'worth {0}', 'No ahli dan kod rujukan': 'Membership no. and referral code',
    '{0} mata akan masuk selepas umrah anda yang akan datang.': '{0} points will be credited after your upcoming umrah.',
    'Sejarah mata': 'Points history', 'Umrah Syawal': 'Syawal umrah', '{0} rujukan berjaya': j('successful referral', 'successful referrals'),
    'Salin kod': 'Copy code', 'Salin kod rujukan': 'Copy referral code', 'Kod disalin': 'Code copied',
    'Ajak keluarga ke Tanah Suci': 'Invite your family to the Holy Land', 'Dapat {0} mata bagi setiap rujukan yang berlepas.': 'Earn {0} points for every referral who departs.',
    'Ajak keluarga, dapat {0} mata': 'Invite your family, earn {0} points',
    // Pelancongan
    'Senarai pelancongan tidak dapat dimuat': 'The tour list could not be loaded', 'Senarai pelancongan tidak dapat dimuat.': 'The tour list could not be loaded.',
    'Senarai pelancongan belum tersedia dalam paparan ini.': 'The tour list is not available in this view.',
    'Percutian dalam dan luar negara bersama Juara.': 'Domestic and international holidays with Juara.',
    'Tempah pakej ini': 'Book this package', 'Bilangan peserta': 'Number of travellers', 'Ubah tarikh': 'Change date',
    'Tambah Takaful perjalanan': 'Add travel takaful', 'Takaful perjalanan': 'Travel takaful', 'seorang': 'per person',
    'Perubatan kecemasan di luar negara, pembatalan perjalanan dan kehilangan bagasi. Terma ikut polisi penyedia.': 'Emergency medical cover abroad, trip cancellation and lost baggage. Terms follow the provider\'s policy.',
    'Contoh: makanan vegetarian, perlu kerusi roda': 'Example: vegetarian meals, wheelchair needed',
    'Bayar sekarang': 'Pay now', 'Deposit {0} + insurans {1}': 'Deposit {0} + insurance {1}', 'Deposit {0}': 'Deposit {0}',
    'Bayar deposit': 'Pay deposit', 'Staf sahkan tempat': 'Staff confirm your seats', 'Tempah pelancongan': 'Book a tour',
    '{0} × {1} orang': '{0} × {1} travellers', 'Takaful perjalanan × {0}': 'Travel takaful × {0}',
    'Bayar deposit dalam apps. Selepas itu, anda hanya perlu imbas pasport.': 'Pay the deposit in the app. After that, you only need to scan your passport.',
    'Mungkin tarikh sudah penuh. Pilih tarikh lain.': 'This date may be full. Please choose another date.',
    'Deposit {0} peserta + insurans perjalanan': j('traveller + travel insurance', 'travellers + travel insurance', 'Deposit for '),
    'Deposit {0} peserta': j('traveller', 'travellers', 'Deposit for '),
    'Peserta': 'Travellers', 'Dibayar (deposit + insurans)': 'Paid (deposit + insurance)', 'Langkah terakhir': 'Last step',
    'Imbas pasport setiap peserta': 'Scan each traveller\'s passport',
    'Itu sahaja dokumen yang diperlukan. Halakan kamera ke muka surat berfoto, apps akan baca nama, nombor dan tarikh luput. Staf Juara sahkan tempat dalam 1 hari bekerja.': 'That is the only document we need. Point the camera at the photo page and the app reads the name, number and expiry date. Juara staff confirm your seats within 1 working day.',
    'Imbas pasport sekarang': 'Scan passport now', 'Imbas semula': 'Scan again',
    'Untuk pakej pelancongan, pasport sahaja diperlukan. Imbas muka surat berfoto bagi setiap peserta.': 'For tour packages, only the passport is needed. Scan the photo page for each traveller.',
    'Imbas pasport terus dari telefon. Log masuk supaya pasport disimpan dengan selamat dalam akaun anda.': 'Scan your passport straight from your phone. Log in so it is stored safely in your account.',
    'Letak muka surat berfoto dalam bingkai. Pastikan 2 baris kod di bawah jelas dan tiada silau.': 'Place the photo page inside the frame. Make sure the 2 code lines at the bottom are sharp and free of glare.',
    'Ringkasan bayaran': 'Payment summary', 'Tarikh, harga dan tempat kosong terus dari sistem tempahan.': 'Dates, prices and seat availability come directly from the booking system.',
    'Deposit {0} jemaah': j('pilgrim', 'pilgrims', 'Deposit for '),
    'Galeri': 'Gallery', 'Kamera tidak dapat dibuka. Pilih gambar pasport dari galeri.': 'The camera could not be opened. Choose a passport photo from your gallery.',
    'Paparan contoh: pasport tidak dihantar': 'Sample view: passport not sent', 'Menghantar…': 'Sending…',
    'Tarikh dan baki tempat dalam senarai ini tentatif. Sahkan dengan staf Juara sebelum tempah.': 'Dates and seat availability in this list are tentative. Please confirm with Juara staff before booking.',
    'Staf Juara akan sahkan tarikh dan tempat melalui WhatsApp.': 'Juara staff will confirm the date and seats via WhatsApp.',
    'Percutian dalam dan luar negara bersama Juara. Tarikh, harga dan tempat kosong terus dari sistem tempahan.':'Domestic and international holidays with Juara. Dates, prices and seat availability come directly from the booking system.',
    'Semua pelancongan': 'All tours', 'Itinerari penuh (PDF)': 'Full itinerary (PDF)', 'Aktiviti harian, hotel dan makanan': 'Daily activities, hotels and meals',
    'Tempahan dibuat di laman tempahan rasmi Juara.': 'Bookings are made on the official Juara booking site.', 'Pelancongan': 'Tours',
    'Destinasi': 'Destination', 'Semua destinasi': 'All destinations', '{0} destinasi': j('destination', 'destinations'),
    '{0} tarikh ada tempat': j('date available', 'dates available'), 'Terdekat {0}': 'Next departure {0}',
    'Dewasa ({0} tahun ke atas)': 'Adult ({0} years and above)', 'Kanak-kanak, dengan katil': 'Child, with bed', 'Kanak-kanak, tanpa katil': 'Child, without bed',
    'Bilik seorang (single)': 'Single room', 'Bayi (bawah {0} tahun)': 'Infant (under {0} years)',
    'Deposit {0} seorang untuk simpan tempat.': 'A deposit of {0} per person secures your seat.',
    'Seorang dewasa, {0}': 'Per adult, {0}', 'Dewasa, {0}': 'Adult, {0}',
    // Paparan jemaah
    'Paparan contoh: pakej dan tarikh sebenar dari sistem Juara. Nama dan bayaran rekaan.': 'Sample view: packages and dates are real data from the Juara system. Names and payments are fictitious.',
    'Assalamualaikum,': 'Assalamualaikum,', 'Baki bayaran': 'Balance due', 'Bayar': 'Pay', '{0} hari': j('day', 'days'), 'Jadual': 'Schedule', 'Guna': 'Use',
    'hari lagi': 'days to go', 'Resit': 'Receipts', 'Barang': 'Checklist', 'Perlu tindakan': 'Action required',
    'Baki {0} perlu dijelaskan': 'Balance of {0} to be settled',
    'Sebelum {0} ({1} hari lagi). Cadangan: {2} sebulan untuk {3} bulan.': n => `Due by ${n[0]} (${n[1]} ${bil(n[1]) === 1 ? 'day' : 'days'} left). Suggested: ${n[2]} per month for ${n[3]} ${bil(n[3]) === 1 ? 'month' : 'months'}.`,
    'Sudah hadir kursus umrah?': 'Have you attended an umrah course?', 'Kursus membantu anda faham setiap langkah umrah sebelum berangkat.': 'The course helps you understand every step of umrah before you travel.',
    'Senarai barang umrah': 'Umrah packing checklist', 'Tanda barang yang sudah disediakan.': 'Tick the items you have prepared.',
    'Jemaah Juara di Masjid Quba': 'Juara pilgrims at Masjid Quba', 'Perjalanan': 'Journey',
    'Hari {0} · Kuala Lumpur ke Madinah': 'Day {0} · Kuala Lumpur to Madinah', 'Hari {0} · Madinah': 'Day {0} · Madinah', 'Hari {0} · Makkah': 'Day {0} · Makkah',
    'Berlepas ke Madinah': 'Departure to Madinah', 'KLIA T{0}, kaunter Juara': 'KLIA T{0}, Juara counter', 'Berkumpul di KLIA T{0}': 'Assemble at KLIA T{0}',
    'Kaunter Juara. Bawa pasport.': 'Juara counter. Bring your passport.', 'Penerbangan ke Madinah': 'Flight to Madinah', 'Lebih kurang {0} jam': 'Approximately {0} hours',
    'Daftar masuk hotel': 'Hotel check-in', 'Kayan International atau setaraf': 'Kayan International or equivalent',
    'Pakaian selesa untuk penerbangan panjang. Kain ihram belum diperlukan.': 'Wear comfortable clothing for the long flight. Ihram garments are not required yet.',
    'Masjid Nabawi & Raudhah': 'Masjid Nabawi & Raudhah', 'Subuh berjemaah': 'Congregational Subuh prayer', 'Berkumpul di lobi {0}': 'Assemble at the lobby at {0}',
    'Taklimat Raudhah': 'Raudhah briefing', 'Giliran ikut permit Nusuk': 'Turns according to the Nusuk permit', 'Ziarah Raudhah (wanita)': 'Raudhah visit (women)',
    'Bersama mutawwifah': 'With the mutawwifah', 'Permit Raudhah diuruskan oleh Juara. Jangan ambil gambar di dalam Raudhah.': 'Raudhah permits are arranged by Juara. Photography is not permitted inside the Raudhah.',
    'Ziarah luar Madinah': 'Tour around Madinah', 'Solat sunat {0} rakaat': '{0} rakaat of sunnah prayer', 'Jabal Uhud & Makam Syuhada': 'Mount Uhud & Martyrs’ Cemetery',
    'Dari luar pagar': 'From outside the fence', 'Masa membeli {0} minit': '{0} minutes for shopping',
    'Bawa topi atau payung dan air. Bas bertolak tepat {0}.': 'Bring a hat or umbrella and water. The bus departs promptly at {0}.',
    'Baki perlu dibayar': 'Balance due', 'Sebelum {0}': 'Due by {0}', 'Dibayar {0}': 'Paid {0}', 'daripada {0}': 'of {0}',
    'Bayar {0} (FPX / kad)': 'Pay {0} (FPX / card)', 'Muat naik resit pindahan bank': 'Upload bank transfer receipt', 'Sejarah bayaran': 'Payment history',
    'Bayaran kedua': 'Second payment', 'Kaunter cawangan': 'Branch counter', 'Pecahan harga': 'Price breakdown', 'Pakej, bilik quad': 'Package, quad room',
    'Naik taraf': 'Upgrade', 'Harga pakej': 'Package price', 'Persediaan': 'Preparation',
    'Pasport (muka surat berfoto)': 'Passport (photo page)', 'Belum hantar': 'Not submitted', 'Muat naik': 'Upload',
    'Gambar berukuran pasport': 'Passport-sized photo', 'Sedang disemak staf': 'Under review by staff', 'Sedang disemak': 'Under review',
    'Kad vaksin meningitis': 'Meningitis vaccination card', 'Diterima': 'Accepted', 'diterima': 'accepted', 'Visa umrah': 'Umrah visa', 'Menunggu pasport': 'Awaiting passport',
    'Perlu hantar semula': 'Resubmission required', 'Contoh pasport': 'Sample passport', 'Gambar pasport yang diterima': 'Acceptable passport photo',
    'Muka surat berfoto, rata, tiada silau, keempat-empat bucu kelihatan.': 'Photo page, lying flat, without glare, with all four corners visible.',
    'Tempahan dihubungkan': 'Linked booking', 'Perlukan bantuan? WhatsApp Juara': 'Need help? WhatsApp Juara', 'Maklumat peribadi': 'Personal details',
    'Tempahan saya': 'My bookings', 'Dokumen umrah': 'Umrah documents', 'Pasport, gambar dan sijil vaksin': 'Passport, photo and vaccination certificate',
    'Resit deposit dan rekod bayaran': 'Deposit receipts and payment records', 'Baki dan pecahan harga': 'Balance and price breakdown',
    'Ganjaran dan tahap ahli': 'Rewards and membership tier', 'Senarai barang': 'Packing checklist', 'Cawangan Juara': 'Juara branches',
    'Bantuan': 'Help', 'Hubungi Juara': 'Contact Juara', 'WhatsApp': 'WhatsApp', 'Panel staf': 'Staff panel', 'Untuk staf Juara sahaja': 'For Juara staff only',
    'Keluar dari paparan contoh': 'Exit sample view', 'Juara Apps · versi pratonton': 'Juara Apps · preview version',
    'Emel': 'Email', 'Telefon': 'Phone', 'IC dihubungkan': 'Linked IC', 'Belum disahkan': 'Not verified',
    'Sahkan nombor telefon': 'Verify phone number', 'Tukar IC': 'Change IC', 'Hubungkan tempahan dengan IC': 'Link booking with IC',
    'Tiada bayaran dalam apps lagi': 'No payments in the app yet', 'Resit deposit yang dibayar melalui apps akan disimpan di sini.': 'Receipts for deposits paid through the app will be kept here.',
    'REKOD BAYARAN DALAM SISTEM JUARA': 'PAYMENT RECORDS IN THE JUARA SYSTEM', 'Deposit · {0}': 'Deposit · {0}',
    'Jumlah dibayar setakat ini': 'Total paid to date', 'berlepas {0}': 'departs {0}', 'baki {0}': 'balance {0}', 'lunas': 'fully paid',
    'Resit bagi bayaran di cawangan atau melalui ejen dikeluarkan oleh cawangan tersebut.': 'Receipts for payments made at a branch or through an agent are issued by that branch.',
    'Hantar ke emel': 'Send to email', 'Resit tidak dapat dihantar. Cuba lagi.': 'The receipt could not be sent. Please try again.',
    '{0} daripada {1} sudah siap': '{0} of {1} completed', '{0} daripada {1} siap': '{0} of {1} done',
    'Tanda barang yang sudah disediakan. Senarai ini disimpan dalam telefon anda.': 'Tick the items you have prepared. This list is saved on your phone.',
    'Pasport (sah lebih {0} bulan)': 'Passport (valid for more than {0} months)', 'Salinan pasport dan IC': 'Copies of passport and IC',
    'Tiket dan kad jemaah Juara': 'Ticket and Juara pilgrim card', 'Pakaian': 'Clothing', 'Kain ihram {0} helai (lelaki)': '{0} pieces of ihram cloth (men)',
    'Telekung dan pakaian menutup aurat (wanita)': 'Telekung and modest clothing (women)', 'Baju untuk {0} hari': 'Clothes for {0} days',
    'Selipar dan kasut selesa': 'Sandals and comfortable shoes', 'Stokin': 'Socks', 'Kesihatan': 'Health',
    'Ubat harian (cukup untuk seluruh perjalanan)': 'Daily medication (enough for the entire trip)', 'Ubat demam, selsema dan sakit perut': 'Medicine for fever, flu and stomach ache',
    'Pelembap bibir dan kulit': 'Lip balm and moisturiser', 'Topeng muka': 'Face masks', 'Ibadah': 'Worship', 'Al-Quran kecil dan buku doa': 'Pocket Quran and prayer book',
    'Tasbih': 'Prayer beads', 'Beg kecil untuk selipar di masjid': 'Small bag for sandals at the mosque', 'Lain-lain': 'Others',
    'Wang Riyal dan kad debit': 'Riyal cash and debit card', 'Pengecas dan power bank': 'Charger and power bank', 'Botol air': 'Water bottle', 'Payung kecil': 'Small umbrella',
    'Hantar dokumen dari telefon. Staf Juara akan semak dan beritahu jika perlu dihantar semula.': 'Submit documents from your phone. Juara staff will review them and let you know if anything needs to be resubmitted.',
    '{0} daripada {1} dokumen diterima': '{0} of {1} documents accepted', '{0} jemaah': j('pilgrim', 'pilgrims'), 'Saya · berlepas {0}': 'Me · departs {0}',
    'Bapa · berlepas {0}': 'Father · departs {0}', 'Ibu · berlepas {0}': 'Mother · departs {0}', '{0} dokumen perlu tindakan': '{0} document(s) require action',
    'Pasport tamat {0}, kurang {1} bulan dari tarikh berlepas. Sila perbaharui sebelum berlepas.': 'Passport expires on {0}, less than {1} months from the departure date. Please renew it before departure.',
    'Tambah ahli keluarga': 'Add family member', 'Tip imbas pasport': 'Passport scanning tips',
    'Letak pasport di atas meja gelap, buka muka surat berfoto. Pastikan {0} baris kod di bawah (<<<) jelas. Apps akan baca nama, nombor dan tarikh luput secara automatik.': 'Place the passport on a dark surface and open the photo page. Make sure the {0} lines of code at the bottom (<<<) are clear. The app will read the name, number and expiry date automatically.',
    'Dokumen disimpan dengan selamat. Hanya anda dan staf Juara yang boleh lihat.': 'Documents are stored securely. Only you and Juara staff can view them.',
    'Imbas pasport, gambar dan sijil vaksin dari telefon': 'Scan your passport, photo and vaccination certificate from your phone',
    'Lihat jadual kursus dan daftar hadir': 'View the course schedule and register to attend',
    'Tarikh suntikan': 'Vaccination date', 'Belum lengkap': 'Incomplete', 'No pasport': 'Passport no.', 'Tarikh luput': 'Expiry date',
    'Nama keluarga': 'Surname', 'Nama diberi': 'Given name', 'Tarikh lahir': 'Date of birth', 'Simpan butiran pasport': 'Save passport details',
    'Nama penuh seperti pasport': 'Full name as in passport', 'Hubungan dengan anda': 'Relationship to you', 'Tarikh berlepas (jika tahu)': 'Departure date (if known)',
    'No telefon jemaah': 'Pilgrim’s phone no.', 'Waris kecemasan (di Malaysia)': 'Emergency contact (in Malaysia)', 'No telefon waris': 'Emergency contact’s phone no.',
    'Mahram (bagi jemaah wanita)': 'Mahram (for female pilgrims)', 'Rakan sebilik pilihan': 'Preferred roommate', 'Saiz baju (untuk kit jemaah)': 'Shirt size (for the pilgrim kit)',
    'Keperluan khas (pilihan)': 'Special requirements (optional)',
    'Saya bersetuju Juara Travel menyimpan maklumat dan dokumen ini untuk urusan visa dan perjalanan umrah sahaja, mengikut Akta Perlindungan Data Peribadi 2010. Dokumen dipadam secara automatik selepas perjalanan.': 'I agree to Juara Travel keeping this information and these documents solely for visa and umrah travel purposes, in accordance with the Personal Data Protection Act 2010. Documents are deleted automatically after the trip.',
    'Simpan maklumat': 'Save details', 'Buang ahli ini': 'Remove this member', 'Maklumat disimpan': 'Details saved',
    'Tekan sekali lagi untuk buang ahli dan dokumennya': 'Press again to remove this member and their documents', 'Ahli dibuang': 'Member removed',
    'Gambar tidak dapat dibaca. Cuba JPG atau PNG.': 'The image could not be read. Please try JPG or PNG.', 'Sila semak dan hantar semula.': 'Please check and resubmit.',
    'Fail tidak dapat dibuka.': 'The file could not be opened.', 'Ahli keluarga': 'Family members', 'Bahasa': 'Language', 'Bahasa Melayu': 'Bahasa Melayu',
    'Hubungkan tempahan anda': 'Link your booking', 'Log masuk sebagai': 'Logged in as',
    '. Masukkan nombor IC jemaah. Kami hanya papar tempahan yang didaftarkan dengan emel atau nombor telefon akaun ini dalam sistem Juara.': ". Enter the pilgrim's IC number. We only display bookings registered under this account's email or phone number in the Juara system.",
    'Sahkan dengan nombor telefon': 'Verify with phone number', 'Rekod IC ini berdaftar dengan nombor': 'This IC record is registered with the number',
    '. Sahkan nombor itu dengan kod {0} digit dan tempahan anda terus dipaparkan.': '. Verify that number with a {0}-digit code and your booking will be displayed immediately.',
    'No kad pengenalan': 'IC number', 'Hubungi untuk kemas kini emel': 'Contact us to update your email',
    'Apps memadankan emel atau nombor telefon akaun anda dengan rekod tempahan Juara. Jika kedua-duanya berbeza, minta ejen atau cawangan kemas kini rekod anda.': 'The app matches your account email or phone number with Juara booking records. If both differ, please ask your agent or branch to update your records.',
    'Belum tempah? Lihat pakej': 'Not booked yet? View packages',
    'Itinerari harian bergambar akan dipaparkan di sini selepas Juara mengemas kininya untuk kumpulan anda.': 'An illustrated daily itinerary will appear here once Juara updates it for your group.',
    'Hubungi Juara untuk bayar': 'Contact Juara to make a payment', 'Bayaran terus dalam apps akan dibuka kemudian.': 'Direct payment in the app will be available later.',
    'Sejarah bayaran dan resit': 'Payment history and receipts', 'Tiada notifikasi baharu': 'No new notifications',
    'Perjalanan umrah': 'Umrah journey', 'Hari pertama': 'Day one', 'Itinerari penuh': 'Full itinerary', 'Mutawwif kumpulan anda': 'Your group’s mutawwif',
    'Berkumpul, kaunter Juara KLIA T{0}': 'Assembly, Juara counter KLIA T{0}', 'Hantar gambar pasport': 'Submit passport photo', 'Diperlukan untuk visa': 'Required for the visa',
    '{0} belum selesai': '{0} pending', 'Kuala Lumpur ke Madinah': 'Kuala Lumpur to Madinah',
    'Esok anda berlepas': 'You depart tomorrow',
    'Berkumpul di kaunter Juara KLIA Terminal {0}. Bawa pasport dan tiba {1} jam sebelum penerbangan.': 'Assemble at the Juara counter, KLIA Terminal {0}. Bring your passport and arrive {1} hours before the flight.',
    'Hari ini anda berlepas. Selamat menunaikan umrah': 'You depart today. We wish you a blessed umrah',
    'Semak jadual hari pertama dan nombor mutawwif kumpulan anda.': 'Please check the day one schedule and your group mutawwif’s number.',
    '{0} hari lagi. Mula sediakan barang': '{0} days to go. Start preparing your belongings',
    '{0} daripada {1} barang ditanda siap.': '{0} of {1} items ticked as ready.', '{0} perlu dihantar semula': '{0} to be resubmitted',
    'Anda telah log keluar': 'You have logged out', 'Status dikemas kini': 'Status updated',
    // Panel staf
    'Muat turun Excel (CSV)': 'Download Excel (CSV)', 'Muat turun gagal': 'Download failed', 'Pendaftaran': 'Registrations',
    'Lihat': 'View', 'Terima': 'Accept', 'Semula': 'Resubmit', 'Hantar': 'Send', 'Sebab (dihantar kepada jemaah)': 'Reason (sent to the pilgrim)',
    // Ralat umum (apps dan server)
    'Sistem Juara tidak dapat dihubungi. Cuba lagi.': 'Unable to reach the Juara system. Please try again.',
    'Sistem Juara tidak dapat dihubungi. Cuba lagi sebentar.': 'Unable to reach the Juara system. Please try again shortly.',
    'Sistem Juara tidak dapat dihubungi.': 'Unable to reach the Juara system.', 'Sistem tidak dapat dihubungi.': 'Unable to reach the system.',
    'Tiada akses.': 'Access denied.', 'Sila log masuk.': 'Please log in.', 'Sesi tamat. Sila log masuk semula.': 'Your session has expired. Please log in again.',
    'Kod WhatsApp tidak dapat dihantar sekarang. Cuba lagi sebentar.': 'The WhatsApp code cannot be sent at the moment. Please try again shortly.',
    'Kod melalui WhatsApp belum tersedia.': 'Codes via WhatsApp are not available yet.',
    'Kod salah. Semak semula mesej WhatsApp.': 'Incorrect code. Please check the WhatsApp message again.',
    'Kod sudah tamat tempoh. Minta kod baharu.': 'The code has expired. Please request a new code.',
    'Terlalu banyak cubaan salah. Minta kod baharu.': 'Too many incorrect attempts. Please request a new code.',
    'Terlalu banyak cubaan. Cuba lagi sebentar.': 'Too many attempts. Please try again shortly.',
    'Terlalu banyak permintaan kod. Cuba lagi dalam sejam.': 'Too many code requests. Please try again in an hour.',
    'Terlalu banyak permintaan. Cuba lagi sebentar.': 'Too many requests. Please try again shortly.',
    'Terlalu banyak semakan. Cuba lagi sebentar.': 'Too many checks. Please try again shortly.',
    'Tunggu {0} minit sebelum minta kod baharu.': 'Please wait {0} minute before requesting a new code.',
    'Akaun ini tiada emel yang disahkan. Simpan resit sebagai PDF.': 'This account has no verified email. Please save the receipt as a PDF.',
    'Tiada resit untuk dihantar.': 'There is no receipt to send.', 'Fail mesti gambar (JPG atau PNG).': 'The file must be an image (JPG or PNG).',
    'Gambar terlalu besar. Cuba lagi.': 'The image is too large. Please try again.', 'Had {0} ahli bagi satu akaun.': 'A maximum of {0} members per account.',
    'Isi maklumat ahli dahulu.': 'Please fill in the member’s details first.', 'Sila isi nama seperti dalam pasport.': 'Please enter the name as shown in the passport.',
    'Sila isi nombor pasport dan tarikh luput.': 'Please enter the passport number and expiry date.', 'Sila log masuk untuk urus dokumen.': 'Please log in to manage documents.',
    'Sila tandakan persetujuan notis privasi.': 'Please tick to agree to the privacy notice.', 'Dokumen belum tersedia.': 'Documents are not available yet.',
    'Belum tersedia.': 'Not available yet.', 'Pendaftaran belum tersedia.': 'Registration is not available yet.',
    'Semakan ini sudah ditutup. Log masuk dalam apps untuk lihat tempahan anda.': 'This lookup has been closed. Log in to the app to view your bookings.',
    'Tempahan dengan IC ini ada, tetapi akaun anda belum disahkan dengan nombor telefon dalam rekod Juara.': 'A booking exists for this IC, but your account has not been verified with the phone number in Juara’s records.',
    'Tempahan dengan IC ini ada, tetapi emel atau telefon dalam rekod Juara tidak sama dengan akaun yang anda guna. Hubungi ejen atau cawangan anda untuk kemas kini, kemudian cuba lagi.': 'A booking exists for this IC, but the email or phone number in Juara’s records does not match the account you are using. Please contact your agent or branch to update it, then try again.',
    // Status tempahan dan skrin jemaah (keadaan sebenar selepas log masuk)
    'Tempahan dalam proses': 'Bookings in progress', 'Dalam proses': 'In progress', 'Disemak staf': 'Under staff review', 'Disahkan': 'Confirmed',
    'Disahkan (dalam TravelDesk)': 'Confirmed (in TravelDesk)', 'Sedang diproses': 'Processing', 'Status tempahan': 'Booking status',
    'Staf Juara akan hubungi anda untuk sahkan tempat. Selepas disahkan, baki dan jadual akan muncul di sini.': 'Juara staff will contact you to confirm your seat. Once confirmed, your balance and schedule will appear here.',
    'Staf Juara akan hubungi anda dalam {0} hari bekerja untuk sahkan tempat dan senarai dokumen.': 'Juara staff will contact you within {0} working day to confirm your seat and the list of documents required.',
    'Status tempahan boleh disemak di Utama.': 'You can check your booking status on the Home screen.',
    'Tempahan ini dah ada dalam sistem Juara. Hubungkan IC anda untuk lihat baki dan jadual.': 'This booking is already in the Juara system. Link your IC to view your balance and schedule.',
    'Untuk padankan tempahan tanpa emel': 'To match bookings without an email', 'Utama jemaah': 'Pilgrim home', 'Tempahan': 'Bookings',
    'Cari tempahan saya': 'Find my booking', 'Belum dihubungkan': 'Not linked', 'Belum dibayar': 'Unpaid', 'Belum lunas': 'Outstanding',
    'Lihat bayaran': 'View payments', 'Bayar baki {0}': 'Pay balance {0}', 'Bayaran dan resit': 'Payments and receipts', 'Bayaran deposit': 'Deposit payment',
    'Tarikh akhir bayaran sudah lepas. Sila jelaskan segera.': 'The payment deadline has passed. Please settle the balance as soon as possible.',
    'Tarikh belum ditetapkan': 'Date not set yet', 'Perjalanan terakhir': 'Most recent trip', 'Jadual hari ini': 'Today’s schedule', 'Jadual hari pertama': 'Day one schedule',
    'Kulit pakej yang ditempah': 'Cover image of the booked package', 'Seorang, bilik {0}': 'Per person, {0} room',
    'Hubungkan tempahan anda di Utama supaya mata dikira daripada bayaran anda.': 'Link your booking on the Home screen so that points are calculated from your payments.',
    'Hubungkan tempahan anda di Utama supaya peringatan bayaran dan perjalanan muncul di sini.': 'Link your booking on the Home screen so that payment and travel reminders appear here.',
    'Peringatan bayaran, persediaan dan hari berlepas akan dipaparkan di sini.': 'Reminders for payments, preparation and departure day will be displayed here.',
    'Peringatan bayaran, persediaan dan hari berlepas akan muncul di sini.': 'Reminders for payments, preparation and departure day will appear here.',
    'Log masuk untuk lihat notifikasi': 'Log in to view notifications', 'Log masuk untuk hantar dokumen': 'Log in to submit documents',
    'Mata Juara dan kod rujukan': 'Juara Points and referral code', 'Mata akan direkod selepas umrah pertama anda bersama Juara.': 'Points will be recorded after your first umrah with Juara.',
    'Bernilai {0} untuk pakej seterusnya': 'Worth {0} towards your next package', '{0} mata selepas umrah akan datang': '{0} points after your upcoming umrah',
    'atau {0} rujukan': 'or {0} referrals', 'Kod rujukan:': 'Referral code:',
    // Dokumen
    'Dokumen jemaah': 'Pilgrim documents', 'Dokumen umrah (pasport, gambar, vaksin)': 'Umrah documents (passport, photo, vaccination)',
    'Imbas pasport, gambar dan sijil vaksin terus dari telefon. Tak perlu ke cawangan.': 'Scan your passport, photo and vaccination certificate directly from your phone. There is no need to visit a branch.',
    'Imbas pasport': 'Scan passport', 'Ambil gambar': 'Take photo', 'Muat naik sijil': 'Upload certificate', 'Isi butiran pasport': 'Enter passport details',
    'Semak butiran pasport': 'Check passport details', 'Butiran pasport disimpan': 'Passport details saved', 'Amaran pasport': 'Passport warning',
    'Pasport': 'Passport', 'Pasport dibaca. Sila semak butiran.': 'Passport read. Please check the details.', 'Pasport dihantar. Sila isi butiran.': 'Passport submitted. Please enter the details.',
    'Pasport sah dan diterima. Tiada tindakan lagi.': 'Passport valid and accepted. No further action is needed.',
    'Dibaca dari kod di bawah halaman pasport. Pastikan betul.': 'Read from the code at the bottom of the passport page. Please make sure it is correct.',
    'Disimpan. Sila perhatikan amaran pasport.': 'Saved. Please take note of the passport warning.', 'Dokumen dihantar untuk semakan': 'Document submitted for review',
    'Dokumen diterima': 'Document accepted', 'Jemaah diminta hantar semula': 'Pilgrim asked to resubmit', 'Perlu disemak': 'Needs review', 'Tapis dokumen': 'Filter documents',
    'Halaman bergambar. Letak rata, tiada silau, nampak keempat-empat bucu.': 'Photo page. Lay it flat, without glare, with all four corners visible.',
    'Latar putih, muka penuh ke depan, tanpa cermin mata gelap.': 'White background, face fully forward, without dark glasses.',
    'Latar belakang tidak putih. Sila ambil semula di dinding putih.': 'The background is not white. Please retake the photo against a white wall.',
    'Sijil ACYW, diambil sekurang-kurangnya {0} hari sebelum berlepas.': 'ACYW certificate, taken at least {0} days before departure.',
    'Kod pasport tidak dapat dibaca. Sila isi sendiri seperti dalam pasport.': 'The passport code could not be read. Please enter the details as shown in the passport.',
    'Sebahagian butiran mungkin tidak tepat. Sila semak dengan pasport.': 'Some details may be inaccurate. Please check them against the passport.',
    'Ahli keluarga baru': 'New family member', 'Maklumat jemaah': 'Pilgrim details', 'Nama suami atau mahram': 'Name of husband or mahram',
    'Lelaki': 'Male', 'Wanita': 'Female', 'Bapa': 'Father', 'Ibu': 'Mother', 'Anak': 'Child', 'Adik-beradik': 'Sibling', 'Suami': 'Husband', 'Isteri': 'Wife',
    'Datuk': 'Grandfather', 'Nenek': 'Grandmother', 'Saudara': 'Relative', 'Lain-lain': 'Others', 'Buka dokumen': 'Open document',
    // Pakej, carian dan tempahan
    'Dalam bajet anda, tarikh terdekat ialah pada {0}.': 'Within your budget, the nearest date is {0}.',
    'Pada {0}, pakej bermula dari {1} seorang ({2} tarikh).': 'In {0}, packages start from {1} per person ({2} dates).',
    'Pakej paling murah sekarang dari {0} seorang.': 'The lowest package price is currently {0} per person.',
    'Harga dan seat terus dari sistem tempahan Juara. Dikemas kini {0}.': 'Prices and seats come directly from the Juara booking system. Updated {0}.',
    'Hanya tarikh yang muat {0} orang': n => `Only dates with seats for ${n[0]} ${bil(n[0]) === 1 ? 'person' : 'people'}`,
    'Muat {0} orang': n => `Fits ${n[0]} ${bil(n[0]) === 1 ? 'person' : 'people'}`, 'untuk {0} orang': n => `for ${n[0]} ${bil(n[0]) === 1 ? 'person' : 'people'}`,
    'Tiada tarikh pada {0}.': 'No dates in {0}.', 'Tiada pakej': 'No packages', 'Tiada pakej {0}': 'No {0} packages', 'Pakej lain pada {0}': 'Other packages in {0}',
    'Lihat bulan lain': 'View other months', 'Lihat bulan lain bawah {0}': 'View other months under {0}', 'Lihat semua harga': 'View all prices',
    'Lihat pakej {0}': 'View {0} packages', 'Tarikh paling awal': 'Earliest date', 'Tempat kurang daripada {0}': 'Fewer than {0} seats', '{0} kumpulan tersedia': j('group available', 'groups available'),
    'Keluarga boleh dibahagi ke kumpulan sebelah': 'Your family can be split across adjoining groups',
    'Pakej ini tiada lagi': 'This package is no longer available', 'Pakej ini tiada tarikh akan datang': 'This package has no upcoming dates',
    'Pilih semula tarikh dari senarai pakej.': 'Please choose a date again from the package list.', 'Tarikh tidak dijumpai': 'Date not found',
    'Tarikh mungkin sudah penuh atau tamat. Lihat pakej lain.': 'The date may be full or no longer available. Please view other packages.',
    'Mungkin tarikh sudah penuh atau tamat. Lihat destinasi lain.': 'The date may be full or no longer available. Please view other destinations.',
    'Tidak dapat memuat pakej': 'Unable to load packages', 'Tempah melalui WhatsApp': 'Book via WhatsApp', 'Mula dengan maklumat anda': 'Start with your details',
    '1 malam di Taif': '1 night in Taif', 'setiap hari': 'daily', 'Laluan ke {0}': 'Route to {0}', 'Membawa anda ke {0}…': 'Taking you to {0}…',
    'Bilik: {0} · {1} seorang': 'Room: {0} · {1} per person', 'Bilangan: {0} orang': n => `Travellers: ${n[0]}`, 'Pakej: {0}': 'Package: {0}',
    'Berlepas: {0} ({1})': 'Departure: {0} ({1})', 'Berlepas: {0}, {1} ({2})': 'Departure: {0}, {1} ({2})', 'Telefon: {0}': 'Phone: {0}', 'Nota: {0}': 'Notes: {0}',
    'No resit: {0}': 'Receipt no.: {0}', 'Resit akan dihantar ke {0}': 'The receipt will be sent to {0}', 'Salinan resit akan dihantar ke': 'A copy of the receipt will be sent to',
    'Resit mungkin milik akaun lain.': 'The receipt may belong to another account.', 'Resit tidak dijumpai': 'Receipt not found',
    'Hantar resit ke Juara': 'Send receipt to Juara', 'Simpan ke kalendar': 'Save to calendar', 'Buka peta': 'Open map', 'Pendaftaran diterima': 'Registration received',
    'Kursus umrah sesi {0} dihadiri': 'Umrah course session {0} attended', '{0} sesi akan datang': j('upcoming session', 'upcoming sessions'),
    '{0} sesi di {1} negeri': n => `${n[0]} sessions in ${n[1]} states`, 'Minta dihubungi untuk sesi terdekat': 'Request a call for the nearest session',
    'Jadual kursus': 'Course schedule', 'Kursus / Pakej': 'Course / Package', 'Ibu pejabat': 'Head office', 'cawangan Juara di seluruh Malaysia.': 'Juara branches throughout Malaysia.',
    // Bayaran ujian
    'Pilih bank': 'Choose bank', 'Kod QR contoh': 'Sample QR code', 'Kod QR tidak dapat dipaparkan.': 'The QR code could not be displayed.',
    'Saya dah imbas dan bayar (ujian)': 'I have scanned and paid (test)', 'Bayar {0} dengan {1} (ujian)': 'Pay {0} with {1} (test)',
    'Mod ujian: dalam mod sebenar, anda log masuk ke perbankan internet {0} dan sahkan bayaran {1} kepada Juara Travel & Tours Sdn Bhd.': 'Test mode: in live mode, you would log in to {0} internet banking and confirm a payment of {1} to Juara Travel & Tours Sdn Bhd.',
    'mod ujian, tiada wang sebenar': 'test mode, no actual payment', 'baki': 'balance', 'berlepas': 'departs',
    // Log masuk dan ralat borang
    'Log masuk telefon': 'Phone login', 'Kod {0} digit telah dihantar melalui {1} ke': 'A {0}-digit code has been sent via {1} to', 'Hantar kod ke nombor ini': 'Send code to this number',
    'Akaun ini sudah ada nombor telefon.': 'This account already has a phone number.', 'Alamat ini belum dibenarkan untuk log masuk.': 'This address is not yet authorised for login.',
    'Had SMS hari ini sudah penuh. Cuba lagi esok atau log masuk dengan Google.': 'Today’s SMS limit has been reached. Please try again tomorrow or log in with Google.',
    'Log masuk dengan telefon belum dibuka. Sila log masuk dengan Google.': 'Phone login is not available yet. Please log in with Google.',
    'Log masuk dibatalkan.': 'Login cancelled.', 'Log masuk gagal. Cuba lagi.': 'Login failed. Please try again.', 'Kod salah. Semak semula SMS.': 'Incorrect code. Please check the SMS again.',
    'Log masuk dengan Google untuk semak status tempahan ini kemudian.': 'Log in with Google to check the status of this booking later.',
    'Semakan keselamatan gagal. Muat semula halaman dan cuba lagi.': 'The security check failed. Please reload the page and try again.',
    'Terlalu banyak cubaan. Cuba lagi dalam beberapa minit.': 'Too many attempts. Please try again in a few minutes.', 'Tiada internet. Cuba lagi.': 'No internet connection. Please try again.',
    'Sila isi nama penuh.': 'Please enter your full name.', 'Sila isi nama penuh seperti dalam pasport.': 'Please enter the full name as shown in the passport.',
    'Sila isi nombor telefon.': 'Please enter a phone number.', 'Sila isi nombor telefon yang sah.': 'Please enter a valid phone number.',
    'Sila pilih anggaran bila mahu pergi umrah.': 'Please choose when you plan to perform umrah.', 'Sila pilih sesi kursus, atau "Tiada sesi yang sesuai".': 'Please choose a course session, or "No suitable session".',
    'Tiada akses': 'Access denied', 'Sedang hantar…': 'Sending…', 'Sedang memproses…': 'Processing…', 'Sedang sahkan…': 'Verifying…', 'Sedang semak…': 'Checking…',
    'Pilih': 'Choose', 'Sahkan': 'Verify', 'Batal': 'Cancel', 'Tutup': 'Close', 'Buka': 'Open', 'Buka senarai': 'Open list', 'Baru': 'New', 'Baki': 'Balance',
    'Maklumat': 'Details', 'Jemaah Juara di Jabal Uhud': 'Juara pilgrims at Mount Uhud', 'Tak muat': 'Does not fit', 'tak muat': 'does not fit',
    'Kumpulan ini berbaki {0} tempat sahaja. Pilih tarikh lain untuk {1} orang.': n => `This group has only ${n[0]} ${bil(n[0]) === 1 ? 'seat' : 'seats'} left. Please choose another date for ${n[1]} ${bil(n[1]) === 1 ? 'person' : 'people'}.`,
    'Tiada tarikh pada {0} yang muat {1} orang.': n => `No dates in ${n[0]} with seats for ${n[1]} ${bil(n[1]) === 1 ? 'person' : 'people'}.`,
    '{0}, bulan lain': '{0}, other months', ', tak muat': ', does not fit', ', tak muat {0}': ', does not fit {0}', 'Bawah': 'Under',
    'Deposit UJIAN {0}': 'TEST deposit {0}', 'resit {0}': 'receipt {0}', 'Ibu pejabat ·': 'Head office ·',
    'Kod {0} digit telah dihantar melalui WhatsApp ke': 'A {0}-digit code has been sent via WhatsApp to', 'Kod {0} digit telah dihantar melalui SMS ke': 'A {0}-digit code has been sent via SMS to',
    // Bahasa
    'Bahasa: English': 'Language: English', 'Tukar ke Bahasa Melayu': 'Switch to Bahasa Melayu'
  };

  /* Peraturan tambahan untuk teks bercampur data */
  const PERATURAN = [
    [/\b([A-Z]{3}) ke ([A-Z]{3})\b/g, '$1 to $2'],
    [/^Berkumpul di kaunter Juara\. Penerbangan (.+) \(([A-Z]{3}) to ([A-Z]{3})\)\.$/, 'Assemble at the Juara counter. Flight: $1 ($2 to $3).'],
    [/^Berkumpul di kaunter Juara\. Penerbangan ([^()]+)\.$/, 'Assemble at the Juara counter. Flight: $1.'],
    [/^Penerbangan ([A-Z0-9]{2,3})$/, 'Flight: $1'],
    [/^Bayar (RM[\d,.]+) dengan (.+) \(ujian\)$/, 'Pay $1 with $2 (test)'],
    [/^Mod ujian: dalam mod sebenar, anda log masuk ke perbankan internet (.+) dan sahkan bayaran (RM[\d,.]+) kepada Juara Travel & Tours Sdn Bhd\.$/, 'Test mode: in live mode, you would log in to $1 internet banking and confirm a payment of $2 to Juara Travel & Tours Sdn Bhd.'],
    [/(\d) m ke Masjidil Haram\b/g, '$1 m to Masjidil Haram'], [/(\d) m ke Masjid Nabawi\b/g, '$1 m to Masjid Nabawi'], [/(\d) m ke Haram\b/g, '$1 m to the Haram']
  ];

  /* ===== Enjin ===== */
  const KUNCI = new Map(), POLA = [];
  for (const [k, v] of Object.entries(EN)) KUNCI.set(k, v);

  function umum(t) {
    const nilai = [];
    const kunci = t.replace(TOKEN, m => { nilai.push(m); return '{' + (nilai.length - 1) + '}'; });
    return { kunci, nilai };
  }
  function isi(templat, nilai) { if (typeof templat === 'function') return templat(nilai.map(nilaiEN)); return templat.replace(/\{(\d+)\}/g, (m, i) => nilai[i] != null ? nilaiEN(nilai[i]) : m); }

  function terjemah(t) {
    if (!t || !/[A-Za-z]/.test(t)) return t;
    if (KUNCI.has(t)) return KUNCI.get(t);
    const { kunci, nilai } = umum(t);
    if (KUNCI.has(kunci)) return isi(KUNCI.get(kunci), nilai);
    if (!/[A-Za-z]/.test(kunci.replace(/\{\d+\}/g, ''))) return isi(kunci, nilai);
    // Teks berpisah dengan " · ": terjemah setiap bahagian
    if (t.includes(' · ')) { const b = t.split(' · '), h = b.map(terjemah); if (h.some((x, i) => x !== b[i])) return h.join(' · '); }
    if (/^· /.test(t)) { const h = terjemah(t.slice(2)); if (h !== t.slice(2)) return '· ' + h; }
    let r = t;
    for (const [p, g] of PERATURAN) r = r.replace(p, g);
    return r;
  }
  window.terjemahEN = terjemah;

  // Terjemahan ikut konteks: perkataan sama, maksud berbeza bergantung pada bahagian skrin
  const KONTEKS = [['.langkah-h', { 'Diterima': 'Received' }]];
  const ATRIBUT = ['placeholder', 'aria-label', 'title', 'alt'];
  const asal = new WeakMap();
  function teksNod(n) {
    const v = n.nodeValue; if (!v || !/[A-Za-z]/.test(v)) return;
    if (asal.get(n) === v) return;
    const m = v.match(/^(\s*)([\s\S]*?)(\s*)$/), dalam = m[2].replace(/\s+/g, ' ');
    const p = n.parentElement, kk = p && KONTEKS.find(([sel, k]) => k[dalam] && p.closest(sel));
    const h = kk ? kk[1][dalam] : terjemah(dalam);
    if (h !== dalam) { const baru = m[1] + h + m[3]; n.nodeValue = baru; asal.set(n, baru); } else asal.set(n, v);
  }
  function elemen(el) {
    if (el.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(el.tagName)) return;
    for (const a of ATRIBUT) { const v = el.getAttribute(a); if (v && /[A-Za-z]/.test(v)) { const h = terjemah(v.trim()); if (h !== v.trim()) el.setAttribute(a, h); } }
    if (el.tagName === 'INPUT' && /^(submit|button)$/.test(el.type) && el.value) { const h = terjemah(el.value); if (h !== el.value) el.value = h; }
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n; while ((n = w.nextNode())) {
      if (n.nodeType === 3) { const p = n.parentElement; if (p && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) teksNod(n); }
      else if (n !== el) for (const a of ATRIBUT) { const v = n.getAttribute(a); if (v && /[A-Za-z]/.test(v)) { const h = terjemah(v.trim()); if (h !== v.trim()) n.setAttribute(a, h); } }
    }
  }
  function mula() {
    elemen(document.body);
    const tajuk = () => { const h = document.title.split(' · ').map(terjemah).join(' · '); if (h !== document.title) document.title = h; };
    tajuk();
    new MutationObserver(senarai => {
      for (const m of senarai) {
        if (m.type === 'characterData') teksNod(m.target);
        else if (m.type === 'attributes') elemen(m.target);
        else m.addedNodes.forEach(n => n.nodeType === 3 ? teksNod(n) : elemen(n));
      }
      tajuk();
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUT });
    new MutationObserver(tajuk).observe(document.querySelector('title'), { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mula); else mula();
})();
