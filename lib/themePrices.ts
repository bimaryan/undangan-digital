import pool from "./db";
import { THEME_LIST, getThemeById } from "@/themes";
import {
  DEFAULT_FALLBACK_PRICE,
  DEFAULT_INACTIVE_REASON,
  MAX_THEME_PRICE,
  MIN_THEME_PRICE,
  THEME_CATALOG_BADGE_OPTIONS,
  formatRupiahPlain,
  formatThemePriceLabel,
  getCatalogBadgeOption,
  getEffectiveInactiveReason,
  normalizeCatalogBadge,
  normalizeCustomName,
  normalizeCustomTags,
  normalizeInactiveReason,
  normalizePreviewMusikJudul,
  normalizePreviewMusikTime,
  normalizePreviewMusikUrl,
  normalizeRequestClient,
  normalizeRequestNotes,
  normalizeSortOrder,
  parsePriceDigits,
  type SerializedThemePriceMap,
  type ThemeCatalogBadge,
  type ThemePriceAdminItem,
  type ThemePriceEntry,
} from "./themePriceFormat";

export {
  DEFAULT_FALLBACK_PRICE,
  DEFAULT_INACTIVE_REASON,
  MAX_THEME_PRICE,
  MIN_THEME_PRICE,
  THEME_CATALOG_BADGE_OPTIONS,
  formatRupiahPlain,
  formatThemePriceLabel,
  getCatalogBadgeOption,
  getEffectiveInactiveReason,
  normalizeCatalogBadge,
  normalizeCustomName,
  normalizeCustomTags,
  normalizeInactiveReason,
  normalizePreviewMusikJudul,
  normalizePreviewMusikTime,
  normalizePreviewMusikUrl,
  normalizeRequestClient,
  normalizeRequestNotes,
  normalizeSortOrder,
  parsePriceDigits,
  type SerializedThemePriceMap,
  type ThemeCatalogBadge,
  type ThemePriceAdminItem,
  type ThemePriceEntry,
};

function normalizePrefix(raw?: string | null): string {
  if (typeof raw !== "string") return "Mulai";
  return raw.trim().slice(0, 40);
}

let themePricesSchemaReady: Promise<void> | undefined;

const PRICE_MAP_CACHE_TTL_MS = 30_000;
let cachedPriceMap: Map<string, ThemePriceEntry> | null = null;
let cachedPriceMapTimer: ReturnType<typeof setTimeout> | null = null;
let inFlightPriceMap: Promise<Map<string, ThemePriceEntry>> | null = null;

function setCachedPriceMap(map: Map<string, ThemePriceEntry>): void {
  cachedPriceMap = map;
  if (cachedPriceMapTimer) {
    clearTimeout(cachedPriceMapTimer);
  }
  cachedPriceMapTimer = setTimeout(() => {
    cachedPriceMap = null;
    cachedPriceMapTimer = null;
  }, PRICE_MAP_CACHE_TTL_MS);
  cachedPriceMapTimer.unref?.();
}

export function invalidateThemePriceCache(): void {
  cachedPriceMap = null;
  if (cachedPriceMapTimer) {
    clearTimeout(cachedPriceMapTimer);
    cachedPriceMapTimer = null;
  }
}

