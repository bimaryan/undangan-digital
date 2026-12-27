-- Migrasi 018: Form Lanjutan Dinamis Pasca-Order (acuan pengisian data admin)
ALTER TABLE pesanan
  ADD COLUMN IF NOT EXISTS intake_token VARCHAR(64),
  ADD COLUMN IF NOT EXISTS intake_status VARCHAR(20) NOT NULL DEFAULT 'empty',
  ADD COLUMN IF NOT EXISTS intake_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS intake_updated_at TIMESTAMP WITHOUT TIME ZONE;

UPDATE pesanan
SET intake_token = encode(gen_random_bytes(16), 'hex')
WHERE intake_token IS NULL OR TRIM(intake_token) = '';
