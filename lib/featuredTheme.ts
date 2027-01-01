import pool from "./db";
import { THEME_LIST, getThemeById } from "@/themes";
import { ensureSiteSettingsSchema } from "./siteSettings";
import { ensureThemePricesSchema } from "./themePrices";
import {
  DEFAULT_FEATURED_MODE,
  DEFAULT_FEATURED_THEME_ID,
  ORDER_POPULARITY_WEIGHT,
  getFeaturedModeOption,
  normalizeFeaturedMode,
  type FeaturedThemeMode,
  type ResolvedFeaturedTheme,
  type ThemeMetricsMap,
} from "./featuredThemeFormat";

export {
  DEFAULT_FEATURED_MODE,
  DEFAULT_FEATURED_THEME_ID,
  ORDER_POPULARITY_WEIGHT,
  getFeaturedModeOption,
  normalizeFeaturedMode,
  type FeaturedThemeMode,
  type ResolvedFeaturedTheme,
  type ThemeMetricsMap,
};

let featuredSchemaReady: Promise<void> | undefined;

export function ensureFeaturedThemeSchema(): Promise<void> {
  if (!featuredSchemaReady) {
    featuredSchemaReady = (async () => {
      await Promise.all([ensureSiteSettingsSchema(), ensureThemePricesSchema()]);

      await pool.query(`
        ALTER TABLE site_settings
          ADD COLUMN IF NOT EXISTS featured_mode VARCHAR(30) NOT NULL DEFAULT 'manual',
          ADD COLUMN IF NOT EXISTS featured_theme_id VARCHAR(100) NOT NULL DEFAULT 'biru-lavender'
      `);

      await pool.query(`
        ALTER TABLE harga_tema
          ADD COLUMN IF NOT EXISTS preview_views INTEGER NOT NULL DEFAULT 0
      `);
    })().catch((err) => {
      featuredSchemaReady = undefined;
      throw err;
    });
  }
  return featuredSchemaReady;
}

/**
 * Mencatat 1 kunjungan pratinjau tema secara ringan (non-blocking).
 * Tidak pernah melempar error agar halaman pratinjau selalu terbuka mulus.
 */
export async function incrementThemePreviewView(temaId?: string | null): Promise<void> {
  const resolved = getThemeById(temaId);
  if (!resolved) return;

  try {
    await ensureFeaturedThemeSchema();
    await pool.query(
      `UPDATE harga_tema
       SET preview_views = COALESCE(preview_views, 0) + 1
       WHERE tema_id = $1`,
      [resolved.id]
    );
  } catch (err) {
    console.error("Failed to increment theme preview view:", err);
  }
}

type RawFeaturedConfigRow = {
  featured_mode: string | null;
  featured_theme_id: string | null;
};

type RawThemeActivityRow = {
  tema_id: string;
  is_active: boolean | null;
  is_hidden: boolean | null;
  is_custom_request: boolean | null;
  preview_views: number | null;
};

type RawOrderCountRow = {
  tema_id: string | null;
  orders_count: number;
};

export type FeaturedThemeBundle = {
  featured: ResolvedFeaturedTheme;
  metrics: ThemeMetricsMap;
};

function buildDefaultFallback(
  mode: FeaturedThemeMode = DEFAULT_FEATURED_MODE,
  manualThemeId: string = DEFAULT_FEATURED_THEME_ID
): FeaturedThemeBundle {
  const validManual = getThemeById(manualThemeId)?.id || THEME_LIST[0]?.id || DEFAULT_FEATURED_THEME_ID;
  const metrics: ThemeMetricsMap = {};
  for (const t of THEME_LIST) {
    metrics[t.id] = { ordersCount: 0, previewViews: 0, popularityScore: 0 };
  }
  return {
    featured: {
      themeId: validManual,
      mode,
      manualThemeId: validManual,
      badgeLabel: "Tema Unggulan",
      usedFallback: mode !== "manual",
      ordersCount: 0,
      previewViews: 0,
      popularityScore: 0,
    },
    metrics,
  };
}

