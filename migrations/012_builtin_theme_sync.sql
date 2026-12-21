-- Migrasi 012: Sinkronisasi tema bawaan dari folder themes/ ke tema_kustom
-- Menandai asal tema, status kustomisasi Studio, dan penanda demo interaktif.

ALTER TABLE tema_kustom
  ADD COLUMN IF NOT EXISTS source VARCHAR(20) NOT NULL DEFAULT 'custom',
  ADD COLUMN IF NOT EXISTS manifest_key VARCHAR(100),
  ADD COLUMN IF NOT EXISTS has_live_demo BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS customized BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS tema_kustom_source_idx
  ON tema_kustom (source, status, updated_at DESC);
