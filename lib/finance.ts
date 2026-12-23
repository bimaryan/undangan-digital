import pool from "./db";
import { getCategoryById, getThemeById } from "@/themes";
import type { CategoryId } from "@/themes/types";
import { assertDbSchema } from "./orders";
import { getThemePriceMap } from "./themePrices";

export type FinanceEntryType = "income" | "expense";
export type FinanceEntrySource = "order" | "manual";
export type PaymentStatus = "paid" | "partial" | "unpaid";

export type FinanceEntry = {
  key: string; // "order-12" | "tx-5"
  id: number;
  source: FinanceEntrySource;
  tipe: FinanceEntryType;
  tanggal: string; // YYYY-MM-DD
  kategori: string;
  deskripsi: string;
  nominal: number;
  defaultNominal?: number;
  isCustomNominal?: boolean;
  metode: string | null;
  status_bayar: PaymentStatus;
  referensi: string | null;
  catatan: string | null;
  kode_pesanan?: string | null;
  nama_pemesan?: string | null;
  nama_tema?: string | null;
  tema_id?: string | null;
  undangan_slug?: string | null;
  created_at: string;
};

export type FinanceBudget = {
  id: number;
  kategori: string;
  batas_bulanan: number;
  updated_at: string;
};

export type FinanceSnapshot = {
  entries: FinanceEntry[];
  budgets: FinanceBudget[];
  monthlyTarget: number;
  pendingOrdersCount: number;
  pendingOrdersValue: number;
  confirmedOrdersCount: number;
  cancelledOrdersCount: number;
};

export type ManualTransactionInput = {
  tanggal: string;
  tipe: FinanceEntryType;
  kategori: string;
  deskripsi: string;
  nominal: number;
  metode?: string | null;
  status_bayar?: PaymentStatus;
  referensi?: string | null;
  catatan?: string | null;
};

export const DEFAULT_MONTHLY_TARGET = 3_000_000;

export function normalizePaymentStatus(val: unknown): PaymentStatus {
  if (val === "partial" || val === "unpaid") return val;
  return "paid";
}

export function parsePriceLabel(label?: string | null): number {
  if (!label) return 99000;
  const digits = label.replace(/[^0-9]/g, "");
  const parsed = Number(digits);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 99000;
}

export function getThemeBasePrice(temaId?: string | null): number {
  const theme = getThemeById(temaId);
  return parsePriceLabel(theme?.priceLabel);
}

let financeSchemaPromise: Promise<void> | undefined;

export function ensureFinanceSchema(): Promise<void> {
  if (!financeSchemaPromise) {
    financeSchemaPromise = (async () => {
      await assertDbSchema();
      await pool.query(`
        ALTER TABLE pesanan
          ADD COLUMN IF NOT EXISTS nominal INTEGER,
          ADD COLUMN IF NOT EXISTS metode_bayar VARCHAR(60),
          ADD COLUMN IF NOT EXISTS status_bayar VARCHAR(20) NOT NULL DEFAULT 'paid'
      `);
      await pool.query(`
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
        )
      `);
      await pool.query(`
        ALTER TABLE transaksi_keuangan
          ADD COLUMN IF NOT EXISTS status_bayar VARCHAR(20) NOT NULL DEFAULT 'paid',
          ADD COLUMN IF NOT EXISTS referensi VARCHAR(100)
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS transaksi_keuangan_tanggal_idx
        ON transaksi_keuangan (tanggal DESC, id DESC)
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS anggaran_keuangan (
          id SERIAL PRIMARY KEY,
          kategori VARCHAR(80) UNIQUE NOT NULL,
          batas_bulanan INTEGER NOT NULL CHECK (batas_bulanan > 0),
          updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS pengaturan_keuangan (
          kunci VARCHAR(64) PRIMARY KEY,
          nilai_angka INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
        )
      `);
    })().catch((error) => {
      financeSchemaPromise = undefined;
      throw error;
    });
  }
  return financeSchemaPromise;
}

type OrderFinanceRow = {
  id: number;
  kode_pesanan: string;
  kategori: CategoryId;
  tema_id: string;
  nama_tema: string;
  nama_pemesan: string;
  judul_acara: string | null;
  status: "pending" | "confirmed" | "cancelled";
  nominal: number | null;
  metode_bayar: string | null;
  status_bayar: string | null;
  tanggal_transaksi: string;
  created_at: string;
  undangan_slug: string | null;
};

