import pool from "./db";
import { decodeQrisImageToPayload, isValidStaticQrisPayload } from "./qrisDynamic";

/**
 * Gambar QRIS pembayaran yang disimpan PRIVATE.
 *
 * Satu-satunya metode bayar pelanggan adalah QRIS yang ditampilkan di
 * halaman checkout per pesanan (dengan nominal persis + kode pesanan);
 * verifikasinya manual oleh admin setelah pelanggan mengirim bukti bayar
 * via WhatsApp. Berbeda dengan `uploaded_media` yang memang publik (foto
 * undangan harus bisa dibuka tamu), berkas di sini:
 * - disimpan di tabel khusus `qris_statis` (singleton id = 1) sebagai BYTEA,
 * - TIDAK PERNAH disajikan lewat `/api/media/*` publik,
 * - hanya bisa dibaca lewat route admin yang wajib sesi admin
 *   (`/api/admin/qris-statis?file=1`),
 * - dan di checkout hanya dimuat server-side sebagai data URI untuk
 *   halaman pesanan terkait (tanpa URL publik yang bisa di-hotlink).
 *
 * File ini server-only: jangan di-import dari Client Component.
 */

export const MAX_QRIS_STATIS_BYTES = 2 * 1024 * 1024; // 2 MB

export type StaticQrisMeta = {
  exists: boolean;
  filename: string | null;
  content_type: string | null;
  size: number | null;
  updated_at: string | null;
  /** True bila payload merchant tersimpan (metadata saja — payload tidak pernah ikut terkirim). */
  has_payload: boolean;
};

export type StaticQrisImage = {
  filename: string;
  content_type: string;
  size: number;
  content: Buffer;
  updated_at: string | null;
};

let qrisSchemaReady: Promise<void> | undefined;

export function ensureQrisStatisSchema(): Promise<void> {
  if (!qrisSchemaReady) {
    qrisSchemaReady = pool
      .query(`
        CREATE TABLE IF NOT EXISTS qris_statis (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          filename VARCHAR(255) NOT NULL,
          content_type VARCHAR(100) NOT NULL,
          size INTEGER NOT NULL CHECK (size > 0),
          content BYTEA NOT NULL,
          payload TEXT,
          updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
        );
      `)
      .then(() =>
        pool.query(`ALTER TABLE qris_statis ADD COLUMN IF NOT EXISTS payload TEXT;`)
      )
      .then(() => undefined)
      .catch((err) => {
        qrisSchemaReady = undefined;
        throw err;
      });
  }
  return qrisSchemaReady;
}

type QrisRow = {
  filename: string;
  content_type: string;
  size: number;
  updated_at: string | null;
  has_payload: boolean;
};

const EMPTY_META: StaticQrisMeta = {
  exists: false,
  filename: null,
  content_type: null,
  size: null,
  updated_at: null,
  has_payload: false,
};

const META_SELECT = `SELECT filename, content_type, size,
       (payload IS NOT NULL AND TRIM(payload) <> '') AS has_payload,
       updated_at::text AS updated_at
     FROM qris_statis WHERE id = 1 LIMIT 1`;

export async function getStaticQrisMeta(): Promise<StaticQrisMeta> {
  await ensureQrisStatisSchema();
  const res = await pool.query<QrisRow>(META_SELECT);
  const row = res.rows[0];
  if (!row) return EMPTY_META;
  return {
    exists: true,
    filename: row.filename,
    content_type: row.content_type,
    size: Number(row.size),
    updated_at: row.updated_at,
    has_payload: row.has_payload === true,
  };
}

export async function getStaticQrisImage(): Promise<StaticQrisImage | null> {
  await ensureQrisStatisSchema();
  const res = await pool.query<QrisRow & { content: Buffer }>(
    `SELECT filename, content_type, size, content, updated_at::text AS updated_at
     FROM qris_statis WHERE id = 1 LIMIT 1`
  );
  const row = res.rows[0];
  if (!row) return null;
  return {
    filename: row.filename,
    content_type: row.content_type,
    size: Number(row.size),
    content: row.content,
    updated_at: row.updated_at,
  };
}

/** Data URI untuk disematkan server-side di halaman checkout (tanpa URL publik). */
export async function getStaticQrisDataUri(): Promise<string | null> {
  const image = await getStaticQrisImage();
  if (!image) return null;
  return `data:${image.content_type};base64,${image.content.toString("base64")}`;
}

