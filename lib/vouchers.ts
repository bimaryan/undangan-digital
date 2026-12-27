import type { PoolClient } from "pg";
import pool from "./db";

export class VoucherError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VoucherError";
  }
}

export type VoucherRecord = {
  id: number;
  kode: string;
  nama: string;
  diskon_persen: number;
  kuota: number;
  terpakai: number;
  is_active: boolean;
  berlaku_hingga: string | null;
  created_at: string;
  updated_at: string;
};

export type VoucherPricingResult = {
  harga_awal: number;
  diskon_persen: number;
  diskon_nominal: number;
  total_bayar: number;
};

export function normalizeVoucherCode(raw?: string | null): string {
  if (typeof raw !== "string") return "";
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 40);
}

export function calculateVoucherPricing(
  baseNominal: number,
  diskonPersen: number
): VoucherPricingResult {
  const hargaAwal = Math.max(0, Math.round(Number(baseNominal) || 0));
  const pct = Math.max(0, Math.min(100, Math.round(Number(diskonPersen) || 0)));
  const diskonNominal = Math.min(hargaAwal, Math.round((hargaAwal * pct) / 100));
  const totalBayar = Math.max(0, hargaAwal - diskonNominal);
  return {
    harga_awal: hargaAwal,
    diskon_persen: pct,
    diskon_nominal: diskonNominal,
    total_bayar: totalBayar,
  };
}

let vouchersSchemaReady: Promise<void> | undefined;

