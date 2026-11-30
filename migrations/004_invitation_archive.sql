-- ========================================================
-- MIGRASI 004: Status Arsip Undangan
-- Menambahkan kolom status ('active' | 'archived') dan archived_at
-- agar admin dapat mengarsipkan undangan yang acaranya telah usai
-- sebelum menghapusnya secara permanen.
-- ========================================================

ALTER TABLE undangan
  ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP WITHOUT TIME ZONE;

CREATE INDEX IF NOT EXISTS undangan_status_idx ON undangan (status, created_at DESC);
