import pool from "./db";
import { ensureVouchersSchema } from "./vouchers";

export type AdminNotificationType =
  | "intake_update"
  | "pending_order"
  | "voucher_exhausted"
  | "voucher_low";

export type AdminNotificationItem = {
  id: string;
  type: AdminNotificationType;
  title: string;
  subtitle: string;
  href: string;
  timestamp: string | null;
  unread: boolean;
  kodePesanan?: string;
  orderId?: number;
};

export type AdminNotificationsPayload = {
  totalBadgeCount: number;
  pendingOrdersCount: number;
  unreadIntakeCount: number;
  voucherAlertCount: number;
  items: AdminNotificationItem[];
};

let intakeSeenColReady: Promise<void> | undefined;

export function ensureIntakeSeenColumn(): Promise<void> {
  if (!intakeSeenColReady) {
    intakeSeenColReady = pool
      .query(`
        ALTER TABLE pesanan
          ADD COLUMN IF NOT EXISTS intake_status VARCHAR(20) NOT NULL DEFAULT 'empty',
          ADD COLUMN IF NOT EXISTS intake_updated_at TIMESTAMP WITHOUT TIME ZONE,
          ADD COLUMN IF NOT EXISTS intake_seen_at TIMESTAMP WITHOUT TIME ZONE;
      `)
      .then(() => undefined)
      .catch((err) => {
        intakeSeenColReady = undefined;
        throw err;
      });
  }
  return intakeSeenColReady;
}

