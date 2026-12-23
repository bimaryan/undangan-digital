import type { CategoryMeta } from "../types";

export const syukuranCategory: CategoryMeta = {
  id: "syukuran",
  no: "04",
  label: "Syukuran",
  desc: "Aqiqah, rumah baru, haji, dan lainnya.",
  color: "#6C5675",
  sampleData: {
    slug: "demo-syukuran",
    kategori: "syukuran",
    nama_anak: "Tasyakuran Rumah Baru",
    nama_orang_tua: "Keluarga Bpk. H. Ridwan & Ibu Hj. Aminah",
    tanggal: "2026-12-27",
    jam: "10:00:00",
    lokasi: "Cluster Harmoni Residence Blok A5, Indramayu",
    foto_cover: "",
    foto_acara: "",
    hiburan: "Tausiyah & Do'a Bersama",
    ayat: "Ya Tuhanku, tempatkanlah aku pada tempat yang diberkati, dan Engkau adalah sebaik-baik pemberi tempat.",
    orang_berbahagia: [
      { nama: "Bpk. H. Ridwan & Ibu Hj. Aminah", keterangan: "Tuan Rumah" },
    ],
    data_json: {
      judul_sampul: "UNDANGAN SYUKURAN",
      tanggal_sampul: "Minggu, 27 Desember 2026",
      label_acara: "Acara :",
      tempat_singkat: "Indramayu, Desember 2026",
      hari_acara: "Minggu",
      tanggal_acara: "27 Desember 2026",
      jam_acara: "Pkl. 10.00 WIB s/d Selesai",
      sekeluarga: "Sekeluarga",
      footer_text: "Terima kasih atas kehadiran dan do'a restu Anda",
    },
  },
};
