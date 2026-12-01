import { randomBytes } from "crypto";
import pool from "./db";
import { assertDbSchema } from "./orders";

const SHORT_CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

function generateShortCode(length = 6): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += SHORT_CODE_ALPHABET[bytes[i] % SHORT_CODE_ALPHABET.length];
  }
  return out;
}

let shortCodeSchemaReady: Promise<void> | undefined;

async function ensureShortCodeColumn(): Promise<void> {
  if (!shortCodeSchemaReady) {
    shortCodeSchemaReady = (async () => {
      await pool.query(
        `ALTER TABLE tamu ADD COLUMN IF NOT EXISTS short_code VARCHAR(16)`
      );
      await pool.query(
        `CREATE UNIQUE INDEX IF NOT EXISTS tamu_short_code_unique
         ON tamu (LOWER(short_code))
         WHERE short_code IS NOT NULL`
      );
    })().catch((err) => {
      shortCodeSchemaReady = undefined;
      throw err;
    });
  }
  return shortCodeSchemaReady;
}

async function assignShortCodeToTamu(tamuId: number): Promise<string> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generateShortCode(attempt >= 3 ? 7 : 6);
    try {
      const res = await pool.query<{ short_code: string }>(
        `UPDATE tamu SET short_code = $1 WHERE id = $2 AND short_code IS NULL RETURNING short_code`,
        [code, tamuId]
      );
      if (res.rows[0]?.short_code) return res.rows[0].short_code;
      const existing = await pool.query<{ short_code: string | null }>(
        `SELECT short_code FROM tamu WHERE id = $1 LIMIT 1`,
        [tamuId]
      );
      if (existing.rows[0]?.short_code) return existing.rows[0].short_code;
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "23505") continue;
      throw err;
    }
  }
  throw new Error("Gagal membuat kode tautan pendek unik.");
}

async function insertTamuWithShortCode(undanganId: number, nama: string) {
  await ensureShortCodeColumn();
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generateShortCode(attempt >= 3 ? 7 : 6);
    try {
      const res = await pool.query(
        "INSERT INTO tamu (undangan_id, nama, short_code) VALUES ($1, $2, $3) RETURNING *",
        [undanganId, nama.trim(), code]
      );
      return res.rows[0];
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "23505") continue;
      throw err;
    }
  }
  throw new Error("Gagal menyimpan tamu dengan tautan pendek unik.");
}

export async function getShortLinkTarget(code: string) {
  await ensureShortCodeColumn();
  const clean = code.trim();
  if (!clean || clean.length > 16) return null;
  const res = await pool.query<{
    tamu_id: number;
    nama: string;
    slug: string;
  }>(
    `SELECT t.id AS tamu_id, t.nama, u.slug
     FROM tamu t
     JOIN undangan u ON u.id = t.undangan_id
     WHERE LOWER(t.short_code) = LOWER($1)
     LIMIT 1`,
    [clean]
  );
  return res.rows[0] || null;
}

export async function getUndanganBySlug(slug: string) {
  await assertDbSchema();
  // `tanggal::text` mencegah pergeseran tanggal akibat konversi DATE -> Date
  // menggunakan zona waktu server (lihat countdown & file kalender).
  const res = await pool.query(
    `SELECT u.*, u.tanggal::text AS tanggal, u.jam::text AS jam, u.archived_at::text AS archived_at
     FROM undangan u WHERE LOWER(u.slug) = LOWER($1) LIMIT 1`,
    [slug]
  );
  return res.rows[0] || null;
}

export async function getUndanganByToken(token: string) {
  const res = await pool.query(
    `SELECT u.*, u.tanggal::text AS tanggal, u.jam::text AS jam
     FROM undangan u WHERE u.akses_token = $1`,
    [token]
  );
  return res.rows[0] || null;
}

export async function getAllUndangan() {
  await assertDbSchema();
  const res = await pool.query(
    `SELECT
       u.id, u.slug, u.kategori, u.tema_id, u.nama_anak, u.nama_orang_tua,
       u.tanggal::text AS tanggal, u.jam::text AS jam, u.akses_token,
       COALESCE(u.status, 'active') AS status,
       u.archived_at::text AS archived_at,
       u.created_at,
       (SELECT COUNT(*)::int FROM tamu t WHERE t.undangan_id = u.id) AS total_tamu,
       (SELECT COUNT(*)::int FROM rsvp r WHERE r.undangan_id = u.id) AS total_rsvp
     FROM undangan u
     ORDER BY
       CASE WHEN COALESCE(u.status, 'active') = 'active' THEN 0 ELSE 1 END,
       u.created_at DESC, u.id DESC`
  );
  return res.rows;
}

export async function setUndanganStatus(id: number, status: "active" | "archived") {
  await assertDbSchema();
  const res = await pool.query(
    status === "archived"
      ? `UPDATE undangan
         SET status = 'archived', archived_at = NOW()
         WHERE id = $1
         RETURNING id, slug, status, archived_at::text AS archived_at`
      : `UPDATE undangan
         SET status = 'active', archived_at = NULL
         WHERE id = $1
         RETURNING id, slug, status, archived_at::text AS archived_at`,
    [id]
  );
  return res.rows[0] || null;
}

