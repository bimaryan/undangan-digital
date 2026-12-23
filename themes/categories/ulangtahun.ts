import type { CategoryMeta } from "../types";

export const ulangtahunCategory: CategoryMeta = {
  id: "ulangtahun",
  no: "03",
  label: "Ulang Tahun",
  desc: "Dari anak-anak hingga dewasa.",
  color: "#9A7440",
  sampleData: {
    slug: "demo-ulangtahun",
    kategori: "ulangtahun",
    nama_anak: "Nayla Putri Ke-17",
    nama_orang_tua: "Keluarga Bpk. Arif & Ibu Sari",
    tanggal: "2026-12-20",
    jam: "16:00:00",
    lokasi: "Taman Senja Bistro, Jl. Cimanuk No. 45, Indramayu",
    foto_cover: "",
    foto_acara: "",
    hiburan: "Live Acoustic & Photo Booth",
    ayat: "Kehadiran dan doa terbaik dari sahabat serta keluarga adalah hadiah paling berarti di hari istimewa ini.",
    orang_berbahagia: [
      { nama: "Nayla Putri", keterangan: "Yang Berbahagia" },
      { nama: "Bpk. Arif & Ibu Sari", keterangan: "Orang Tua" },
    ],
    data_json: {
      judul_sampul: "BIRTHDAY INVITATION",
      tanggal_sampul: "Minggu, 20 Desember 2026",
      label_acara: "Sweet Seventeen :",
      tempat_singkat: "Indramayu, Desember 2026",
      hari_acara: "Minggu",
      tanggal_acara: "20 Desember 2026",
      jam_acara: "Pkl. 16.00 – 20.00 WIB",
      sekeluarga: "Dengan penuh sukacita",
      footer_text: "Sampai jumpa di hari bahagia kami",
      timeline: [
        {
          time: "15.00",
          title: "Open Gate & Photo Booth",
          desc: "Registrasi tamu & sesi foto seru bersama di photobooth.",
        },
        {
          time: "16.00",
          title: "Sambutan & Tiup Lilin",
          desc: "Doa ulang tahun, potong kue spesial, dan harapan bersama.",
        },
        {
          time: "17.00",
          title: "Games, Makan & Goodie Bag",
          desc: "Permainan seru, makan bersama, dan pembagian suvenir.",
        },
      ],
    },
  },
};