export async function saveStaticQrisImage(input: {
  filename: string;
  content_type: string;
  size: number;
  content: Buffer;
}): Promise<StaticQrisMeta> {
  await ensureQrisStatisSchema();
  await pool.query(
    `INSERT INTO qris_statis (id, filename, content_type, size, content, updated_at)
     VALUES (1, $1, $2, $3, $4, NOW())
     ON CONFLICT (id) DO UPDATE SET
       filename = EXCLUDED.filename,
       content_type = EXCLUDED.content_type,
       size = EXCLUDED.size,
       content = EXCLUDED.content,
       -- Gambar baru menggantikan yang lama: payload lama tidak lagi relevan
       -- untuk gambar ini, bersihkan agar tidak ada payload yatim dari gambar
       -- sebelumnya (extract ulang dilakukan setelah upload).
       payload = NULL,
       updated_at = NOW()`,
    [input.filename.slice(0, 255), input.content_type, input.size, input.content]
  );
  return getStaticQrisMeta();
}

/** Payload merchant private untuk generate QRIS dinamis (server-only). */
export async function getStaticQrisPayload(): Promise<string | null> {
  await ensureQrisStatisSchema();
  const res = await pool.query<{ payload: string | null }>(
    `SELECT payload FROM qris_statis WHERE id = 1 LIMIT 1`
  );
  const payload = res.rows[0]?.payload?.trim() ?? "";
  return payload ? payload : null;
}

export async function saveStaticQrisPayload(payload: string | null): Promise<StaticQrisMeta> {
  await ensureQrisStatisSchema();
  const clean = payload?.trim() ?? "";
  await pool.query(
    `UPDATE qris_statis SET payload = $1, updated_at = NOW() WHERE id = 1`,
    [clean ? clean : null]
  );
  return getStaticQrisMeta();
}

/**
 * Decode payload dari gambar QRIS yang tersimpan lalu simpan ke kolom payload.
 * Mengembalikan true bila payload berhasil diekstrak & valid.
 */
export async function extractStaticQrisPayloadFromImage(): Promise<boolean> {
  const image = await getStaticQrisImage();
  if (!image) return false;
  const decoded = decodeQrisImageToPayload(image.content, image.content_type);
  if (!decoded || !isValidStaticQrisPayload(decoded)) return false;
  // Race guard: hanya simpan bila gambar di DB masih persis gambar yang
  // baru saja di-decode. Bila admin lain menunggah gambar baru di tengah
  // proses, UPDATE ini tidak mengenai baris mana pun (0 rows) dan payload
  // lama tidak tertukar ke gambar baru.
  const res = await pool.query(
    `UPDATE qris_statis SET payload = $1, updated_at = NOW()
     WHERE id = 1 AND content = $2`,
    [decoded.trim(), image.content]
  );
  return (res.rowCount ?? 0) > 0;
}

export async function deleteStaticQrisImage(): Promise<boolean> {
  await ensureQrisStatisSchema();
  const res = await pool.query(`DELETE FROM qris_statis WHERE id = 1`);
  return (res.rowCount ?? 0) > 0;
}

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "image/jpeg",
  "image/pjpeg": "image/jpeg",
  "image/png": "image/png",
  "image/webp": "image/webp",
  "image/gif": "image/gif",
  "image/avif": "image/avif",
  "image/bmp": "image/bmp",
};

/**
 * Deteksi tipe gambar dari magic bytes (JPEG/PNG/WebP/GIF/AVIF/BMP),
 * sama seperti pola di `/api/upload`, agar file hasil rename tetap valid.
 * Mengembalikan MIME kanonis atau null bila bukan gambar yang didukung.
 */
export function detectStaticQrisImageType(buf: Buffer): string | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return IMAGE_TYPES["image/jpeg"];
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return IMAGE_TYPES["image/png"];
  }
  // GIF: GIF87a / GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return IMAGE_TYPES["image/gif"];
  }
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return IMAGE_TYPES["image/webp"];
  }
  // BMP: BM
  if (buf[0] === 0x42 && buf[1] === 0x4d) return IMAGE_TYPES["image/bmp"];
  // AVIF / ISO BMFF: ....ftypavif|avis
  if (buf[4] === 0x66 && buf[5] === 0x74 && buf[6] === 0x79 && buf[7] === 0x70) {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") return IMAGE_TYPES["image/avif"];
  }

  return null;
}
