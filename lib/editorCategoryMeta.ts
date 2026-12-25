import type { CategoryId } from "@/themes/types";
import type { TimelineItem } from "@/app/admin/_components/types";

export type CategoryEditorMeta = {
  mainNameLabel: string;
  mainNamePlaceholder: string;
  mainNameHint: string;
  labelAcaraDefault: string;
  labelAcaraPlaceholder: string;
  judulSampulDefault: string;
  judulSampulPlaceholder: string;
  tanggalSampulPlaceholder: string;
  parentLabel: string;
  parentPlaceholder: string;
  parentHint: string;
  sekeluargaDefault: string;
  sekeluargaPlaceholder: string;
  footerDefault: string;
  hariPlaceholder: string;
  tanggalAcaraPlaceholder: string;
  jamAcaraPlaceholder: string;
  hiburanLabel?: string;
  hiburanPlaceholder: string;
  tempatSingkatPlaceholder: string;
  lokasiPlaceholder: string;
  dresscodePlaceholder: string;
  hostNamePlaceholder: string;
  hostDescLabel: string;
  hostDescPlaceholder: string;
  alamatKeluargaPlaceholder: string;
  ayatLabel: string;
  ayatPlaceholder: string;
  defaultRundown: TimelineItem[];
};

const META_BY_CATEGORY: Record<CategoryId, CategoryEditorMeta> = {
  khitanan: {
    mainNameLabel: "Nama Lengkap Anak",
    mainNamePlaceholder: "Contoh: Zayyan Arkana Alfarizqi",
    mainNameHint: "Tampil paling menonjol dengan huruf kaligrafi di sampul depan dan bagian utama acara.",
    labelAcaraDefault: "Khitanan :",
    labelAcaraPlaceholder: "Khitanan :",
    judulSampulDefault: "UNDANGAN",
    judulSampulPlaceholder: "UNDANGAN",
    tanggalSampulPlaceholder: "Rabu, 18 November 2026",
    parentLabel: "Nama Orang Tua",
    parentPlaceholder: "Bpk. Kastam - Ibu Sarinih",
    parentHint: "Tampil di bagian penutup salam undangan.",
    sekeluargaDefault: "Sekeluarga",
    sekeluargaPlaceholder: "Sekeluarga",
    footerDefault: "Terima kasih atas do'a restu Bapak/Ibu/Saudara/i",
    hariPlaceholder: "Rabu malam Kamis",
    tanggalAcaraPlaceholder: "18 – 19 November 2026",
    jamAcaraPlaceholder: "Pkl. 08.00 WIB s/d Selesai",
    hiburanPlaceholder: "Seni Reog Vikar Group / Hadroh",
    tempatSingkatPlaceholder: "Indramayu, November 2026",
    lokasiPlaceholder: "Kediaman Bpk. Hendra Pratama, Jl. Sudirman No. 12",
    dresscodePlaceholder: "Nuansa Putih, Krem, atau Biru Lembut",
    hostNamePlaceholder: "Bpk. Hendra Pratama",
    hostDescLabel: "Keterangan / Silsilah",
    hostDescPlaceholder: "Bin Bpk. ... - Ibu ... (Asal daerah)",
    alamatKeluargaPlaceholder: "Jl. Sudirman No. 12, Rt. 07 Rw. 01...",
    ayatLabel: "Ayat / Kutipan Do'a",
    ayatPlaceholder: "Tuliskan ayat Al-Qur'an, hadits, atau kutipan doa restu...",
    defaultRundown: [
      { time: "08.00", title: "Pembukaan & Doa", desc: "Penyambutan tamu & pembacaan doa syukur." },
      { time: "09.30", title: "Acara Inti", desc: "Prosesi walimatul khitan bersama keluarga besar." },
      { time: "11.30", title: "Ramah Tamah", desc: "Foto bersama & santap siang." },
    ],
  },
  pernikahan: {
    mainNameLabel: "Nama Kedua Mempelai",
    mainNamePlaceholder: "Contoh: Ananda & Amira",
    mainNameHint: "Pisahkan nama kedua mempelai dengan tanda & (misal: Ananda & Amira).",
    labelAcaraDefault: "Pernikahan :",
    labelAcaraPlaceholder: "The Wedding of",
    judulSampulDefault: "THE WEDDING OF",
    judulSampulPlaceholder: "THE WEDDING OF",
    tanggalSampulPlaceholder: "Minggu, 12 September 2026",
    parentLabel: "Nama Orang Tua Kedua Mempelai",
    parentPlaceholder: "Putra & Putri Keluarga Besar Tercinta",
    parentHint: "Tampil sebagai keterangan orang tua di profil mempelai bila rincian keluarga belum diisi.",
    sekeluargaDefault: "Keluarga Kedua Mempelai",
    sekeluargaPlaceholder: "Keluarga Kedua Mempelai",
    footerDefault: "Merupakan kehormatan & kebahagiaan bagi kami atas kehadiran dan doa restu Anda.",
    hariPlaceholder: "Minggu",
    tanggalAcaraPlaceholder: "12 September 2026",
    jamAcaraPlaceholder: "Pkl. 09.00 – 14.00 WIB",
    hiburanPlaceholder: "Chamber Orchestra / Live Acoustic",
    tempatSingkatPlaceholder: "Jakarta, September 2026",
    lokasiPlaceholder: "Glasshouse Pavilion Ballroom, Jl. Merdeka No. 12",
    dresscodePlaceholder: "Ivory, Champagne Gold, atau Sage Green",
    hostNamePlaceholder: "Keluarga Bpk. Ahmad & Ibu Ratna",
    hostDescLabel: "Keterangan Keluarga",
    hostDescPlaceholder: "Orang Tua Mempelai Pria / Wanita",
    alamatKeluargaPlaceholder: "Jl. Merdeka No. 12, Jakarta Selatan",
    ayatLabel: "Ayat / Kutipan Pernikahan",
    ayatPlaceholder: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan pasangan...",
    defaultRundown: [
      { time: "08.00", title: "Akad Nikah", desc: "Prosesi ijab kabul bersama keluarga inti." },
      { time: "11.00", title: "Resepsi Pernikahan", desc: "Ramah tamah & pemberian ucapan selamat." },
      { time: "13.30", title: "Foto Bersama", desc: "Sesi dokumentasi keluarga & sahabat." },
    ],
  },
  ulangtahun: {
    mainNameLabel: "Nama yang Berulang Tahun (& Usia)",
    mainNamePlaceholder: "Contoh: Nayla Putri · Sweet 17th",
    mainNameHint: "Tampil utama di sampul undangan ulang tahun (bisa sertakan usia, misal: Ke-17 atau 5th Birthday).",
    labelAcaraDefault: "Perayaan Ulang Tahun :",
    labelAcaraPlaceholder: "Sweet Seventeen / Birthday Party :",
    judulSampulDefault: "BIRTHDAY INVITATION",
    judulSampulPlaceholder: "BIRTHDAY INVITATION",
    tanggalSampulPlaceholder: "Minggu, 20 Desember 2026",
    parentLabel: "Nama Penyelenggara / Orang Tua",
    parentPlaceholder: "Keluarga Bpk. Arif & Ibu Sari",
    parentHint: "Tampil sebagai tuan rumah atau penyelenggara pesta ulang tahun.",
    sekeluargaDefault: "Dengan penuh sukacita",
    sekeluargaPlaceholder: "Dengan penuh sukacita",
    footerDefault: "Sampai jumpa dan mari rayakan momen spesial ini bersama!",
    hariPlaceholder: "Minggu",
    tanggalAcaraPlaceholder: "20 Desember 2026",
    jamAcaraPlaceholder: "Pkl. 16.00 – 20.00 WIB",
    hiburanPlaceholder: "Live Acoustic, DJ & Photo Booth",
    tempatSingkatPlaceholder: "Bandung, Desember 2026",
    lokasiPlaceholder: "Garden Pavilion Café, Jl. Ciumbuleuit No. 45, Bandung",
    dresscodePlaceholder: "Cream, Sage Green, atau Warm Gold",
    hostNamePlaceholder: "Nayla Putri",
    hostDescLabel: "Peran / Keterangan",
    hostDescPlaceholder: "Yang Berbahagia / Orang Tua Penyelenggara",
    alamatKeluargaPlaceholder: "Jl. Ciumbuleuit No. 45, Bandung",
    ayatLabel: "Pesan Sambutan / Harapan",
    ayatPlaceholder: "Kehadiran dan doa terbaik dari sahabat serta keluarga adalah hadiah paling berarti...",
    defaultRundown: [
      { time: "16.00", title: "Open Gate & Photo Booth", desc: "Registrasi tamu & foto bersama di photobooth." },
      { time: "17.00", title: "Sambutan & Tiup Lilin", desc: "Pemotongan kue ulang tahun & harapan bersama." },
      { time: "18.30", title: "Dinner & Live Acoustic", desc: "Makan malam, games seru, dan hiburan musik." },
    ],
  },
  syukuran: {
    mainNameLabel: "Judul Syukuran / Nama Utama",
    mainNamePlaceholder: "Contoh: Tasyakuran Rumah Baru / Aqiqah Aisyah Humaira",
    mainNameHint: "Tampil utama di sampul depan & pembuka (fleksibel untuk Aqiqah, Rumah Baru, Haji/Umrah, 7 Bulanan, Wisuda, dll.).",
    labelAcaraDefault: "Tasyakuran :",
    labelAcaraPlaceholder: "Tasyakuran Rumah Baru / Aqiqah / Walimatul Safar :",
    judulSampulDefault: "UNDANGAN SYUKURAN",
    judulSampulPlaceholder: "UNDANGAN SYUKURAN",
    tanggalSampulPlaceholder: "Minggu, 27 Desember 2026",
    parentLabel: "Nama Keluarga / Tuan Rumah",
    parentPlaceholder: "Keluarga Bpk. H. Ridwan & Ibu Hj. Aminah",
    parentHint: "Tampil di sampul & bagian penutup salam undangan.",
    sekeluargaDefault: "Sekeluarga",
    sekeluargaPlaceholder: "Sekeluarga",
    footerDefault: "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i kami ucapkan terima kasih.",
    hariPlaceholder: "Minggu",
    tanggalAcaraPlaceholder: "27 Desember 2026",
    jamAcaraPlaceholder: "Pkl. 10.00 WIB s/d Selesai",
    hiburanLabel: "Tausiyah / Pengisi Acara / Hiburan",
    hiburanPlaceholder: "Ust. H. Ahmad / Tausiyah / Hadroh / Marhaban",
    tempatSingkatPlaceholder: "Indramayu, Desember 2026",
    lokasiPlaceholder: "Kediaman Bpk. H. Ridwan, Jl. Merdeka No. 28",
    dresscodePlaceholder: "Busana Muslim Rapi / Nuansa Putih, Hijau Sage, atau Emas",
    hostNamePlaceholder: "Bpk. H. Ridwan & Ibu Hj. Aminah",
    hostDescLabel: "Keterangan",
    hostDescPlaceholder: "Tuan Rumah / Orang Tua",
    alamatKeluargaPlaceholder: "Jl. Merdeka No. 28, Indramayu",
    ayatLabel: "Ayat / Doa Rasa Syukur",
    ayatPlaceholder: "Sesungguhnya jika kamu bersyukur, pasti Kami akan menambah nikmat kepadamu...",
    defaultRundown: [
      { time: "10.00", title: "Pembukaan & Doa Syukur", desc: "Penyambutan tamu & pembacaan doa syukur bersama." },
      { time: "10.45", title: "Tausiyah Singkat", desc: "Pesan kebaikan & doa keberkahan." },
      { time: "11.30", title: "Ramah Tamah", desc: "Santap siang bersama keluarga & tamu undangan." },
    ],
  },
  reuni: {
    mainNameLabel: "Nama Acara / Angkatan",
    mainNamePlaceholder: "Contoh: Reuni Akbar Alumni 2016",
    mainNameHint: "Tampil utama sebagai judul besar acara reuni atau kantor.",
    labelAcaraDefault: "Reuni & Gathering :",
    labelAcaraPlaceholder: "Reuni Akbar / Annual Gathering :",
    judulSampulDefault: "INVITATION",
    judulSampulPlaceholder: "INVITATION",
    tanggalSampulPlaceholder: "Sabtu, 09 Januari 2027",
    parentLabel: "Nama Panitia / Penyelenggara",
    parentPlaceholder: "Panitia Reuni Angkatan 2016",
    parentHint: "Tampil sebagai penyelenggara di bagian penutup undangan.",
    sekeluargaDefault: "Panitia Pelaksana",
    sekeluargaPlaceholder: "Panitia Pelaksana",
    footerDefault: "Mari pererat kembali tali silaturahmi dan kenangan indah kita.",
    hariPlaceholder: "Sabtu",
    tanggalAcaraPlaceholder: "09 Januari 2027",
    jamAcaraPlaceholder: "Pkl. 15.00 – 21.00 WIB",
    hiburanPlaceholder: "Live Band & Doorprize",
    tempatSingkatPlaceholder: "Bandung, Januari 2027",
    lokasiPlaceholder: "Grand Heritage Hotel, Jl. Asia Afrika No. 8",
    dresscodePlaceholder: "Smart Casual — Navy, Cream, atau Denim",
    hostNamePlaceholder: "Ketua Panitia Reuni",
    hostDescLabel: "Jabatan / Divisi",
    hostDescPlaceholder: "Koordinator Angkatan 2016",
    alamatKeluargaPlaceholder: "Sekretariat Alumni / Kampus",
    ayatLabel: "Sambutan Panitia",
    ayatPlaceholder: "Sudah lama tak bersua — mari luangkan waktu untuk bernostalgia bersama...",
    defaultRundown: [
      { time: "15.00", title: "Registrasi & Coffee Break", desc: "Pengambilan name tag & temu kangen." },
      { time: "16.30", title: "Sambutan & Nostalgia", desc: "Pemutaran video kenangan & sharing." },
      { time: "19.00", title: "Gala Dinner & Doorprize", desc: "Makan malam, live music, dan foto angkatan." },
    ],
  },
  event: {
    mainNameLabel: "Nama Event / Acara",
    mainNamePlaceholder: "Contoh: Creative Summit & Product Launch 2027",
    mainNameHint: "Tampil sebagai judul utama acara (seminar, workshop, launching, pameran, konser, atau komunitas).",
    labelAcaraDefault: "Special Event :",
    labelAcaraPlaceholder: "Seminar / Workshop / Launching / Festival :",
    judulSampulDefault: "EVENT INVITATION",
    judulSampulPlaceholder: "EVENT INVITATION",
    tanggalSampulPlaceholder: "Minggu, 14 Februari 2027",
    parentLabel: "Penyelenggara / Komunitas / Instansi",
    parentPlaceholder: "Panitia & Komunitas Inovasi Nusantara",
    parentHint: "Tampil sebagai penyelenggara resmi di sampul dan bagian penutup undangan.",
    sekeluargaDefault: "Panitia Penyelenggara",
    sekeluargaPlaceholder: "Panitia Penyelenggara",
    footerDefault: "Kami menantikan kehadiran dan partisipasi Anda dalam acara ini.",
    hariPlaceholder: "Minggu",
    tanggalAcaraPlaceholder: "14 Februari 2027",
    jamAcaraPlaceholder: "Pkl. 09.00 – 16.00 WIB",
    hiburanLabel: "Pembicara / Guest Star / Pengisi Acara",
    hiburanPlaceholder: "Keynote Speaker, Panel Diskusi & Live Showcase",
    tempatSingkatPlaceholder: "Bandung, Februari 2027",
    lokasiPlaceholder: "Main Convention Hall, Gedung Graha Cipta, Bandung",
    dresscodePlaceholder: "Smart Casual — Navy, Teal, atau Monokrom",
    hostNamePlaceholder: "Arif Budiman (Event Director)",
    hostDescLabel: "Jabatan / Divisi",
    hostDescPlaceholder: "Event Director / Koordinator Program",
    alamatKeluargaPlaceholder: "Sekretariat Penyelenggara / Contact Person",
    ayatLabel: "Deskripsi / Sambutan Event",
    ayatPlaceholder: "Tuliskan latar belakang singkat, tujuan acara, atau sambutan penyelenggara...",
    defaultRundown: [
      { time: "09.00", title: "Registrasi & Networking", desc: "Check-in peserta, pengambilan badge & welcome coffee." },
      { time: "10.00", title: "Keynote & Sesi Utama", desc: "Pemaparan utama, peluncuran, atau diskusi panel." },
      { time: "13.30", title: "Workshop & Showcase", desc: "Sesi interaktif, pameran karya, dan penutupan." },
    ],
  },
};

