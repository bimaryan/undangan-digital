-- 006_guest_short_links.sql
-- Tambah kode tautan pendek (ala bit.ly) untuk setiap tamu undangan (/i/<code>).

ALTER TABLE tamu
  ADD COLUMN IF NOT EXISTS short_code VARCHAR(16);

CREATE UNIQUE INDEX IF NOT EXISTS tamu_short_code_unique
  ON tamu (LOWER(short_code))
  WHERE short_code IS NOT NULL;
