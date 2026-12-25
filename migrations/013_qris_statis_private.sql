-- Migrasi 013: Gambar QRIS pembayaran PRIVATE (ditampilkan per pesanan di checkout).
-- Singleton id = 1. Berkas disimpan sebagai BYTEA di database dan hanya bisa
-- dibaca lewat route admin terautentikasi (/api/admin/qris-statis) — tidak
-- pernah disajikan lewat /api/media/* yang publik.
-- Aman dijalankan berulang (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS qris_statis (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  filename VARCHAR(255) NOT NULL,
  content_type VARCHAR(100) NOT NULL,
  size INTEGER NOT NULL CHECK (size > 0),
  content BYTEA NOT NULL,
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);
