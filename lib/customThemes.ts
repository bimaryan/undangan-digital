import pool from "./db";
import { resolveCategoryIdFromSlug, THEME_LIST } from "@/themes";
import { createBuiltinThemeDesign } from "@/themes/builtinThemeDesign";
import type { CategoryId } from "@/themes/types";
import {
  createStarterDesign,
  STARTER_TEMPLATES,
  type CustomThemeDesign,
  type CustomThemeRecord,
  type StarterTemplateKey,
  type ThemeMediaRecord,
  type ThemeRevisionRecord,
  type ThemeTemplateRecord,
} from "@/themes/customThemeTypes";
import { slugifyText } from "./orders";

let customThemeSchemaPromise: Promise<void> | undefined;

export function ensureCustomThemesSchema(): Promise<void> {
  if (!customThemeSchemaPromise) {
    customThemeSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS tema_kustom (
          id SERIAL PRIMARY KEY,
          slug VARCHAR(100) UNIQUE NOT NULL,
          name VARCHAR(120) NOT NULL,
          category VARCHAR(50) NOT NULL DEFAULT 'pernikahan',
          tags VARCHAR(160) NOT NULL DEFAULT 'Custom Studio',
          price_label VARCHAR(80) NOT NULL DEFAULT 'Mulai Rp 129.000',
          summary TEXT,
          status VARCHAR(20) NOT NULL DEFAULT 'published',
          bg VARCHAR(40) NOT NULL DEFAULT '#f7f4ec',
          ink VARCHAR(40) NOT NULL DEFAULT '#131b2e',
          accent VARCHAR(40) NOT NULL DEFAULT '#a44b5c',
          design_json JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS tema_kustom_status_idx
        ON tema_kustom (status, updated_at DESC)
      `);
      await pool.query(`
        ALTER TABLE tema_kustom
          ADD COLUMN IF NOT EXISTS source VARCHAR(20) NOT NULL DEFAULT 'custom',
          ADD COLUMN IF NOT EXISTS manifest_key VARCHAR(100),
          ADD COLUMN IF NOT EXISTS has_live_demo BOOLEAN NOT NULL DEFAULT FALSE,
          ADD COLUMN IF NOT EXISTS customized BOOLEAN NOT NULL DEFAULT FALSE
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS tema_kustom_source_idx
        ON tema_kustom (source, status, updated_at DESC)
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS tema_kustom_template (
          id SERIAL PRIMARY KEY,
          key VARCHAR(100) UNIQUE NOT NULL,
          name VARCHAR(120) NOT NULL,
          category VARCHAR(50) NOT NULL DEFAULT 'pernikahan',
          description TEXT NOT NULL DEFAULT '',
          bg VARCHAR(40) NOT NULL DEFAULT '#f7f4ec',
          ink VARCHAR(40) NOT NULL DEFAULT '#131b2e',
          accent VARCHAR(40) NOT NULL DEFAULT '#a44b5c',
          design_json JSONB NOT NULL DEFAULT '{}'::jsonb,
          is_builtin BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS tema_kustom_template_updated_idx
        ON tema_kustom_template (is_builtin DESC, updated_at DESC, id DESC)
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS tema_kustom_media (
          id VARCHAR(64) PRIMARY KEY,
          tema_id INTEGER REFERENCES tema_kustom(id) ON DELETE SET NULL,
          filename VARCHAR(255) NOT NULL,
          content_type VARCHAR(100) NOT NULL,
          size INTEGER NOT NULL CHECK (size > 0),
          content BYTEA NOT NULL,
          created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS tema_kustom_media_created_idx
        ON tema_kustom_media (created_at DESC)
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS tema_kustom_media_tema_idx
        ON tema_kustom_media (tema_id, created_at DESC)
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS tema_kustom_revisi (
          id SERIAL PRIMARY KEY,
          tema_id INTEGER NOT NULL REFERENCES tema_kustom(id) ON DELETE CASCADE,
          label VARCHAR(160) NOT NULL DEFAULT 'Simpan Manual',
          design_json JSONB NOT NULL,
          created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS tema_kustom_revisi_tema_idx
        ON tema_kustom_revisi (tema_id, created_at DESC, id DESC)
      `);

      // Seed starter templates into PostgreSQL idempotently so all Studio templates live in DB.
      for (const tpl of STARTER_TEMPLATES) {
        const design = createStarterDesign(tpl.key);
        await pool.query(
          `INSERT INTO tema_kustom_template (
            key, name, category, description, bg, ink, accent, design_json, is_builtin
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, TRUE)
          ON CONFLICT (key) DO NOTHING`,
          [
            tpl.key,
            tpl.name,
            tpl.category,
            tpl.desc,
            tpl.bg,
            tpl.ink,
            tpl.accent,
            JSON.stringify(design),
          ]
        );
      }
      await syncBuiltinThemesInternal();
    })().catch((error) => {
      customThemeSchemaPromise = undefined;
      throw error;
    });
  }
  return customThemeSchemaPromise;
}

const THEME_SELECT_COLUMNS = `
  id, slug, name, category, tags, price_label, summary, status,
  bg, ink, accent, design_json,
  source, manifest_key, has_live_demo, customized,
  created_at::text AS created_at,
  updated_at::text AS updated_at
`;

async function syncBuiltinThemesInternal(): Promise<{
  total: number;
  synced: number;
  preservedCustomized: number;
}> {
  let synced = 0;
  let preservedCustomized = 0;
  for (const manifest of THEME_LIST) {
    const design = createBuiltinThemeDesign(manifest);
    const res = await pool.query<{ customized: boolean }>(
      `INSERT INTO tema_kustom (
        slug, name, category, tags, price_label, summary, status,
        bg, ink, accent, design_json, source, manifest_key, has_live_demo, customized
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12, $13, $14, FALSE)
      ON CONFLICT (slug) DO UPDATE SET
        name = CASE WHEN tema_kustom.customized THEN tema_kustom.name ELSE EXCLUDED.name END,
        category = CASE WHEN tema_kustom.customized THEN tema_kustom.category ELSE EXCLUDED.category END,
        tags = CASE WHEN tema_kustom.customized THEN tema_kustom.tags ELSE EXCLUDED.tags END,
        price_label = CASE WHEN tema_kustom.customized THEN tema_kustom.price_label ELSE EXCLUDED.price_label END,
        summary = CASE WHEN tema_kustom.customized THEN tema_kustom.summary ELSE EXCLUDED.summary END,
        status = CASE WHEN tema_kustom.customized THEN tema_kustom.status ELSE EXCLUDED.status END,
        bg = CASE WHEN tema_kustom.customized THEN tema_kustom.bg ELSE EXCLUDED.bg END,
        ink = CASE WHEN tema_kustom.customized THEN tema_kustom.ink ELSE EXCLUDED.ink END,
        accent = CASE WHEN tema_kustom.customized THEN tema_kustom.accent ELSE EXCLUDED.accent END,
        design_json = CASE WHEN tema_kustom.customized THEN tema_kustom.design_json ELSE EXCLUDED.design_json END,
        source = EXCLUDED.source,
        manifest_key = EXCLUDED.manifest_key,
        has_live_demo = EXCLUDED.has_live_demo,
        updated_at = CASE WHEN tema_kustom.customized THEN tema_kustom.updated_at ELSE NOW() END
      WHERE tema_kustom.source = 'builtin'
      RETURNING customized`,
      [
        manifest.id,
        manifest.name,
        manifest.category,
        manifest.tags,
        manifest.priceLabel,
        manifest.summary,
        "published",
        manifest.bg,
        manifest.ink,
        manifest.accent,
        JSON.stringify(design),
        "builtin",
        manifest.id,
        Boolean(manifest.hasLiveDemo),
      ]
    );
      if (res.rows[0]) {
        if (res.rows[0].customized) preservedCustomized += 1;
        else synced += 1;
      }

      // Also expose featured live built-in themes as Studio starter templates in DB
      if (manifest.hasLiveDemo) {
        await pool.query(
          `INSERT INTO tema_kustom_template (
            key, name, category, description, bg, ink, accent, design_json, is_builtin
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, TRUE)
          ON CONFLICT (key) DO UPDATE SET
            name = EXCLUDED.name,
            category = EXCLUDED.category,
            description = EXCLUDED.description,
            bg = EXCLUDED.bg,
            ink = EXCLUDED.ink,
            accent = EXCLUDED.accent,
            design_json = EXCLUDED.design_json,
            updated_at = NOW()
          WHERE tema_kustom_template.is_builtin = TRUE`,
          [
            `builtin-${manifest.id}`,
            manifest.name,
            manifest.category,
            manifest.summary,
            manifest.bg,
            manifest.ink,
            manifest.accent,
            JSON.stringify(design),
          ]
        );
      }
    }
  return { total: THEME_LIST.length, synced, preservedCustomized };
}

export async function syncBuiltinThemes(): Promise<{
  total: number;
  synced: number;
  preservedCustomized: number;
}> {
  await ensureCustomThemesSchema();
  return syncBuiltinThemesInternal();
}

type RawThemeRow = {
  id: number;
  slug: string;
  name: string;
  category: CategoryId;
  tags: string;
  price_label: string;
  summary: string | null;
  status: string;
  bg: string;
  ink: string;
  accent: string;
  design_json: CustomThemeDesign | string | null;
  source?: string;
  manifest_key?: string | null;
  has_live_demo?: boolean;
  customized?: boolean;
  created_at: string;
  updated_at: string;
};

type RawTemplateRow = {
  id: number;
  key: string;
  name: string;
  category: CategoryId;
  description: string | null;
  bg: string;
  ink: string;
  accent: string;
  design_json: CustomThemeDesign | string | null;
  is_builtin: boolean;
  created_at: string;
  updated_at: string;
};

type RawMediaRow = {
  id: string;
  tema_id: number | null;
  filename: string;
  content_type: string;
  size: number;
  created_at: string;
};

type RawMediaContentRow = RawMediaRow & {
  content: Buffer;
};

type RawRevisionRow = {
  id: number;
  tema_id: number;
  label: string;
  design_json: CustomThemeDesign | string | null;
  created_at: string;
};

function parseDesignJson(raw: CustomThemeDesign | string | null): CustomThemeDesign {
  if (raw && typeof raw === "object" && Array.isArray(raw.pages)) {
    return raw;
  }
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as CustomThemeDesign;
      if (parsed && Array.isArray(parsed.pages)) return parsed;
    } catch {
      // fall back below
    }
  }
  return createStarterDesign("royal-ivory");
}

function mapRow(row: RawThemeRow): CustomThemeRecord {
  const design = parseDesignJson(row.design_json);

  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    category: row.category,
    tags: row.tags || "Custom Studio",
    price_label: row.price_label || "Mulai Rp 129.000",
    summary: row.summary,
    status: row.status === "draft" ? "draft" : "published",
    bg: row.bg || design.palette?.bg || "#f7f4ec",
    ink: row.ink || design.palette?.ink || "#131b2e",
    accent: row.accent || design.palette?.accent || "#a44b5c",
    design_json: design,
    source: row.source === "builtin" ? "builtin" : "custom",
    manifest_key: row.manifest_key ?? null,
    has_live_demo: Boolean(row.has_live_demo),
    customized: Boolean(row.customized),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapTemplateRow(row: RawTemplateRow): ThemeTemplateRecord {
  const design = parseDesignJson(row.design_json);
  return {
    id: Number(row.id),
    key: row.key,
    name: row.name,
    category: row.category,
    description: row.description || "",
    bg: row.bg || design.palette?.bg || "#f7f4ec",
    ink: row.ink || design.palette?.ink || "#131b2e",
    accent: row.accent || design.palette?.accent || "#a44b5c",
    design_json: design,
    is_builtin: Boolean(row.is_builtin),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapMediaRow(row: RawMediaRow): ThemeMediaRecord {
  return {
    id: row.id,
    tema_id: row.tema_id === null ? null : Number(row.tema_id),
    filename: row.filename,
    content_type: row.content_type,
    size: Number(row.size),
    url: `/api/theme-media/${row.id}`,
    created_at: row.created_at,
  };
}

function mapRevisionSummary(row: RawRevisionRow): ThemeRevisionRecord {
  const design = parseDesignJson(row.design_json);
  const pageCount = Array.isArray(design.pages) ? design.pages.length : 0;
  const elementCount = Array.isArray(design.pages)
    ? design.pages.reduce((sum, p) => sum + (Array.isArray(p.elements) ? p.elements.length : 0), 0)
    : 0;
  return {
    id: Number(row.id),
    tema_id: Number(row.tema_id),
    label: row.label || "Simpan Manual",
    page_count: pageCount,
    element_count: elementCount,
    created_at: row.created_at,
  };
}

// =========================================================================
// CUSTOM THEMES (tema_kustom)
// =========================================================================

export async function listCustomThemes(onlyPublished = false): Promise<CustomThemeRecord[]> {
  await ensureCustomThemesSchema();
  const where = onlyPublished ? `WHERE status = 'published'` : "";
  const res = await pool.query<RawThemeRow>(`
    SELECT ${THEME_SELECT_COLUMNS}
    FROM tema_kustom
    ${where}
    ORDER BY
      CASE WHEN source = 'custom' THEN 0 ELSE 1 END,
      has_live_demo DESC,
      customized DESC,
      updated_at DESC,
      id ASC
  `);
  return res.rows.map(mapRow);
}

export async function getCustomThemeById(id: number): Promise<CustomThemeRecord | null> {
  await ensureCustomThemesSchema();
  const res = await pool.query<RawThemeRow>(
    `SELECT ${THEME_SELECT_COLUMNS}
     FROM tema_kustom
     WHERE id = $1`,
    [id]
  );
  return res.rows[0] ? mapRow(res.rows[0]) : null;
}

export async function getCustomThemeBySlug(slug?: string | null): Promise<CustomThemeRecord | null> {
  if (!slug) return null;
  await ensureCustomThemesSchema();
  const clean = slug.trim().toLowerCase();
  if (!clean) return null;
  const res = await pool.query<RawThemeRow>(
    `SELECT ${THEME_SELECT_COLUMNS}
     FROM tema_kustom
     WHERE LOWER(slug) = $1`,
    [clean]
  );
  return res.rows[0] ? mapRow(res.rows[0]) : null;
}

export async function getCustomThemeByRoute(
  categorySlug: string,
  themeSlug: string
): Promise<CustomThemeRecord | null> {
  const categoryId = resolveCategoryIdFromSlug(categorySlug);
  if (!categoryId) return null;
  const theme = await getCustomThemeBySlug(themeSlug);
  if (!theme || theme.category !== categoryId) return null;
  return theme;
}

async function generateUniqueSlug(baseName: string, excludeId?: number): Promise<string> {
  const base = slugifyText(baseName).slice(0, 60) || "tema-kustom";
  for (let i = 0; i < 30; i += 1) {
    const candidate = i === 0 ? base : `${base}-${i + 1}`;
    const res = await pool.query<{ id: number }>(
      excludeId
        ? `SELECT id FROM tema_kustom WHERE LOWER(slug) = $1 AND id <> $2 LIMIT 1`
        : `SELECT id FROM tema_kustom WHERE LOWER(slug) = $1 LIMIT 1`,
      excludeId ? [candidate, excludeId] : [candidate]
    );
    if (res.rows.length === 0) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

async function generateUniqueTemplateKey(baseName: string): Promise<string> {
  const base = slugifyText(baseName).slice(0, 60) || "template-studio";
  for (let i = 0; i < 30; i += 1) {
    const candidate = i === 0 ? base : `${base}-${i + 1}`;
    const res = await pool.query<{ id: number }>(
      `SELECT id FROM tema_kustom_template WHERE LOWER(key) = $1 LIMIT 1`,
      [candidate]
    );
    if (res.rows.length === 0) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function createCustomTheme(input: {
  name: string;
  slug?: string;
  category?: CategoryId;
  tags?: string;
  price_label?: string;
  summary?: string | null;
  status?: "draft" | "published";
  starterTemplate?: StarterTemplateKey;
  templateId?: number;
  templateKey?: string;
  design_json?: CustomThemeDesign;
}): Promise<CustomThemeRecord> {
  await ensureCustomThemesSchema();

  let design: CustomThemeDesign | null =
    input.design_json && Array.isArray(input.design_json.pages) ? input.design_json : null;

  if (!design && input.templateId) {
    const tpl = await getThemeTemplateById(input.templateId);
    if (tpl) design = tpl.design_json;
  }
  if (!design && input.templateKey) {
    const tpl = await getThemeTemplateByKey(input.templateKey);
    if (tpl) design = tpl.design_json;
  }
  if (!design) {
    design = createStarterDesign(input.starterTemplate || "royal-ivory");
  }

  const slug = await generateUniqueSlug(input.slug?.trim() || input.name);
  const category: CategoryId = input.category || "pernikahan";
  const status = input.status === "draft" ? "draft" : "published";
  const bg = design.palette?.bg || "#f7f4ec";
  const ink = design.palette?.ink || "#131b2e";
  const accent = design.palette?.accent || "#a44b5c";

  const res = await pool.query<RawThemeRow>(
    `INSERT INTO tema_kustom (
      slug, name, category, tags, price_label, summary, status, bg, ink, accent, design_json,
      source, manifest_key, has_live_demo, customized
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, 'custom', NULL, TRUE, TRUE)
    RETURNING ${THEME_SELECT_COLUMNS}`,
    [
      slug,
      input.name.trim().slice(0, 120),
      category,
      (input.tags || "Custom Studio").trim().slice(0, 160),
      (input.price_label || "Mulai Rp 129.000").trim().slice(0, 80),
      input.summary?.trim().slice(0, 500) || "Tema kustom dibuat dengan Studio Desain InovaInvite.",
      status,
      bg.slice(0, 40),
      ink.slice(0, 40),
      accent.slice(0, 40),
      JSON.stringify(design),
    ]
  );

  const created = mapRow(res.rows[0]);
  await createThemeRevision(created.id, created.design_json, "Versi Awal").catch(() => undefined);
  return created;
}

export async function updateCustomTheme(
  id: number,
  input: {
    name?: string;
    slug?: string;
    category?: CategoryId;
    tags?: string;
    price_label?: string;
    summary?: string | null;
    status?: "draft" | "published";
    design_json?: CustomThemeDesign;
    createRevision?: boolean;
    revisionLabel?: string;
  }
): Promise<CustomThemeRecord | null> {
  await ensureCustomThemesSchema();
  const existing = await getCustomThemeById(id);
  if (!existing) return null;

  const nextName = input.name?.trim() ? input.name.trim().slice(0, 120) : existing.name;
  const nextSlug =
    existing.source === "builtin"
      ? existing.slug
      : input.slug && input.slug.trim() && input.slug.trim().toLowerCase() !== existing.slug
        ? await generateUniqueSlug(input.slug.trim(), id)
        : existing.slug;
  const nextCategory = input.category || existing.category;
  const nextTags =
    typeof input.tags === "string" ? input.tags.trim().slice(0, 160) : existing.tags;
  const nextPrice =
    typeof input.price_label === "string" && input.price_label.trim()
      ? input.price_label.trim().slice(0, 80)
      : existing.price_label;
  const nextSummary =
    input.summary !== undefined ? input.summary?.trim().slice(0, 500) || null : existing.summary;
  const nextStatus =
    input.status === "draft" || input.status === "published" ? input.status : existing.status;
  const nextDesign =
    input.design_json && Array.isArray(input.design_json.pages)
      ? input.design_json
      : existing.design_json;

  const bg = (nextDesign.palette?.bg || existing.bg).slice(0, 40);
  const ink = (nextDesign.palette?.ink || existing.ink).slice(0, 40);
  const accent = (nextDesign.palette?.accent || existing.accent).slice(0, 40);
  const nextCustomized = existing.source === "builtin" ? true : existing.customized;

  const res = await pool.query<RawThemeRow>(
    `UPDATE tema_kustom
     SET slug = $1,
         name = $2,
         category = $3,
         tags = $4,
         price_label = $5,
         summary = $6,
         status = $7,
         bg = $8,
         ink = $9,
         accent = $10,
         design_json = $11::jsonb,
         customized = $12,
         updated_at = NOW()
     WHERE id = $13
     RETURNING ${THEME_SELECT_COLUMNS}`,
    [
      nextSlug,
      nextName,
      nextCategory,
      nextTags,
      nextPrice,
      nextSummary,
      nextStatus,
      bg,
      ink,
      accent,
      JSON.stringify(nextDesign),
      nextCustomized,
      id,
    ]
  );

  const updated = res.rows[0] ? mapRow(res.rows[0]) : null;
  if (updated && input.createRevision) {
    await createThemeRevision(
      updated.id,
      updated.design_json,
      input.revisionLabel || "Simpan Manual"
    ).catch(() => undefined);
  }
  return updated;
}

export async function deleteCustomTheme(
  id: number
): Promise<"deleted" | "builtin" | "not_found"> {
  await ensureCustomThemesSchema();
  const existing = await getCustomThemeById(id);
  if (!existing) return "not_found";
  if (existing.source === "builtin") return "builtin";
  await pool.query(`DELETE FROM tema_kustom WHERE id = $1`, [id]);
  return "deleted";
}

export async function resetBuiltinTheme(id: number): Promise<CustomThemeRecord | null> {
  await ensureCustomThemesSchema();
  const existing = await getCustomThemeById(id);
  if (!existing || existing.source !== "builtin") return null;
  const manifest = THEME_LIST.find(
    (m) => m.id === (existing.manifest_key || existing.slug)
  );
  if (!manifest) return null;

  const design = createBuiltinThemeDesign(manifest);
  const res = await pool.query<RawThemeRow>(
    `UPDATE tema_kustom
     SET name = $1,
         category = $2,
         tags = $3,
         price_label = $4,
         summary = $5,
         status = 'published',
         bg = $6,
         ink = $7,
         accent = $8,
         design_json = $9::jsonb,
         has_live_demo = $10,
         customized = FALSE,
         updated_at = NOW()
     WHERE id = $11
     RETURNING ${THEME_SELECT_COLUMNS}`,
    [
      manifest.name,
      manifest.category,
      manifest.tags,
      manifest.priceLabel,
      manifest.summary,
      manifest.bg,
      manifest.ink,
      manifest.accent,
      JSON.stringify(design),
      Boolean(manifest.hasLiveDemo),
      id,
    ]
  );
  return res.rows[0] ? mapRow(res.rows[0]) : null;
}

export async function duplicateCustomTheme(id: number): Promise<CustomThemeRecord | null> {
  const existing = await getCustomThemeById(id);
  if (!existing) return null;
  return createCustomTheme({
    name: `${existing.name} (Salinan)`,
    category: existing.category,
    tags: existing.tags,
    price_label: existing.price_label,
    summary: existing.summary,
    status: "draft",
    design_json: existing.design_json,
  });
}

// =========================================================================
// STUDIO TEMPLATES (tema_kustom_template)
// =========================================================================

export async function listThemeTemplates(): Promise<ThemeTemplateRecord[]> {
  await ensureCustomThemesSchema();
  const res = await pool.query<RawTemplateRow>(`
    SELECT
      id, key, name, category, description, bg, ink, accent, design_json, is_builtin,
      created_at::text AS created_at,
      updated_at::text AS updated_at
    FROM tema_kustom_template
    ORDER BY is_builtin ASC, updated_at DESC, id DESC
  `);
  return res.rows.map(mapTemplateRow);
}

export async function getThemeTemplateById(id: number): Promise<ThemeTemplateRecord | null> {
  await ensureCustomThemesSchema();
  const res = await pool.query<RawTemplateRow>(
    `SELECT
       id, key, name, category, description, bg, ink, accent, design_json, is_builtin,
       created_at::text AS created_at,
       updated_at::text AS updated_at
     FROM tema_kustom_template
     WHERE id = $1`,
    [id]
  );
  return res.rows[0] ? mapTemplateRow(res.rows[0]) : null;
}

export async function getThemeTemplateByKey(key: string): Promise<ThemeTemplateRecord | null> {
  await ensureCustomThemesSchema();
  const res = await pool.query<RawTemplateRow>(
    `SELECT
       id, key, name, category, description, bg, ink, accent, design_json, is_builtin,
       created_at::text AS created_at,
       updated_at::text AS updated_at
     FROM tema_kustom_template
     WHERE LOWER(key) = $1`,
    [key.trim().toLowerCase()]
  );
  return res.rows[0] ? mapTemplateRow(res.rows[0]) : null;
}

export async function createThemeTemplate(input: {
  name: string;
  category?: CategoryId;
  description?: string;
  design_json: CustomThemeDesign;
}): Promise<ThemeTemplateRecord> {
  await ensureCustomThemesSchema();
  const key = await generateUniqueTemplateKey(input.name);
  const category: CategoryId = input.category || "pernikahan";
  const bg = (input.design_json.palette?.bg || "#f7f4ec").slice(0, 40);
  const ink = (input.design_json.palette?.ink || "#131b2e").slice(0, 40);
  const accent = (input.design_json.palette?.accent || "#a44b5c").slice(0, 40);

  const res = await pool.query<RawTemplateRow>(
    `INSERT INTO tema_kustom_template (
      key, name, category, description, bg, ink, accent, design_json, is_builtin
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, FALSE)
    RETURNING
      id, key, name, category, description, bg, ink, accent, design_json, is_builtin,
      created_at::text AS created_at,
      updated_at::text AS updated_at`,
    [
      key,
      input.name.trim().slice(0, 120),
      category,
      (input.description || "Template kustom tersimpan di database Studio.").trim().slice(0, 400),
      bg,
      ink,
      accent,
      JSON.stringify(input.design_json),
    ]
  );
  return mapTemplateRow(res.rows[0]);
}

export async function deleteThemeTemplate(id: number): Promise<"deleted" | "builtin" | "not_found"> {
  await ensureCustomThemesSchema();
  const existing = await getThemeTemplateById(id);
  if (!existing) return "not_found";
  if (existing.is_builtin) return "builtin";
  await pool.query(`DELETE FROM tema_kustom_template WHERE id = $1`, [id]);
  return "deleted";
}

// =========================================================================
// STUDIO MEDIA LIBRARY (tema_kustom_media — BYTEA in PostgreSQL)
// =========================================================================

export async function saveThemeMedia(input: {
  id: string;
  tema_id?: number | null;
  filename: string;
  content_type: string;
  size: number;
  content: Buffer;
}): Promise<ThemeMediaRecord> {
  await ensureCustomThemesSchema();
  const res = await pool.query<RawMediaRow>(
    `INSERT INTO tema_kustom_media (id, tema_id, filename, content_type, size, content)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, tema_id, filename, content_type, size, created_at::text AS created_at`,
    [
      input.id,
      input.tema_id ?? null,
      input.filename.slice(0, 255),
      input.content_type.slice(0, 100),
      input.size,
      input.content,
    ]
  );
  return mapMediaRow(res.rows[0]);
}

export async function getThemeMediaContent(id: string): Promise<RawMediaContentRow | null> {
  await ensureCustomThemesSchema();
  const res = await pool.query<RawMediaContentRow>(
    `SELECT id, tema_id, filename, content_type, size, content, created_at::text AS created_at
     FROM tema_kustom_media
     WHERE id = $1`,
    [id]
  );
  return res.rows[0] ?? null;
}

export async function listThemeMedia(limit = 60): Promise<ThemeMediaRecord[]> {
  await ensureCustomThemesSchema();
  const res = await pool.query<RawMediaRow>(
    `SELECT id, tema_id, filename, content_type, size, created_at::text AS created_at
     FROM tema_kustom_media
     ORDER BY created_at DESC
     LIMIT $1`,
    [Math.max(1, Math.min(limit, 120))]
  );
  return res.rows.map(mapMediaRow);
}

export async function deleteThemeMedia(id: string): Promise<boolean> {
  await ensureCustomThemesSchema();
  const res = await pool.query(`DELETE FROM tema_kustom_media WHERE id = $1`, [id]);
  return (res.rowCount ?? 0) > 0;
}

// =========================================================================
// STUDIO REVISION SNAPSHOTS (tema_kustom_revisi)
// =========================================================================

const MAX_REVISIONS_PER_THEME = 20;

export async function createThemeRevision(
  temaId: number,
  design: CustomThemeDesign,
  label = "Simpan Manual"
): Promise<ThemeRevisionRecord> {
  await ensureCustomThemesSchema();
  const res = await pool.query<RawRevisionRow>(
    `INSERT INTO tema_kustom_revisi (tema_id, label, design_json)
     VALUES ($1, $2, $3::jsonb)
     RETURNING id, tema_id, label, design_json, created_at::text AS created_at`,
    [temaId, label.trim().slice(0, 160) || "Simpan Manual", JSON.stringify(design)]
  );

  // Prune oldest snapshots beyond MAX_REVISIONS_PER_THEME
  await pool.query(
    `DELETE FROM tema_kustom_revisi
     WHERE tema_id = $1
       AND id NOT IN (
         SELECT id FROM tema_kustom_revisi
         WHERE tema_id = $1
         ORDER BY created_at DESC, id DESC
         LIMIT $2
       )`,
    [temaId, MAX_REVISIONS_PER_THEME]
  );

  return mapRevisionSummary(res.rows[0]);
}

export async function listThemeRevisions(temaId: number): Promise<ThemeRevisionRecord[]> {
  await ensureCustomThemesSchema();
  const res = await pool.query<RawRevisionRow>(
    `SELECT id, tema_id, label, design_json, created_at::text AS created_at
     FROM tema_kustom_revisi
     WHERE tema_id = $1
     ORDER BY created_at DESC, id DESC
     LIMIT $2`,
    [temaId, MAX_REVISIONS_PER_THEME]
  );
  return res.rows.map(mapRevisionSummary);
}

export async function restoreThemeRevision(
  temaId: number,
  revisionId: number
): Promise<CustomThemeRecord | null> {
  await ensureCustomThemesSchema();
  const revRes = await pool.query<RawRevisionRow>(
    `SELECT id, tema_id, label, design_json, created_at::text AS created_at
     FROM tema_kustom_revisi
     WHERE id = $1 AND tema_id = $2`,
    [revisionId, temaId]
  );
  if (!revRes.rows[0]) return null;
  const design = parseDesignJson(revRes.rows[0].design_json);
  return updateCustomTheme(temaId, {
    design_json: design,
    createRevision: true,
    revisionLabel: `Pulihkan: ${revRes.rows[0].label}`.slice(0, 160),
  });
}
