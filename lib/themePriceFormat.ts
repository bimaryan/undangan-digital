import type { CategoryId } from "@/themes/types";

export type ThemePriceEntry = {
  tema_id: string;
  nominal: number;
  label_prefix: string;
  price_label: string;
  updated_at: string | null;
};

export type ThemePriceAdminItem = ThemePriceEntry & {
  name: string;
  category: CategoryId;
  tags: string;
  bg: string;
  ink: string;
  accent: string;
  hasLiveDemo: boolean;
};

export type SerializedThemePriceMap = Record<
  string,
  { nominal: number; label_prefix: string; price_label: string }
>;

export const DEFAULT_FALLBACK_PRICE = 99_000;
export const MIN_THEME_PRICE = 1_000;
export const MAX_THEME_PRICE = 100_000_000;

export function parsePriceDigits(label?: string | null): number {
  if (!label) return DEFAULT_FALLBACK_PRICE;
  const digits = label.replace(/[^0-9]/g, "");
  const parsed = Number(digits);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : DEFAULT_FALLBACK_PRICE;
}

export function formatRupiahPlain(nominal: number): string {
  const safe = Number.isFinite(nominal) && nominal > 0 ? Math.round(nominal) : 0;
  return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(safe)}`;
}

export function formatThemePriceLabel(nominal: number, labelPrefix?: string | null): string {
  const prefix = (labelPrefix ?? "").trim();
  const formatted = formatRupiahPlain(nominal);
  return prefix ? `${prefix} ${formatted}` : formatted;
}
