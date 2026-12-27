import { randomBytes, timingSafeEqual } from "crypto";
import pool from "./db";
import type { OrderRecord } from "./orders";
import { normalizeIntakeStatus, sanitizeOrderIntakeData } from "./orderIntake";

let intakeSchemaReady: Promise<void> | undefined;

async function ensureIntakeColumns(): Promise<void> {
  if (!intakeSchemaReady) {
    intakeSchemaReady = (async () => {
      await pool.query(`
        ALTER TABLE pesanan
          ADD COLUMN IF NOT EXISTS fitur JSONB NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS layout_id VARCHAR(40) NOT NULL DEFAULT 'ringkas',
          ADD COLUMN IF NOT EXISTS intake_token VARCHAR(64),
          ADD COLUMN IF NOT EXISTS intake_status VARCHAR(20) NOT NULL DEFAULT 'empty',
          ADD COLUMN IF NOT EXISTS intake_data JSONB NOT NULL DEFAULT '{}'::jsonb,
          ADD COLUMN IF NOT EXISTS intake_updated_at TIMESTAMP WITHOUT TIME ZONE;
      `);
      const missing = await pool.query<{ id: number }>(
        `SELECT id FROM pesanan WHERE intake_token IS NULL OR TRIM(intake_token) = ''`
      );
      for (const row of missing.rows) {
        await pool.query(`UPDATE pesanan SET intake_token = $1 WHERE id = $2`, [
          randomBytes(16).toString("hex"),
          row.id,
        ]);
      }
    })().catch((err) => {
      intakeSchemaReady = undefined;
      throw err;
    });
  }
  return intakeSchemaReady;
}

export async function getOrderWithIntakeByCode(kode: string): Promise<OrderRecord | null> {
  await ensureIntakeColumns();
  const res = await pool.query<OrderRecord>(
    `SELECT
       id, kode_pesanan, kategori, tema_id, nama_tema, nama_pemesan, whatsapp,
       judul_acara, tanggal_acara::text AS tanggal_acara, catatan, fitur, layout_id, status,
       nominal, metode_bayar, status_bayar, undangan_id, confirmed_at, created_at,
       intake_token, intake_status, intake_data, intake_updated_at::text AS intake_updated_at
     FROM pesanan
     WHERE kode_pesanan = $1
     LIMIT 1`,
    [kode]
  );
  return res.rows[0] ?? null;
}

export async function findOrderByCodeAndIntakeToken(
  kode: string,
  token: string
): Promise<OrderRecord | null> {
  const cleanKode = kode.trim();
  const cleanToken = token.trim();
  if (!cleanKode || !cleanToken) return null;

  const order = await getOrderWithIntakeByCode(cleanKode);
  const expected = (order?.intake_token || "").trim();
  if (!order || !expected) {
    const b = Buffer.from(cleanToken);
    timingSafeEqual(b, Buffer.alloc(b.length));
    return null;
  }

  const a = Buffer.from(expected);
  const b = Buffer.from(cleanToken);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return order;
}

export async function saveOrderIntakeData(input: {
  kode: string;
  token: string;
  status: "draft" | "submitted";
  data: unknown;
}): Promise<OrderRecord | null> {
  const order = await findOrderByCodeAndIntakeToken(input.kode, input.token);
  if (!order) return null;

  const sanitized = sanitizeOrderIntakeData(input.data);
  const nextStatus = normalizeIntakeStatus(input.status);

  const res = await pool.query<OrderRecord>(
    `UPDATE pesanan
     SET intake_data = $1::jsonb,
         intake_status = $2,
         intake_updated_at = NOW()
     WHERE id = $3
     RETURNING
       id, kode_pesanan, kategori, tema_id, nama_tema, nama_pemesan, whatsapp,
       judul_acara, tanggal_acara::text AS tanggal_acara, catatan, fitur, layout_id, status,
       nominal, metode_bayar, status_bayar, undangan_id, confirmed_at, created_at,
       intake_token, intake_status, intake_data, intake_updated_at::text AS intake_updated_at`,
    [JSON.stringify(sanitized), nextStatus, order.id]
  );
  return res.rows[0] ?? null;
}
