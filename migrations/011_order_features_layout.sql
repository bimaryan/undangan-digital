-- ========================================================
-- MIGRASI 011: Checklist Fitur & Preset Layout pada Pesanan
-- Menyimpan daftar fitur yang dicentang pembeli (fitur JSONB)
-- dan pilihan preset layout (layout_id) pada tabel pesanan,
-- yang otomatis disalin ke undangan.data_json saat konfirmasi.
-- ========================================================

ALTER TABLE pesanan
  ADD COLUMN IF NOT EXISTS fitur JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS layout_id VARCHAR(40) NOT NULL DEFAULT 'ringkas';
