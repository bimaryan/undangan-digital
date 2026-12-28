import { randomBytes, timingSafeEqual } from "crypto";
import pool from "./db";
import { getCategoryById, getThemeById, DEFAULT_THEME_ID } from "@/themes";
import type { CategoryId } from "@/themes/types";
import {
  getRecommendedLayout,
  sanitizeFeatures,
  sanitizeLayoutId,
  type FeatureId,
  type LayoutId,
} from "./orderPresets";
import { isValidHostToken, normalizeHostToken } from "./session";
import { getThemePrice } from "./themePrices";
import { normalizeWaNumber } from "./waBot";
import {
  normalizeIntakeStatus,
  sanitizeOrderIntakeData,
  type IntakeStatus,
  type OrderIntakeData,
} from "./orderIntake";
import {
  calculateVoucherPricing,
  claimVoucherInTransaction,
  normalizeVoucherCode,
  releaseVoucherUsage,
  VoucherError,
} from "./vouchers";

export { VoucherError };

export class ThemeUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ThemeUnavailableError";
  }
}

export type OrderStatus = "pending" | "confirmed" | "cancelled";

export type OrderRecord = {
  id: number;
  kode_pesanan: string;
  kategori: CategoryId;
  tema_id: string;
  nama_tema: string;
  nama_pemesan: string;
  whatsapp: string;
  judul_acara: string | null;
  tanggal_acara: string | null;
  catatan: string | null;
  fitur?: FeatureId[];
  layout_id?: LayoutId;
  status: OrderStatus;
  undangan_id: number | null;
  confirmed_at: string | null;
  created_at: string;
  undangan_slug?: string | null;
  undangan_akses_token?: string | null;
  undangan_nama_anak?: string | null;
  undangan_status?: "active" | "archived" | null;
  nominal?: number | null;
  harga_awal?: number | null;
  voucher_kode?: string | null;
  diskon_persen?: number | null;
  diskon_nominal?: number | null;
  metode_bayar?: string | null;
  status_bayar?: string | null;
  intake_token?: string | null;
  intake_status?: IntakeStatus;
  intake_data?: OrderIntakeData | null;
  intake_updated_at?: string | null;
  intake_seen_at?: string | null;
};

const REQUIRED_TABLES = [
  "undangan",
  "users",
  "pesanan",
  "uploaded_media",
  "tamu",
  "rsvp",
  "rate_limit_counters",
];
const REQUIRED_COLUMNS: Array<[string, string]> = [
  ["undangan", "token_version"],
  ["undangan", "kategori"],
  ["undangan", "tema_id"],
  ["undangan", "status"],
  ["undangan", "archived_at"],
  ["users", "session_version"],
];

let schemaCheck: Promise<void> | undefined;

export function assertDbSchema(): Promise<void> {
  if (!schemaCheck) {
    schemaCheck = (async () => {
      const [tables, columns] = await Promise.all([
        pool.query<{ table_name: string }>(
          `SELECT table_name FROM information_schema.tables
           WHERE table_schema = current_schema() AND table_name = ANY($1::text[])`,
          [REQUIRED_TABLES]
        ),
        pool.query<{ table_name: string; column_name: string }>(
          `SELECT table_name, column_name FROM information_schema.columns
           WHERE table_schema = current_schema()
             AND table_name = ANY($1::text[]) AND column_name = ANY($2::text[])`,
          [["undangan", "users"], REQUIRED_COLUMNS.map((entry) => entry[1])]
        ),
      ]);

      const foundTables = new Set(tables.rows.map((row) => row.table_name));
      const foundColumns = new Set(
        columns.rows.map((row) => `${row.table_name}.${row.column_name}`)
      );
      const missing = [
        ...REQUIRED_TABLES.filter((table) => !foundTables.has(table)).map(
          (table) => `tabel ${table}`
        ),
        ...REQUIRED_COLUMNS.filter(
          ([table, column]) => !foundColumns.has(`${table}.${column}`)
        ).map(([table, column]) => `kolom ${table}.${column}`),
      ];

      if (missing.length > 0) {
        throw new Error(
          `Skema database belum lengkap (${missing.join(", ")}). ` +
            `Jalankan psql "$DATABASE_URL" -f schema.sql untuk database baru, atau ` +
            `migrations/001_auth.sql, 002_admin_session.sql, 003_orders_and_multi_theme.sql, ` +
            `004_invitation_archive.sql, 005_rate_limits.sql untuk database yang sudah ada.`
        );
      }
    })().catch((error) => {
      schemaCheck = undefined;
      throw error;
    });
  }
  return schemaCheck;
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function generateRandomHostToken(length = 10): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(length);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

function generateOrderCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = randomBytes(2).toString("hex").toUpperCase();
  return `INV-${yy}${mm}${dd}-${rand}`;
}