export function ensureThemePricesSchema(): Promise<void> {
  if (!themePricesSchemaReady) {
    themePricesSchemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS harga_tema (
          tema_id VARCHAR(100) PRIMARY KEY,
          nominal INTEGER NOT NULL CHECK (nominal > 0),
          label_prefix VARCHAR(40) NOT NULL DEFAULT 'Mulai',
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          inactive_reason VARCHAR(160) NOT NULL DEFAULT '',
          is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
          custom_name VARCHAR(120) NOT NULL DEFAULT '',
          custom_tags VARCHAR(160) NOT NULL DEFAULT '',
          preview_musik_url TEXT NOT NULL DEFAULT '',
          preview_musik_judul VARCHAR(160) NOT NULL DEFAULT '',
          preview_musik_start VARCHAR(20) NOT NULL DEFAULT '',
          preview_musik_end VARCHAR(20) NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          catalog_badge VARCHAR(30) NOT NULL DEFAULT '',
          is_custom_request BOOLEAN NOT NULL DEFAULT FALSE,
          request_client VARCHAR(120) NOT NULL DEFAULT '',
          request_notes VARCHAR(255) NOT NULL DEFAULT '',
          updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);

      await pool.query(`
        ALTER TABLE harga_tema
          ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE,
          ADD COLUMN IF NOT EXISTS inactive_reason VARCHAR(160) NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
          ADD COLUMN IF NOT EXISTS custom_name VARCHAR(120) NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS custom_tags VARCHAR(160) NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS preview_musik_url TEXT NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS preview_musik_judul VARCHAR(160) NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS preview_musik_start VARCHAR(20) NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS preview_musik_end VARCHAR(20) NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0,
          ADD COLUMN IF NOT EXISTS catalog_badge VARCHAR(30) NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS is_custom_request BOOLEAN NOT NULL DEFAULT FALSE,
          ADD COLUMN IF NOT EXISTS request_client VARCHAR(120) NOT NULL DEFAULT '',
          ADD COLUMN IF NOT EXISTS request_notes VARCHAR(255) NOT NULL DEFAULT ''
      `);

      // Seed awal untuk tema yang belum ada di database (tidak pernah menimpa harga/urutan yang sudah diatur admin)
      const categoryCounters = new Map<string, number>();
      for (const theme of THEME_LIST) {
        const nextOrder = (categoryCounters.get(theme.category) || 0) + 1;
        categoryCounters.set(theme.category, nextOrder);
        const seedNominal = parsePriceDigits(theme.priceLabel);
        const seedPrefix = /^mulai\b/i.test(theme.priceLabel.trim()) ? "Mulai" : "";
        const seedCustomRequest = Boolean(theme.isCustomRequest);
        await pool.query(
          `INSERT INTO harga_tema (tema_id, nominal, label_prefix, sort_order, is_custom_request)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (tema_id) DO NOTHING`,
          [theme.id, seedNominal, seedPrefix, nextOrder, seedCustomRequest]
        );
        // Backfill sort_order hanya untuk baris lama yang masih 0 (belum pernah diurutkan)
        await pool.query(
          `UPDATE harga_tema SET sort_order = $2 WHERE tema_id = $1 AND sort_order = 0`,
          [theme.id, nextOrder]
        );
      }
    })().catch((err) => {
      themePricesSchemaReady = undefined;
      throw err;
    });
  }
  return themePricesSchemaReady;
}

type RawPriceRow = {
  tema_id: string;
  nominal: number;
  label_prefix: string;
  is_active: boolean | null;
  inactive_reason: string | null;
  is_hidden: boolean | null;
  custom_name: string | null;
  custom_tags: string | null;
  preview_musik_url: string | null;
  preview_musik_judul: string | null;
  preview_musik_start: string | null;
  preview_musik_end: string | null;
  sort_order: number | null;
  catalog_badge: string | null;
  is_custom_request: boolean | null;
  request_client: string | null;
  request_notes: string | null;
  updated_at: string | null;
};

