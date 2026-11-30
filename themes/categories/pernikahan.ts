import type { CategoryMeta } from "../types";

export const pernikahanCategory: CategoryMeta = {
  id: "pernikahan",
  no: "01",
  label: "Pernikahan",
  desc: "Akad, resepsi, dan walimah.",
  color: "#A44B5C",
  sampleData: {
    slug: "demo-pernikahan",
    kategori: "pernikahan",
    nama_anak: "Raka & Nadia",
    nama_orang_tua: "Keluarga Bpk. Hendra & Bpk. Suryadi",
    tanggal: "2026-12-12",
    jam: "09:00:00",
    lokasi: "Gedung Graha Kencana, Jl. Soekarno Hatta No. 18, Bandung",
    foto_cover: "",
    foto_acara: "",
    maps_url: "https://maps.google.com/?q=Bandung",
    hiburan: "Akustik & Rampak Gendang",
    ayat: "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu agar kamu cenderung dan merasa tenteram kepadanya.",
    orang_berbahagia: [
      { nama: "Bpk. Hendra & Ibu Ratna", keterangan: "Orang Tua Mempelai Pria\n(Bandung)" },
      { nama: "Bpk. Suryadi & Ibu Lestari", keterangan: "Orang Tua Mempelai Wanita\n(Cirebon)" },
    ],
    turut_mengundang: ["Keluarga Besar Bani Hendra", "Keluarga Besar Bani Suryadi"],
    data_json: {
      judul_sampul: "THE WEDDING OF",
      tanggal_sampul: "Sabtu, 12 Desember 2026",
      label_acara: "Walimatul Ursy :",
      tempat_singkat: "Bandung, Desember 2026",
      hari_acara: "Sabtu",
      tanggal_acara: "12 Desember 2026",
      jam_acara: "Akad 09.00 · Resepsi 11.00 WIB",
      sekeluarga: "Kami yang Berbahagia",
      footer_text: "Terima kasih atas do'a restu Bapak/Ibu/Saudara/i",
    },
  },
};