function generateIntakeToken(): string {
  return randomBytes(16).toString("hex");
}

let orderPresetColsReady: Promise<void> | undefined;

async function ensureOrderPresetColumns(): Promise<void> {
  if (!orderPresetColsReady) {
    orderPresetColsReady = (async () => {
      await pool.query(`
        ALTER TABLE pesanan
          ADD COLUMN IF NOT EXISTS fitur JSONB NOT NULL DEFAULT '[]'::jsonb,
          ADD COLUMN IF NOT EXISTS layout_id VARCHAR(40) NOT NULL DEFAULT 'ringkas',
          ADD COLUMN IF NOT EXISTS intake_token VARCHAR(64),
          ADD COLUMN IF NOT EXISTS intake_status VARCHAR(20) NOT NULL DEFAULT 'empty',
          ADD COLUMN IF NOT EXISTS intake_data JSONB NOT NULL DEFAULT '{}'::jsonb,
          ADD COLUMN IF NOT EXISTS intake_updated_at TIMESTAMP WITHOUT TIME ZONE,
          ADD COLUMN IF NOT EXISTS intake_seen_at TIMESTAMP WITHOUT TIME ZONE,
          ADD COLUMN IF NOT EXISTS harga_awal INTEGER,
          ADD COLUMN IF NOT EXISTS voucher_kode VARCHAR(40),
          ADD COLUMN IF NOT EXISTS diskon_persen INTEGER NOT NULL DEFAULT 0,
          ADD COLUMN IF NOT EXISTS diskon_nominal INTEGER NOT NULL DEFAULT 0;
      `);
      // Backfill intake_token untuk pesanan lama yang belum memilikinya
      const missing = await pool.query<{ id: number }>(
        `SELECT id FROM pesanan WHERE intake_token IS NULL OR TRIM(intake_token) = ''`
      );
      for (const row of missing.rows) {
        await pool.query(`UPDATE pesanan SET intake_token = $1 WHERE id = $2`, [
          generateIntakeToken(),
          row.id,
        ]);
      }
    })().catch((err) => {
      orderPresetColsReady = undefined;
      throw err;
    });
  }
  return orderPresetColsReady;
}

const VALID_CATEGORIES = new Set<CategoryId>([
  "pernikahan",
  "khitanan",
  "ulangtahun",
  "syukuran",
  "reuni",
  "event",
]);

