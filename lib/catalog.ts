import {
  CATEGORIES as THEME_CATEGORIES,
  THEME_LIST,
  getCategoryById as getThemeCategoryById,
  getThemePreviewPath,
} from "@/themes";
import type { CategoryId, CategoryMeta, ThemeManifest } from "@/themes/types";

export { getThemePreviewPath };

export type { CategoryId };
export type CategoryItem = Pick<CategoryMeta, "id" | "no" | "label" | "desc" | "color">;
export type ThemeItem = ThemeManifest;

export type PlatformFeature = {
  no: string;
  title: string;
  desc: string;
};

export type OrderStep = {
  no: string;
  title: string;
  desc: string;
};

export const CATEGORIES: CategoryItem[] = THEME_CATEGORIES.map(
  ({ id, no, label, desc, color }) => ({ id, no, label, desc, color })
);

export const THEMES: ThemeItem[] = THEME_LIST;

export const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    no: "01",
    title: "Nama tamu otomatis",
    desc: "Setiap tamu disapa langsung dengan namanya melalui tautan khusus yang siap dibagikan lewat WhatsApp.",
  },
  {
    no: "02",
    title: "Hitung mundur acara",
    desc: "Penanda hari, jam, dan menit otomatis menuju waktu pelaksanaan acara Anda.",
  },
  {
    no: "03",
    title: "Peta dan kalender",
    desc: "Tamu dapat membuka lokasi Google Maps dan menyimpan pengingat jadwal dengan satu ketukan.",
  },
  {
    no: "04",
    title: "Konfirmasi dan ucapan",
    desc: "Tamu menyatakan hadir atau berhalangan, lengkap dengan do'a restu yang tercatat rapi.",
  },
  {
    no: "05",
    title: "Amplop digital",
    desc: "Pilihan rekening bank dan e-wallet dengan tombol salin nomor serta konfirmasi transfer.",
  },
  {
    no: "06",
    title: "Halaman khusus pemilik acara",
    desc: "Tambahkan daftar tamu kapan saja, pantau status RSVP, dan bagikan tautan undangan dari satu panel khusus.",
  },
];

export const ORDER_STEPS: OrderStep[] = [
  {
    no: "01",
    title: "Pilih tema & kirim pesanan",
    desc: "Telusuri katalog berdasarkan kategori, lihat pratinjau, lalu tekan Pesan untuk mengirim detail acara Anda.",
  },
  {
    no: "02",
    title: "Konfirmasi oleh admin",
    desc: "Admin mengonfirmasi pesanan, menyiapkan undangan sesuai tema pilihan, dan menerbitkan tautan akses khusus Anda.",
  },
  {
    no: "03",
    title: "Kelola tamu & bagikan link",
    desc: "Buka halaman khusus pemilik acara untuk menambahkan daftar tamu dan membagikan tautan undangan ke WhatsApp.",
  },
];

export function getCategoryById(id: CategoryId): CategoryItem {
  const { no, label, desc, color } = getThemeCategoryById(id);
  return { id, no, label, desc, color };
}