type ManualTxRow = {
  id: number;
  tanggal: string;
  tipe: FinanceEntryType;
  kategori: string;
  deskripsi: string;
  nominal: number;
  metode: string | null;
  status_bayar: string | null;
  referensi: string | null;
  catatan: string | null;
  pesanan_id: number | null;
  created_at: string;
};

type BudgetRow = {
  id: number;
  kategori: string;
  batas_bulanan: number;
  updated_at: string;
};

export async function getFinanceSnapshot(): Promise<FinanceSnapshot> {
  await ensureFinanceSchema();

  const [ordersRes, txRes, budgetRes, settingRes, themePriceMap] = await Promise.all([
    pool.query<OrderFinanceRow>(`
      SELECT
        p.id,
        p.kode_pesanan,
        p.kategori,
        p.tema_id,
        p.nama_tema,
        p.nama_pemesan,
        p.judul_acara,
        p.status,
        p.nominal,
        p.metode_bayar,
        p.status_bayar,
        TO_CHAR(COALESCE(p.confirmed_at, p.created_at), 'YYYY-MM-DD') AS tanggal_transaksi,
        COALESCE(p.confirmed_at, p.created_at)::text AS created_at,
        u.slug AS undangan_slug
      FROM pesanan p
      LEFT JOIN undangan u ON u.id = p.undangan_id
      ORDER BY COALESCE(p.confirmed_at, p.created_at) DESC, p.id DESC
    `),
    pool.query<ManualTxRow>(`
      SELECT
        id,
        TO_CHAR(tanggal, 'YYYY-MM-DD') AS tanggal,
        tipe,
        kategori,
        deskripsi,
        nominal,
        metode,
        status_bayar,
        referensi,
        catatan,
        pesanan_id,
        created_at::text AS created_at
      FROM transaksi_keuangan
      ORDER BY tanggal DESC, id DESC
    `),
    pool.query<BudgetRow>(`
      SELECT id, kategori, batas_bulanan, updated_at::text AS updated_at
      FROM anggaran_keuangan
      ORDER BY batas_bulanan DESC, kategori ASC
    `),
    pool.query<{ kunci: string; nilai_angka: number }>(`
      SELECT kunci, nilai_angka
      FROM pengaturan_keuangan
      WHERE kunci = 'target_bulanan'
    `),
    getThemePriceMap(),
  ]);

  let pendingOrdersCount = 0;
  let pendingOrdersValue = 0;
  let confirmedOrdersCount = 0;
  let cancelledOrdersCount = 0;
  const orderEntries: FinanceEntry[] = [];

  for (const row of ordersRes.rows) {
    if (row.status === "cancelled") {
      cancelledOrdersCount += 1;
      continue;
    }

    const dbThemePrice = themePriceMap.get((row.tema_id || "").toLowerCase())?.nominal;
    const basePrice = dbThemePrice ?? getThemeBasePrice(row.tema_id);
    const hasCustom =
      typeof row.nominal === "number" && Number.isFinite(row.nominal) && row.nominal >= 0;
    const effectiveNominal = hasCustom ? row.nominal! : basePrice;

    if (row.status === "pending") {
      pendingOrdersCount += 1;
      pendingOrdersValue += effectiveNominal;
      continue;
    }

    if (row.status === "confirmed") {
      confirmedOrdersCount += 1;
      const catLabel = getCategoryById(row.kategori)?.label || row.kategori;
      orderEntries.push({
        key: `order-${row.id}`,
        id: row.id,
        source: "order",
        tipe: "income",
        tanggal: row.tanggal_transaksi,
        kategori: `Undangan ${catLabel}`,
        deskripsi: `${row.nama_pemesan}${row.judul_acara ? ` · ${row.judul_acara}` : ""}`,
        nominal: effectiveNominal,
        defaultNominal: basePrice,
        isCustomNominal: hasCustom,
        metode: row.metode_bayar || "Transfer Bank",
        status_bayar: normalizePaymentStatus(row.status_bayar),
        referensi: row.kode_pesanan,
        catatan: `Tema ${row.nama_tema}`,
        kode_pesanan: row.kode_pesanan,
        nama_pemesan: row.nama_pemesan,
        nama_tema: row.nama_tema,
        tema_id: row.tema_id,
        undangan_slug: row.undangan_slug,
        created_at: row.created_at,
      });
    }
  }

  const manualEntries: FinanceEntry[] = txRes.rows.map((row) => ({
    key: `tx-${row.id}`,
    id: row.id,
    source: "manual",
    tipe: row.tipe,
    tanggal: row.tanggal,
    kategori: row.kategori,
    deskripsi: row.deskripsi,
    nominal: Number(row.nominal) || 0,
    metode: row.metode,
    status_bayar: normalizePaymentStatus(row.status_bayar),
    referensi: row.referensi,
    catatan: row.catatan,
    created_at: row.created_at,
  }));

  const entries = [...orderEntries, ...manualEntries].sort((a, b) => {
    if (a.tanggal !== b.tanggal) return a.tanggal < b.tanggal ? 1 : -1;
    return b.created_at.localeCompare(a.created_at);
  });

  const budgets: FinanceBudget[] = budgetRes.rows.map((b) => ({
    id: b.id,
    kategori: b.kategori,
    batas_bulanan: Number(b.batas_bulanan) || 0,
    updated_at: b.updated_at,
  }));

  const targetRow = settingRes.rows[0];
  const monthlyTarget =
    targetRow && Number(targetRow.nilai_angka) > 0
      ? Number(targetRow.nilai_angka)
      : DEFAULT_MONTHLY_TARGET;

  return {
    entries,
    budgets,
    monthlyTarget,
    pendingOrdersCount,
    pendingOrdersValue,
    confirmedOrdersCount,
    cancelledOrdersCount,
  };
}