export async function createOrder(input: {
  tema_id?: string;
  nama_tema?: string;
  kategori?: string;
  nama_pemesan: string;
  whatsapp: string;
  judul_acara?: string;
  tanggal_acara?: string;
  catatan?: string;
  fitur?: unknown;
  layout_id?: unknown;
  voucher_kode?: string;
}): Promise<OrderRecord> {
  await assertDbSchema();
  await ensureOrderPresetColumns();

  const builtInTheme =
    getThemeById(input.tema_id) || getThemeById(slugifyText(input.nama_tema || ""));
  const fallbackTheme = getThemeById(DEFAULT_THEME_ID)!;

  const themeCategory: CategoryId = builtInTheme
    ? builtInTheme.category
    : fallbackTheme.category;

  const rawCat = input.kategori?.trim().toLowerCase();
  const requestedCat = (rawCat === "aqiqah" ? "syukuran" : rawCat) as CategoryId | undefined;
  const kategori: CategoryId =
    requestedCat && VALID_CATEGORIES.has(requestedCat) ? requestedCat : themeCategory;

  const fitur = sanitizeFeatures(input.fitur, kategori);
  const recommendedLayout = getRecommendedLayout(kategori, fitur);
  const layoutId = sanitizeLayoutId(input.layout_id, recommendedLayout);

  const rawThemeId = input.tema_id?.trim() || "";
  const isCustomRequestTheme = rawThemeId.endsWith("-custom");

  const temaId = builtInTheme
    ? builtInTheme.id
    : isCustomRequestTheme
      ? rawThemeId.slice(0, 64)
      : fallbackTheme.id;

  // Simpan snapshot harga & nama tampil tema dari database pada saat pesanan dibuat
  // agar perubahan harga / nama tema di masa depan tidak mengubah tagihan pesanan lama.
  const themePrice = await getThemePrice(temaId);
  const resolvedBuiltInName =
    themePrice.custom_name || (builtInTheme ? builtInTheme.name : fallbackTheme.name);

  const namaTema = isCustomRequestTheme
    ? input.nama_tema?.trim() || `Tema ${getCategoryById(kategori).label} (Kustom)`
    : resolvedBuiltInName;
  const cleanDate =
    input.tanggal_acara && /^\d{4}-\d{2}-\d{2}$/.test(input.tanggal_acara.trim())
      ? input.tanggal_acara.trim()
      : null;

  if (!isCustomRequestTheme && builtInTheme && themePrice.is_active === false) {
    const reason = themePrice.inactive_reason || "Sedang dalam perbaikan";
    throw new ThemeUnavailableError(
      `Tema "${resolvedBuiltInName}" sementara tidak dapat dipesan (${reason}). Anda tetap dapat melihat pratinjau tema atau memilih tema lain yang tersedia.`
    );
  }

  const requestedVoucher = normalizeVoucherCode(input.voucher_kode);

  // Gunakan transaksi agar klaim kuota voucher + pembuatan pesanan berjalan atomik
  // (bila pembuatan pesanan gagal, kuota voucher otomatis rollback).
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    let hargaAwal = themePrice.nominal;
    let finalNominal = themePrice.nominal;
    let appliedVoucherKode: string | null = null;
    let diskonPersen = 0;
    let diskonNominal = 0;

    if (requestedVoucher) {
      const claimed = await claimVoucherInTransaction(client, requestedVoucher);
      const pricing = calculateVoucherPricing(themePrice.nominal, claimed.diskon_persen);
      hargaAwal = pricing.harga_awal;
      diskonPersen = pricing.diskon_persen;
      diskonNominal = pricing.diskon_nominal;
      finalNominal = pricing.total_bayar;
      appliedVoucherKode = claimed.kode;
    }

    for (let attempt = 0; attempt < 5; attempt++) {
      const kode = generateOrderCode();
      const intakeToken = generateIntakeToken();
      try {
        await client.query("SAVEPOINT order_insert_attempt");
        const res = await client.query<OrderRecord>(
          `INSERT INTO pesanan (
            kode_pesanan, kategori, tema_id, nama_tema, nama_pemesan, whatsapp,
            judul_acara, tanggal_acara, catatan, fitur, layout_id,
            nominal, harga_awal, voucher_kode, diskon_persen, diskon_nominal, status,
            intake_token, intake_status, intake_data
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11,
            $12, $13, $14, $15, $16, 'pending',
            $17, 'empty', '{}'::jsonb
          )
          RETURNING
            id, kode_pesanan, kategori, tema_id, nama_tema, nama_pemesan, whatsapp,
            judul_acara, tanggal_acara::text AS tanggal_acara, catatan, fitur, layout_id,
            nominal, harga_awal, voucher_kode, diskon_persen, diskon_nominal,
            status, undangan_id, confirmed_at, created_at,
            intake_token, intake_status, intake_data, intake_updated_at::text AS intake_updated_at`,
          [
            kode,
            kategori,
            temaId,
            namaTema.slice(0, 120),
            input.nama_pemesan.trim().slice(0, 255),
            input.whatsapp.trim().slice(0, 40),
            input.judul_acara?.trim().slice(0, 255) || null,
            cleanDate,
            input.catatan?.trim().slice(0, 2000) || null,
            JSON.stringify(fitur),
            layoutId,
            finalNominal,
            hargaAwal,
            appliedVoucherKode,
            diskonPersen,
            diskonNominal,
            intakeToken,
          ]
        );
        await client.query("COMMIT");
        return res.rows[0];
      } catch (err) {
        await client.query("ROLLBACK TO SAVEPOINT order_insert_attempt").catch(() => {});
        if ((err as { code?: string })?.code !== "23505" || attempt === 4) throw err;
      }
    }
    throw new Error("Gagal membuat kode pesanan unik.");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function listOrders(): Promise<OrderRecord[]> {
  await assertDbSchema();
  await ensureOrderPresetColumns();
  const res = await pool.query<OrderRecord>(
    `SELECT
       p.id, p.kode_pesanan, p.kategori, p.tema_id, p.nama_tema,
       p.nama_pemesan, p.whatsapp, p.judul_acara,
       p.tanggal_acara::text AS tanggal_acara,
       p.catatan, p.fitur, p.layout_id, p.status, p.undangan_id, p.confirmed_at, p.created_at,
       p.nominal, p.harga_awal, p.voucher_kode, p.diskon_persen, p.diskon_nominal,
       p.metode_bayar, p.status_bayar,
       p.intake_token, p.intake_status, p.intake_data,
       p.intake_updated_at::text AS intake_updated_at,
       p.intake_seen_at::text AS intake_seen_at,
       u.slug AS undangan_slug,
       u.akses_token AS undangan_akses_token,
       u.nama_anak AS undangan_nama_anak,
       u.status AS undangan_status
     FROM pesanan p
     LEFT JOIN undangan u ON u.id = p.undangan_id
     ORDER BY
       CASE p.status WHEN 'pending' THEN 0 WHEN 'confirmed' THEN 1 ELSE 2 END,
       p.created_at DESC`
  );
  return res.rows;
}

export async function getPendingOrdersCount(): Promise<number> {
  await assertDbSchema();
  const res = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM pesanan WHERE status = 'pending'`
  );
  return Number(res.rows[0]?.count || 0);
}

/**
 * Masa berlaku tautan pembayaran (checkout) sejak pesanan dibuat.
 * Sengaja pendek seperti payment gateway (1 jam): lewat jendela ini QRIS
 * tidak lagi ditampilkan agar tautan lama tidak disalahgunakan / di-spam
 * tanpa batas; pelanggan menghubungi admin untuk diterbitkan ulang.
 */
export const ORDER_PAYMENT_WINDOW_MS = 60 * 60 * 1000; // 1 jam

export function getOrderPaymentDeadline(createdAt: string | Date): Date | null {
  const created = createdAt instanceof Date ? createdAt : new Date(createdAt);
  if (Number.isNaN(created.getTime())) return null;
  return new Date(created.getTime() + ORDER_PAYMENT_WINDOW_MS);
}

function whatsappDigitVariants(raw: string): string[] {
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return [];
  const variants = new Set<string>([digits]);
  if (digits.startsWith("62")) variants.add(`0${digits.slice(2)}`);
  if (digits.startsWith("0")) variants.add(`62${digits.slice(1)}`);
  if (digits.startsWith("8")) {
    variants.add(`62${digits}`);
    variants.add(`0${digits}`);
  }
  return [...variants].filter(Boolean);
}

/**
 * Anti-spam transaksi: jumlah pesanan milik nomor WA yang sama yang masih
 * pending & belum dibayar dalam jendela waktu tertentu. Dipakai route
 * pembuatan order untuk membatasi berapa transaksi menggantung yang boleh
 * dimiliki satu nomor sebelum wajib menyelesaikan pembayaran sebelumnya.
 */
export async function countUnpaidPendingOrdersByWhatsapp(
  whatsappRaw: string,
  withinHours = 24
): Promise<number> {
  const variants = whatsappDigitVariants(whatsappRaw);
  if (variants.length === 0) return 0;
  await assertDbSchema();
  const res = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM pesanan
     WHERE status = 'pending'
       AND (metode_bayar IS NULL OR TRIM(metode_bayar) = '')
       AND created_at >= NOW() - ($2 || ' hours')::interval
       AND regexp_replace(whatsapp, '[^0-9]', '', 'g') = ANY($1::text[])`,
    [variants, String(Math.max(1, Math.floor(withinHours)))]
  );
  return Number(res.rows[0]?.count || 0);
}

