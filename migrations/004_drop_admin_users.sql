-- ========================================================
-- Migrasi: jatuhkan tabel admin_users
-- Seluruh akun admin telah berkasal dari `users` (multi-role).
-- Jalankan setelah 001_auth.sql, 002_multi_role.sql, 003_admin_session.sql.
--   psql "$DATABASE_URL" -f migrations/004_drop_admin_users.sql
-- ========================================================

BEGIN;

DROP TABLE IF EXISTS admin_users CASCADE;

COMMIT;
