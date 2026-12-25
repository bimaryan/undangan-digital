import type { CategoryMeta } from "../types";

export const eventCategory: CategoryMeta = {
  id: "event",
  no: "06",
  label: "Event",
  desc: "Seminar, workshop, launching, pameran, & komunitas.",
  color: "#2C5E6B",
  sampleData: {
    slug: "demo-event",
    kategori: "event",
    nama_anak: "Creative Summit & Product Launch 2027",
    nama_orang_tua: "Panitia & Komunitas Inovasi Nusantara",
    tanggal: "2027-02-14",
    jam: "09:00:00",
    lokasi: "Main Convention Hall, Gedung Graha Cipta, Bandung",
    foto_cover: "",
    foto_acara: "",
    hiburan: "Keynote Session, Panel Diskusi & Live Showcase",
    ayat: "Menghadirkan ruang kolaborasi, inspirasi, dan jejaring bermakna bagi seluruh peserta dan mitra acara.",
    orang_berbahagia: [
      { nama: "Arif Budiman", keterangan: "Event Director" },
      { nama: "Nadia Permata", keterangan: "Program & Speaker Lead" },
      { nama: "Fajar Pratama", keterangan: "Koordinator Operasional" },
      { nama: "Sinta Wulandari", keterangan: "Partnership & Registrasi" },
    ],
    data_json: {
      judul_sampul: "EVENT INVITATION",
      tanggal_sampul: "Minggu, 14 Februari 2027",
      label_acara: "Special Event :",
      tempat_singkat: "Bandung, Februari 2027",
      hari_acara: "Minggu",
      tanggal_acara: "14 Februari 2027",
      jam_acara: "Pkl. 09.00 – 16.00 WIB",
      sekeluarga: "Panitia Penyelenggara",
      footer_text: "Kami menantikan kehadiran dan partisipasi Anda dalam acara ini",
    },
  },
};