/**
 * Advisory lock per nomor WhatsApp (race-condition guard untuk pembuatan order).
 *
 * Pemeriksaan "jumlah pending belum dibayar" + INSERT harus atomik terhadap
 * request bersamaan dari nomor yang sama (klik ganda / dobel-submit / spam
 * paralel): tanpa kunci, dua request bisa sama-sama membaca hitungan lama
 * lalu sama-sama lolos dan membuat pesanan berlebih. Kunci session-level
 * Postgres ini membuat alur per-nomor berjalan satu-per-satu; lock otomatis
 * lepas bila koneksi putus, dan pemanggil wajib memanggil release di finally.
 */
export async function acquireWhatsappOrderLock(
  normalizedWhatsapp: string
): Promise<() => Promise<void>> {
  const client = await pool.connect();
  const lockKey = `wa-order:${normalizedWhatsapp}`;
  try {
    await client.query("SELECT pg_advisory_lock(hashtextextended($1, 0))", [lockKey]);
  } catch (err) {
    client.release();
    throw err;
  }
  let released = false;
  return async () => {
    if (released) return;
    released = true;
    try {
      await client.query("SELECT pg_advisory_unlock(hashtextextended($1, 0))", [lockKey]);
    } catch {
      // Koneksi putus di tengah jalan: lock otomatis lepas oleh server.
    } finally {
      client.release();
    }
  };
}

