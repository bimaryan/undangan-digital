-- Migrasi 014: Payload QRIS merchant PRIVATE untuk generate QRIS dinamis.
-- Payload teks EMVCo disimpan di kolom yang sama dengan gambar QRIS private
-- (qris_statis.payload) dan hanya dipakai server-side untuk membuat QR
-- dinamis per pesanan di checkout. Payload TIDAK PERNAH dikirim ke client
-- maupun ditulis di migration/repository — diisi admin lewat panel
-- (/admin/kontak) atau ekstrak otomatis dari gambar QRIS.
-- Aman dijalankan berulang (IF NOT EXISTS).

ALTER TABLE qris_statis ADD COLUMN IF NOT EXISTS payload TEXT;
