-- ========================================================
-- Migrasi: keamanan sesi admin
-- Jalankan setelah 001_auth.sql:
--   psql "$DATABASE_URL" -f migrations/002_admin_session.sql
-- ========================================================

BEGIN;

-- Versi sesi admin. Setiap perubahan password atau "keluar dari semua
-- perangkat" menaikkan nilai ini sehingga cookie admin lama tidak berlaku.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS session_version INTEGER NOT NULL DEFAULT 1;

DO $$
BEGIN
  IF to_regclass('public.admin_users') IS NOT NULL THEN
    INSERT INTO users (email, password_hash, role, name, session_version, created_at)
    SELECT email, password_hash, 'admin', 'Administrator', 1, created_at
    FROM admin_users
    ON CONFLICT (email) DO NOTHING;
  END IF;
END $$;

COMMIT;