export async function getThemePriceMap(): Promise<Map<string, ThemePriceEntry>> {
  if (cachedPriceMap) {
    return cachedPriceMap;
  }
  if (inFlightPriceMap) {
    return inFlightPriceMap;
  }

  inFlightPriceMap = (async () => {
    const map = new Map<string, ThemePriceEntry>();
    let dbSucceeded = false;

    try {
      await ensureThemePricesSchema();
      const res = await pool.query<RawPriceRow>(
        `SELECT tema_id, nominal, label_prefix, is_active, inactive_reason,
                is_hidden, custom_name, custom_tags,
                preview_musik_url, preview_musik_judul, preview_musik_start, preview_musik_end,
                sort_order, catalog_badge,
                is_custom_request, request_client, request_notes,
                updated_at::text AS updated_at
         FROM harga_tema`
      );
      dbSucceeded = true;
      for (const row of res.rows) {
        const nominal = Number(row.nominal) > 0 ? Math.round(Number(row.nominal)) : DEFAULT_FALLBACK_PRICE;
        const prefix = (row.label_prefix ?? "").trim();
        const isActive = row.is_active !== false;
        const inactiveReason = isActive
          ? ""
          : getEffectiveInactiveReason(row.inactive_reason);
        const isHidden = !isActive && row.is_hidden === true;
        const customName = normalizeCustomName(row.custom_name);
        const customTags = normalizeCustomTags(row.custom_tags);
        const previewMusikUrl = normalizePreviewMusikUrl(row.preview_musik_url);
        const previewMusikJudul = previewMusikUrl
          ? normalizePreviewMusikJudul(row.preview_musik_judul)
          : "";
        const previewMusikStart = previewMusikUrl
          ? normalizePreviewMusikTime(row.preview_musik_start)
          : "";
        const previewMusikEnd = previewMusikUrl
          ? normalizePreviewMusikTime(row.preview_musik_end)
          : "";
        const sortOrder = normalizeSortOrder(row.sort_order, 0);
        const catalogBadge = normalizeCatalogBadge(row.catalog_badge);
        const isCustomRequest = row.is_custom_request === true;
        const requestClient = normalizeRequestClient(row.request_client);
        const requestNotes = normalizeRequestNotes(row.request_notes);
        map.set(row.tema_id.toLowerCase(), {
          tema_id: row.tema_id,
          nominal,
          label_prefix: prefix,
          price_label: formatThemePriceLabel(nominal, prefix),
          is_active: isActive,
          inactive_reason: inactiveReason,
          is_hidden: isHidden,
          custom_name: customName,
          custom_tags: customTags,
          preview_musik_url: previewMusikUrl,
          preview_musik_judul: previewMusikJudul,
          preview_musik_start: previewMusikStart,
          preview_musik_end: previewMusikEnd,
          sort_order: sortOrder,
          catalog_badge: catalogBadge,
          is_custom_request: isCustomRequest,
          request_client: requestClient,
          request_notes: requestNotes,
          updated_at: row.updated_at || null,
        });
      }
    } catch (err) {
      console.error("Failed to load harga_tema from database:", err);
    }

    // Fallback jika koneksi DB sementara gagal agar halaman tetap bisa render
    const fallbackCatCounters = new Map<string, number>();
    for (const theme of THEME_LIST) {
      const nextOrder = (fallbackCatCounters.get(theme.category) || 0) + 1;
      fallbackCatCounters.set(theme.category, nextOrder);
      const key = theme.id.toLowerCase();
      if (!map.has(key)) {
        const nominal = parsePriceDigits(theme.priceLabel);
        const prefix = /^mulai\b/i.test(theme.priceLabel.trim()) ? "Mulai" : "";
        map.set(key, {
          tema_id: theme.id,
          nominal,
          label_prefix: prefix,
          price_label: formatThemePriceLabel(nominal, prefix),
          is_active: true,
          inactive_reason: "",
          is_hidden: false,
          custom_name: "",
          custom_tags: "",
          preview_musik_url: "",
          preview_musik_judul: "",
          preview_musik_start: "",
          preview_musik_end: "",
          sort_order: nextOrder,
          catalog_badge: "",
          is_custom_request: Boolean(theme.isCustomRequest),
          request_client: "",
          request_notes: "",
          updated_at: null,
        });
      }
    }

    if (dbSucceeded) {
      setCachedPriceMap(map);
    }
    return map;
  })().finally(() => {
    inFlightPriceMap = null;
  });

  return inFlightPriceMap;
}

export async function getSerializedThemePriceMap(): Promise<SerializedThemePriceMap> {
  const map = await getThemePriceMap();
  const out: SerializedThemePriceMap = {};
  for (const [, entry] of map) {
    out[entry.tema_id] = {
      nominal: entry.nominal,
      label_prefix: entry.label_prefix,
      price_label: entry.price_label,
      is_active: entry.is_active,
      inactive_reason: entry.inactive_reason,
      is_hidden: entry.is_hidden,
      custom_name: entry.custom_name,
      custom_tags: entry.custom_tags,
      preview_musik_url: entry.preview_musik_url,
      sort_order: entry.sort_order,
      catalog_badge: entry.catalog_badge,
      is_custom_request: entry.is_custom_request,
    };
  }
  return out;
}

