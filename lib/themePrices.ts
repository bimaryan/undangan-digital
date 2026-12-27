import pool from "./db";
import { THEME_LIST, getThemeById } from "@/themes";
import {
  DEFAULT_FALLBACK_PRICE,
  DEFAULT_INACTIVE_REASON,
  MAX_THEME_PRICE,
  MIN_THEME_PRICE,
  formatRupiahPlain,
  formatThemePriceLabel,
  getEffectiveInactiveReason,
  normalizeCustomName,
  normalizeCustomTags,
  normalizeInactiveReason,
  normalizePreviewMusikJudul,
  normalizePreviewMusikTime,
  normalizePreviewMusikUrl,
  parsePriceDigits,
  type SerializedThemePriceMap,
  type ThemePriceAdminItem,
  type ThemePriceEntry,
} from "./themePriceFormat";

export {
  DEFAULT_FALLBACK_PRICE,
  DEFAULT_INACTIVE_REASON,
  MAX_THEME_PRICE,
  MIN_THEME_PRICE,
  formatRupiahPlain,
  formatThemePriceLabel,
  getEffectiveInactiveReason,
  normalizeCustomName,
  normalizeCustomTags,
  normalizeInactiveReason,
  normalizePreviewMusikJudul,
  normalizePreviewMusikTime,
  normalizePreviewMusikUrl,
  parsePriceDigits,
  type SerializedThemePriceMap,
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
          ADD COLUMN IF NOT EXISTS preview_musik_end VARCHAR(20) NOT NULL DEFAULT ''
      `);

      // Seed awal untuk tema yang belum ada di database (tidak pernah menimpa harga yang sudah diatur admin)
      for (const theme of THEME_LIST) {
        const seedNominal = parsePriceDigits(theme.priceLabel);
        const seedPrefix = /^mulai\b/i.test(theme.priceLabel.trim()) ? "Mulai" : "";
        await pool.query(
          `INSERT INTO harga_tema (tema_id, nominal, label_prefix)
           VALUES ($1, $2, $3)
           ON CONFLICT (tema_id) DO NOTHING`,
          [theme.id, seedNominal, seedPrefix]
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
          updated_at: row.updated_at || null,
        });
      }
    } catch (err) {
      console.error("Failed to load harga_tema from database:", err);
    }

    // Fallback jika koneksi DB sementara gagal agar halaman tetap bisa render
    for (const theme of THEME_LIST) {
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
    updated_at: null,
  };
}

export async function listThemePrices(): Promise<ThemePriceAdminItem[]> {
  const map = await getThemePriceMap();
  return THEME_LIST.map((theme) => {
    const entry = map.get(theme.id.toLowerCase())!;
    return {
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
    };
  });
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
};

export async function bulkUpdateThemePrices(
  updates: ThemePriceUpdateInput[]
): Promise<ThemePriceAdminItem[]> {
  await ensureThemePricesSchema();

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
  }> = [];

  for (const item of updates) {
    const id = String(item.tema_id ?? "").trim();
    const manifest = themeById.get(id);
    if (!manifest) {
      throw new Error(`Tema tidak dikenal: ${id}`);
    }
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
           updated_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW())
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
