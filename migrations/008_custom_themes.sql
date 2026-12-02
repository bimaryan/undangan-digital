-- Migrasi 008: Tabel tema_kustom untuk Studio Tema (Canva-style visual theme builder) di panel admin.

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
);

CREATE INDEX IF NOT EXISTS tema_kustom_status_idx ON tema_kustom (status, updated_at DESC);
