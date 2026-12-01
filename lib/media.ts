import pool from "./db";
import { assertDbSchema } from "./orders";

const MAX_FILES_PER_UNDANGAN = 60;
const MAX_BYTES_PER_UNDANGAN = 250 * 1024 * 1024;

export class MediaQuotaError extends Error {}

export type UploadedMedia = {
  id: string;
  undangan_id: number;
  filename: string;
  content_type: string;
  size: number;
  content: Buffer;
};

export type UploadedMediaReference = Pick<
  UploadedMedia,
  "id" | "filename" | "content_type" | "size"
>;

export async function saveUploadedMedia(media: UploadedMedia) {
  await assertDbSchema();
  const usage = await pool.query<{ count: string; total: string }>(
    `SELECT COUNT(*)::text AS count, COALESCE(SUM(size), 0)::text AS total
     FROM uploaded_media WHERE undangan_id = $1`,
    [media.undangan_id]
  );
  const count = Number(usage.rows[0]?.count ?? 0);
  const total = Number(usage.rows[0]?.total ?? 0);

  if (count >= MAX_FILES_PER_UNDANGAN) {
    throw new MediaQuotaError(
      `Batas ${MAX_FILES_PER_UNDANGAN} berkas per undangan sudah tercapai. Hapus berkas lama terlebih dahulu.`
    );
  }
  if (total + media.size > MAX_BYTES_PER_UNDANGAN) {
    throw new MediaQuotaError(
      `Total penyimpanan undangan maksimal ${MAX_BYTES_PER_UNDANGAN / (1024 * 1024)} MB. Hapus berkas lama terlebih dahulu.`
    );
  }

  await pool.query(
    `INSERT INTO uploaded_media (id, undangan_id, filename, content_type, size, content)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [media.id, media.undangan_id, media.filename, media.content_type, media.size, media.content]
  );
}

export async function getUploadedMedia(id: string) {
  await assertDbSchema();
  const result = await pool.query<UploadedMedia>(
    `SELECT id, undangan_id, filename, content_type, size, content
     FROM uploaded_media
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
}

export async function getLatestUploadedAudioForUndangan(
  undanganId: number
): Promise<UploadedMediaReference | null> {
  await assertDbSchema();
  const result = await pool.query<UploadedMediaReference>(
    `SELECT id, filename, content_type, size
     FROM uploaded_media
     WHERE undangan_id = $1 AND content_type LIKE 'audio/%'
     ORDER BY created_at DESC
     LIMIT 1`,
    [undanganId]
  );
  return result.rows[0] ?? null;
}

export async function getUploadedImagesForUndangan(
  undanganId: number,
  limit = 8
): Promise<UploadedMediaReference[]> {
  await assertDbSchema();
  const result = await pool.query<UploadedMediaReference>(
    `SELECT id, filename, content_type, size
     FROM uploaded_media
     WHERE undangan_id = $1 AND content_type LIKE 'image/%'
     ORDER BY created_at DESC
     LIMIT $2`,
    [undanganId, limit]
  );
  return result.rows;
}
