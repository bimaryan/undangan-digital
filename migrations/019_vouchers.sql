-- Migrasi 019: Sistem Kode Voucher Promo & Diskon Persentase
CREATE TABLE IF NOT EXISTS vouchers (
  id SERIAL PRIMARY KEY,
  kode VARCHAR(40) NOT NULL UNIQUE,
  nama VARCHAR(120) NOT NULL DEFAULT '',
  diskon_persen INTEGER NOT NULL CHECK (diskon_persen >= 1 AND diskon_persen <= 100),
  kuota INTEGER NOT NULL CHECK (kuota >= 1),
  terpakai INTEGER NOT NULL DEFAULT 0 CHECK (terpakai >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  berlaku_hingga DATE,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vouchers_upper_kode ON vouchers (UPPER(kode));

ALTER TABLE pesanan
  ADD COLUMN IF NOT EXISTS harga_awal INTEGER,
  ADD COLUMN IF NOT EXISTS voucher_kode VARCHAR(40),
  ADD COLUMN IF NOT EXISTS diskon_persen INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS diskon_nominal INTEGER NOT NULL DEFAULT 0;