export async function getOrderByCode(kode: string): Promise<OrderRecord | null> {
  await assertDbSchema();
  await ensureOrderPresetColumns();
  const res = await pool.query<OrderRecord>(
    `SELECT
       id, kode_pesanan, kategori, tema_id, nama_tema, nama_pemesan, whatsapp,
       judul_acara, tanggal_acara::text AS tanggal_acara, catatan, fitur, layout_id, status,
       nominal, harga_awal, voucher_kode, diskon_persen, diskon_nominal,
       metode_bayar, status_bayar, undangan_id, confirmed_at, created_at,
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

  const order = await getOrderByCode(cleanKode);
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
       nominal, harga_awal, voucher_kode, diskon_persen, diskon_nominal,
       metode_bayar, status_bayar, undangan_id, confirmed_at, created_at,
       intake_token, intake_status, intake_data, intake_updated_at::text AS intake_updated_at`,
    [JSON.stringify(sanitized), nextStatus, order.id]
  );
  return res.rows[0] ?? null;
}

/**
 * Lookup publik yang aman untuk halaman "Cek Pembayaran": wajib cocok
 * KODE + nomor WhatsApp ternormalisasi sekaligus. Kode saja sengaja tidak
 * cukup karena formatnya pendek dan mudah ditebak/di-enumerate. Perbandingan
 * angka memakai timingSafeEqual; hasil null tidak membedakan kode salah
 * vs WA tidak cocok.
 */
export async function findOrderByCodeAndWhatsapp(
  kode: string,
  whatsappRaw: string
): Promise<OrderRecord | null> {
  const cleanKode = kode.trim();
  if (!cleanKode) return null;
  const given = normalizeWaNumber(whatsappRaw);
  const order = await getOrderByCode(cleanKode);
  if (!order) {
    // Samakan waktu eksekusi dengan jalur tidak-cocok memakai perbandingan
    // dummy, agar respons tidak membocorkan kode mana yang benar-benar ada.
    if (given) {
      const b = Buffer.from(given);
      timingSafeEqual(b, Buffer.alloc(b.length));
    }
    return null;
  }
  const expected = normalizeWaNumber(order.whatsapp);
  if (!expected || !given) return null;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return order;
}

export async function markOrderPaid(
  kode: string,
  nominal: number,
  metode: string
): Promise<boolean> {
  await assertDbSchema();
  const res = await pool.query(
    `UPDATE pesanan
     SET status_bayar = 'paid', metode_bayar = $2, nominal = $3
     WHERE kode_pesanan = $1`,
    [kode, metode.slice(0, 60), Math.max(0, Math.round(nominal))]
  );
  return (res.rowCount ?? 0) > 0;
}