export function getCategoryEditorMeta(category?: string | null): CategoryEditorMeta {
  const normalized = category === "aqiqah" ? "syukuran" : category;
  if (normalized && normalized in META_BY_CATEGORY) {
    return META_BY_CATEGORY[normalized as CategoryId];
  }
  return META_BY_CATEGORY.khitanan;
}

const KNOWN_JUDUL_DEFAULTS = new Set(
  Object.values(META_BY_CATEGORY).map((m) => m.judulSampulDefault.trim().toLowerCase())
);
const KNOWN_LABEL_ACARA_DEFAULTS = new Set(
  Object.values(META_BY_CATEGORY).map((m) => m.labelAcaraDefault.trim().toLowerCase())
);
const KNOWN_SEKELUARGA_DEFAULTS = new Set(
  Object.values(META_BY_CATEGORY).map((m) => m.sekeluargaDefault.trim().toLowerCase())
);
const KNOWN_FOOTER_DEFAULTS = new Set(
  Object.values(META_BY_CATEGORY).map((m) => m.footerDefault.trim().toLowerCase())
);

/**
 * Mengembalikan true jika nilai saat ini kosong atau masih merupakan teks default
 * dari kategori lain, sehingga aman disesuaikan otomatis saat admin berpindah kategori.
 */
