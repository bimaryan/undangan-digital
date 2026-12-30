"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconExternalLink, IconSearch } from "@/components/icons";
import AdminShell from "../_components/AdminShell";
import styles from "./riwayat-pesanan.module.css";
import type { OrderRecord, OrderStatus } from "@/lib/orders";

type RiwayatPesananClientProps = {
  orders: OrderRecord[];
  adminEmail?: string;
  pendingOrdersCount?: number;
};

type Filter = "all" | OrderStatus;

function formatDate(value: string): string {
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OrderStatusText({ status }: { status: OrderStatus }) {
  if (status === "pending") {
    return <span className={styles.statusPending}>Menunggu</span>;
  }
  if (status === "confirmed") {
    return <span className={styles.statusConfirmed}>Dikonfirmasi</span>;
  }
  return <span className={styles.statusCancelled}>Dibatalkan</span>;
}

export default function RiwayatPesananClient({
  orders,
  adminEmail,
  pendingOrdersCount = 0,
}: RiwayatPesananClientProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
    router.refresh();
  };

  const counts = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      confirmed: orders.filter((o) => o.status === "confirmed").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
    }),
    [orders],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "all" && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.kode_pesanan.toLowerCase().includes(q) ||
        o.nama_pemesan.toLowerCase().includes(q) ||
        (o.judul_acara || "").toLowerCase().includes(q) ||
        (o.nama_tema || "").toLowerCase().includes(q) ||
        (o.whatsapp || "").toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

  const summary = [
    { label: "Total Pesanan", value: counts.total },
    { label: "Menunggu", value: counts.pending },
    { label: "Dikonfirmasi", value: counts.confirmed },
    { label: "Dibatalkan", value: counts.cancelled },
  ];

  const filters: Array<{ key: Filter; label: string; count: number }> = [
    { key: "all", label: "Semua", count: counts.total },
    { key: "pending", label: "Menunggu", count: counts.pending },
    { key: "confirmed", label: "Dikonfirmasi", count: counts.confirmed },
    { key: "cancelled", label: "Dibatalkan", count: counts.cancelled },
  ];

  return (
    <main className={styles.page}>
      <AdminShell
        eyebrow="Manajemen Pesanan"
        title="Riwayat Pesanan"
        subtitle="Arsip semua pesanan, termasuk yang sudah selesai atau dibatalkan. Halaman ini hanya untuk mencari — pengelolaan ada di Pesanan Masuk."
        status={<span className={styles.headCount}>{counts.total} pesanan</span>}
        email={adminEmail}
        pendingOrdersCount={pendingOrdersCount}
        onLogout={logout}
      >
        <div className={styles.container}>
          <div className={styles.summaryStrip}>
            {summary.map((s) => (
              <div key={s.label} className={styles.summaryCell}>
                <span className={styles.summaryLabel}>{s.label}</span>
                <span className={styles.summaryVal}>{s.value}</span>
              </div>
            ))}
          </div>

          <section className={styles.tablePanel}>
            <div className={styles.toolbar}>
              <div className={styles.filterGroup} role="tablist" aria-label="Filter status pesanan">
                {filters.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={filter === f.key}
                    onClick={() => setFilter(f.key)}
                    className={`${styles.filterBtn} ${
                      filter === f.key ? styles.filterBtnActive : ""
                    }`}
                  >
                    {f.label} <span className={styles.filterCount}>{f.count}</span>
                  </button>
                ))}
              </div>

              <div className={styles.searchWrap}>
                <IconSearch size={14} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari kode, pemesan, acara, tema, WhatsApp…"
                  aria-label="Cari riwayat pesanan"
                  className={styles.searchInput}
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className={styles.emptyState}>
                Tidak ada pesanan pada filter ini.
              </div>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Pesanan</th>
                      <th>Tema</th>
                      <th>Tanggal</th>
                      <th>Status</th>
                      <th className={styles.colRight}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <div className={styles.orderTitle}>
                            {order.judul_acara || order.nama_pemesan}
                          </div>
                          <div className={styles.orderSub}>
                            <span className={styles.orderCode}>{order.kode_pesanan}</span>
                            {order.judul_acara ? <span>· {order.nama_pemesan}</span> : null}
                            {order.whatsapp ? <span>· {order.whatsapp}</span> : null}
                          </div>
                        </td>
                        <td className={styles.tableMain}>{order.nama_tema || "—"}</td>
                        <td>
                          <div className={styles.tableMain}>{formatDate(order.created_at)}</div>
                          {order.confirmed_at ? (
                            <div className={styles.tableSub}>
                              Dikonfirmasi {formatDate(order.confirmed_at)}
                            </div>
                          ) : null}
                        </td>
                        <td>
                          <OrderStatusText status={order.status} />
                        </td>
                        <td className={styles.colRight}>
                          <div className={styles.rowActions}>
                            {order.undangan_slug ? (
                              <>
                                <Link
                                  href={`/admin/editor/${encodeURIComponent(order.undangan_slug)}/identitas`}
                                  prefetch={false}
                                  className={styles.rowBtn}
                                >
                                  Editor
                                </Link>
                                <a
                                  href={`/u/${order.undangan_slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={styles.rowBtn}
                                >
                                  <IconExternalLink size={11} />
                                  Publik
                                </a>
                              </>
                            ) : null}
                            <Link
                              href={`/admin/pesanan?kode=${encodeURIComponent(order.kode_pesanan)}`}
                              prefetch={false}
                              className={styles.rowBtn}
                            >
                              Kelola
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className={styles.tableFooter}>
              <span>
                Menampilkan <strong>{filtered.length}</strong> dari {orders.length} pesanan
              </span>
            </div>
          </section>
        </div>
      </AdminShell>
    </main>
  );
}
