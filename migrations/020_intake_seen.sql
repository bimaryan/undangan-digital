-- Migrasi 020: Penanda notifikasi baca admin untuk kiriman/revisi form data pembeli
ALTER TABLE pesanan
  ADD COLUMN IF NOT EXISTS intake_seen_at TIMESTAMP WITHOUT TIME ZONE;