export function ensureVouchersSchema(): Promise<void> {
  if (!vouchersSchemaReady) {
    vouchersSchemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS vouchers (
          id SERIAL PRIMARY KEY,
          kode VARCHAR(40) NOT NULL UNIQUE,
          nama VARCHAR(120) NOT NULL DEFAULT '',
          diskon_persen INTEGER NOT NULL CHECK (diskon_persen >= 1 AND diskon_persen <= 100),
          kuota INTEGER NOT NULL CHECK (kuota >= 1),
          terpakai INTEGER NOT NULL DEFAULT 0 CHECK (terpakai >= 0),
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          berlaku_hingga DATE,
          created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_vouchers_upper_kode ON vouchers (UPPER(kode))
      `);
    })().catch((err) => {
      vouchersSchemaReady = undefined;
      throw err;
    });
  }
  return vouchersSchemaReady;
}

function isExpiredDate(isoDate?: string | null): boolean {
  if (!isoDate) return false;
  const todayJakarta = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  return isoDate < todayJakarta;
}

export async function listVouchers(): Promise<VoucherRecord[]> {
  await ensureVouchersSchema();
  const res = await pool.query<VoucherRecord>(
    `SELECT
       id, kode, nama, diskon_persen, kuota, terpakai, is_active,
       berlaku_hingga::text AS berlaku_hingga,
       created_at::text AS created_at,
       updated_at::text AS updated_at
     FROM vouchers
     ORDER BY is_active DESC, created_at DESC, id DESC`
  );
  return res.rows;
}

export async function getVoucherByCode(rawKode: string): Promise<VoucherRecord | null> {
  const kode = normalizeVoucherCode(rawKode);
  if (!kode) return null;
  await ensureVouchersSchema();
  const res = await pool.query<VoucherRecord>(
    `SELECT
       id, kode, nama, diskon_persen, kuota, terpakai, is_active,
       berlaku_hingga::text AS berlaku_hingga,
       created_at::text AS created_at,
       updated_at::text AS updated_at
     FROM vouchers
     WHERE UPPER(kode) = $1
     LIMIT 1`,
    [kode]
  );
  return res.rows[0] ?? null;
}

export async function validateVoucherForCheckout(rawKode: string): Promise<{
  voucher: VoucherRecord;
  sisaKuota: number;
}> {
  const kode = normalizeVoucherCode(rawKode);
  if (!kode || kode.length < 3) {
    throw new VoucherError("Masukkan kode voucher minimal 3 karakter.");
  }

  const voucher = await getVoucherByCode(kode);
  if (!voucher) {
    throw new VoucherError(`Kode voucher "${kode}" tidak ditemukan.`);
  }
  if (!voucher.is_active) {
    throw new VoucherError(`Kode voucher "${voucher.kode}" sedang tidak aktif.`);
  }
  if (isExpiredDate(voucher.berlaku_hingga)) {
    throw new VoucherError(`Masa berlaku voucher "${voucher.kode}" sudah berakhir.`);
  }
  const sisaKuota = Math.max(0, voucher.kuota - voucher.terpakai);
  if (sisaKuota <= 0) {
    throw new VoucherError(`Kuota penggunaan voucher "${voucher.kode}" sudah habis.`);
  }

  return { voucher, sisaKuota };
}

/**
 * Klaim 1 kuota voucher secara atomik di dalam transaksi database pembuatan pesanan.
 * Menggunakan row lock PostgreSQL pada UPDATE agar klik paralel di sisa kuota terakhir
 * tidak pernah melebihi batas kuota.
 */
export async function claimVoucherInTransaction(
  client: PoolClient,
  rawKode: string
): Promise<VoucherRecord> {
  const kode = normalizeVoucherCode(rawKode);
  if (!kode) {
    throw new VoucherError("Kode voucher tidak valid.");
  }

  await ensureVouchersSchema();

  const existingRes = await client.query<VoucherRecord>(
    `SELECT
       id, kode, nama, diskon_persen, kuota, terpakai, is_active,
       berlaku_hingga::text AS berlaku_hingga,
       created_at::text AS created_at,
       updated_at::text AS updated_at
     FROM vouchers
     WHERE UPPER(kode) = $1
     FOR UPDATE`,
    [kode]
  );

  const voucher = existingRes.rows[0];
  if (!voucher) {
    throw new VoucherError(`Kode voucher "${kode}" tidak ditemukan.`);
  }
  if (!voucher.is_active) {
    throw new VoucherError(`Kode voucher "${voucher.kode}" sedang tidak aktif.`);
  }
  if (isExpiredDate(voucher.berlaku_hingga)) {
    throw new VoucherError(`Masa berlaku voucher "${voucher.kode}" sudah berakhir.`);
  }
  if (voucher.terpakai >= voucher.kuota) {
    throw new VoucherError(`Kuota penggunaan voucher "${voucher.kode}" sudah habis.`);
  }

  const updated = await client.query<VoucherRecord>(
    `UPDATE vouchers
     SET terpakai = terpakai + 1, updated_at = NOW()
     WHERE id = $1
     RETURNING
       id, kode, nama, diskon_persen, kuota, terpakai, is_active,
       berlaku_hingga::text AS berlaku_hingga,
       created_at::text AS created_at,
       updated_at::text AS updated_at`,
    [voucher.id]
  );
  return updated.rows[0];
}

export async function releaseVoucherUsage(
  client: PoolClient,
  rawKode?: string | null
): Promise<void> {
  const kode = normalizeVoucherCode(rawKode);
  if (!kode) return;
  await ensureVouchersSchema();
  await client.query(
    `UPDATE vouchers
     SET terpakai = GREATEST(0, terpakai - 1), updated_at = NOW()
     WHERE UPPER(kode) = $1`,
    [kode]
  );
}

export async function createVoucher(input: {
  kode: string;
  nama?: string;
  diskon_persen: number;
  kuota: number;
  is_active?: boolean;
  berlaku_hingga?: string | null;
}): Promise<VoucherRecord> {
  await ensureVouchersSchema();

  const kode = normalizeVoucherCode(input.kode);
  if (!kode || kode.length < 3) {
    throw new VoucherError("Kode voucher minimal 3 karakter (huruf, angka, tanda - atau _).");
  }
  const nama = (input.nama || "").trim().slice(0, 120);
  const diskonPersen = Math.round(Number(input.diskon_persen));
  if (!Number.isFinite(diskonPersen) || diskonPersen < 1 || diskonPersen > 100) {
    throw new VoucherError("Persentase diskon harus antara 1% hingga 100%.");
  }
  const kuota = Math.round(Number(input.kuota));
  if (!Number.isFinite(kuota) || kuota < 1 || kuota > 100000) {
    throw new VoucherError("Kuota penggunaan harus antara 1 hingga 100.000.");
  }
  const isActive = input.is_active !== false;
  const cleanDate =
    input.berlaku_hingga && /^\d{4}-\d{2}-\d{2}$/.test(input.berlaku_hingga.trim())
      ? input.berlaku_hingga.trim()
      : null;

  try {
    const res = await pool.query<VoucherRecord>(
      `INSERT INTO vouchers (kode, nama, diskon_persen, kuota, is_active, berlaku_hingga)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING
         id, kode, nama, diskon_persen, kuota, terpakai, is_active,
         berlaku_hingga::text AS berlaku_hingga,
         created_at::text AS created_at,
         updated_at::text AS updated_at`,
      [kode, nama, diskonPersen, kuota, isActive, cleanDate]
    );
    return res.rows[0];
  } catch (err) {
    if ((err as { code?: string })?.code === "23505") {
      throw new VoucherError(`Kode voucher "${kode}" sudah digunakan. Gunakan kode lain.`);
    }
    throw err;
  }
}

export async function updateVoucher(
  id: number,
  input: {
    nama?: string;
    diskon_persen?: number;
    kuota?: number;
    is_active?: boolean;
    berlaku_hingga?: string | null;
  }
): Promise<VoucherRecord | null> {
  await ensureVouchersSchema();

  const existingRes = await pool.query<VoucherRecord>(
    `SELECT
       id, kode, nama, diskon_persen, kuota, terpakai, is_active,
       berlaku_hingga::text AS berlaku_hingga,
       created_at::text AS created_at,
       updated_at::text AS updated_at
     FROM vouchers
     WHERE id = $1`,
    [id]
  );
  const existing = existingRes.rows[0];
  if (!existing) return null;

  const nama =
    input.nama !== undefined ? input.nama.trim().slice(0, 120) : existing.nama;
  const diskonPersen =
    input.diskon_persen !== undefined
      ? Math.round(Number(input.diskon_persen))
      : existing.diskon_persen;
  if (!Number.isFinite(diskonPersen) || diskonPersen < 1 || diskonPersen > 100) {
    throw new VoucherError("Persentase diskon harus antara 1% hingga 100%.");
  }

  const kuota =
    input.kuota !== undefined ? Math.round(Number(input.kuota)) : existing.kuota;
  if (!Number.isFinite(kuota) || kuota < 1 || kuota > 100000) {
    throw new VoucherError("Kuota penggunaan harus antara 1 hingga 100.000.");
  }
  if (kuota < existing.terpakai) {
    throw new VoucherError(
      `Kuota tidak boleh lebih kecil dari jumlah yang sudah terpakai (${existing.terpakai}).`
    );
  }

  const isActive =
    input.is_active !== undefined ? Boolean(input.is_active) : existing.is_active;

  let berlakuHingga = existing.berlaku_hingga;
  if (input.berlaku_hingga !== undefined) {
    const raw = (input.berlaku_hingga || "").trim();
    if (!raw) {
      berlakuHingga = null;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      berlakuHingga = raw;
    } else {
      throw new VoucherError("Format tanggal berlaku tidak valid.");
    }
  }

  const res = await pool.query<VoucherRecord>(
    `UPDATE vouchers
     SET nama = $1,
         diskon_persen = $2,
         kuota = $3,
         is_active = $4,
         berlaku_hingga = $5,
         updated_at = NOW()
     WHERE id = $6
     RETURNING
       id, kode, nama, diskon_persen, kuota, terpakai, is_active,
       berlaku_hingga::text AS berlaku_hingga,
       created_at::text AS created_at,
       updated_at::text AS updated_at`,
    [nama, diskonPersen, kuota, isActive, berlakuHingga, id]
  );
  return res.rows[0] ?? null;
}

export async function deleteVoucher(id: number): Promise<boolean> {
  await ensureVouchersSchema();
  const res = await pool.query(`DELETE FROM vouchers WHERE id = $1`, [id]);
  return (res.rowCount ?? 0) > 0;
}