export function isDefaultOrEmptyCategoryText(
  field: "judul_sampul" | "label_acara" | "sekeluarga" | "footer_text",
  value?: string | null
): boolean {
  const clean = (value || "").trim().toLowerCase();
  if (!clean) return true;
  if (field === "judul_sampul") return KNOWN_JUDUL_DEFAULTS.has(clean);
  if (field === "label_acara") return KNOWN_LABEL_ACARA_DEFAULTS.has(clean);
  if (field === "sekeluarga") return KNOWN_SEKELUARGA_DEFAULTS.has(clean);
  return KNOWN_FOOTER_DEFAULTS.has(clean);
}

export type SyukuranSubPreset = {
  id: "rumah-baru" | "aqiqah" | "safar" | "bulanan" | "umum";
  label: string;
  judul_sampul: string;
  label_acara: string;
  kata_pembuka: string;
  catatan_syukuran: string;
  hiburan: string;
  ayat: string;
  footer_text: string;
  timeline: TimelineItem[];
};

/**
 * Preset cepat 1-klik khusus kategori Syukuran agar admin mudah menyiapkan
 * undangan Rumah Baru, Aqiqah, Walimatul Safar Haji/Umrah, 4/7 Bulanan, maupun Syukuran Umum.
 * Semua hasil preset tetap 100% bebas diedit manual setelah dipilih.
 */
