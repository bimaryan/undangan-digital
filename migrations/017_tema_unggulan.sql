-- Mode Hybrid Tema Unggulan (Manual Admin + Otomatis Best Seller / Skor Populer)
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS featured_mode VARCHAR(30) NOT NULL DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS featured_theme_id VARCHAR(100) NOT NULL DEFAULT 'biru-lavender';

ALTER TABLE harga_tema
  ADD COLUMN IF NOT EXISTS preview_views INTEGER NOT NULL DEFAULT 0;