export async function createFinanceTransaction(
  input: ManualTransactionInput
): Promise<FinanceEntry> {
  await ensureFinanceSchema();
  const statusBayar = normalizePaymentStatus(input.status_bayar);
  const res = await pool.query<ManualTxRow>(
    `INSERT INTO transaksi_keuangan (
      tanggal, tipe, kategori, deskripsi, nominal, metode, status_bayar, referensi, catatan
    )
    VALUES ($1::date, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING
      id,
      TO_CHAR(tanggal, 'YYYY-MM-DD') AS tanggal,
      tipe,
      kategori,
      deskripsi,
      nominal,
      metode,
      status_bayar,
      referensi,
      catatan,
      pesanan_id,
      created_at::text AS created_at`,
    [
      input.tanggal,
      input.tipe,
      input.kategori.trim().slice(0, 80),
      input.deskripsi.trim().slice(0, 255),
      Math.round(input.nominal),
      input.metode?.trim().slice(0, 60) || null,
      statusBayar,
      input.referensi?.trim().slice(0, 100) || null,
      input.catatan?.trim().slice(0, 1000) || null,
    ]
  );

  const row = res.rows[0];
  return {
    key: `tx-${row.id}`,
    id: row.id,
    source: "manual",
    tipe: row.tipe,
    tanggal: row.tanggal,
    kategori: row.kategori,
    deskripsi: row.deskripsi,
    nominal: Number(row.nominal) || 0,
    metode: row.metode,
    status_bayar: normalizePaymentStatus(row.status_bayar),
    referensi: row.referensi,
    catatan: row.catatan,
    created_at: row.created_at,
  };
}

