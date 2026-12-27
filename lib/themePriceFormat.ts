import type { CategoryId } from "@/themes/types";

export const DEFAULT_INACTIVE_REASON = "Sedang dalam perbaikan";
export const CUSTOM_INACTIVE_REASON_KEY = "__custom__";

export const THEME_INACTIVE_REASONS: readonly string[] = [
  "Sedang dalam perbaikan",
  "Sedang diperbarui ke desain terbaru",
  "Sedang diperbarui / ganti konsep",
  "Dalam penyesuaian fitur & animasi",
  "Sementara belum tersedia untuk pemesanan",
  "Segera hadir (Coming Soon)",
] as const;

export type ThemePriceEntry = {
  tema_id: string;
  nominal: number;
  label_prefix: string;
  price_label: string;
  is_active: boolean;
  inactive_reason: string;
  is_hidden: boolean;
  custom_name: string;
  custom_tags: string;
  preview_musik_url: string;
  preview_musik_judul: string;
  preview_musik_start: string;
  preview_musik_end: string;
  updated_at: string | null;
};

export type ThemePriceAdminItem = ThemePriceEntry & {
  name: string;
  default_name: string;
  category: CategoryId;
  tags: string;
  default_tags: string;
  bg: string;
  ink: string;
  accent: string;
  hasLiveDemo: boolean;
};

export type SerializedThemePriceMap = Record<
  string,
  {
    nominal: number;
    label_prefix: string;
    price_label: string;
    is_active: boolean;
    inactive_reason: string;
    is_hidden: boolean;
    custom_name: string;
    custom_tags: string;
    preview_musik_url: string;
  }
>;

export function normalizeCustomName(raw?: string | null): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 120);
}

export function normalizeCustomTags(raw?: string | null): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 160);
}

export function normalizePreviewMusikUrl(raw?: string | null): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 500);
}

export function normalizePreviewMusikJudul(raw?: string | null): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 160);
}

export function normalizePreviewMusikTime(raw?: string | null): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 20);
}

export function normalizeInactiveReason(raw?: string | null): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, 160);
}

export function getEffectiveInactiveReason(raw?: string | null): string {
  const clean = normalizeInactiveReason(raw);
  return clean || DEFAULT_INACTIVE_REASON;
}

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