export const SYUKURAN_SUB_PRESETS: SyukuranSubPreset[] = [
  {
    id: "rumah-baru",
    label: "Rumah / Kantor Baru",
    judul_sampul: "UNDANGAN SYUKURAN",
    label_acara: "Tasyakuran Menempati Rumah Baru :",
    kata_pembuka:
      "Dengan memanjatkan puji syukur kehadirat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri tasyakuran menempati kediaman baru kami:",
    catatan_syukuran: "Doa bersama memohon keberkahan, ketenteraman, dan perlindungan bagi penghuni rumah.",
    hiburan: "Tausiyah & Do'a Bersama",
    ayat: "Ya Tuhanku, tempatkanlah aku pada tempat yang diberkati, dan Engkau adalah sebaik-baik pemberi tempat. (QS. Al-Mu'minun: 29)",
    footer_text: "Merupakan kehormatan bagi kami atas kehadiran dan doa restu Bapak/Ibu/Saudara/i.",
    timeline: [
      { time: "09.30", title: "Penyambutan Tamu & Tilawah", desc: "Penyambutan kerabat & pembacaan ayat suci Al-Qur'an." },
      { time: "10.15", title: "Tausiyah & Doa Menempati Rumah", desc: "Memohon ketenangan dan keberkahan kediaman baru." },
      { time: "11.30", title: "Ramah Tamah & Santap Siang", desc: "Menikmati hidangan syukuran bersama keluarga besar." },
    ],
  },
  {
    id: "aqiqah",
    label: "Tasyakuran Aqiqah",
    judul_sampul: "TASYAKURAN AQIQAH",
    label_acara: "Tasyakuran Aqiqah & Tasmiyah :",
    kata_pembuka:
      "Alhamdulillah telah lahir buah hati kami tercinta. Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan tasyakuran aqiqah & pemberian nama:",
    catatan_syukuran: "Putri pertama · Lahir Sabtu, 12 Desember 2026 · Makna nama: Pembawa keberkahan & kelembutan hati.",
    hiburan: "Marhaban & Pembacaan Shalawat",
    ayat: "Ya Tuhanku, jadikanlah ia anak yang sholeh/sholehah, berbakti kepada kedua orang tua, serta membawa keberkahan bagi sesama.",
    footer_text: "Terima kasih atas kehadiran dan untaian doa terbaik untuk buah hati kami.",
    timeline: [
      { time: "09.00", title: "Pembukaan & Pembacaan Shalawat", desc: "Penyambutan tamu & lantunan marhaban." },
      { time: "10.00", title: "Prosesi Cukur Rambut & Doa", desc: "Pemotongan rambut bayi dan doa keberkahan nama." },
      { time: "11.00", title: "Ramah Tamah & Bingkisan", desc: "Santap bersama keluarga serta pembagian suvenir aqiqah." },
    ],
  },
  {
    id: "safar",
    label: "Walimatul Safar (Haji/Umrah)",
    judul_sampul: "WALIMATUL SAFAR",
    label_acara: "Walimatul Safar Ibadah Umrah / Haji :",
    kata_pembuka:
      "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengadakan walimatul safar serta memohon doa restu keberangkatan ibadah ke Tanah Suci:",
    catatan_syukuran: "Insya Allah berangkat menuju Tanah Suci pada Januari 2027 · Mohon dibukakan pintu maaf lahir & batin.",
    hiburan: "Tausiyah & Doa Safar Bersama",
    ayat: "Semoga Allah menganugerahkan keselamatan dalam perjalanan, kemudahan beribadah, dan predikat haji/umrah yang mabrur.",
    footer_text: "Atas kehadiran, maaf lahir batin, dan doa keselamatan Anda kami haturkan terima kasih.",
    timeline: [
      { time: "09.30", title: "Pembukaan & Sambutan Keluarga", desc: "Ucapan pamitan dan permohonan maaf lahir batin." },
      { time: "10.15", title: "Tausiyah & Doa Keselamatan Safar", desc: "Doa bersama memohon kelancaran ibadah di Tanah Suci." },
      { time: "11.30", title: "Ramah Tamah & Bersalaman", desc: "Silaturahmi dan santap siang bersama tamu undangan." },
    ],
  },
  {
    id: "bulanan",
    label: "4 / 7 Bulanan Kehamilan",
    judul_sampul: "TASYAKURAN 7 BULANAN",
    label_acara: "Tasyakuran Kehamilan :",
    kata_pembuka:
      "Dengan memanjatkan puji syukur atas amanah mulia dari Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk turut mendoakan keselamatan ibu dan buah hati dalam kandungan:",
    catatan_syukuran: "Memasuki usia kehamilan 7 bulan · Mohon doa kelancaran hingga persalinan tiba.",
    hiburan: "Pengajian & Pembacaan Surat Yusuf / Maryam",
    ayat: "Ya Tuhanku, anugerahkanlah kepada kami keturunan yang sehat, sempurna, dan menyejukkan pandangan mata. (QS. Al-Furqan: 74)",
    footer_text: "Terima kasih atas kehadiran dan doa tulus untuk keselamatan ibu dan calon buah hati.",
    timeline: [
      { time: "09.00", title: "Pembukaan & Tilawah Al-Qur'an", desc: "Pembacaan surat pilihan & doa keselamatan kandungan." },
      { time: "10.15", title: "Doa Bersama & Sungkeman", desc: "Memohon restu orang tua dan kelancaran persalinan." },
      { time: "11.15", title: "Ramah Tamah & Hantaran", desc: "Santap bersama keluarga besar dan kerabat." },
    ],
  },
  {
    id: "umum",
    label: "Syukuran Umum / Kelulusan",
    judul_sampul: "UNDANGAN SYUKURAN",
    label_acara: "Tasyakuran :",
    kata_pembuka:
      "Dengan memanjatkan puji syukur kehadirat Allah SWT atas segala limpahan nikmat dan karunia-Nya, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara syukuran kami:",
    catatan_syukuran: "",
    hiburan: "Tausiyah & Ramah Tamah",
    ayat: "Sesungguhnya jika kamu bersyukur, pasti Kami akan menambah (nikmat) kepadamu. (QS. Ibrahim: 7)",
    footer_text: "Merupakan kehormatan dan kebahagiaan bagi kami atas kehadiran dan doa restu Anda.",
    timeline: [
      { time: "10.00", title: "Pembukaan & Doa Syukur", desc: "Penyambutan tamu & pembacaan doa syukur bersama." },
      { time: "10.45", title: "Sambutan & Tausiyah", desc: "Ucapan syukur tuan rumah & doa penutup." },
      { time: "11.30", title: "Ramah Tamah", desc: "Santap bersama keluarga, kerabat, dan sahabat." },
    ],
  },
];