export async function deleteUndanganById(id: number) {
  await assertDbSchema();
  // Tabel tamu, rsvp, dan uploaded_media memiliki ON DELETE CASCADE,
  // sedangkan pesanan memiliki ON DELETE SET NULL agar riwayat order tetap terjaga.
  const res = await pool.query<{ id: number; slug: string }>(
    `DELETE FROM undangan WHERE id = $1 RETURNING id, slug`,
    [id]
  );
  return res.rows[0] || null;
}

export async function createUndangan(data: {
  slug: string;
  nama_anak: string;
  nama_orang_tua: string;
  tanggal: string;
  jam: string;
  lokasi: string;
}) {
  const token = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  const res = await pool.query(
    `INSERT INTO undangan (slug, nama_anak, nama_orang_tua, tanggal, jam, lokasi, akses_token)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [data.slug, data.nama_anak, data.nama_orang_tua, data.tanggal, data.jam, data.lokasi, token]
  );
  return res.rows[0];
}

export async function attachUploadedMedia(
  undanganId: number,
  field: "foto_cover" | "foto_acara" | "musik",
  url: string
) {
  if (field === "foto_cover") {
    await pool.query(
      "UPDATE undangan SET foto_cover = $1 WHERE id = $2",
      [url, undanganId]
    );
    return;
  }

  if (field === "foto_acara") {
    await pool.query(
      "UPDATE undangan SET foto_acara = $1 WHERE id = $2",
      [url, undanganId]
    );
    return;
  }

  // Musik disimpan di JSON karena metadata lagu (judul dan titik loop) juga
  // berada di sana. URL disimpan segera setelah upload agar tetap ada walau
  // admin me-refresh sebelum menekan tombol Simpan keseluruhan formulir.
  await pool.query(
    `UPDATE undangan
     SET data_json = jsonb_set(
       jsonb_set(COALESCE(data_json, '{}'::jsonb), '{musik_url}', to_jsonb($1::text), true),
       '{musik_disabled}',
       'false'::jsonb,
       true
     )
     WHERE id = $2`,
    [url, undanganId]
  );
}

export async function updateUndanganLengkap(id: number, body: Record<string, unknown>) {
  // `data_json` ikut ada di payload admin sebagai nilai lama dari database.
  // Terapkan lebih dulu agar nilai form terbaru di bawahnya (termasuk URL musik
  // hasil upload) tidak tertimpa lagi saat disimpan.
  const previousDataJson =
    typeof body.data_json === "object" && body.data_json !== null
      ? (body.data_json as Record<string, unknown>)
      : {};

  await assertDbSchema();

  const dataJson = {
    ...previousDataJson,
    kategori: body.kategori || previousDataJson.kategori || "khitanan",
    tema_id: body.tema_id || previousDataJson.tema_id || "biru-lavender",
    judul_sampul: body.judul_sampul || "UNDANGAN",
    tanggal_sampul: body.tanggal_sampul || "Rabu, 18 November 2026",
    label_acara: body.label_acara || "Khitanan :",
    tempat_singkat: body.tempat_singkat || "Rambatan Kulon, November 2026",
    hari_acara: body.hari_acara || "Rabu malam Kamis",
    tanggal_acara: body.tanggal_acara || "18 – 19 November 2026",
    jam_acara: body.jam_acara || "Pkl. 08.00 Wib s/d Selesai",
    sekeluarga: body.sekeluarga || "Sekeluarga",
    alamat_keluarga: body.alamat_keluarga || "",
    footer_text: body.footer_text || "Terima kasih atas do'a restu Bapak/Ibu/Saudara/i",
    musik_url: body.musik_url || "",
    musik_judul: body.musik_judul || "",
    musik_start: body.musik_start || "",
    musik_end: body.musik_end || "",
    // Menyimpan pilihan hapus secara eksplisit agar berkas audio lama tidak
    // otomatis dimunculkan lagi oleh mekanisme pemulihan di panel admin.
    musik_disabled: body.musik_disabled === true,
  };

  const res = await pool.query(
    `UPDATE undangan SET
      slug = COALESCE($1, slug),
      kategori = COALESCE($2, kategori),
      tema_id = COALESCE($3, tema_id),
      nama_anak = $4,
      nama_orang_tua = $5,
      tanggal = $6,
      jam = $7,
      lokasi = $8,
      foto_cover = $9,
      foto_acara = $10,
      maps_url = $11,
      hiburan = $12,
      turut_mengundang = $13,
      orang_berbahagia = $14,
      rekening = $15,
      ayat = $16,
      data_json = $17,
      akses_token = COALESCE($18, akses_token),
      token_version = CASE
        WHEN $18 IS NOT NULL AND $18 <> akses_token THEN token_version + 1
        ELSE token_version
      END
     WHERE id = $19 RETURNING *`,
    [
      body.slug || null,
      body.kategori || null,
      body.tema_id || null,
      body.nama_anak,
      body.nama_orang_tua,
      body.tanggal,
      body.jam,
      body.lokasi,
      body.foto_cover || null,
      body.foto_acara || null,
      body.maps_url || null,
      body.hiburan || null,
      JSON.stringify(body.turut_mengundang || []),
      JSON.stringify(body.orang_berbahagia || []),
      JSON.stringify(body.rekening || []),
      body.ayat || null,
      JSON.stringify(dataJson),
      body.akses_token || null,
      id,
    ]
  );
  return res.rows[0];
}

export async function getTamuByUndangan(undanganId: number) {
  await ensureShortCodeColumn();
  const res = await pool.query(
    `SELECT 
      t.id,
      t.undangan_id,
      t.nama,
      t.short_code,
      COALESCE(t.hadir, r.hadir) AS hadir,
      COALESCE(t.ucapan, r.ucapan) AS ucapan,
      COALESCE(t.rsvp_at, r.created_at) AS rsvp_at,
      t.created_at
     FROM tamu t
     LEFT JOIN LATERAL (
       SELECT hadir, ucapan, created_at 
       FROM rsvp 
       WHERE undangan_id = t.undangan_id AND LOWER(TRIM(nama)) = LOWER(TRIM(t.nama))
       ORDER BY created_at DESC 
       LIMIT 1
     ) r ON true
     WHERE t.undangan_id = $1
     ORDER BY t.id ASC`,
    [undanganId]
  );

  // Backfill otomatis bagi tamu lama yang belum memiliki kode tautan pendek.
  for (const row of res.rows) {
    if (!row.short_code) {
      row.short_code = await assignShortCodeToTamu(Number(row.id));
    }
  }

  return res.rows;
}

export async function tambahTamu(undanganId: number, nama: string) {
  return insertTamuWithShortCode(undanganId, nama);
}

export async function tambahBanyakTamu(undanganId: number, daftarNama: string[]) {
  const hasil = [];
  for (const nama of daftarNama) {
    const bersih = nama.trim();
    if (bersih) {
      hasil.push(await insertTamuWithShortCode(undanganId, bersih));
    }
  }
  return hasil;
}

export async function updateTamu(id: number, undanganId: number, nama: string) {
  const res = await pool.query(
    "UPDATE tamu SET nama = $1 WHERE id = $2 AND undangan_id = $3 RETURNING *",
    [nama.trim(), id, undanganId]
  );
  return res.rows[0];
}

export async function updateTamuRsvpManual(
  id: number,
  undanganId: number,
  hadir: boolean | null,
  ucapan?: string
) {
  const res = await pool.query(
    "UPDATE tamu SET hadir = $1, ucapan = COALESCE($2, ucapan), rsvp_at = NOW() WHERE id = $3 AND undangan_id = $4 RETURNING *",
    [hadir, ucapan || null, id, undanganId]
  );
  return res.rows[0];
}

export async function hapusTamu(id: number, undanganId: number) {
  await pool.query("DELETE FROM tamu WHERE id = $1 AND undangan_id = $2", [id, undanganId]);
}

export async function getRsvpByUndangan(undanganId: number) {
  const res = await pool.query(
    "SELECT * FROM rsvp WHERE undangan_id = $1 ORDER BY created_at DESC",
    [undanganId]
  );
  return res.rows;
}

export async function hapusRsvp(id: number, undanganId: number) {
  await pool.query("DELETE FROM rsvp WHERE id = $1 AND undangan_id = $2", [id, undanganId]);
}

export async function simpanRsvp(
  undanganId: number,
  nama: string,
  hadir: string,
  ucapan: string,
  tamuId?: number | null
) {
  const isHadir = hadir === "Hadir";

  // 1. Simpan catatan riwayat ke tabel rsvp
  const res = await pool.query(
    `INSERT INTO rsvp (undangan_id, nama, hadir, ucapan) VALUES ($1, $2, $3, $4) RETURNING *`,
    [undanganId, nama, isHadir, ucapan]
  );

  // 2. Perbarui data kehadiran & ucapan langsung pada baris tamu terkait
  if (tamuId) {
    await pool.query(
      `UPDATE tamu SET hadir = $1, ucapan = $2, rsvp_at = NOW() WHERE id = $3 AND undangan_id = $4`,
      [isHadir, ucapan, tamuId, undanganId]
    );
  } else if (nama && nama.trim()) {
    await pool.query(
      `UPDATE tamu SET hadir = $1, ucapan = $2, rsvp_at = NOW() 
       WHERE id = (
         SELECT id FROM tamu 
         WHERE undangan_id = $3 AND LOWER(TRIM(nama)) = LOWER(TRIM($4))
         ORDER BY id ASC LIMIT 1
       )`,
      [isHadir, ucapan, undanganId, nama.trim()]
    );
  }

  return res.rows[0];
}