export async function getThemePrice(temaId?: string | null): Promise<ThemePriceEntry> {
  const resolved = getThemeById(temaId);
  const id = resolved?.id || (temaId || "").trim().toLowerCase();
  const map = await getThemePriceMap();
  const found = map.get(id.toLowerCase());
  if (found) return found;

  const fallbackNominal = parsePriceDigits(resolved?.priceLabel);
  return {
    tema_id: id || "biru-lavender",
    nominal: fallbackNominal,
    label_prefix: "Mulai",
    price_label: formatThemePriceLabel(fallbackNominal, "Mulai"),
    is_active: true,
    inactive_reason: "",
    is_hidden: false,
    custom_name: "",
    custom_tags: "",
    preview_musik_url: "",
    preview_musik_judul: "",
    preview_musik_start: "",
    preview_musik_end: "",
    sort_order: 0,
    catalog_badge: "",
    is_custom_request: Boolean(resolved?.isCustomRequest),
    request_client: "",
    request_notes: "",
    updated_at: null,
  };
}

export async function listThemePrices(): Promise<ThemePriceAdminItem[]> {
  const map = await getThemePriceMap();
  const categoryOrderMap = new Map<string, number>();
  let nextCatIdx = 0;
  for (const theme of THEME_LIST) {
    if (!categoryOrderMap.has(theme.category)) {
      categoryOrderMap.set(theme.category, nextCatIdx++);
    }
  }

  return THEME_LIST.map((theme, originalIndex) => {
    const entry = map.get(theme.id.toLowerCase())!;
    return {
      item: {
        ...entry,
        tema_id: theme.id,
        name: entry.custom_name || theme.name,
        default_name: theme.name,
        category: theme.category,
        tags: entry.custom_tags || theme.tags,
        default_tags: theme.tags,
        bg: theme.bg,
        ink: theme.ink,
        accent: theme.accent,
        hasLiveDemo: Boolean(theme.hasLiveDemo),
        default_is_custom_request: Boolean(theme.isCustomRequest),
      },
      catIdx: categoryOrderMap.get(theme.category) ?? 999,
      originalIndex,
    };
  })
    .sort((a, b) => {
      if (a.catIdx !== b.catIdx) return a.catIdx - b.catIdx;
      const ao = a.item.sort_order > 0 ? a.item.sort_order : 9999;
      const bo = b.item.sort_order > 0 ? b.item.sort_order : 9999;
      if (ao !== bo) return ao - bo;
      return a.originalIndex - b.originalIndex;
    })
    .map((entry) => entry.item);
}

export type ThemePriceUpdateInput = {
  tema_id: string;
  nominal: number;
  label_prefix?: string;
  is_active?: boolean;
  inactive_reason?: string;
  is_hidden?: boolean;
  custom_name?: string;
  custom_tags?: string;
  preview_musik_url?: string;
  preview_musik_judul?: string;
  preview_musik_start?: string;
  preview_musik_end?: string;
  sort_order?: number;
  catalog_badge?: string;
  is_custom_request?: boolean;
  request_client?: string;
  request_notes?: string;
};

