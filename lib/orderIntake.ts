import type { CategoryId } from "@/themes/types";
import type { FeatureId } from "./orderPresets";

export type IntakeStatus = "empty" | "draft" | "submitted";

export type IntakeRundownRow = {
  jam: string;
  judul: string;
  keterangan: string;
};

export type IntakeLineupRow = {
  nama: string;
  peran: string;
  sesi: string;
};

export type IntakeLoveStoryRow = {
  tahun: string;
  judul: string;
  cerita: string;
};

export type IntakeAccountRow = {
  bank: string;
  nomor: string;
  atas_nama: string;
};

export type IntakePhotoItem = {
  url: string;
  caption: string;
};

export type OrderIntakeData = {
  // Core acara & lokasi (detail_acara + lokasi_maps)
  judul_acara: string;
  hari_acara: string;
  tanggal_acara: string;
  jam_acara: string;
  nama_tempat: string;
  alamat_lengkap: string;
  maps_url: string;

  // Pernikahan: profil_mempelai & akad_resepsi
  mempelai_pria: string;
  ortu_pria: string;
  mempelai_wanita: string;
  ortu_wanita: string;
  akad_jam: string;
  akad_lokasi: string;
  resepsi_jam: string;
  resepsi_lokasi: string;

  // Profil utama (non-pernikahan / umum)
  nama_utama: string;
  nama_orang_tua: string;
  kata_pembuka: string;

  // Fitur opsional dinamis
  rundown: IntakeRundownRow[];
  hiburan_info: string;
  event_lineup: IntakeLineupRow[];
  dresscode_note: string;
  love_story: IntakeLoveStoryRow[];
  turut_mengundang: string;
  kepanitiaan: string;
  rekening: IntakeAccountRow[];
  alamat_kado: string;
  musik_judul: string;
  musik_url: string;
  musik_start: string;
  galeri_drive_url: string;
  galeri_catatan: string;
  galeri_foto: IntakePhotoItem[];

  // Tambahan khusus kategori Event / Syukuran
  event_access: string;
  event_cta_url: string;
  event_contact_name: string;
  event_contact_wa: string;
  catatan_syukuran: string;

  // Catatan umum untuk admin
  catatan_tambahan: string;
};

