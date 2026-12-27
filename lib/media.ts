import pool from "./db";
import { assertDbSchema } from "./orders";

const MAX_FILES_PER_UNDANGAN = 60;
const MAX_BYTES_PER_UNDANGAN = 250 * 1024 * 1024;

export class MediaQuotaError extends Error {}

export type UploadedMedia = {
  id: string;
  undangan_id: number | null;
  filename: string;
  content_type: string;
  size: number;
  content: Buffer;
};

let previewMediaColumnReady: Promise<void> | undefined;

async function ensureNullableUndanganId() {
  if (!previewMediaColumnReady) {
    previewMediaColumnReady = pool
      .query(`ALTER TABLE uploaded_media ALTER COLUMN undangan_id DROP NOT NULL`)
      .then(() => undefined)
      .catch(() => {
        // Ignore if already nullable
      });
  }
  await previewMediaColumnReady;
}

export type UploadedMediaReference = Pick<
  UploadedMedia,
  "id" | "filename" | "content_type" | "size"
>;

export async function saveUploadedMedia(media: UploadedMedia) {
  await assertDbSchema();

  if (media.undangan_id === null) {
    await ensureNullableUndanganId();
    const isAudio = media.content_type.startsWith("audio/");
    const usage = await pool.query<{ count: string; total: string }>(
      isAudio
        ? `SELECT COUNT(*)::text AS count, COALESCE(SUM(size), 0)::text AS total
           FROM uploaded_media WHERE undangan_id IS NULL AND content_type LIKE 'audio/%'`
        : `SELECT COUNT(*)::text AS count, COALESCE(SUM(size), 0)::text AS total
           FROM uploaded_media WHERE undangan_id IS NULL AND content_type NOT LIKE 'audio/%'`
    );
    const count = Number(usage.rows[0]?.count ?? 0);
    const total = Number(usage.rows[0]?.total ?? 0);

    if (isAudio) {
      if (count >= 80) {
        throw new MediaQuotaError(
          "Batas 80 file audio pratinjau global tercapai. Hapus file lama terlebih dahulu."
        );
      }
      if (total + media.size > 400 * 1024 * 1024) {
        throw new MediaQuotaError(
          "Total penyimpanan audio pratinjau maksimal 400 MB."
        );
      }
    } else {
      if (count >= 1500) {
        throw new MediaQuotaError(
          "Penyimpanan foto formulir sementara penuh. Gunakan tautan Google Drive atau hubungi admin."
        );
      }
      if (total + media.size > 1500 * 1024 * 1024) {
        throw new MediaQuotaError(
          "Kapasitas penyimpanan foto sementara penuh. Gunakan tautan Google Drive atau hubungi admin."
        );
      }
    }
  } else {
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
  limit = 24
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

export async function deleteUploadedMedia(
  id: string,
  expectedUndanganId?: number
): Promise<{
  deleted: Pick<UploadedMedia, "id" | "undangan_id" | "filename" | "content_type">;
  uploadedImages: UploadedMediaReference[];
} | null> {
  await assertDbSchema();

  const deleteResult = expectedUndanganId
    ? await pool.query<Pick<UploadedMedia, "id" | "undangan_id" | "filename" | "content_type">>(
        `DELETE FROM uploaded_media
         WHERE id = $1 AND undangan_id = $2
         RETURNING id, undangan_id, filename, content_type`,
        [id, expectedUndanganId]
      )
    : await pool.query<Pick<UploadedMedia, "id" | "undangan_id" | "filename" | "content_type">>(
        `DELETE FROM uploaded_media
         WHERE id = $1
         RETURNING id, undangan_id, filename, content_type`,
        [id]
      );

  const deleted = deleteResult.rows[0];
  if (!deleted) return null;

  const mediaUrl = `/api/media/${deleted.id}`;
  if (deleted.undangan_id === null) {
    return { deleted, uploadedImages: [] };
  }

  const invRes = await pool.query<{
    foto_cover: string | null;
    foto_acara: string | null;
    data_json: Record<string, unknown> | null;
  }>(
    `SELECT foto_cover, foto_acara, data_json
     FROM undangan
     WHERE id = $1`,
    [deleted.undangan_id]
  );

  const inv = invRes.rows[0];
  if (inv) {
    let changed = false;
    const nextCover = inv.foto_cover === mediaUrl ? "" : inv.foto_cover;
    if (nextCover !== inv.foto_cover) changed = true;

    const nextAcara = inv.foto_acara === mediaUrl ? "" : inv.foto_acara;
    if (nextAcara !== inv.foto_acara) changed = true;

    const dataJson =
      inv.data_json && typeof inv.data_json === "object" ? { ...inv.data_json } : {};

    for (const key of ["foto_mempelai_pria", "foto_mempelai_wanita", "musik_url"] as const) {
      if (dataJson[key] === mediaUrl) {
        dataJson[key] = "";
        changed = true;
      }
    }

    if (Array.isArray(dataJson.gallery)) {
      let galleryChanged = false;
      const nextGallery = dataJson.gallery.map((entry: unknown) => {
        if (
          entry &&
          typeof entry === "object" &&
          (entry as { url?: unknown }).url === mediaUrl
        ) {
          galleryChanged = true;
          return { ...(entry as Record<string, unknown>), url: "" };
        }
        return entry;
      });
      if (galleryChanged) {
        dataJson.gallery = nextGallery;
        changed = true;
      }
    }

    if (changed) {
      await pool.query(
        `UPDATE undangan
         SET foto_cover = $1, foto_acara = $2, data_json = $3::jsonb
         WHERE id = $4`,
        [nextCover, nextAcara, JSON.stringify(dataJson), deleted.undangan_id]
      );
    }
  }

  const uploadedImages = await getUploadedImagesForUndangan(deleted.undangan_id);
  return { deleted, uploadedImages };
}