export async function updateFinanceTransaction(
  id: number,
  input: ManualTransactionInput
): Promise<FinanceEntry | null> {
  await ensureFinanceSchema();
  const statusBayar = normalizePaymentStatus(input.status_bayar);
  const res = await pool.query<ManualTxRow>(
    `UPDATE transaksi_keuangan
     SET tanggal = $1::date,
         tipe = $2,
         kategori = $3,
         deskripsi = $4,
         nominal = $5,
         metode = $6,
         status_bayar = $7,
         referensi = $8,
         catatan = $9
     WHERE id = $10
     RETURNING
       id,
       TO_CHAR(tanggal, 'YYYY-MM-DD') AS tanggal,
       tipe,
       kategori,
       deskripsi,
       nominal,
       metode,
       status_bayar,
       referensi,
       catatan,
       pesanan_id,
       created_at::text AS created_at`,
    [
      input.tanggal,
      input.tipe,
      input.kategori.trim().slice(0, 80),
      input.deskripsi.trim().slice(0, 255),
      Math.round(input.nominal),
      input.metode?.trim().slice(0, 60) || null,
      statusBayar,
      input.referensi?.trim().slice(0, 100) || null,
      input.catatan?.trim().slice(0, 1000) || null,
      id,
    ]
  );

  const row = res.rows[0];
  if (!row) return null;
  return {
    key: `tx-${row.id}`,
    id: row.id,
    source: "manual",
    tipe: row.tipe,
    tanggal: row.tanggal,
    kategori: row.kategori,
    deskripsi: row.deskripsi,
    nominal: Number(row.nominal) || 0,
    metode: row.metode,
    status_bayar: normalizePaymentStatus(row.status_bayar),
    referensi: row.referensi,
    catatan: row.catatan,
    created_at: row.created_at,
  };
}

export async function deleteFinanceTransaction(id: number): Promise<boolean> {
  await ensureFinanceSchema();
  const res = await pool.query(`DELETE FROM transaksi_keuangan WHERE id = $1`, [id]);
  return (res.rowCount ?? 0) > 0;
}

export async function bulkDeleteFinanceTransactions(ids: number[]): Promise<number> {
  await ensureFinanceSchema();
  const valid = ids.filter((id) => Number.isSafeInteger(id) && id > 0);
  if (valid.length === 0) return 0;
  const res = await pool.query(`DELETE FROM transaksi_keuangan WHERE id = ANY($1::int[])`, [valid]);
  return res.rowCount ?? 0;
}

export async function updateOrderPayment(
  orderId: number,
  input: {
    nominal: number | null;
    metode_bayar?: string | null;
    status_bayar?: PaymentStatus;
  }
): Promise<boolean> {
  await ensureFinanceSchema();
  const cleanNominal = input.nominal === null ? null : Math.max(0, Math.round(input.nominal));
  const cleanMetode = input.metode_bayar?.trim().slice(0, 60) || null;
  const cleanStatus = normalizePaymentStatus(input.status_bayar);

  const res = await pool.query(
    `UPDATE pesanan
     SET nominal = $1,
         metode_bayar = COALESCE($2, metode_bayar),
         status_bayar = $3
     WHERE id = $4`,
    [cleanNominal, cleanMetode, cleanStatus, orderId]
  );
  return (res.rowCount ?? 0) > 0;
}

export async function updateMonthlyTarget(target: number): Promise<number> {
  await ensureFinanceSchema();
  const clean = Math.max(100_000, Math.round(target));
  await pool.query(
    `INSERT INTO pengaturan_keuangan (kunci, nilai_angka, updated_at)
     VALUES ('target_bulanan', $1, NOW())
     ON CONFLICT (kunci)
     DO UPDATE SET nilai_angka = EXCLUDED.nilai_angka, updated_at = NOW()`,
    [clean]
  );
  return clean;
}

export async function upsertFinanceBudget(
  kategori: string,
  batasBulanan: number
): Promise<FinanceBudget> {
  await ensureFinanceSchema();
  const cleanCat = kategori.trim().slice(0, 80);
  const cleanLimit = Math.max(1000, Math.round(batasBulanan));

  const res = await pool.query<BudgetRow>(
    `INSERT INTO anggaran_keuangan (kategori, batas_bulanan, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (kategori)
     DO UPDATE SET batas_bulanan = EXCLUDED.batas_bulanan, updated_at = NOW()
     RETURNING id, kategori, batas_bulanan, updated_at::text AS updated_at`,
    [cleanCat, cleanLimit]
  );
  const row = res.rows[0];
  return {
    id: row.id,
    kategori: row.kategori,
    batas_bulanan: Number(row.batas_bulanan) || 0,
    updated_at: row.updated_at,
  };
}

export async function deleteFinanceBudget(id: number): Promise<boolean> {
  await ensureFinanceSchema();
  const res = await pool.query(`DELETE FROM anggaran_keuangan WHERE id = $1`, [id]);
  return (res.rowCount ?? 0) > 0;
}
