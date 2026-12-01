"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconClock,
  IconExternalLink,
  IconInvitations,
  IconMessageSquare,
  IconSparkles,
  IconXCircle,
} from "@/components/icons";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import adminStyles from "../admin.module.css";
import uStyles from "../undangan/undangan.module.css";
import type { OrderStatus } from "@/lib/orders";

export type DashboardStats = {
  totalUndangan: number;
  aktif: number;
  arsip: number;
  totalTamu: number;
  totalRsvp: number;
  pendingOrders: number;
};

export type RecentUndangan = {
  id: number;
  slug: string;
  nama_anak: string;
  nama_orang_tua: string;
  status?: "active" | "archived";
  total_tamu?: number;
  total_rsvp?: number;
};

export type RecentOrder = {
  id: number;
  kode_pesanan: string;
  nama_pemesan: string;
  judul_acara: string | null;
  nama_tema: string;
  status: OrderStatus;
  created_at: string;
};

type DashboardClientProps = {
  adminEmail?: string;
  stats: DashboardStats;
  recentUndangan: RecentUndangan[];
  recentOrders: RecentOrder[];
};

function formatDate(value: string): string {
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default function DashboardClient({
  adminEmail,
  stats,
  recentUndangan,
  recentOrders,
}: DashboardClientProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <div className={adminStyles.page}>
      <AdminShell
        eyebrow="Panel Administrasi"
        title="Dashboard"
        subtitle="Ringkasan aktivitas undangan digital Anda."
        status={
          <span className={`${shellStyles.pill} ${shellStyles.pillSuccess}`}>
            {stats.aktif} aktif · {stats.arsip} arsip
          </span>
        }
        actions={
          <>
            <Link
              href="/admin/undangan"
              prefetch={false}
              className={shellStyles.btn}
            >
              <IconInvitations size={14} />
              <span>Daftar Undangan</span>
            </Link>
            <Link
              href="/admin/pesanan"
              prefetch={false}
              className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
            >
              <IconSparkles size={14} />
              <span>Pesanan Masuk</span>
            </Link>
          </>
        }
        email={adminEmail}
        pendingOrdersCount={stats.pendingOrders}
        onLogout={logout}
        loggingOut={loggingOut}
      >
        <div className={uStyles.container}>
          <div className={uStyles.statsGrid}>
            <div className={uStyles.statCard}>
              <div className={`${uStyles.statBar} ${uStyles.statBarNavy}`} />
              <span className={uStyles.statLabel}>Total Undangan</span>
              <div className={uStyles.statVal}>{stats.totalUndangan}</div>
            </div>
            <div className={uStyles.statCard}>
              <div className={`${uStyles.statBar} ${uStyles.statBarSage}`} />
              <span className={uStyles.statLabel}>Undangan Aktif</span>
              <div className={`${uStyles.statVal} ${uStyles.statValSage}`}>{stats.aktif}</div>
            </div>
            <div className={uStyles.statCard}>
              <div className={`${uStyles.statBar} ${uStyles.statBarAmber}`} />
              <span className={uStyles.statLabel}>Total Tamu</span>
              <div className={`${uStyles.statVal} ${uStyles.statValAmber}`}>{stats.totalTamu}</div>
            </div>
            <div className={uStyles.statCard}>
              <div className={`${uStyles.statBar} ${uStyles.statBarRose}`} />
              <span className={uStyles.statLabel}>Pesanan Menunggu</span>
              <div className={`${uStyles.statVal} ${uStyles.statValRose}`}>
                {stats.pendingOrders}
              </div>
            </div>
          </div>

          <article className={adminStyles.card}>
            <div className={adminStyles.cardHeader}>
              <div className={adminStyles.cardHeaderLeft}>
                <span className={adminStyles.sectionBadge}>QA</span>
                <div className={adminStyles.cardHeaderText}>
                  <h2 className={adminStyles.cardTitle}>Aksi Cepat</h2>
                  <p className={adminStyles.cardDesc}>Pintasan ke halaman yang paling sering dipakai.</p>
                </div>
              </div>
            </div>
            <div className={uStyles.statsGrid}>
              <Link href="/admin/pesanan" prefetch={false} className={uStyles.statCard} style={{ textDecoration: "none" }}>
                <div className={`${uStyles.statBar} ${uStyles.statBarRose}`} />
                <span className={uStyles.statLabel}>Pesanan Masuk</span>
                <div className={`${uStyles.statVal} ${uStyles.statValRose}`}>{stats.pendingOrders}</div>
              </Link>
              <Link href="/admin/undangan" prefetch={false} className={uStyles.statCard} style={{ textDecoration: "none" }}>
                <div className={`${uStyles.statBar} ${uStyles.statBarNavy}`} />
                <span className={uStyles.statLabel}>Daftar Undangan</span>
                <div className={uStyles.statVal}>{stats.totalUndangan}</div>
              </Link>
              <Link href="/admin/editor" prefetch={false} className={uStyles.statCard} style={{ textDecoration: "none" }}>
                <div className={`${uStyles.statBar} ${uStyles.statBarSage}`} />
                <span className={uStyles.statLabel}>Editor Undangan</span>
                <div className={`${uStyles.statVal} ${uStyles.statValSage}`}>{stats.aktif}</div>
              </Link>
              <Link href="/admin/akun" prefetch={false} className={uStyles.statCard} style={{ textDecoration: "none" }}>
                <div className={`${uStyles.statBar} ${uStyles.statBarAmber}`} />
                <span className={uStyles.statLabel}>Akun & Keamanan</span>
                <div className={`${uStyles.statVal} ${uStyles.statValAmber}`}>⚙</div>
              </Link>
            </div>
          </article>

          <article className={adminStyles.card}>
            <div className={adminStyles.cardHeader}>
              <div className={adminStyles.cardHeaderLeft}>
                <span className={adminStyles.sectionBadge}>U</span>
                <div className={adminStyles.cardHeaderText}>
                  <h2 className={adminStyles.cardTitle}>Undangan Terbaru</h2>
                  <p className={adminStyles.cardDesc}>Undangan dibuat terakhir beserta statistik tamu.</p>
                </div>
              </div>
              <Link href="/admin/undangan" prefetch={false} className={shellStyles.btn}>
                <span>Lihat semua</span>
              </Link>
            </div>

            {recentUndangan.length === 0 ? (
              <div className={adminStyles.emptyState}>
                <p className={adminStyles.emptyStateDesc}>
                  Belum ada undangan. Konfirmasi pesanan masuk untuk membuat undangan baru.
                </p>
              </div>
            ) : (
              <ul className={shellStyles.navList}>
                {recentUndangan.map((inv) => (
                  <li key={inv.id}>
                    <Link
                      href={`/admin/editor/${encodeURIComponent(inv.slug)}/identitas`}
                      prefetch={false}
                      className={shellStyles.navItem}
                      style={{ border: "1px solid var(--line)", borderRadius: 12, marginBottom: 8 }}
                    >
                      <span className={shellStyles.navIcon}>
                        <IconInvitations size={15} />
                      </span>
                      <span className={shellStyles.navLabel}>
                        <strong>{inv.nama_anak}</strong>
                        <small style={{ display: "block", color: "var(--ink-muted)" }}>
                          {inv.nama_orang_tua} · /u/{inv.slug}
                        </small>
                      </span>
                      <span className={shellStyles.navBadge}>
                        {inv.total_tamu ?? 0} tamu · {inv.total_rsvp ?? 0} RSVP
                      </span>
                      {inv.status === "archived" ? (
                        <span className={shellStyles.pillWarning} style={{ fontSize: 10 }}>Arsip</span>
                      ) : (
                        <span className={shellStyles.pillSuccess} style={{ fontSize: 10 }}>Aktif</span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <a
              href={recentUndangan.length > 0 ? `/u/${recentUndangan[0].slug}` : undefined}
              target="_blank"
              rel="noopener noreferrer"
              className={shellStyles.btn}
              style={{ alignSelf: "flex-start" }}
              aria-disabled={recentUndangan.length === 0}
            >
              <IconExternalLink size={14} />
              <span>Lihat halaman publik</span>
            </a>
          </article>

          <article className={adminStyles.card}>
            <div className={adminStyles.cardHeader}>
              <div className={adminStyles.cardHeaderLeft}>
                <span className={adminStyles.sectionBadge}>P</span>
                <div className={adminStyles.cardHeaderText}>
                  <h2 className={adminStyles.cardTitle}>Pesanan Terbaru</h2>
                  <p className={adminStyles.cardDesc}>Pesanan masuk menunggu konfirmasi admin.</p>
                </div>
              </div>
              <Link href="/admin/pesanan" prefetch={false} className={shellStyles.btn}>
                <span>Lihat semua</span>
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className={adminStyles.emptyState}>
                <p className={adminStyles.emptyStateDesc}>Belum ada pesanan masuk.</p>
              </div>
            ) : (
              <ul className={shellStyles.navList}>
                {recentOrders.map((order) => (
                  <li key={order.id}>
                    <Link
                      href="/admin/pesanan"
                      prefetch={false}
                      className={shellStyles.navItem}
                      style={{ border: "1px solid var(--line)", borderRadius: 12, marginBottom: 8 }}
                    >
                      <span className={shellStyles.navIcon}>
                        <IconMessageSquare size={15} />
                      </span>
                      <span className={shellStyles.navLabel}>
                        <strong>{order.judul_acara || order.nama_pemesan}</strong>
                        <small style={{ display: "block", color: "var(--ink-muted)" }}>
                          {order.kode_pesanan} · {order.nama_tema} · {formatDate(order.created_at)}
                        </small>
                      </span>
                      {order.status === "pending" ? (
                        <span className={shellStyles.pillWarning} style={{ fontSize: 10 }}>
                          <IconClock size={10} /> Menunggu
                        </span>
                      ) : order.status === "confirmed" ? (
                        <span className={shellStyles.pillSuccess} style={{ fontSize: 10 }}>Dikonfirmasi</span>
                      ) : (
                        <span className={shellStyles.pillWarning} style={{ fontSize: 10 }}>
                          <IconXCircle size={10} /> Dibatalkan
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </div>
      </AdminShell>
    </div>
  );
}
