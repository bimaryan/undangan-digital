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
  aqiqah: {
    mainNameLabel: "Nama Lengkap Bayi",
    mainNamePlaceholder: "Contoh: Aisyah Humaira",
    mainNameHint: "Tampil utama di sampul depan dan kartu doa kelahiran.",
    labelAcaraDefault: "Tasyakuran Aqiqah :",
    labelAcaraPlaceholder: "Tasyakuran Aqiqah :",
    judulSampulDefault: "TASYAKURAN AQIQAH",
    judulSampulPlaceholder: "TASYAKURAN AQIQAH",
    tanggalSampulPlaceholder: "Sabtu, 05 Desember 2026",
    parentLabel: "Nama Orang Tua Bayi",
    parentPlaceholder: "Bpk. Dimas & Ibu Aulia",
    parentHint: "Tampil di bagian penutup salam undangan aqiqah.",
    sekeluargaDefault: "Sekeluarga",
    sekeluargaPlaceholder: "Sekeluarga",
    footerDefault: "Terima kasih atas doa terbaik untuk buah hati kami.",
    hariPlaceholder: "Sabtu",
    tanggalAcaraPlaceholder: "05 Desember 2026",
    jamAcaraPlaceholder: "Pkl. 09.00 WIB s/d Selesai",
    hiburanPlaceholder: "Marhaban / Pembacaan Maulid",
    tempatSingkatPlaceholder: "Indramayu, Desember 2026",
    lokasiPlaceholder: "Perum Bumi Asri Blok C4 No. 8",
    dresscodePlaceholder: "Putih, Biru Teduh, atau Pastel Lembut",
    hostNamePlaceholder: "Bpk. Dimas & Ibu Aulia",
    hostDescLabel: "Keterangan",
    hostDescPlaceholder: "Orang Tua dari Aisyah Humaira",
    alamatKeluargaPlaceholder: "Perum Bumi Asri Blok C4 No. 8",
    ayatLabel: "Doa Kelahiran / Kutipan",
    ayatPlaceholder: "Semoga menjadi anak yang sholeh/sholehah, berbakti kepada orang tua...",
    defaultRundown: [
      { time: "09.00", title: "Pembukaan & Doa", desc: "Pembacaan doa syukur & shalawat." },
      { time: "10.00", title: "Cukur Rambut Bayi", desc: "Prosesi pemotongan rambut bersama sesepuh." },
      { time: "11.00", title: "Ramah Tamah", desc: "Santap bersama & pembagian bingkisan." },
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
    mainNameLabel: "Nama Tuan Rumah / Acara Syukuran",
    mainNamePlaceholder: "Contoh: Keluarga Bpk. H. Ridwan",
    mainNameHint: "Tampil utama di bagian atas undangan syukuran.",
    labelAcaraDefault: "Tasyakuran :",
    labelAcaraPlaceholder: "Tasyakuran Menempati Rumah Baru :",
    judulSampulDefault: "UNDANGAN SYUKURAN",
    judulSampulPlaceholder: "UNDANGAN SYUKURAN",
    tanggalSampulPlaceholder: "Minggu, 27 Desember 2026",
    parentLabel: "Nama Keluarga Tuan Rumah",
    parentPlaceholder: "Bpk. H. Ridwan & Ibu Hj. Aminah",
    parentHint: "Tampil di bagian penutup salam undangan.",
    sekeluargaDefault: "Sekeluarga",
    sekeluargaPlaceholder: "Sekeluarga",
    footerDefault: "Atas kehadiran dan doa Bapak/Ibu/Saudara/i kami ucapkan terima kasih.",
    hariPlaceholder: "Minggu",
    tanggalAcaraPlaceholder: "27 Desember 2026",
    jamAcaraPlaceholder: "Pkl. 10.00 WIB s/d Selesai",
    hiburanPlaceholder: "Hadroh / Pengajian",
    tempatSingkatPlaceholder: "Indramayu, Desember 2026",
    lokasiPlaceholder: "Kediaman Baru Jl. Merdeka No. 28",
    dresscodePlaceholder: "Busana Muslim Rapi / Nuansa Putih & Emas",
    hostNamePlaceholder: "Bpk. H. Ridwan & Ibu Hj. Aminah",
    hostDescLabel: "Keterangan",
    hostDescPlaceholder: "Tuan Rumah",
    alamatKeluargaPlaceholder: "Jl. Merdeka No. 28",
    ayatLabel: "Ayat / Doa Rasa Syukur",
    ayatPlaceholder: "Sesungguhnya jika kamu bersyukur, pasti Kami akan menambah nikmat kepadamu...",
    defaultRundown: [
      { time: "10.00", title: "Pembukaan & Tahlil", desc: "Doa bersama & rasa syukur." },
      { time: "11.00", title: "Tausiyah Singkat", desc: "Pesan kebaikan & doa penutup." },
      { time: "11.45", title: "Ramah Tamah", desc: "Santap siang bersama tamu undangan." },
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
};

export function getCategoryEditorMeta(category?: string | null): CategoryEditorMeta {
  if (category && category in META_BY_CATEGORY) {
    return META_BY_CATEGORY[category as CategoryId];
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
