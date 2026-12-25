"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconExternalLink,
  IconInvitations,
  IconSparkles,
} from "@/components/icons";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import adminStyles from "../admin.module.css";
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

function orderTagClass(status: OrderStatus): string {
  if (status === "pending") return dStyles.tagWarn;
  if (status === "confirmed") return dStyles.tagOk;
  return dStyles.tagMuted;
}

function orderTagLabel(status: OrderStatus): string {
  if (status === "pending") return "Menunggu";
  if (status === "confirmed") return "Dikonfirmasi";
  return "Dibatalkan";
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

  const maxFinance = Math.max(
    1,
    ...financeChart.map((item) => Math.max(item.income, item.expense))
  );

  const logout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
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
            <Link href="/admin/undangan" prefetch={false} className={shellStyles.btn}>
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
        <div className={dStyles.dash}>
          <section className={dStyles.kpiStrip} aria-label="Ringkasan utama">
            <div className={dStyles.kpi}>
              <span className={dStyles.kpiLabel}>Undangan</span>
              <span className={dStyles.kpiValue}>{stats.totalUndangan}</span>
              <span className={dStyles.kpiMeta}>
                {stats.aktif} aktif · {stats.arsip} arsip
              </span>
            </div>
            <div className={dStyles.kpi}>
              <span className={dStyles.kpiLabel}>Tamu terdaftar</span>
              <span className={dStyles.kpiValue}>{stats.totalTamu}</span>
              <span className={dStyles.kpiMeta}>{averageGuests} tamu per undangan</span>
            </div>
            <div className={dStyles.kpi}>
              <span className={dStyles.kpiLabel}>Konfirmasi RSVP</span>
              <span className={dStyles.kpiValue}>{rsvpRate}%</span>
              <span className={dStyles.kpiMeta}>{stats.totalRsvp} dari {stats.totalTamu} tamu</span>
            </div>
            <div className={dStyles.kpi}>
              <span className={dStyles.kpiLabel}>Pesanan menunggu</span>
              <span
                className={`${dStyles.kpiValue} ${stats.pendingOrders > 0 ? dStyles.kpiValueWarn : ""}`}
              >
                {stats.pendingOrders}
              </span>
              <span className={dStyles.kpiMeta}>dari {stats.totalOrders} pesanan</span>
            </div>
          </section>

          <div className={dStyles.cols}>
            <section className={dStyles.panel}>
              <div className={dStyles.panelHead}>
                <h2 className={dStyles.panelTitle}>Undangan Terbaru</h2>
                <Link href="/admin/undangan" prefetch={false} className={dStyles.panelLink}>
                  Kelola undangan
                </Link>
              </div>
              {recentUndangan.length === 0 ? (
                <p className={dStyles.empty}>
                  Belum ada undangan. Konfirmasi pesanan masuk untuk membuat undangan baru.
                </p>
              ) : (
                <div className={dStyles.list}>
                  {recentUndangan.map((inv) => {
                    const rate =
                      (inv.total_tamu ?? 0) > 0
                        ? Math.round(((inv.total_rsvp ?? 0) / (inv.total_tamu ?? 1)) * 100)
                        : 0;
                    return (
                      <Link
                        key={inv.id}
                        href={`/admin/editor/${encodeURIComponent(inv.slug)}/identitas`}
                        prefetch={false}
                        className={dStyles.row}
                      >
                        <span className={dStyles.rowMain}>
                          <span className={dStyles.rowTitle}>{inv.nama_anak}</span>
                          <span className={dStyles.rowMeta}>
                            {inv.nama_orang_tua} · /u/{inv.slug}
                          </span>
                        </span>
                        <span className={dStyles.rowStats}>
                          <span className={dStyles.rowNum}>{inv.total_tamu ?? 0} tamu</span>
                          <span className={dStyles.rowSub}>
                            {inv.total_rsvp ?? 0} RSVP · {rate}%
                          </span>
                        </span>
                        {inv.status === "archived" ? (
                          <span className={`${dStyles.tag} ${dStyles.tagMuted}`}>Arsip</span>
                        ) : (
                          <span className={`${dStyles.tag} ${dStyles.tagOk}`}>Aktif</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            <section className={dStyles.panel}>
              <div className={dStyles.panelHead}>
                <h2 className={dStyles.panelTitle}>Pesanan Terbaru</h2>
                <Link href="/admin/pesanan" prefetch={false} className={dStyles.panelLink}>
                  Semua pesanan
                </Link>
              </div>
              {recentOrders.length === 0 ? (
                <p className={dStyles.empty}>Belum ada pesanan masuk.</p>
              ) : (
                <div className={dStyles.list}>
                  {recentOrders.map((order) => (
                    <Link
                      key={order.id}
                      href="/admin/pesanan"
                      prefetch={false}
                      className={dStyles.row}
                    >
                      <span className={dStyles.rowMain}>
                        <span className={dStyles.rowTitle}>
                          {order.judul_acara || order.nama_pemesan}
                        </span>
                        <span className={dStyles.rowMeta}>
                          {order.kode_pesanan} · {order.nama_tema} · {formatDate(order.created_at)}
                        </span>
                      </span>
                      <span className={`${dStyles.tag} ${orderTagClass(order.status)}`}>
                        {orderTagLabel(order.status)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className={dStyles.cols}>
            <section className={dStyles.panel}>
              <div className={dStyles.panelHead}>
                <h2 className={dStyles.panelTitle}>Arus Kas 6 Bulan Terakhir</h2>
                <Link href="/admin/keuangan" prefetch={false} className={dStyles.panelLink}>
                  Buka keuangan
                </Link>
              </div>

              {financeSummary ? (
                <div className={dStyles.finance}>
                  <div className={dStyles.metrics}>
                    <div className={dStyles.metric}>
                      <span className={dStyles.metricLabel}>Pemasukan</span>
                      <span className={`${dStyles.metricValue} ${dStyles.metricIncome}`}>
                        {formatCompactRp(financeSummary.income)}
                      </span>
                    </div>
                    <div className={dStyles.metric}>
                      <span className={dStyles.metricLabel}>Pengeluaran</span>
                      <span className={`${dStyles.metricValue} ${dStyles.metricExpense}`}>
                        {formatCompactRp(financeSummary.expense)}
                      </span>
                    </div>
                    <div className={dStyles.metric}>
                      <span className={dStyles.metricLabel}>Laba bersih</span>
                      <span className={`${dStyles.metricValue} ${dStyles.metricNet}`}>
                        {formatCompactRp(financeSummary.net)}
                      </span>
                    </div>
                  </div>

                  {financeChart.length === 0 ? (
                    <p className={dStyles.emptyInline}>Belum ada transaksi tercatat.</p>
                  ) : (
                    <>
                      <div
                        className={dStyles.chart}
                        role="img"
                        aria-label="Grafik pemasukan dan pengeluaran per bulan"
                      >
                        {financeChart.map((item) => (
                          <div key={item.month} className={dStyles.chartGroup}>
                            <div className={dStyles.chartBars}>
                              <span
                                className={`${dStyles.bar} ${dStyles.barIncome}`}
                                style={{ height: `${(item.income / maxFinance) * 100}%` }}
                                title={`Pemasukan ${formatCompactRp(item.income)}`}
                              />
                              <span
                                className={`${dStyles.bar} ${dStyles.barExpense}`}
                                style={{ height: `${(item.expense / maxFinance) * 100}%` }}
                                title={`Pengeluaran ${formatCompactRp(item.expense)}`}
                              />
                            </div>
                            <span className={dStyles.chartLabel}>{getMonthLabel(item.month)}</span>
                          </div>
                        ))}
                      </div>
                      <div className={dStyles.legend}>
                        <span className={dStyles.legendItem}>
                          <span className={`${dStyles.legendDot} ${dStyles.barIncome}`} />
                          Pemasukan
                        </span>
                        <span className={dStyles.legendItem}>
                          <span className={`${dStyles.legendDot} ${dStyles.barExpense}`} />
                          Pengeluaran
                        </span>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <p className={dStyles.empty}>Data keuangan belum tersedia.</p>
              )}
            </section>

            <section className={dStyles.panel}>
              <div className={dStyles.panelHead}>
                <h2 className={dStyles.panelTitle}>Ringkasan Aktivitas</h2>
              </div>

              <div className={dStyles.activity}>
                <div className={dStyles.activityBlock}>
                  <div className={dStyles.activityTop}>
                    <span className={dStyles.blockLabel}>Tingkat konfirmasi RSVP</span>
                    <span className={dStyles.activityValue}>{rsvpRate}%</span>
                  </div>
                  <div className={dStyles.progressTrack}>
                    <span className={dStyles.progressFill} style={{ width: `${rsvpRate}%` }} />
                  </div>
                  <span className={dStyles.blockHint}>
                    {stats.totalRsvp} dari {stats.totalTamu} tamu sudah mengonfirmasi
                  </span>
                </div>

                <div className={dStyles.activityBlock}>
                  <span className={dStyles.blockLabel}>Status pesanan</span>
                  {stats.totalOrders === 0 ? (
                    <p className={dStyles.emptyInline}>Belum ada pesanan tercatat.</p>
                  ) : (
                    <>
                      <div className={dStyles.stackedBar}>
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
                      <ul className={dStyles.statusList}>
                        {orderSegments.map((segment) => (
                          <li key={segment.id} className={dStyles.statusRow}>
                            <span className={dStyles.statusName}>
                              <span className={`${dStyles.legendDot} ${segment.color}`} />
                              {segment.label}
                            </span>
                            <span className={dStyles.statusCount}>{segment.value}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </div>
            </section>
          </div>

          <section className={dStyles.panel}>
            <div className={dStyles.panelHead}>
              <h2 className={dStyles.panelTitle}>Undangan Paling Ramai</h2>
              {recentUndangan.length > 0 ? (
                <a
                  href={`/u/${recentUndangan[0].slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={dStyles.panelLink}
                >
                  <IconExternalLink size={12} />
                  Lihat halaman publik
                </a>
              ) : null}
            </div>
            {topUndangan.length === 0 ? (
              <p className={dStyles.empty}>Belum ada tamu yang terdaftar di undangan mana pun.</p>
            ) : (
              <div className={dStyles.list}>
                {topUndangan.map((inv, index) => {
                  const rate =
                    inv.total_tamu > 0 ? Math.round((inv.total_rsvp / inv.total_tamu) * 100) : 0;
                  return (
                    <Link
                      key={inv.id}
                      href={`/admin/editor/${encodeURIComponent(inv.slug)}/identitas`}
                      prefetch={false}
                      className={`${dStyles.row} ${dStyles.rowTop}`}
                    >
                      <span className={dStyles.rank}>{index + 1}</span>
                      <span className={dStyles.rowMain}>
                        <span className={dStyles.rowTitle}>{inv.nama_anak}</span>
                        <span className={dStyles.rowMeta}>
                          {inv.total_tamu} tamu · {inv.total_rsvp} RSVP
                        </span>
                      </span>
                      <span className={dStyles.rateWrap}>
                        <span className={dStyles.rateTrack}>
                          <span className={dStyles.rateFill} style={{ width: `${rate}%` }} />
                        </span>
                        <span className={dStyles.rateValue}>{rate}%</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </AdminShell>
    </div>
  );
}
