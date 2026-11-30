-- Migrasi Opsi B: Multi-kategori/multi-tema pada tabel undangan + tabel pesanan masuk.

ALTER TABLE undangan
  ADD COLUMN IF NOT EXISTS kategori VARCHAR(50) NOT NULL DEFAULT 'khitanan',
  ADD COLUMN IF NOT EXISTS tema_id VARCHAR(100) NOT NULL DEFAULT 'biru-lavender';

CREATE TABLE IF NOT EXISTS pesanan (
  id SERIAL PRIMARY KEY,
  kode_pesanan VARCHAR(32) UNIQUE NOT NULL,
  kategori VARCHAR(50) NOT NULL DEFAULT 'khitanan',
  tema_id VARCHAR(100) NOT NULL DEFAULT 'biru-lavender',
  nama_tema VARCHAR(120) NOT NULL,
  nama_pemesan VARCHAR(255) NOT NULL,
  whatsapp VARCHAR(40) NOT NULL,
  judul_acara VARCHAR(255),
  tanggal_acara DATE,
  catatan TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  undangan_id INTEGER REFERENCES undangan(id) ON DELETE SET NULL,
  confirmed_at TIMESTAMP WITHOUT TIME ZONE,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pesanan_status_idx ON pesanan (status, created_at DESC);
