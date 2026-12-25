import pool from "./db";
import { THEME_LIST, getThemeById } from "@/themes";
import {
  DEFAULT_FALLBACK_PRICE,
  MAX_THEME_PRICE,
  MIN_THEME_PRICE,
  formatRupiahPlain,
  formatThemePriceLabel,
  parsePriceDigits,
  type SerializedThemePriceMap,
  type ThemePriceAdminItem,
  type ThemePriceEntry,
} from "./themePriceFormat";

export {
  DEFAULT_FALLBACK_PRICE,
  MAX_THEME_PRICE,
  MIN_THEME_PRICE,
  formatRupiahPlain,
  formatThemePriceLabel,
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

export function ensureThemePricesSchema(): Promise<void> {
  if (!themePricesSchemaReady) {
    themePricesSchemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS harga_tema (
          tema_id VARCHAR(100) PRIMARY KEY,
          nominal INTEGER NOT NULL CHECK (nominal > 0),
          label_prefix VARCHAR(40) NOT NULL DEFAULT 'Mulai',
          updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
        )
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
  updated_at: string | null;
};

export async function getThemePriceMap(): Promise<Map<string, ThemePriceEntry>> {
  const map = new Map<string, ThemePriceEntry>();

  try {
    await ensureThemePricesSchema();
    const res = await pool.query<RawPriceRow>(
      `SELECT tema_id, nominal, label_prefix, updated_at::text AS updated_at
       FROM harga_tema`
    );
    for (const row of res.rows) {
      const nominal = Number(row.nominal) > 0 ? Math.round(Number(row.nominal)) : DEFAULT_FALLBACK_PRICE;
      const prefix = (row.label_prefix ?? "").trim();
      map.set(row.tema_id.toLowerCase(), {
        tema_id: row.tema_id,
        nominal,
        label_prefix: prefix,
        price_label: formatThemePriceLabel(nominal, prefix),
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
        updated_at: null,
      });
    }
  }

  return map;
}

export async function getSerializedThemePriceMap(): Promise<SerializedThemePriceMap> {
  const map = await getThemePriceMap();
  const out: SerializedThemePriceMap = {};
  for (const [, entry] of map) {
    out[entry.tema_id] = {
      nominal: entry.nominal,
      label_prefix: entry.label_prefix,
      price_label: entry.price_label,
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
      name: theme.name,
      category: theme.category,
      tags: theme.tags,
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
};

export async function bulkUpdateThemePrices(
  updates: ThemePriceUpdateInput[]
): Promise<ThemePriceAdminItem[]> {
  await ensureThemePricesSchema();

  const validIds = new Set(THEME_LIST.map((t) => t.id));
  const cleaned: Array<{ tema_id: string; nominal: number; label_prefix: string }> = [];

  for (const item of updates) {
    const id = String(item.tema_id ?? "").trim();
    if (!validIds.has(id)) {
      throw new Error(`Tema tidak dikenal: ${id}`);
    }
    const nominal = Math.round(Number(item.nominal));
    if (!Number.isFinite(nominal) || nominal < MIN_THEME_PRICE || nominal > MAX_THEME_PRICE) {
      throw new Error(
        `Nominal harga untuk tema ${id} harus antara ${formatRupiahPlain(MIN_THEME_PRICE)} dan ${formatRupiahPlain(MAX_THEME_PRICE)}.`
      );
    }
    const label_prefix = normalizePrefix(item.label_prefix);
    cleaned.push({ tema_id: id, nominal, label_prefix });
  }

  if (cleaned.length === 0) {
    return listThemePrices();
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const row of cleaned) {
      await client.query(
        `INSERT INTO harga_tema (tema_id, nominal, label_prefix, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (tema_id) DO UPDATE SET
           nominal = EXCLUDED.nominal,
           label_prefix = EXCLUDED.label_prefix,
           updated_at = NOW()`,
        [row.tema_id, row.nominal, row.label_prefix]
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }

  return listThemePrices();
}