export async function updateOrderStatus(
  id: number,
  status: "pending" | "cancelled"
): Promise<OrderRecord | null> {
  await assertDbSchema();
  await ensureOrderPresetColumns();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const prevRes = await client.query<{ status: OrderStatus; voucher_kode: string | null }>(
      `SELECT status, voucher_kode FROM pesanan WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const prev = prevRes.rows[0];
    if (!prev) {
      await client.query("ROLLBACK");
      return null;
    }

    // Jika pesanan yang memakai voucher dibatalkan, kembalikan kuota vouchernya secara otomatis
    if (prev.status !== "cancelled" && status === "cancelled" && prev.voucher_kode) {
      await releaseVoucherUsage(client, prev.voucher_kode);
    }

    const res = await client.query<OrderRecord>(
      `UPDATE pesanan
       SET status = $1
       WHERE id = $2
       RETURNING
         id, kode_pesanan, kategori, tema_id, nama_tema, nama_pemesan, whatsapp,
         judul_acara, tanggal_acara::text AS tanggal_acara, catatan, status,
         nominal, harga_awal, voucher_kode, diskon_persen, diskon_nominal,
         undangan_id, confirmed_at, created_at`,
      [status, id]
    );
    await client.query("COMMIT");
    return res.rows[0] ?? null;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function deleteOrder(id: number): Promise<boolean> {
  await assertDbSchema();
  const res = await pool.query(`DELETE FROM pesanan WHERE id = $1`, [id]);
  return (res.rowCount ?? 0) > 0;
}

function formatDateIndonesian(isoDate: string): string {
  try {
    const d = new Date(`${isoDate}T08:00:00+07:00`);
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return isoDate;
  }
}

export async function confirmOrderAndCreateInvitation(
  orderId: number,
  options?: { customSlug?: string; customToken?: string }
): Promise<{
  order: OrderRecord;
  undangan: {
    id: number;
    slug: string;
    akses_token: string;
    nama_anak: string;
    kategori: string;
    tema_id: string;
  };
  alreadyConfirmed: boolean;
}> {
  await assertDbSchema();
  await ensureOrderPresetColumns();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const orderRes = await client.query<OrderRecord>(
      `SELECT
         id, kode_pesanan, kategori, tema_id, nama_tema, nama_pemesan, whatsapp,
         judul_acara, tanggal_acara::text AS tanggal_acara, catatan, fitur, layout_id, status,
         undangan_id, confirmed_at, created_at
       FROM pesanan
       WHERE id = $1
       FOR UPDATE`,
      [orderId]
    );

    const order = orderRes.rows[0];
    if (!order) {
      throw new Error("NOT_FOUND");
    }

    // Jika sudah dikonfirmasi dan masih terhubung ke undangan, kembalikan langsung.
    if (order.status === "confirmed" && order.undangan_id) {
      const existingRes = await client.query(
        `SELECT id, slug, akses_token, nama_anak, kategori, tema_id FROM undangan WHERE id = $1`,
        [order.undangan_id]
      );
      if (existingRes.rows[0]) {
        await client.query("COMMIT");
        return {
          order: {
            ...order,
            undangan_slug: existingRes.rows[0].slug,
            undangan_akses_token: existingRes.rows[0].akses_token,
            undangan_nama_anak: existingRes.rows[0].nama_anak,
          },
          undangan: existingRes.rows[0],
          alreadyConfirmed: true,
        };
      }
    }

    const categoryMeta = getCategoryById(order.kategori);
    const sample = categoryMeta.sampleData;

    // 1. Tentukan slug unik
    const rawBaseSlug = options?.customSlug?.trim()
      ? slugifyText(options.customSlug)
      : slugifyText(`${order.kategori}-${order.judul_acara || order.nama_pemesan}`);
    const baseSlug = rawBaseSlug.length >= 3 ? rawBaseSlug : `${order.kategori}-${order.id}`;

    let finalSlug = baseSlug;
    for (let attempt = 0; attempt < 10; attempt++) {
      const exists = await client.query(`SELECT 1 FROM undangan WHERE slug = $1`, [finalSlug]);
      if (exists.rowCount === 0) break;
      finalSlug = `${baseSlug}-${randomBytes(2).toString("hex")}`;
    }

    // 2. Tentukan token tuan rumah unik
    let finalToken = options?.customToken?.trim()
      ? normalizeHostToken(options.customToken)
      : generateRandomHostToken(10);

    if (!isValidHostToken(finalToken)) {
      throw new Error("INVALID_TOKEN");
    }

    for (let attempt = 0; attempt < 10; attempt++) {
      const exists = await client.query(
        `SELECT 1 FROM undangan WHERE LOWER(akses_token) = LOWER($1)`,
        [finalToken]
      );
      if (exists.rowCount === 0) break;
      if (options?.customToken?.trim()) {
        throw new Error("DUPLICATE_TOKEN");
      }
      finalToken = generateRandomHostToken(10);
    }

    // 3. Siapkan data awal undangan dari pesanan + default kategori
    const namaUtama = order.judul_acara?.trim() || sample.nama_anak || order.nama_pemesan;
    const namaOrtu = order.nama_pemesan;
    const tanggal = order.tanggal_acara || (typeof sample.tanggal === "string" ? sample.tanggal : "2026-12-01");
    const jam = sample.jam || "09:00:00";
    const lokasi = sample.lokasi || "Lokasi acara akan segera dilengkapi oleh admin";
    const tanggalLabel = formatDateIndonesian(tanggal);

    const resolvedFeatures = sanitizeFeatures(order.fitur, order.kategori);
    const resolvedLayout = sanitizeLayoutId(
      order.layout_id,
      getRecommendedLayout(order.kategori, resolvedFeatures)
    );

    const dataJson = {
      ...(sample.data_json || {}),
      kategori: order.kategori,
      tema_id: order.tema_id,
      fitur: resolvedFeatures,
      layout_id: resolvedLayout,
      tanggal_sampul: tanggalLabel,
      tanggal_acara: tanggalLabel,
    };

    const insertRes = await client.query(
      `INSERT INTO undangan (
        slug, kategori, tema_id, nama_anak, nama_orang_tua, tanggal, jam, lokasi,
        akses_token, foto_cover, foto_acara, maps_url, hiburan,
        turut_mengundang, orang_berbahagia, rekening, ayat, data_json
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, '', '', '', $10, $11, $12, $13, $14, $15)
      RETURNING id, slug, akses_token, nama_anak, kategori, tema_id`,
      [
        finalSlug,
        order.kategori,
        order.tema_id,
        namaUtama,
        namaOrtu,
        tanggal,
        jam,
        lokasi,
        finalToken,
        sample.hiburan || "",
        JSON.stringify(sample.turut_mengundang || []),
        JSON.stringify(
          sample.orang_berbahagia && sample.orang_berbahagia.length > 0
            ? [{ nama: order.nama_pemesan, keterangan: "Tuan Rumah" }]
            : [{ nama: order.nama_pemesan, keterangan: "" }]
        ),
        JSON.stringify([]),
        sample.ayat || "",
        JSON.stringify(dataJson),
      ]
    );

    const newUndangan = insertRes.rows[0];

    const updatedOrderRes = await client.query<OrderRecord>(
      `UPDATE pesanan
       SET status = 'confirmed', undangan_id = $1, confirmed_at = NOW()
       WHERE id = $2
       RETURNING
         id, kode_pesanan, kategori, tema_id, nama_tema, nama_pemesan, whatsapp,
         judul_acara, tanggal_acara::text AS tanggal_acara, catatan, status,
         undangan_id, confirmed_at, created_at`,
      [newUndangan.id, orderId]
    );

    await client.query("COMMIT");

    return {
      order: {
        ...updatedOrderRes.rows[0],
        undangan_slug: newUndangan.slug,
        undangan_akses_token: newUndangan.akses_token,
        undangan_nama_anak: newUndangan.nama_anak,
      },
      undangan: newUndangan,
      alreadyConfirmed: false,
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
