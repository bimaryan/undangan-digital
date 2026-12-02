-- ========================================================
-- MIGRASI 010: Pengaturan Kontak & Sosial Media Beranda
-- Menyimpan kontak bantuan & tautan sosial media platform
-- agar dapat diedit langsung melalui panel admin (/admin/kontak).
-- ========================================================

CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  whatsapp VARCHAR(40) NOT NULL DEFAULT '',
  email VARCHAR(255) NOT NULL DEFAULT '',
  jam_layanan VARCHAR(120) NOT NULL DEFAULT 'Setiap hari · 08.00 – 21.00 WIB',
  lokasi VARCHAR(180) NOT NULL DEFAULT 'Indramayu — Indonesia',
  instagram_url TEXT NOT NULL DEFAULT '',
  tiktok_url TEXT NOT NULL DEFAULT '',
  facebook_url TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);
