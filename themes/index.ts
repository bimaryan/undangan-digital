import type { CategoryId, ThemeManifest } from "./types";
import { CATEGORIES, getCategoryById } from "./categories";
import { khitananThemes } from "./registry/khitanan";
import { pernikahanThemes } from "./registry/pernikahan";
import { ulangtahunThemes } from "./registry/ulangtahun";
import { syukuranThemes } from "./registry/syukuran";
import { reuniThemes } from "./registry/reuni";
import { eventThemes } from "./registry/event";

export { CATEGORIES, getCategoryById };
export type * from "./types";

export const DEFAULT_THEME_ID = "biru-lavender";

const CATEGORY_URL_SLUGS: Record<CategoryId, string> = {
  pernikahan: "pernikahan",
  khitanan: "khitanan",
  ulangtahun: "ulang-tahun",
  syukuran: "syukuran",
  reuni: "reuni",
  event: "event",
};

const SLUG_TO_CATEGORY_ID: Record<string, CategoryId> = {
  pernikahan: "pernikahan",
  khitanan: "khitanan",
  aqiqah: "syukuran",
  "ulang-tahun": "ulangtahun",
  ulangtahun: "ulangtahun",
  syukuran: "syukuran",
  reuni: "reuni",
  "reuni-kantor": "reuni",
  event: "event",
};

/**
 * Daftar seluruh tema dari 6 kategori.
 * Tambahkan tema baru pada folder `themes/registry/<kategori>/` agar otomatis
 * tampil di katalog Home Page, pratinjau `/<kategori>/<tema>`, dan pilihan tema admin.
 */
export const THEME_LIST: ThemeManifest[] = [
  ...khitananThemes,
  ...pernikahanThemes,
  ...ulangtahunThemes,
  ...syukuranThemes,
  ...reuniThemes,
  ...eventThemes,
];

export function getCategoryUrlSlug(category: CategoryId): string {
  return CATEGORY_URL_SLUGS[category] ?? category;
}

export function resolveCategoryIdFromSlug(slug: string): CategoryId | null {
  return SLUG_TO_CATEGORY_ID[slug.toLowerCase().trim()] ?? null;
}

export function getThemePreviewPath(theme: Pick<ThemeManifest, "id" | "category">): string {
  return `/${getCategoryUrlSlug(theme.category)}/${theme.id}`;
}

export function getThemeById(themeId?: string | null): ThemeManifest | undefined {
  if (!themeId) return undefined;
  return THEME_LIST.find((theme) => theme.id === themeId);
}

export function getThemeByRoute(categorySlug: string, themeSlug: string): ThemeManifest | undefined {
  const categoryId = resolveCategoryIdFromSlug(categorySlug);
  if (!categoryId) return undefined;
  return THEME_LIST.find(
    (theme) => theme.category === categoryId && theme.id === themeSlug.toLowerCase().trim()
  );
}

export function getThemesByCategory(category: CategoryId): ThemeManifest[] {
  return THEME_LIST.filter((theme) => theme.category === category);
}
