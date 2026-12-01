-- Migrasi 009: Penyimpanan lengkap Studio Tema di database PostgreSQL
-- Mencakup: template studio (tema_kustom_template), pustaka media gambar (tema_kustom_media),
-- dan riwayat versi/snapshot desain (tema_kustom_revisi).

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
);

CREATE INDEX IF NOT EXISTS tema_kustom_template_updated_idx
  ON tema_kustom_template (is_builtin DESC, updated_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS tema_kustom_media (
  id VARCHAR(64) PRIMARY KEY,
  tema_id INTEGER REFERENCES tema_kustom(id) ON DELETE SET NULL,
  filename VARCHAR(255) NOT NULL,
  content_type VARCHAR(100) NOT NULL,
  size INTEGER NOT NULL CHECK (size > 0),
  content BYTEA NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS tema_kustom_media_created_idx
  ON tema_kustom_media (created_at DESC);

CREATE INDEX IF NOT EXISTS tema_kustom_media_tema_idx
  ON tema_kustom_media (tema_id, created_at DESC);

CREATE TABLE IF NOT EXISTS tema_kustom_revisi (
  id SERIAL PRIMARY KEY,
  tema_id INTEGER NOT NULL REFERENCES tema_kustom(id) ON DELETE CASCADE,
  label VARCHAR(160) NOT NULL DEFAULT 'Simpan Manual',
  design_json JSONB NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS tema_kustom_revisi_tema_idx
  ON tema_kustom_revisi (tema_id, created_at DESC, id DESC);