export async function bulkUpdateThemePrices(
  updates: ThemePriceUpdateInput[]
): Promise<ThemePriceAdminItem[]> {
  await ensureThemePricesSchema();

  const existingMap = await getThemePriceMap();
  const themeById = new Map(THEME_LIST.map((t) => [t.id, t]));
  const cleaned: Array<{
    tema_id: string;
    nominal: number;
    label_prefix: string;
    is_active: boolean;
    inactive_reason: string;
    is_hidden: boolean;
    custom_name: string;
    custom_tags: string;
    preview_musik_url: string;
    preview_musik_judul: string;
    preview_musik_start: string;
    preview_musik_end: string;
    sort_order: number;
    catalog_badge: ThemeCatalogBadge;
    is_custom_request: boolean;
    request_client: string;
    request_notes: string;
  }> = [];

  for (const item of updates) {
    const id = String(item.tema_id ?? "").trim();
    const manifest = themeById.get(id);
    if (!manifest) {
      throw new Error(`Tema tidak dikenal: ${id}`);
    }
    const existing = existingMap.get(id.toLowerCase());
    const nominal = Math.round(Number(item.nominal));
    if (!Number.isFinite(nominal) || nominal < MIN_THEME_PRICE || nominal > MAX_THEME_PRICE) {
      throw new Error(
        `Nominal harga untuk tema ${id} harus antara ${formatRupiahPlain(MIN_THEME_PRICE)} dan ${formatRupiahPlain(MAX_THEME_PRICE)}.`
      );
    }
    const label_prefix = normalizePrefix(item.label_prefix);
    const is_active = item.is_active !== false;
    const inactive_reason = is_active
      ? ""
      : getEffectiveInactiveReason(normalizeInactiveReason(item.inactive_reason));
    const is_hidden = !is_active && item.is_hidden === true;

    const rawName = normalizeCustomName(item.custom_name);
    const custom_name = rawName && rawName !== manifest.name.trim() ? rawName : "";

    const rawTags = normalizeCustomTags(item.custom_tags);
    const custom_tags = rawTags && rawTags !== manifest.tags.trim() ? rawTags : "";

    const preview_musik_url = normalizePreviewMusikUrl(item.preview_musik_url);
    const preview_musik_judul = preview_musik_url
      ? normalizePreviewMusikJudul(item.preview_musik_judul)
      : "";
    const preview_musik_start = preview_musik_url
      ? normalizePreviewMusikTime(item.preview_musik_start)
      : "";
    const preview_musik_end = preview_musik_url
      ? normalizePreviewMusikTime(item.preview_musik_end)
      : "";

    const sort_order =
      item.sort_order !== undefined
        ? normalizeSortOrder(item.sort_order, existing?.sort_order ?? 0)
        : (existing?.sort_order ?? 0);
    const catalog_badge =
      item.catalog_badge !== undefined
        ? normalizeCatalogBadge(item.catalog_badge)
        : (existing?.catalog_badge ?? "");
    const is_custom_request =
      item.is_custom_request !== undefined
        ? Boolean(item.is_custom_request)
        : (existing?.is_custom_request ?? Boolean(manifest.isCustomRequest));
    const request_client =
      item.request_client !== undefined
        ? normalizeRequestClient(item.request_client)
        : (existing?.request_client ?? "");
    const request_notes =
      item.request_notes !== undefined
        ? normalizeRequestNotes(item.request_notes)
        : (existing?.request_notes ?? "");

    cleaned.push({
      tema_id: id,
      nominal,
      label_prefix,
      is_active,
      inactive_reason,
      is_hidden,
      custom_name,
      custom_tags,
      preview_musik_url,
      preview_musik_judul,
      preview_musik_start,
      preview_musik_end,
      sort_order,
      catalog_badge,
      is_custom_request,
      request_client,
      request_notes,
    });
  }

  if (cleaned.length === 0) {
    return listThemePrices();
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const row of cleaned) {
      await client.query(
        `INSERT INTO harga_tema (
           tema_id, nominal, label_prefix, is_active, inactive_reason,
           is_hidden, custom_name, custom_tags,
           preview_musik_url, preview_musik_judul, preview_musik_start, preview_musik_end,
           sort_order, catalog_badge,
           is_custom_request, request_client, request_notes,
           updated_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW())
         ON CONFLICT (tema_id) DO UPDATE SET
           nominal = EXCLUDED.nominal,
           label_prefix = EXCLUDED.label_prefix,
           is_active = EXCLUDED.is_active,
           inactive_reason = EXCLUDED.inactive_reason,
           is_hidden = EXCLUDED.is_hidden,
           custom_name = EXCLUDED.custom_name,
           custom_tags = EXCLUDED.custom_tags,
           preview_musik_url = EXCLUDED.preview_musik_url,
           preview_musik_judul = EXCLUDED.preview_musik_judul,
           preview_musik_start = EXCLUDED.preview_musik_start,
           preview_musik_end = EXCLUDED.preview_musik_end,
           sort_order = EXCLUDED.sort_order,
           catalog_badge = EXCLUDED.catalog_badge,
           is_custom_request = EXCLUDED.is_custom_request,
           request_client = EXCLUDED.request_client,
           request_notes = EXCLUDED.request_notes,
           updated_at = NOW()`,
        [
          row.tema_id,
          row.nominal,
          row.label_prefix,
          row.is_active,
          row.inactive_reason,
          row.is_hidden,
          row.custom_name,
          row.custom_tags,
          row.preview_musik_url,
          row.preview_musik_judul,
          row.preview_musik_start,
          row.preview_musik_end,
          row.sort_order,
          row.catalog_badge,
          row.is_custom_request,
          row.request_client,
          row.request_notes,
        ]
      );
    }
    await client.query("COMMIT");
    invalidateThemePriceCache();
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  return listThemePrices();
}
