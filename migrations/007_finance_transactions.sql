-- Migrasi 007: Skema lengkap laporan keuangan (nominal & status bayar pesanan, buku kas manual, anggaran kategori, dan target keuangan).

ALTER TABLE pesanan
  ADD COLUMN IF NOT EXISTS nominal INTEGER,
  ADD COLUMN IF NOT EXISTS metode_bayar VARCHAR(60),
  ADD COLUMN IF NOT EXISTS status_bayar VARCHAR(20) NOT NULL DEFAULT 'paid';

CREATE TABLE IF NOT EXISTS transaksi_keuangan (
  id SERIAL PRIMARY KEY,
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  tipe VARCHAR(20) NOT NULL CHECK (tipe IN ('income', 'expense')),
  kategori VARCHAR(80) NOT NULL,
  deskripsi VARCHAR(255) NOT NULL,
  nominal INTEGER NOT NULL CHECK (nominal > 0),
  metode VARCHAR(60),
  status_bayar VARCHAR(20) NOT NULL DEFAULT 'paid',
  referensi VARCHAR(100),
  catatan TEXT,
  pesanan_id INTEGER REFERENCES pesanan(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

ALTER TABLE transaksi_keuangan
  ADD COLUMN IF NOT EXISTS status_bayar VARCHAR(20) NOT NULL DEFAULT 'paid',
  ADD COLUMN IF NOT EXISTS referensi VARCHAR(100);

CREATE INDEX IF NOT EXISTS transaksi_keuangan_tanggal_idx
  ON transaksi_keuangan (tanggal DESC, id DESC);

CREATE TABLE IF NOT EXISTS anggaran_keuangan (
  id SERIAL PRIMARY KEY,
  kategori VARCHAR(80) UNIQUE NOT NULL,
  batas_bulanan INTEGER NOT NULL CHECK (batas_bulanan > 0),
  updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pengaturan_keuangan (
  kunci VARCHAR(64) PRIMARY KEY,
  nilai_angka INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);