export async function getAdminNotifications(): Promise<AdminNotificationsPayload> {
  await Promise.all([ensureIntakeSeenColumn(), ensureVouchersSchema()]);

  const [pendingRes, intakeRes, voucherRes] = await Promise.all([
    pool.query<{
      id: number;
      kode_pesanan: string;
      nama_pemesan: string;
      nama_tema: string;
      created_at: string;
    }>(
      `SELECT id, kode_pesanan, nama_pemesan, nama_tema, created_at::text AS created_at
       FROM pesanan
       WHERE status = 'pending'
       ORDER BY created_at DESC
       LIMIT 6`
    ),
    pool.query<{
      id: number;
      kode_pesanan: string;
      nama_pemesan: string;
      nama_tema: string;
      intake_updated_at: string;
      intake_seen_at: string | null;
    }>(
      `SELECT
         id, kode_pesanan, nama_pemesan, nama_tema,
         intake_updated_at::text AS intake_updated_at,
         intake_seen_at::text AS intake_seen_at
       FROM pesanan
       WHERE status <> 'cancelled'
         AND intake_status = 'submitted'
         AND intake_updated_at IS NOT NULL
         AND (intake_seen_at IS NULL OR intake_updated_at > intake_seen_at)
       ORDER BY intake_updated_at DESC
       LIMIT 8`
    ),
    pool.query<{
      id: number;
      kode: string;
      nama: string;
      diskon_persen: number;
      kuota: number;
      terpakai: number;
      updated_at: string;
    }>(
      `SELECT
         id, kode, nama, diskon_persen, kuota, terpakai, updated_at::text AS updated_at
       FROM vouchers
       WHERE is_active = TRUE
         AND (berlaku_hingga IS NULL OR berlaku_hingga >= CURRENT_DATE)
         AND (terpakai >= kuota OR (kuota - terpakai) <= 3)
       ORDER BY (terpakai >= kuota) DESC, (kuota - terpakai) ASC, updated_at DESC
       LIMIT 5`
    ),
  ]);

  const [pendingCountRes, unreadIntakeCountRes, exhaustedCountRes] = await Promise.all([
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM pesanan WHERE status = 'pending'`
    ),
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM pesanan
       WHERE status <> 'cancelled'
         AND intake_status = 'submitted'
         AND intake_updated_at IS NOT NULL
         AND (intake_seen_at IS NULL OR intake_updated_at > intake_seen_at)`
    ),
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM vouchers
       WHERE is_active = TRUE
         AND (berlaku_hingga IS NULL OR berlaku_hingga >= CURRENT_DATE)
         AND terpakai >= kuota`
    ),
  ]);

  const pendingOrdersCount = Number(pendingCountRes.rows[0]?.count || 0);
  const unreadIntakeCount = Number(unreadIntakeCountRes.rows[0]?.count || 0);
  const exhaustedVoucherCount = Number(exhaustedCountRes.rows[0]?.count || 0);

  const items: AdminNotificationItem[] = [];

  // 1. Prioritas tertinggi: Kiriman / revisi data isi undangan dari pembeli
  for (const row of intakeRes.rows) {
    const isRevision = Boolean(row.intake_seen_at);
    items.push({
      id: `intake:${row.id}:${row.intake_updated_at}`,
      type: "intake_update",
      title: isRevision
        ? `Revisi Data Undangan · ${row.kode_pesanan}`
        : `Data Undangan Masuk · ${row.kode_pesanan}`,
      subtitle: `${row.nama_pemesan} (${row.nama_tema})`,
      href: `/admin/pesanan?intake=${encodeURIComponent(row.kode_pesanan)}`,
      timestamp: row.intake_updated_at,
      unread: true,
      kodePesanan: row.kode_pesanan,
      orderId: row.id,
    });
  }

  // 2. Peringatan kuota voucher habis / menipis
  for (const v of voucherRes.rows) {
    const sisa = Math.max(0, v.kuota - v.terpakai);
    const exhausted = sisa === 0;
    items.push({
      id: `voucher:${v.id}:${v.terpakai}`,
      type: exhausted ? "voucher_exhausted" : "voucher_low",
      title: exhausted
        ? `Kuota Voucher ${v.kode} Habis`
        : `Kuota Voucher ${v.kode} Menipis (Sisa ${sisa})`,
      subtitle: `${v.terpakai}/${v.kuota} terpakai · Diskon ${v.diskon_persen}%${v.nama ? ` · ${v.nama}` : ""}`,
      href: "/admin/voucher",
      timestamp: v.updated_at,
      unread: exhausted,
    });
  }

  // 3. Pesanan baru menunggu konfirmasi
  for (const o of pendingRes.rows) {
    items.push({
      id: `order:${o.id}`,
      type: "pending_order",
      title: `Pesanan Baru · ${o.kode_pesanan}`,
      subtitle: `${o.nama_pemesan} · ${o.nama_tema}`,
      href: `/admin/pesanan?kode=${encodeURIComponent(o.kode_pesanan)}`,
      timestamp: o.created_at,
      unread: true,
      kodePesanan: o.kode_pesanan,
      orderId: o.id,
    });
  }

  return {
    totalBadgeCount: pendingOrdersCount + unreadIntakeCount + exhaustedVoucherCount,
    pendingOrdersCount,
    unreadIntakeCount,
    voucherAlertCount: voucherRes.rows.length,
    items,
  };
}

export async function markOrderIntakeSeen(input: {
  orderId?: number;
  kodePesanan?: string;
}): Promise<void> {
  await ensureIntakeSeenColumn();
  if (input.orderId && Number.isInteger(input.orderId)) {
    await pool.query(`UPDATE pesanan SET intake_seen_at = NOW() WHERE id = $1`, [
      input.orderId,
    ]);
    return;
  }
  if (input.kodePesanan?.trim()) {
    await pool.query(`UPDATE pesanan SET intake_seen_at = NOW() WHERE kode_pesanan = $1`, [
      input.kodePesanan.trim(),
    ]);
  }
}

export async function markAllIntakesSeen(): Promise<void> {
  await ensureIntakeSeenColumn();
  await pool.query(
    `UPDATE pesanan
     SET intake_seen_at = NOW()
     WHERE status <> 'cancelled'
       AND intake_status = 'submitted'
       AND intake_updated_at IS NOT NULL
       AND (intake_seen_at IS NULL OR intake_updated_at > intake_seen_at)`
  );
}