export async function getFeaturedThemeBundle(): Promise<FeaturedThemeBundle> {
  try {
    await ensureFeaturedThemeSchema();

    const [configRes, priceRes, orderRes] = await Promise.all([
      pool.query<RawFeaturedConfigRow>(
        `SELECT featured_mode, featured_theme_id
         FROM site_settings
         WHERE id = 1
         LIMIT 1`
      ),
      pool.query<RawThemeActivityRow>(
        `SELECT tema_id, is_active, is_hidden, is_custom_request, COALESCE(preview_views, 0)::int AS preview_views
         FROM harga_tema`
      ),
      pool
        .query<RawOrderCountRow>(
          `SELECT LOWER(TRIM(tema_id)) AS tema_id, COUNT(*)::int AS orders_count
           FROM pesanan
           WHERE status <> 'cancelled'
             AND tema_id IS NOT NULL
             AND TRIM(tema_id) <> ''
           GROUP BY LOWER(TRIM(tema_id))`
        )
        .catch(() => ({ rows: [] as RawOrderCountRow[] })),
    ]);

    const configRow = configRes.rows[0];
    const mode = normalizeFeaturedMode(configRow?.featured_mode);
    const requestedManual = (configRow?.featured_theme_id || "").trim();
    const validManual =
      getThemeById(requestedManual)?.id || THEME_LIST[0]?.id || DEFAULT_FEATURED_THEME_ID;

    const activeMap = new Map<string, boolean>();
    const viewsMap = new Map<string, number>();
    for (const row of priceRes.rows) {
      const key = row.tema_id.toLowerCase();
      activeMap.set(
        key,
        row.is_active !== false && row.is_hidden !== true && row.is_custom_request !== true
      );
      viewsMap.set(key, Math.max(0, Number(row.preview_views) || 0));
    }

    const ordersMap = new Map<string, number>();
    for (const row of orderRes.rows) {
      const key = (row.tema_id || "").toLowerCase();
      if (!key) continue;
      ordersMap.set(key, Math.max(0, Number(row.orders_count) || 0));
    }

    const metrics: ThemeMetricsMap = {};
    for (const theme of THEME_LIST) {
      const key = theme.id.toLowerCase();
      const ordersCount = ordersMap.get(key) ?? 0;
      const previewViews = viewsMap.get(key) ?? 0;
      metrics[theme.id] = {
        ordersCount,
        previewViews,
        popularityScore: ordersCount * ORDER_POPULARITY_WEIGHT + previewViews,
      };
    }

    // Kandidat yang layak tampil di Hero: tema publik aktif & memiliki demo langsung (bukan tema request eksklusif)
    const isPublicActive = (t: (typeof THEME_LIST)[number]) => {
      const key = t.id.toLowerCase();
      if (activeMap.has(key)) return activeMap.get(key) === true;
      return !t.isCustomRequest;
    };
    const activeThemes = THEME_LIST.filter((t) => isPublicActive(t) && t.hasLiveDemo);
    const eligibleThemes =
      activeThemes.length > 0 ? activeThemes : THEME_LIST.filter((t) => isPublicActive(t));
    const poolThemes = eligibleThemes.length > 0 ? eligibleThemes : THEME_LIST;

    const manualIsEligible = poolThemes.some((t) => t.id === validManual);
    const safeManualId = manualIsEligible ? validManual : poolThemes[0].id;

    let selectedId = safeManualId;
    let usedFallback = !manualIsEligible;

    if (mode === "auto_orders") {
      const sorted = [...poolThemes].sort((a, b) => {
        const ma = metrics[a.id];
        const mb = metrics[b.id];
        if (mb.ordersCount !== ma.ordersCount) return mb.ordersCount - ma.ordersCount;
        if (mb.previewViews !== ma.previewViews) return mb.previewViews - ma.previewViews;
        if (a.id === safeManualId) return -1;
        if (b.id === safeManualId) return 1;
        return 0;
      });
      const top = sorted[0];
      if (top && metrics[top.id].ordersCount > 0) {
        selectedId = top.id;
        usedFallback = false;
      } else {
        selectedId = safeManualId;
        usedFallback = true;
      }
    } else if (mode === "auto_popular") {
      const sorted = [...poolThemes].sort((a, b) => {
        const ma = metrics[a.id];
        const mb = metrics[b.id];
        if (mb.popularityScore !== ma.popularityScore) {
          return mb.popularityScore - ma.popularityScore;
        }
        if (mb.ordersCount !== ma.ordersCount) return mb.ordersCount - ma.ordersCount;
        if (a.id === safeManualId) return -1;
        if (b.id === safeManualId) return 1;
        return 0;
      });
      const top = sorted[0];
      if (top && metrics[top.id].popularityScore > 0) {
        selectedId = top.id;
        usedFallback = false;
      } else {
        selectedId = safeManualId;
        usedFallback = true;
      }
    }

    const modeMeta = getFeaturedModeOption(mode);
    const badgeLabel =
      mode === "manual" || usedFallback ? "Tema Unggulan" : modeMeta.heroBadge;
    const selectedMetrics = metrics[selectedId] ?? {
      ordersCount: 0,
      previewViews: 0,
      popularityScore: 0,
    };

    return {
      featured: {
        themeId: selectedId,
        mode,
        manualThemeId: validManual,
        badgeLabel,
        usedFallback,
        ordersCount: selectedMetrics.ordersCount,
        previewViews: selectedMetrics.previewViews,
        popularityScore: selectedMetrics.popularityScore,
      },
      metrics,
    };
  } catch (err) {
    console.error("Failed to resolve featured theme, using default fallback:", err);
    return buildDefaultFallback();
  }
}

export async function resolveFeaturedTheme(): Promise<ResolvedFeaturedTheme> {
  const bundle = await getFeaturedThemeBundle();
  return bundle.featured;
}

export async function updateFeaturedThemeConfig(input: {
  mode: FeaturedThemeMode;
  manualThemeId: string;
}): Promise<FeaturedThemeBundle> {
  await ensureFeaturedThemeSchema();

  const nextMode = normalizeFeaturedMode(input.mode);
  const resolvedTheme = getThemeById(input.manualThemeId);
  if (!resolvedTheme) {
    throw new Error(`Tema tidak ditemukan: ${input.manualThemeId}`);
  }

  const checkRes = await pool.query<{ is_custom_request: boolean | null }>(
    `SELECT is_custom_request FROM harga_tema WHERE tema_id = $1 LIMIT 1`,
    [resolvedTheme.id]
  );
  const isCustomReq =
    checkRes.rows.length > 0
      ? checkRes.rows[0].is_custom_request === true
      : Boolean(resolvedTheme.isCustomRequest);
  if (isCustomReq) {
    throw new Error(
      `Tema "${resolvedTheme.name}" berstatus Katalog Request (Eksklusif) sehingga tidak dapat ditampilkan di Hero publik.`
    );
  }

  await pool.query(
    `UPDATE site_settings
     SET featured_mode = $1,
         featured_theme_id = $2,
         updated_at = NOW()
     WHERE id = 1`,
    [nextMode, resolvedTheme.id]
  );

  return getFeaturedThemeBundle();
}
