"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconCheck,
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
import dStyles from "./dashboard.module.css";
import { formatCompactRupiah, getMonthLabel } from "../keuangan/_components/financeUtils";
import type { OrderStatus } from "@/lib/orders";

export type DashboardStats = {
  totalUndangan: number;
  aktif: number;
  arsip: number;
  totalTamu: number;
  totalRsvp: number;
  pendingOrders: number;
  totalOrders: number;
  orderConfirmed: number;
  orderCancelled: number;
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

export type TopUndangan = {
  id: number;
  slug: string;
  nama_anak: string;
  total_tamu: number;
  total_rsvp: number;
};

export type FinanceMonthPoint = {
  month: string;
  income: number;
  expense: number;
};

export type FinanceSummary = {
  income: number;
  expense: number;
  net: number;
};

type DashboardClientProps = {
  adminEmail?: string;
  stats: DashboardStats;
  recentUndangan: RecentUndangan[];
  recentOrders: RecentOrder[];
  topUndangan: TopUndangan[];
  financeChart: FinanceMonthPoint[];
  financeSummary: FinanceSummary | null;
};

function formatDate(value: string): string {
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function formatCompactRp(amount: number): string {
  return `${amount < 0 ? "-Rp " : "Rp "}${formatCompactRupiah(Math.abs(amount))}`;
}

function RsvpDonut({ rate }: { rate: number }) {
  const size = 168;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, rate));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={dStyles.donutWrap}>
      <svg
        className={dStyles.donutSvg}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Tingkat RSVP ${rate}%`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--line)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--sage)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className={dStyles.donutCenter}>
        <span className={dStyles.donutValue}>{rate}%</span>
        <span className={dStyles.donutLabel}>Tingkat RSVP</span>
      </div>
    </div>
  );
}

export default function DashboardClient({
  adminEmail,
  stats,
  recentUndangan,
  recentOrders,
  topUndangan,
  financeChart,
  financeSummary,
}: DashboardClientProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const averageGuests =
    stats.totalUndangan > 0 ? Math.round(stats.totalTamu / stats.totalUndangan) : 0;
  const rsvpRate = stats.totalTamu > 0 ? Math.round((stats.totalRsvp / stats.totalTamu) * 100) : 0;

  const orderSegments = [
    { id: "pending", label: "Menunggu", value: stats.pendingOrders, color: dStyles.segPending },
    { id: "confirmed", label: "Dikonfirmasi", value: stats.orderConfirmed, color: dStyles.segConfirmed },
    { id: "cancelled", label: "Dibatalkan", value: stats.orderCancelled, color: dStyles.segCancelled },
  ];

  const guestChart = recentUndangan.map((inv) => ({
    id: inv.id,
    label: inv.nama_anak,
    tamu: inv.total_tamu ?? 0,
    rsvp: inv.total_rsvp ?? 0,
  }));
  const maxGuests = Math.max(1, ...guestChart.map((item) => item.tamu));
  const maxFinance = Math.max(
    1,
    ...financeChart.map((item) => Math.max(item.income, item.expense))
  );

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
              <span className={uStyles.statSub}>
                {stats.aktif} aktif · {stats.arsip} arsip
              </span>
            </div>
            <div className={uStyles.statCard}>
              <div className={`${uStyles.statBar} ${uStyles.statBarSage}`} />
              <span className={uStyles.statLabel}>Undangan Aktif</span>
              <div className={`${uStyles.statVal} ${uStyles.statValSage}`}>{stats.aktif}</div>
              <span className={uStyles.statSub}>
                dari {stats.totalUndangan} undangan terdaftar
              </span>
            </div>
            <div className={uStyles.statCard}>
              <div className={`${uStyles.statBar} ${uStyles.statBarAmber}`} />
              <span className={uStyles.statLabel}>Total Tamu</span>
              <div className={`${uStyles.statVal} ${uStyles.statValAmber}`}>{stats.totalTamu}</div>
              <span className={uStyles.statSub}>
                {stats.totalRsvp} RSVP ({rsvpRate}%) · rata-rata {averageGuests} tamu/undangan
              </span>
            </div>
            <div className={uStyles.statCard}>
              <div className={`${uStyles.statBar} ${uStyles.statBarRose}`} />
              <span className={uStyles.statLabel}>Pesanan Menunggu</span>
              <div className={`${uStyles.statVal} ${uStyles.statValRose}`}>
                {stats.pendingOrders}
              </div>
              <span className={uStyles.statSub}>
                dari {stats.totalOrders} pesanan tercatat
              </span>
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
                <span className={adminStyles.sectionBadge}>GR</span>
                <div className={adminStyles.cardHeaderText}>
                  <h2 className={adminStyles.cardTitle}>Grafik Ringkas</h2>
                  <p className={adminStyles.cardDesc}>
                    Tingkat konfirmasi RSVP dan sebaran status pesanan dalam satu tampilan.
                  </p>
                </div>
              </div>
            </div>

            <div className={dStyles.chartGrid}>
              <RsvpDonut rate={rsvpRate} />

              <div className={dStyles.chartPanel}>
                <span className={dStyles.chartPanelTitle}>Distribusi Status Pesanan</span>
                {stats.totalOrders === 0 ? (
                  <p className={dStyles.chartEmpty}>Belum ada pesanan untuk ditampilkan.</p>
                ) : (
                  <>
                    <div
                      className={dStyles.stackedBar}
                      role="img"
                      aria-label="Distribusi status pesanan"
                    >
                      {orderSegments
                        .filter((segment) => segment.value > 0)
                        .map((segment) => (
                          <span
                            key={segment.id}
                            className={`${dStyles.stackedSegment} ${segment.color}`}
                            style={{ width: `${(segment.value / stats.totalOrders) * 100}%` }}
                          />
                        ))}
                    </div>
                    <div className={dStyles.legend}>
                      {orderSegments.map((segment) => (
                        <span key={segment.id} className={dStyles.legendItem}>
                          <span className={`${dStyles.legendDot} ${segment.color}`} />
                          {segment.label}
                          <span className={dStyles.legendValue}>{segment.value}</span>
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className={dStyles.chartDivider} />

            <div className={dStyles.columnPanel}>
              <div className={dStyles.columnHeader}>
                <span className={dStyles.chartPanelTitle}>Tamu vs RSVP per Undangan</span>
                <div className={dStyles.legend}>
                  <span className={dStyles.legendItem}>
                    <span className={`${dStyles.legendDot} ${dStyles.columnTamu}`} />
                    Tamu
                  </span>
                  <span className={dStyles.legendItem}>
                    <span className={`${dStyles.legendDot} ${dStyles.columnRsvp}`} />
                    RSVP
                  </span>
                </div>
              </div>
              {guestChart.length === 0 ? (
                <p className={dStyles.chartEmpty}>Belum ada undangan untuk ditampilkan.</p>
              ) : (
                <div className={dStyles.columnChart}>
                  {guestChart.map((item) => (
                    <div key={item.id} className={dStyles.columnGroup}>
                      <div className={dStyles.columnBars}>
                        <span
                          className={`${dStyles.column} ${dStyles.columnTamu}`}
                          style={{ height: `${(item.tamu / maxGuests) * 100}%` }}
                          title={`${item.tamu} tamu`}
                        />
                        <span
                          className={`${dStyles.column} ${dStyles.columnRsvp}`}
                          style={{ height: `${(item.rsvp / maxGuests) * 100}%` }}
                          title={`${item.rsvp} RSVP`}
                        />
                      </div>
                      <span className={dStyles.columnLabel}>{item.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </article>

          <article className={adminStyles.card}>
            <div className={adminStyles.cardHeader}>
              <div className={adminStyles.cardHeaderLeft}>
                <span className={adminStyles.sectionBadge}>FK</span>
                <div className={adminStyles.cardHeaderText}>
                  <h2 className={adminStyles.cardTitle}>Grafik Keuangan</h2>
                  <p className={adminStyles.cardDesc}>
                    Pemasukan vs pengeluaran enam bulan terakhir.
                  </p>
                </div>
              </div>
              <Link href="/admin/keuangan" prefetch={false} className={shellStyles.btn}>
                <span>Buka keuangan</span>
              </Link>
            </div>

            {financeSummary ? (
              <>
                <div className={dStyles.financeSummary}>
                  <div className={dStyles.financeMetric}>
                    <span className={dStyles.financeMetricLabel}>Pemasukan</span>
                    <strong
                      className={`${dStyles.financeMetricValue} ${dStyles.financeMetricIncome}`}
                    >
                      {formatCompactRp(financeSummary.income)}
                    </strong>
                  </div>
                  <div className={dStyles.financeMetric}>
                    <span className={dStyles.financeMetricLabel}>Pengeluaran</span>
                    <strong
                      className={`${dStyles.financeMetricValue} ${dStyles.financeMetricExpense}`}
                    >
                      {formatCompactRp(financeSummary.expense)}
                    </strong>
                  </div>
                  <div className={dStyles.financeMetric}>
                    <span className={dStyles.financeMetricLabel}>Laba Bersih</span>
                    <strong className={`${dStyles.financeMetricValue} ${dStyles.financeMetricNet}`}>
                      {formatCompactRp(financeSummary.net)}
                    </strong>
                  </div>
                </div>

                {financeChart.length === 0 ? (
                  <p className={dStyles.chartEmpty}>Belum ada transaksi tercatat.</p>
                ) : (
                  <div className={dStyles.columnChart}>
                    {financeChart.map((item) => (
                      <div key={item.month} className={dStyles.columnGroup}>
                        <div className={dStyles.columnBars}>
                          <span
                            className={`${dStyles.column} ${dStyles.columnIncome}`}
                            style={{ height: `${(item.income / maxFinance) * 100}%` }}
                            title={`Pemasukan ${formatCompactRp(item.income)}`}
                          />
                          <span
                            className={`${dStyles.column} ${dStyles.columnExpense}`}
                            style={{ height: `${(item.expense / maxFinance) * 100}%` }}
                            title={`Pengeluaran ${formatCompactRp(item.expense)}`}
                          />
                        </div>
                        <span className={dStyles.columnLabel}>{getMonthLabel(item.month)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className={dStyles.legend} style={{ marginTop: 12 }}>
                  <span className={dStyles.legendItem}>
                    <span className={`${dStyles.legendDot} ${dStyles.columnIncome}`} />
                    Pemasukan
                  </span>
                  <span className={dStyles.legendItem}>
                    <span className={`${dStyles.legendDot} ${dStyles.columnExpense}`} />
                    Pengeluaran
                  </span>
                </div>
              </>
            ) : (
              <p className={dStyles.chartEmpty}>Data keuangan belum tersedia.</p>
            )}
          </article>

          <article className={adminStyles.card}>
            <div className={adminStyles.cardHeader}>
              <div className={adminStyles.cardHeaderLeft}>
                <span className={adminStyles.sectionBadge}>RS</span>
                <div className={adminStyles.cardHeaderText}>
                  <h2 className={adminStyles.cardTitle}>Ringkasan Status Pesanan</h2>
                  <p className={adminStyles.cardDesc}>
                    Sebaran {stats.totalOrders} pesanan berdasarkan statusnya.
                  </p>
                </div>
              </div>
              <Link href="/admin/pesanan" prefetch={false} className={shellStyles.btn}>
                <span>Kelola pesanan</span>
              </Link>
            </div>

            {stats.totalOrders === 0 ? (
              <div className={adminStyles.emptyState}>
                <p className={adminStyles.emptyStateDesc}>Belum ada pesanan tercatat.</p>
              </div>
            ) : (
              <ul className={shellStyles.navList}>
                <li>
                  <div
                    className={shellStyles.navItem}
                    style={{ border: "1px solid var(--line)", borderRadius: 12, marginBottom: 8 }}
                  >
                    <span className={shellStyles.navIcon}>
                      <IconClock size={15} />
                    </span>
                    <span className={shellStyles.navLabel}>
                      <strong>Menunggu konfirmasi</strong>
                    </span>
                    <span className={`${shellStyles.pill} ${shellStyles.pillWarning}`}>
                      {stats.pendingOrders}
                    </span>
                  </div>
                </li>
                <li>
                  <div
                    className={shellStyles.navItem}
                    style={{ border: "1px solid var(--line)", borderRadius: 12, marginBottom: 8 }}
                  >
                    <span className={shellStyles.navIcon}>
                      <IconCheck size={15} />
                    </span>
                    <span className={shellStyles.navLabel}>
                      <strong>Dikonfirmasi</strong>
                    </span>
                    <span className={`${shellStyles.pill} ${shellStyles.pillSuccess}`}>
                      {stats.orderConfirmed}
                    </span>
                  </div>
                </li>
                <li>
                  <div
                    className={shellStyles.navItem}
                    style={{ border: "1px solid var(--line)", borderRadius: 12, marginBottom: 8 }}
                  >
                    <span className={shellStyles.navIcon}>
                      <IconXCircle size={15} />
                    </span>
                    <span className={shellStyles.navLabel}>
                      <strong>Dibatalkan</strong>
                    </span>
                    <span className={`${shellStyles.pill} ${shellStyles.pillDanger}`}>
                      {stats.orderCancelled}
                    </span>
                  </div>
                </li>
              </ul>
            )}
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
                <span className={adminStyles.sectionBadge}>TR</span>
                <div className={adminStyles.cardHeaderText}>
                  <h2 className={adminStyles.cardTitle}>Undangan Paling Ramai</h2>
                  <p className={adminStyles.cardDesc}>
                    Tiga undangan dengan jumlah tamu terbanyak beserta konfirmasi RSVP.
                  </p>
                </div>
              </div>
            </div>

            {topUndangan.length === 0 ? (
              <div className={adminStyles.emptyState}>
                <p className={adminStyles.emptyStateDesc}>
                  Belum ada tamu yang terdaftar di undangan mana pun.
                </p>
              </div>
            ) : (
              <ul className={shellStyles.navList}>
                {topUndangan.map((inv, index) => {
                  const rate =
                    inv.total_tamu > 0 ? Math.round((inv.total_rsvp / inv.total_tamu) * 100) : 0;
                  return (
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
                          <strong>
                            #{index + 1} · {inv.nama_anak}
                          </strong>
                          <small style={{ display: "block", color: "var(--ink-muted)" }}>
                            {inv.total_rsvp} RSVP ({rate}%)
                          </small>
                          <span className={dStyles.miniBarTrack}>
                            <span className={dStyles.miniBarFill} style={{ width: `${rate}%` }} />
                          </span>
                        </span>
                        <span className={shellStyles.navBadge}>{inv.total_tamu} tamu</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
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
