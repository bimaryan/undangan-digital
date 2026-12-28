-- Migrasi 018: Form Lanjutan Dinamis Pasca-Order (acuan pengisian data admin)
ALTER TABLE pesanan
  ADD COLUMN IF NOT EXISTS intake_token VARCHAR(64),
  ADD COLUMN IF NOT EXISTS intake_status VARCHAR(20) NOT NULL DEFAULT 'empty',
  ADD COLUMN IF NOT EXISTS intake_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS intake_updated_at TIMESTAMP WITHOUT TIME ZONE;

-- Pakai gen_random_uuid() (bawaan PostgreSQL 13+) alih-alih
-- gen_random_bytes() dari ekstensi pgcrypto yang tidak selalu terpasang:
-- hasilnya tetap 32 karakter heksadesimal, sama seperti token dari aplikasi.
UPDATE pesanan
SET intake_token = substr(replace(gen_random_uuid()::text, '-', ''), 1, 32)
WHERE intake_token IS NULL OR TRIM(intake_token) = '';
