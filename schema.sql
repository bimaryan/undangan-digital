-- ========================================================
-- SKEMA BASIS DATA POSTGRESQL (undangan_db)
-- ========================================================

-- 1. Tabel Utama: undangan
CREATE TABLE IF NOT EXISTS undangan (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(255) UNIQUE NOT NULL,
  kategori VARCHAR(50) NOT NULL DEFAULT 'khitanan',
  tema_id VARCHAR(100) NOT NULL DEFAULT 'biru-lavender',
  nama_anak VARCHAR(255) NOT NULL,
  nama_orang_tua VARCHAR(255) NOT NULL,
  tanggal DATE NOT NULL,
  jam TIME WITHOUT TIME ZONE NOT NULL,
  lokasi TEXT NOT NULL,
  akses_token VARCHAR(255) NOT NULL,
  foto_cover TEXT,
  foto_acara TEXT,
  maps_url TEXT,
  hiburan TEXT,
  turut_mengundang JSONB DEFAULT '[]'::jsonb,
  orang_berbahagia JSONB DEFAULT '[]'::jsonb,
  rekening JSONB DEFAULT '[]'::jsonb,
  ayat TEXT,
  data_json JSONB DEFAULT '{}'::jsonb,
  token_version INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  archived_at TIMESTAMP WITHOUT TIME ZONE,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Token tuan rumah harus unik dan mudah dibagikan. token_version dipakai untuk
-- membatalkan sesi tuan rumah yang lama saat token dirotasi admin.
CREATE UNIQUE INDEX IF NOT EXISTS undangan_akses_token_unique
  ON undangan (LOWER(akses_token));

-- 1b. Akun pengguna (admin & tenant). Password disimpan sebagai hash scrypt,
-- dibuat lewat `npm run create-admin`. Tidak ada kredensial di kode.
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'tenant', -- 'admin' | 'tenant'
  name VARCHAR(255),
  session_version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique
  ON users (LOWER(email));

-- Berkas foto dan musik dari panel admin. Disimpan di database agar tidak
-- hilang setelah redeploy atau restart server.
CREATE TABLE IF NOT EXISTS uploaded_media (
  id VARCHAR(64) PRIMARY KEY,
  undangan_id INTEGER NOT NULL REFERENCES undangan(id) ON DELETE CASCADE,
  filename VARCHAR(255) NOT NULL,
  content_type VARCHAR(100) NOT NULL,
  size INTEGER NOT NULL CHECK (size > 0),
  content BYTEA NOT NULL,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

-- 2. Tabel Tamu: tamu
CREATE TABLE IF NOT EXISTS tamu (
  id SERIAL PRIMARY KEY,
  undangan_id INTEGER REFERENCES undangan(id) ON DELETE CASCADE,
  nama VARCHAR(255) NOT NULL,
  short_code VARCHAR(16),
  hadir BOOLEAN DEFAULT NULL,
  jumlah_orang INTEGER DEFAULT 1,
  ucapan TEXT,
  rsvp_at TIMESTAMP WITHOUT TIME ZONE,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS tamu_short_code_unique
  ON tamu (LOWER(short_code))
  WHERE short_code IS NOT NULL;

-- 3. Tabel Konfirmasi Kehadiran: rsvp
CREATE TABLE IF NOT EXISTS rsvp (
  id SERIAL PRIMARY KEY,
  undangan_id INTEGER REFERENCES undangan(id) ON DELETE CASCADE,
  nama VARCHAR(255) NOT NULL,
  hadir BOOLEAN NOT NULL DEFAULT TRUE,
  ucapan TEXT,
  created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Indeks untuk mempercepat panel admin & pencocokan RSVP per undangan.
CREATE INDEX IF NOT EXISTS tamu_undangan_idx ON tamu (undangan_id);
CREATE INDEX IF NOT EXISTS rsvp_undangan_idx ON rsvp (undangan_id);

-- 3b. Penghitung rate limit bersama (shared antar instance aplikasi).
CREATE TABLE IF NOT EXISTS rate_limit_counters (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at TIMESTAMPTZ NOT NULL
);

-- 4. Tabel Pesanan Masuk (Alur Opsi B: konfirmasi admin)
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
  nominal INTEGER,
  metode_bayar VARCHAR(60),
  status_bayar VARCHAR(20) NOT NULL DEFAULT 'paid',
  fitur JSONB NOT NULL DEFAULT '[]'::jsonb,
  layout_id VARCHAR(40) NOT NULL DEFAULT 'ringkas',
  undangan_id INTEGER REFERENCES undangan(id) ON DELETE SET NULL,
  confirmed_at TIMESTAMP WITHOUT TIME ZONE,
  created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pesanan_status_idx ON pesanan (status, created_at DESC);

-- 5. Tabel Transaksi Keuangan Manual (Pemasukan & Pengeluaran Admin)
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

-- 5b. Tabel Harga Per Tema Undangan (dinamis dikelola admin)
CREATE TABLE IF NOT EXISTS harga_tema (
  tema_id VARCHAR(100) PRIMARY KEY,
  nominal INTEGER NOT NULL CHECK (nominal > 0),
  label_prefix VARCHAR(40) NOT NULL DEFAULT 'Mulai',
  updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
);

-- 6. Pengaturan Kontak & Sosial Media Beranda (singleton id = 1)
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  whatsapp VARCHAR(40) NOT NULL DEFAULT '',
  email VARCHAR(255) NOT NULL DEFAULT '',
  jam_layanan VARCHAR(120) NOT NULL DEFAULT 'Setiap hari · 08.00 – 21.00 WIB',
  lokasi VARCHAR(180) NOT NULL DEFAULT 'Indramayu — Indonesia',
  instagram_url TEXT NOT NULL DEFAULT '',
  tiktok_url TEXT NOT NULL DEFAULT '',
  facebook_url TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- 8. Gambar QRIS pembayaran PRIVATE (ditampilkan per pesanan di checkout).
--    Singleton id = 1. Disimpan sebagai BYTEA dan hanya dibaca lewat route
--    admin terautentikasi (/api/admin/qris-statis) — tidak pernah disajikan
--    lewat /api/media/* yang publik. Lihat migrations/013_qris_statis_private.sql

CREATE TABLE IF NOT EXISTS qris_statis (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  filename VARCHAR(255) NOT NULL,
  content_type VARCHAR(100) NOT NULL,
  size INTEGER NOT NULL CHECK (size > 0),
  content BYTEA NOT NULL,
  -- Payload EMVCo merchant (private, server-only) untuk QRIS dinamis per pesanan.
  payload TEXT,
  updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Data Awal Contoh Undangan
-- Token di bawah hanya contoh. Ganti lewat panel /admin setelah login.
INSERT INTO undangan (
  id, slug, nama_anak, nama_orang_tua, tanggal, jam, lokasi, akses_token, hiburan, ayat, turut_mengundang, orang_berbahagia, rekening, data_json
) VALUES (
  1,
  'khitanan-zayyan-arkana-alfarizqi',
  'Zayyan Arkana Alfarizqi',
  'Bpk. Kastam - Ibu Sarinih',
  '2026-11-18',
  '08:00:00',
  'Desa Rambatan Kulon (Bangkir) Rt. 07 Rw. 01 blok Kangkung Kec. Lohbener Kab. Indramayu',
  'ganti-token-tuan-rumah',
  'Seni Reog Vikar Group',
  'Dizana zakaria memohon kepada Tuhannya ia berkata : Ya Tuhanku anugerahkanlah aku seorang anak yang baik dari sisimu, sesungguhnya engkau maha mendengar do''a',
  '[
    "Bpk. Sardi - Ibu Dariyah, Arahan Kidul",
    "Bpk. Salim - Ibu Sat, Bangkir Gg. Macan",
    "Bpk. Kusen, Alm. - Ibu Rofiah, Lobener Lor blok Masjid",
    "Bpk. H. Tanya, Karanggetas"
  ]'::jsonb,
  '[
    {
      "nama": "Bpk. KASTAM",
      "keterangan": "Bin Bpk. Rekiwan, Alm. - Ibu Minah, Almh.\n(Telukagung)"
    },
    {
      "nama": "Ibu SARINIH",
      "keterangan": "Binti Bpk. Kartam, Alm. - Ibu Sari, Almh.\n(Rambatan Kulon-Bangkir)"
    }
  ]'::jsonb,
  '[
    { "type": "bank", "label": "BCA", "no": "[NO. REKENING]", "name": "[NAMA PEMILIK]" },
    { "type": "bank", "label": "BRI", "no": "[NO. REKENING]", "name": "[NAMA PEMILIK]" },
    { "type": "bank", "label": "Mandiri", "no": "[NO. REKENING]", "name": "[NAMA PEMILIK]" },
    { "type": "bank", "label": "BNI", "no": "[NO. REKENING]", "name": "[NAMA PEMILIK]" },
    { "type": "bank", "label": "BSI", "no": "[NO. REKENING]", "name": "[NAMA PEMILIK]" },
    { "type": "wallet", "label": "DANA", "no": "[NO. HP]", "name": "[NAMA PEMILIK]" },
    { "type": "wallet", "label": "OVO", "no": "[NO. HP]", "name": "[NAMA PEMILIK]" },
    { "type": "wallet", "label": "GoPay", "no": "[NO. HP]", "name": "[NAMA PEMILIK]" }
  ]'::jsonb,
  '{
    "judul_sampul": "UNDANGAN",
    "tanggal_sampul": "Rabu, 18 November 2026",
    "label_acara": "Khitanan :",
    "tempat_singkat": "Rambatan Kulon, November 2026",
    "hari_acara": "Rabu malam Kamis",
    "tanggal_acara": "18 – 19 November 2026",
    "jam_acara": "Pkl. 08.00 Wib s/d Selesai",
    "sekeluarga": "Sekeluarga",
    "alamat_keluarga": "Desa Rambatan Kulon (Bangkir) Rt. 07 Rw. 01\nblok Kangkung Kec. Lohbener\nKab. Indramayu",
    "footer_text": "Terima kasih atas do''a restu Bapak/Ibu/Saudara/i"
  }'::jsonb
) ON CONFLICT (id) DO NOTHING;

