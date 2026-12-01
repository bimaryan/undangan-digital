"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconCheckCircle,
  IconClock,
  IconExternalLink,
  IconSearch,
  IconXCircle,
} from "@/components/icons";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import styles from "../pesanan/pesanan.module.css";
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

function statusBadge(status: OrderStatus) {
  if (status === "pending")
    return (
      <span className={`${shellStyles.pill} ${shellStyles.pillWarning}`}>
        <IconClock size={11} /> Menunggu
      </span>
    );
  if (status === "confirmed")
    return (
      <span className={`${shellStyles.pill} ${shellStyles.pillSuccess}`}>
        <IconCheckCircle size={11} /> Dikonfirmasi
      </span>
    );
  return (
    <span className={`${shellStyles.pill} ${shellStyles.pillWarning}`}>
      <IconXCircle size={11} /> Dibatalkan
    </span>
  );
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
    router.replace("/admin/login");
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

  return (
    <main className={styles.page}>
      <AdminShell
        eyebrow="Manajemen Pesanan"
        title="Riwayat Pesanan"
        subtitle="Seluruh riwayat pesanan masuk, status konfirmasi, dan tautan undangan terkait."
        status={
          <span className={`${shellStyles.pill} ${shellStyles.pillSuccess}`}>
            {counts.total} pesanan
          </span>
        }
        email={adminEmail}
        pendingOrdersCount={pendingOrdersCount}
        onLogout={logout}
      >
        <div className={styles.container}>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarNavy}`} />
              <span className={styles.statLabel}>Total Pesanan</span>
              <div className={styles.statVal}>{counts.total}</div>
            </div>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarAmber}`} />
              <span className={styles.statLabel}>Menunggu</span>
              <div className={`${styles.statVal} ${styles.statValAmber}`}>{counts.pending}</div>
            </div>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarSage}`} />
              <span className={styles.statLabel}>Dikonfirmasi</span>
              <div className={`${styles.statVal} ${styles.statValSage}`}>{counts.confirmed}</div>
            </div>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarRose}`} />
              <span className={styles.statLabel}>Dibatalkan</span>
              <div className={`${styles.statVal} ${styles.statValRose}`}>{counts.cancelled}</div>
            </div>
          </div>

          <div className={styles.mainCard}>
            <div className={styles.filterGroup} role="tablist" aria-label="Filter status pesanan">
              <button
                type="button"
                role="tab"
                aria-selected={filter === "all"}
                onClick={() => setFilter("all")}
                className={`${styles.filterPill} ${filter === "all" ? styles.filterPillActive : ""}`}
              >
                Semua ({counts.total})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === "pending"}
                onClick={() => setFilter("pending")}
                className={`${styles.filterPill} ${filter === "pending" ? styles.filterPillActive : ""}`}
              >
                Menunggu ({counts.pending})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === "confirmed"}
                onClick={() => setFilter("confirmed")}
                className={`${styles.filterPill} ${filter === "confirmed" ? styles.filterPillActive : ""}`}
              >
                Dikonfirmasi ({counts.confirmed})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === "cancelled"}
                onClick={() => setFilter("cancelled")}
                className={`${styles.filterPill} ${filter === "cancelled" ? styles.filterPillActive : ""}`}
              >
                Dibatalkan ({counts.cancelled})
              </button>
            </div>

            <div className={styles.searchWrap}>
              <span className={styles.searchIcon}>
                <IconSearch size={14} />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode pesanan, nama pemesan, acara, tema..."
                aria-label="Cari riwayat pesanan"
                className={styles.searchInput}
              />
            </div>

            {filtered.length === 0 ? (
              <div className={styles.emptyState}>
                <p>Belum ada pesanan pada kategori ini.</p>
              </div>
            ) : (
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                {filtered.map((order) => (
                  <li key={order.id} className={styles.orderCard}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                      <div>
                        <strong>{order.judul_acara || order.nama_pemesan}</strong>
                        <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--ink-muted)" }}>
                          {order.kode_pesanan} · {order.nama_pemesan} · {order.nama_tema}
                        </p>
                        <p style={{ margin: "2px 0 0", fontSize: 11, color: "var(--ink-muted)" }}>
                          {formatDate(order.created_at)}
                          {order.confirmed_at ? ` · dikonfirmasi ${formatDate(order.confirmed_at)}` : ""}
                        </p>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        {statusBadge(order.status)}
                        {order.undangan_slug ? (
                          <Link
                            href={`/admin/editor/${encodeURIComponent(order.undangan_slug)}/identitas`}
                            prefetch={false}
                            className={shellStyles.btn}
                          >
                            <span>Editor</span>
                          </Link>
                        ) : null}
                        {order.undangan_slug ? (
                          <a
                            href={`/u/${order.undangan_slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={shellStyles.btn}
                          >
                            <IconExternalLink size={13} />
                            <span>Publik</span>
                          </a>
                        ) : null}
                        <Link href="/admin/pesanan" prefetch={false} className={shellStyles.btn}>
                          <span>Kelola</span>
                        </Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </AdminShell>
    </main>
  );
}
