export type FeaturedThemeMode = "manual" | "auto_orders" | "auto_popular";

export const DEFAULT_FEATURED_MODE: FeaturedThemeMode = "manual";
export const DEFAULT_FEATURED_THEME_ID = "biru-lavender";
export const ORDER_POPULARITY_WEIGHT = 5;

export type FeaturedModeOption = {
  id: FeaturedThemeMode;
  label: string;
  shortLabel: string;
  description: string;
  heroBadge: string;
};

export const FEATURED_MODE_OPTIONS: readonly FeaturedModeOption[] = [
  {
    id: "manual",
    label: "Pilihan Admin (Manual)",
    shortLabel: "Manual Admin",
    description:
      "Admin menentukan langsung tema yang tampil di Hero beranda. Cocok untuk promosi tema baru atau musiman.",
    heroBadge: "Tema Unggulan",
  },
  {
    id: "auto_orders",
    label: "Otomatis · Paling Banyak Dibeli",
    shortLabel: "Terbanyak Dibeli",
    description:
      "Menampilkan tema aktif dengan jumlah pesanan terbanyak secara otomatis (fallback ke pilihan admin jika belum ada pesanan).",
    heroBadge: "Tema Terlaris",
  },
  {
    id: "auto_popular",
    label: "Otomatis · Skor Populer (Beli + Pratinjau)",
    shortLabel: "Skor Populer",
    description:
      "Menggabungkan jumlah pembelian (bobot ×5) dan kunjungan halaman pratinjau untuk menonjolkan tema paling diminati.",
    heroBadge: "Paling Diminati",
  },
] as const;

export type ThemeMetricEntry = {
  ordersCount: number;
  previewViews: number;
  popularityScore: number;
};

export type ThemeMetricsMap = Record<string, ThemeMetricEntry>;

export type ResolvedFeaturedTheme = {
  themeId: string;
  mode: FeaturedThemeMode;
  manualThemeId: string;
  badgeLabel: string;
  usedFallback: boolean;
  ordersCount: number;
  previewViews: number;
  popularityScore: number;
};

export function normalizeFeaturedMode(raw?: string | null): FeaturedThemeMode {
  if (raw === "auto_orders" || raw === "auto_popular" || raw === "manual") {
    return raw;
  }
  return DEFAULT_FEATURED_MODE;
}

export function getFeaturedModeOption(mode: FeaturedThemeMode): FeaturedModeOption {
  return (
    FEATURED_MODE_OPTIONS.find((item) => item.id === mode) ?? FEATURED_MODE_OPTIONS[0]
  );
}
