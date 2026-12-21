import type { CategoryMeta } from "../types";

export const reuniCategory: CategoryMeta = {
  id: "reuni",
  no: "06",
  label: "Reuni & Kantor",
  desc: "Acara bersama, resmi maupun santai.",
  color: "#8A5A4A",
  sampleData: {
    slug: "demo-reuni",
    kategori: "reuni",
    nama_anak: "Reuni Perak Angkatan 2001",
    nama_orang_tua: "Panitia Reuni SMAN 1 Indramayu",
    tanggal: "2027-01-10",
    jam: "09:30:00",
    lokasi: "Ballroom Hotel Wiwi Perkasa, Indramayu",
    foto_cover: "",
    foto_acara: "",
    hiburan: "Nostalgia Band & Doorprize",
    ayat: "Merajut kembali kenangan, mempererat silaturahmi lintas masa dalam suasana hangat dan penuh keakraban.",
    orang_berbahagia: [
      { nama: "Budi Santoso, S.T.", keterangan: "Ketua Panitia" },
      { nama: "Rina Kartika", keterangan: "Sekretaris" },
      { nama: "Dwi Prasetyo", keterangan: "Bendahara" },
      { nama: "Hendra Wijaya", keterangan: "Koordinator Acara & Dokumentasi" },
    ],
    data_json: {
      judul_sampul: "UNDANGAN REUNI",
      tanggal_sampul: "Minggu, 10 Januari 2027",
      label_acara: "Silaturahmi :",
      tempat_singkat: "Indramayu, Januari 2027",
      hari_acara: "Minggu",
      tanggal_acara: "10 Januari 2027",
      jam_acara: "Pkl. 09.30 – 15.00 WIB",
      sekeluarga: "Salam hangat panitia",
      footer_text: "Kami nantikan kehadiran seluruh rekan angkatan",
    },
  },
};