export function createEmptyIntakeData(seed?: {
  judul_acara?: string | null;
  tanggal_acara?: string | null;
  nama_pemesan?: string | null;
}): OrderIntakeData {
  return {
    judul_acara: (seed?.judul_acara || "").trim(),
    hari_acara: "",
    tanggal_acara: (seed?.tanggal_acara || "").trim(),
    jam_acara: "",
    nama_tempat: "",
    alamat_lengkap: "",
    maps_url: "",

    mempelai_pria: "",
    ortu_pria: "",
    mempelai_wanita: "",
    ortu_wanita: "",
    akad_jam: "",
    akad_lokasi: "",
    resepsi_jam: "",
    resepsi_lokasi: "",

    nama_utama: (seed?.judul_acara || "").trim(),
    nama_orang_tua: (seed?.nama_pemesan || "").trim(),
    kata_pembuka: "",

    rundown: [],
    hiburan_info: "",
    event_lineup: [],
    dresscode_note: "",
    love_story: [],
    turut_mengundang: "",
    kepanitiaan: "",
    rekening: [],
    alamat_kado: "",
    musik_judul: "",
    musik_url: "",
    musik_start: "",
    galeri_drive_url: "",
    galeri_catatan: "",
    galeri_foto: [],

    event_access: "",
    event_cta_url: "",
    event_contact_name: "",
    event_contact_wa: "",
    catatan_syukuran: "",

    catatan_tambahan: "",
  };
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

function cleanSafeUrl(val: unknown, maxLen = 500): string {
  const s = cleanStr(val, maxLen);
  if (!s) return "";
  if (s.startsWith("/api/media/") || /^https?:\/\//i.test(s)) {
    return s;
  }
  return s;
}

export function sanitizeOrderIntakeData(raw: unknown): OrderIntakeData {
  const rec = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const rundown: IntakeRundownRow[] = Array.isArray(rec.rundown)
    ? rec.rundown
        .slice(0, 20)
        .map((row) => {
          const r = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
          return {
            jam: cleanStr(r.jam, 40),
            judul: cleanStr(r.judul, 120),
            keterangan: cleanStr(r.keterangan, 240),
          };
        })
        .filter((r) => r.jam || r.judul || r.keterangan)
    : [];

  const event_lineup: IntakeLineupRow[] = Array.isArray(rec.event_lineup)
    ? rec.event_lineup
        .slice(0, 16)
        .map((row) => {
          const r = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
          return {
            nama: cleanStr(r.nama, 120),
            peran: cleanStr(r.peran, 120),
            sesi: cleanStr(r.sesi, 120),
          };
        })
        .filter((r) => r.nama || r.peran || r.sesi)
    : [];

  const love_story: IntakeLoveStoryRow[] = Array.isArray(rec.love_story)
    ? rec.love_story
        .slice(0, 10)
        .map((row) => {
          const r = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
          return {
            tahun: cleanStr(r.tahun, 40),
            judul: cleanStr(r.judul, 120),
            cerita: cleanStr(r.cerita, 500),
          };
        })
        .filter((r) => r.tahun || r.judul || r.cerita)
    : [];

  const rekening: IntakeAccountRow[] = Array.isArray(rec.rekening)
    ? rec.rekening
        .slice(0, 6)
        .map((row) => {
          const r = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
          return {
            bank: cleanStr(r.bank, 60),
            nomor: cleanStr(r.nomor, 60),
            atas_nama: cleanStr(r.atas_nama, 120),
          };
        })
        .filter((r) => r.bank || r.nomor || r.atas_nama)
    : [];

  const galeri_foto: IntakePhotoItem[] = Array.isArray(rec.galeri_foto)
    ? rec.galeri_foto
        .slice(0, 12)
        .map((row) => {
          const r = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
          return {
            url: cleanSafeUrl(r.url, 300),
            caption: cleanStr(r.caption, 140),
          };
        })
        .filter((r) => r.url)
    : [];

  return {
    judul_acara: cleanStr(rec.judul_acara, 160),
    hari_acara: cleanStr(rec.hari_acara, 60),
    tanggal_acara: cleanStr(rec.tanggal_acara, 40),
    jam_acara: cleanStr(rec.jam_acara, 80),
    nama_tempat: cleanStr(rec.nama_tempat, 160),
    alamat_lengkap: cleanStr(rec.alamat_lengkap, 400),
    maps_url: cleanStr(rec.maps_url, 500),

    mempelai_pria: cleanStr(rec.mempelai_pria, 140),
    ortu_pria: cleanStr(rec.ortu_pria, 200),
    mempelai_wanita: cleanStr(rec.mempelai_wanita, 140),
    ortu_wanita: cleanStr(rec.ortu_wanita, 200),
    akad_jam: cleanStr(rec.akad_jam, 80),
    akad_lokasi: cleanStr(rec.akad_lokasi, 240),
    resepsi_jam: cleanStr(rec.resepsi_jam, 80),
    resepsi_lokasi: cleanStr(rec.resepsi_lokasi, 240),

    nama_utama: cleanStr(rec.nama_utama, 160),
    nama_orang_tua: cleanStr(rec.nama_orang_tua, 220),
    kata_pembuka: cleanStr(rec.kata_pembuka, 800),

    rundown,
    hiburan_info: cleanStr(rec.hiburan_info, 400),
    event_lineup,
    dresscode_note: cleanStr(rec.dresscode_note, 260),
    love_story,
    turut_mengundang: cleanStr(rec.turut_mengundang, 1000),
    kepanitiaan: cleanStr(rec.kepanitiaan, 1000),
    rekening,
    alamat_kado: cleanStr(rec.alamat_kado, 360),
    musik_judul: cleanStr(rec.musik_judul, 160),
    musik_url: cleanStr(rec.musik_url, 500),
    musik_start: cleanStr(rec.musik_start, 20),
    galeri_drive_url: cleanStr(rec.galeri_drive_url, 500),
    galeri_catatan: cleanStr(rec.galeri_catatan, 400),
    galeri_foto,

    event_access: cleanStr(rec.event_access, 200),
    event_cta_url: cleanStr(rec.event_cta_url, 500),
    event_contact_name: cleanStr(rec.event_contact_name, 120),
    event_contact_wa: cleanStr(rec.event_contact_wa, 40),
    catatan_syukuran: cleanStr(rec.catatan_syukuran, 500),

    catatan_tambahan: cleanStr(rec.catatan_tambahan, 1200),
  };
}

export function normalizeIntakeStatus(raw?: string | null): IntakeStatus {
  if (raw === "submitted" || raw === "draft") return raw;
  return "empty";
}

export function hasAnyIntakeContent(data?: Partial<OrderIntakeData> | null): boolean {
  if (!data) return false;
  for (const val of Object.values(data)) {
    if (typeof val === "string" && val.trim().length > 0) return true;
    if (Array.isArray(val) && val.length > 0) return true;
  }
  return false;
}

export function buildIntakePath(kodePesanan: string, token?: string | null): string {
  const base = `/lengkapi/${encodeURIComponent(kodePesanan)}`;
  return token ? `${base}?token=${encodeURIComponent(token)}` : base;
}

export function formatIntakeSummaryAsText(input: {
  kode_pesanan: string;
  nama_tema: string;
  kategori: CategoryId;
  nama_pemesan: string;
  fitur: FeatureId[];
  data: OrderIntakeData;
}): string {
  const { data } = input;
  const lines: string[] = [
    `=== DATA ACUAN UNDANGAN (${input.kode_pesanan}) ===`,
    `Pemesan: ${input.nama_pemesan} | Tema: ${input.nama_tema} (${input.kategori})`,
    "",
  ];

  const push = (label: string, val?: string) => {
    if (val && val.trim()) lines.push(`${label}: ${val.trim()}`);
  };

  push("Judul / Nama Acara", data.judul_acara);
  push("Hari", data.hari_acara);
  push("Tanggal", data.tanggal_acara);
  push("Jam Acara", data.jam_acara);
  push("Nama Tempat", data.nama_tempat);
  push("Alamat Lengkap", data.alamat_lengkap);
  push("Link Google Maps", data.maps_url);

  if (data.mempelai_pria || data.mempelai_wanita) {
    lines.push("");
    lines.push("[Profil Mempelai]");
    push("Mempelai Pria", data.mempelai_pria);
    push("Orang Tua Pria", data.ortu_pria);
    push("Mempelai Wanita", data.mempelai_wanita);
    push("Orang Tua Wanita", data.ortu_wanita);
  }
  if (data.akad_jam || data.akad_lokasi || data.resepsi_jam || data.resepsi_lokasi) {
    lines.push("");
    lines.push("[Akad & Resepsi]");
    push("Jam Akad", data.akad_jam);
    push("Lokasi Akad", data.akad_lokasi);
    push("Jam Resepsi", data.resepsi_jam);
    push("Lokasi Resepsi", data.resepsi_lokasi);
  }
  if (data.nama_utama || data.nama_orang_tua || data.kata_pembuka) {
    lines.push("");
    lines.push("[Profil Utama & Sambutan]");
    push("Nama Utama", data.nama_utama);
    push("Orang Tua / Penyelenggara", data.nama_orang_tua);
    push("Kata Pembuka / Doa", data.kata_pembuka);
  }
  if (data.rundown.length > 0) {
    lines.push("");
    lines.push("[Rundown Acara]");
    for (const r of data.rundown) {
      lines.push(`- ${r.jam || "-"} | ${r.judul}${r.keterangan ? ` (${r.keterangan})` : ""}`);
    }
  }
  if (data.event_lineup.length > 0 || data.hiburan_info) {
    lines.push("");
    lines.push("[Hiburan / Pengisi Acara]");
    push("Info Hiburan", data.hiburan_info);
    for (const item of data.event_lineup) {
      lines.push(`- ${item.nama} (${item.peran}${item.sesi ? ` · ${item.sesi}` : ""})`);
    }
  }
  if (data.dresscode_note) {
    lines.push("");
    push("Dresscode", data.dresscode_note);
  }
  if (data.love_story.length > 0) {
    lines.push("");
    lines.push("[Kisah Cinta]");
    for (const item of data.love_story) {
      lines.push(`- ${item.tahun || "-"} · ${item.judul}: ${item.cerita}`);
    }
  }
  if (data.turut_mengundang) {
    lines.push("");
    lines.push("[Turut Mengundang]");
    lines.push(data.turut_mengundang);
  }
  if (data.kepanitiaan) {
    lines.push("");
    lines.push("[Susunan Kepanitiaan]");
    lines.push(data.kepanitiaan);
  }
  if (data.rekening.length > 0 || data.alamat_kado) {
    lines.push("");
    lines.push("[Amplop Digital & Kado]");
    for (const r of data.rekening) {
      lines.push(`- ${r.bank}: ${r.nomor} a.n. ${r.atas_nama}`);
    }
    push("Alamat Kado Fisik", data.alamat_kado);
  }
  if (data.musik_judul || data.musik_url) {
    lines.push("");
    lines.push("[Musik Latar]");
    push("Judul Lagu", data.musik_judul);
    push("Link Musik", data.musik_url);
    push("Mulai Menit", data.musik_start);
  }
  if (data.galeri_foto.length > 0 || data.galeri_drive_url || data.galeri_catatan) {
    lines.push("");
    lines.push("[Galeri Foto]");
    push("Link Drive / Cloud", data.galeri_drive_url);
    push("Catatan Foto", data.galeri_catatan);
    if (data.galeri_foto.length > 0) {
      lines.push(`Foto Diunggah (${data.galeri_foto.length}):`);
      for (const f of data.galeri_foto) {
        lines.push(`- ${f.url}${f.caption ? ` (${f.caption})` : ""}`);
      }
    }
  }
  if (
    data.event_access ||
    data.event_cta_url ||
    data.event_contact_name ||
    data.event_contact_wa ||
    data.catatan_syukuran
  ) {
    lines.push("");
    lines.push("[Info Tambahan Kategori]");
    push("Akses / Open Gate", data.event_access);
    push("Link Registrasi / Tiket", data.event_cta_url);
    push("Narahubung", data.event_contact_name);
    push("WA Narahubung", data.event_contact_wa);
    push("Catatan Syukuran", data.catatan_syukuran);
  }
  if (data.catatan_tambahan) {
    lines.push("");
    lines.push("[Catatan Tambahan Pembeli]");
    lines.push(data.catatan_tambahan);
  }

  return lines.join("\n").trim();
}
