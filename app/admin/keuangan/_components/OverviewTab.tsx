"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { FinanceEntry, FinanceEntryType } from "@/lib/finance";
import styles from "../keuangan.module.css";
import {
  buildCategoryBreakdown,
  buildPaymentMethodStats,
  buildThemeRevenueRanking,
  computeGrowthPct,
  formatCompactRupiah,
  formatRupiah,
  type MonthlyCashflowPoint,
} from "./financeUtils";

type OverviewTabProps = {
  periodEntries: FinanceEntry[];
  prevPeriod: { entries: FinanceEntry[]; label: string } | null;
  monthlySeries: MonthlyCashflowPoint[];
  periodLabel: string;
  currentMonthIncome: number;
  monthlyTarget: number;
  pendingOrdersCount: number;
  pendingOrdersValue: number;
  confirmedOrdersCount: number;
  cancelledOrdersCount: number;
  onJumpBudget: () => void;
};

export function OverviewTab({
  periodEntries,
  prevPeriod,
  monthlySeries,
  periodLabel,
  currentMonthIncome,
  monthlyTarget,
  pendingOrdersCount,
  pendingOrdersValue,
  confirmedOrdersCount,
  cancelledOrdersCount,
  onJumpBudget,
}: OverviewTabProps) {
  const [breakdownType, setBreakdownType] = useState<FinanceEntryType>("income");
  const [hoveredYm, setHoveredYm] = useState<string | null>(null);

  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let orderIncome = 0;
    let orderCount = 0;
    let manualIncomeCount = 0;
    let expenseCount = 0;
    let unpaidValue = 0;
    let unpaidCount = 0;

    for (const e of periodEntries) {
      if (e.tipe === "income") {
        totalIncome += e.nominal;
        if (e.source === "order") {
          orderIncome += e.nominal;
          orderCount += 1;
        } else {
          manualIncomeCount += 1;
        }
        if (e.status_bayar !== "paid") {
          unpaidValue += e.nominal;
          unpaidCount += 1;
        }
      } else {
        totalExpense += e.nominal;
        expenseCount += 1;
      }
    }

    const netProfit = totalIncome - totalExpense;
    const marginPct = totalIncome > 0 ? Math.round((netProfit / totalIncome) * 100) : 0;
    const expenseRatio = totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 0;
    const aov = orderCount > 0 ? Math.round(orderIncome / orderCount) : 0;

    let prevIncome = 0;
    let prevExpense = 0;
    if (prevPeriod) {
      for (const e of prevPeriod.entries) {
        if (e.tipe === "income") prevIncome += e.nominal;
        else prevExpense += e.nominal;
      }
    }
    const prevNet = prevIncome - prevExpense;

    const totalOrdersAll = confirmedOrdersCount + pendingOrdersCount + cancelledOrdersCount;
    const conversionPct =
      totalOrdersAll > 0 ? Math.round((confirmedOrdersCount / totalOrdersAll) * 100) : 0;

    const targetPct =
      monthlyTarget > 0 ? Math.min(100, Math.round((currentMonthIncome / monthlyTarget) * 100)) : 0;

    return {
      totalIncome,
      totalExpense,
      netProfit,
      marginPct,
      expenseRatio,
      aov,
      orderCount,
      manualIncomeCount,
      expenseCount,
      unpaidValue,
      unpaidCount,
      conversionPct,
      targetPct,
      incomeDelta: prevPeriod ? computeGrowthPct(totalIncome, prevIncome) : null,
      expenseDelta: prevPeriod ? computeGrowthPct(totalExpense, prevExpense) : null,
      netDelta: prevPeriod ? computeGrowthPct(netProfit, prevNet) : null,
    };
  }, [
    periodEntries,
    prevPeriod,
    confirmedOrdersCount,
    pendingOrdersCount,
    cancelledOrdersCount,
    currentMonthIncome,
    monthlyTarget,
  ]);

  const breakdown = useMemo(
    () => buildCategoryBreakdown(periodEntries, breakdownType),
    [periodEntries, breakdownType]
  );

  const methodStats = useMemo(() => buildPaymentMethodStats(periodEntries), [periodEntries]);
  const themeRanking = useMemo(() => buildThemeRevenueRanking(periodEntries), [periodEntries]);

  // SVG 12-Month Combo Chart Geometry
  const chartGeom = useMemo(() => {
    const W = 820;
    const H = 224;
    const padL = 56;
    const padR = 16;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const count = Math.max(1, monthlySeries.length);
    const colW = plotW / count;
    const maxBar = monthlySeries.reduce((m, r) => Math.max(m, r.income, r.expense, Math.abs(r.net)), 0);
    const scaleMax = maxBar > 0 ? maxBar * 1.15 : 100_000;

    const yFor = (val: number) => {
      const clamped = Math.max(0, val);
      return padT + plotH - (clamped / scaleMax) * plotH;
    };

    const points = monthlySeries.map((r, i) => {
      const cx = padL + i * colW + colW / 2;
      const incH = Math.max(r.income > 0 ? 4 : 0, (r.income / scaleMax) * plotH);
      const expH = Math.max(r.expense > 0 ? 4 : 0, (r.expense / scaleMax) * plotH);
      const netY = yFor(Math.max(0, r.net));
      return {
        ...r,
        cx,
        colX: padL + i * colW,
        colW,
        incH,
        expH,
        incY: padT + plotH - incH,
        expY: padT + plotH - expH,
        netY,
      };
    });

    const linePath = points
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.cx.toFixed(1)} ${p.netY.toFixed(1)}`)
      .join(" ");

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      val: Math.round(scaleMax * ratio),
      y: padT + plotH - ratio * plotH,
    }));

    return { W, H, padL, padR, padT, padB, plotH, points, linePath, ticks };
  }, [monthlySeries]);

  const activePoint =
    monthlySeries.find((r) => r.ym === hoveredYm) ?? monthlySeries[monthlySeries.length - 1];

  return (
    <>
      {/* Ringkasan angka periode */}
      <div className={styles.kpiGrid}>
        <div className={styles.statCard}>
          <div className={styles.statHead}>
            <span className={styles.statLabel}>Pemasukan</span>
          </div>
          <div className={styles.statValRow}>
            <span className={styles.statVal}>{formatRupiah(metrics.totalIncome)}</span>
            {metrics.incomeDelta !== null ? (
              <span
                className={`${styles.deltaBadge} ${
                  metrics.incomeDelta >= 0 ? styles.deltaPositive : styles.deltaNegative
                }`}
              >
                {metrics.incomeDelta >= 0 ? "+" : ""}
                {metrics.incomeDelta}%
              </span>
            ) : null}
          </div>
          <p className={styles.statMeta}>
            {metrics.orderCount} pesanan · {metrics.manualIncomeCount} manual
            {prevPeriod ? ` · vs ${prevPeriod.label}` : ""}
          </p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHead}>
            <span className={styles.statLabel}>Pengeluaran</span>
          </div>
          <div className={styles.statValRow}>
            <span className={styles.statVal}>{formatRupiah(metrics.totalExpense)}</span>
            {metrics.expenseDelta !== null ? (
              <span
                className={`${styles.deltaBadge} ${
                  metrics.expenseDelta <= 0 ? styles.deltaPositive : styles.deltaNegative
                }`}
              >
                {metrics.expenseDelta >= 0 ? "+" : ""}
                {metrics.expenseDelta}%
              </span>
            ) : null}
          </div>
          <p className={styles.statMeta}>
            {metrics.expenseCount} transaksi · rasio beban {metrics.expenseRatio}% dari omzet
          </p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHead}>
            <span className={styles.statLabel}>Laba Bersih</span>
          </div>
          <div className={styles.statValRow}>
            <span
              className={`${styles.statVal} ${metrics.netProfit < 0 ? styles.statValRose : ""}`}
            >
              {formatRupiah(metrics.netProfit)}
            </span>
            {metrics.netDelta !== null ? (
              <span
                className={`${styles.deltaBadge} ${
                  metrics.netDelta >= 0 ? styles.deltaPositive : styles.deltaNegative
                }`}
              >
                {metrics.netDelta >= 0 ? "+" : ""}
                {metrics.netDelta}%
              </span>
            ) : null}
          </div>
          <p className={styles.statMeta}>
            {metrics.totalIncome > 0
              ? `Margin laba ${metrics.marginPct}% (${periodLabel})`
              : `Belum ada pemasukan (${periodLabel})`}
          </p>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHead}>
            <span className={styles.statLabel}>Rata-rata Pesanan</span>
          </div>
          <div className={styles.statValRow}>
            <span className={styles.statVal}>{formatRupiah(metrics.aov)}</span>
            <span className={`${styles.deltaBadge} ${styles.deltaNeutral}`}>
              Konversi {metrics.conversionPct}%
            </span>
          </div>
          <p className={styles.statMeta}>
            {confirmedOrdersCount} terkonfirmasi · {cancelledOrdersCount} dibatalkan
          </p>
        </div>

        <button
          type="button"
          onClick={onJumpBudget}
          className={`${styles.statCard} ${styles.statCardLink}`}
          style={{ textAlign: "left", cursor: "pointer" }}
        >
          <div className={styles.statHead}>
            <span className={styles.statLabel}>Target Bulan Ini</span>
          </div>
          <div className={styles.statValRow}>
            <span className={styles.statVal}>{metrics.targetPct}%</span>
            <span className={`${styles.deltaBadge} ${styles.deltaNeutral}`}>
              {formatCompactRupiah(currentMonthIncome)} / {formatCompactRupiah(monthlyTarget)}
            </span>
          </div>
          <div className={styles.miniProgressTrack}>
            <div className={styles.miniProgressFill} style={{ width: `${metrics.targetPct}%` }} />
          </div>
          <p className={styles.statMeta}>Diatur di tab Anggaran</p>
        </button>

        <Link
          href="/admin/pesanan"
          prefetch={false}
          className={`${styles.statCard} ${styles.statCardLink}`}
        >
          <div className={styles.statHead}>
            <span className={styles.statLabel}>Belum Tertagih</span>
          </div>
          <div className={styles.statValRow}>
            <span className={styles.statVal}>
              {formatRupiah(pendingOrdersValue + metrics.unpaidValue)}
            </span>
          </div>
          <p className={styles.statMeta}>
            {pendingOrdersCount} pending ({formatCompactRupiah(pendingOrdersValue)}) ·{" "}
            {metrics.unpaidCount} DP/belum lunas
          </p>
        </Link>
      </div>

      {/* Arus kas 12 bulan */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Arus Kas 12 Bulan</h2>
            <p className={styles.cardSub}>Pemasukan, pengeluaran, dan laba bersih per bulan.</p>
          </div>
          <div className={styles.chartLegend}>
            <span className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: "#177245" }} />
              Pemasukan
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: "#b42318" }} />
              Pengeluaran
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendLine} />
              Laba bersih
            </span>
          </div>
        </div>

        {activePoint ? (
          <div className={styles.chartInspectBar}>
            <span className={styles.chartInspectMonth}>{activePoint.fullLabel}</span>
            <div className={styles.chartInspectMetrics}>
              <span>
                Masuk <strong>{formatRupiah(activePoint.income)}</strong>
              </span>
              <span>
                Keluar <strong>{formatRupiah(activePoint.expense)}</strong>
              </span>
              <span>
                Laba <strong>{formatRupiah(activePoint.net)}</strong>
              </span>
              <span>
                Margin <strong>{activePoint.marginPct}%</strong>
              </span>
              <span>
                Transaksi <strong>{activePoint.txCount}</strong>
              </span>
            </div>
          </div>
        ) : null}

        <div className={styles.svgChartScroll}>
          <svg
            viewBox={`0 0 ${chartGeom.W} ${chartGeom.H}`}
            className={styles.svgChart}
            role="img"
            aria-label="Grafik tren arus kas 12 bulan terakhir"
          >
            {/* Horizontal grid lines */}
            {chartGeom.ticks.map((t) => (
              <g key={t.val}>
                <line
                  x1={chartGeom.padL}
                  y1={t.y}
                  x2={chartGeom.W - chartGeom.padR}
                  y2={t.y}
                  stroke="#edeae1"
                  strokeDasharray={t.val === 0 ? undefined : "3 3"}
                />
                <text
                  x={chartGeom.padL - 8}
                  y={t.y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="#9aa1ab"
                >
                  {t.val === 0 ? "0" : formatCompactRupiah(t.val)}
                </text>
              </g>
            ))}

            {/* Hover highlight columns + paired bars */}
            {chartGeom.points.map((p) => {
              const isHovered = activePoint?.ym === p.ym;
              return (
                <g
                  key={p.ym}
                  onMouseEnter={() => setHoveredYm(p.ym)}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x={p.colX + 3}
                    y={chartGeom.padT}
                    width={Math.max(10, p.colW - 6)}
                    height={chartGeom.plotH}
                    rx={6}
                    fill={isHovered ? "rgba(22, 25, 29, 0.05)" : "transparent"}
                  />
                  {/* Income bar */}
                  <rect
                    x={p.cx - 12}
                    y={p.incY}
                    width={10}
                    height={p.incH}
                    rx={2}
                    fill="#177245"
                    opacity={isHovered ? 1 : 0.85}
                  />
                  {/* Expense bar */}
                  <rect
                    x={p.cx + 2}
                    y={p.expY}
                    width={10}
                    height={p.expH}
                    rx={2}
                    fill="#b42318"
                    opacity={isHovered ? 1 : 0.85}
                  />
                  {/* Month x-axis label */}
                  <text
                    x={p.cx}
                    y={chartGeom.H - 12}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight={isHovered ? "700" : "500"}
                    fill={isHovered ? "#16191d" : "#9aa1ab"}
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}

            {/* Net profit trend line */}
            <path
              d={chartGeom.linePath}
              fill="none"
              stroke="#16191d"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {chartGeom.points.map((p) => {
              const isHovered = activePoint?.ym === p.ym;
              return (
                <circle
                  key={`dot-${p.ym}`}
                  cx={p.cx}
                  cy={p.netY}
                  r={isHovered ? 4.5 : 3}
                  fill="#ffffff"
                  stroke="#16191d"
                  strokeWidth="2"
                  pointerEvents="none"
                />
              );
            })}
          </svg>
        </div>
      </section>

      {/* Rincian: kategori, metode bayar, tema */}
      <div className={styles.grid3}>
        {/* Kategori */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>Komposisi Kategori</h2>
              <p className={styles.cardSub}>Proporsi {periodLabel}</p>
            </div>
            <div className={styles.miniTabs} role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={breakdownType === "income"}
                onClick={() => setBreakdownType("income")}
                className={`${styles.miniTab} ${
                  breakdownType === "income" ? styles.miniTabActive : ""
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={breakdownType === "expense"}
                onClick={() => setBreakdownType("expense")}
                className={`${styles.miniTab} ${
                  breakdownType === "expense" ? styles.miniTabActive : ""
                }`}
              >
                Keluar
              </button>
            </div>
          </div>

          {breakdown.items.length === 0 ? (
            <div className={styles.emptyInline}>
              Belum ada data {breakdownType === "income" ? "pemasukan" : "pengeluaran"}.
            </div>
          ) : (
            <div className={styles.breakdownList}>
              {breakdown.items.slice(0, 6).map((item) => (
                <div key={item.name} className={styles.breakdownItem}>
                  <div className={styles.breakdownRow}>
                    <span className={styles.breakdownNameWrap}>
                      <span className={styles.colorDot} style={{ background: item.color }} />
                      <span className={styles.breakdownName}>{item.name}</span>
                    </span>
                    <span className={styles.breakdownAmount}>{item.pct}%</span>
                  </div>
                  <div className={styles.breakdownTrack}>
                    <div
                      className={styles.breakdownFill}
                      style={{ width: `${Math.max(3, item.pct)}%`, background: item.color }}
                    />
                  </div>
                  <div className={styles.breakdownRow} style={{ fontSize: 11.5, color: '#6b7280' }}>
                    <span>{item.count} transaksi</span>
                    <span>{formatRupiah(item.total)}</span>
                  </div>
                </div>
              ))}
              <div className={styles.breakdownRow} style={{ paddingTop: 8, fontWeight: 600 }}>
                <span>Total</span>
                <span>{formatRupiah(breakdown.total)}</span>
              </div>
            </div>
          )}
        </section>

        {/* Payment Method Performance */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>Metode Pembayaran</h2>
              <p className={styles.cardSub}>Volume per metode pada periode ini</p>
            </div>
          </div>

          {methodStats.length === 0 ? (
            <div className={styles.emptyInline}>Belum ada data metode pembayaran.</div>
          ) : (
            <div className={styles.breakdownList}>
              {methodStats.slice(0, 6).map((m) => (
                <div key={m.method} className={styles.breakdownItem}>
                  <div className={styles.breakdownRow}>
                    <span className={styles.breakdownName}>
                      {m.method}{" "}
                      <small style={{ color: "#9aa1ab", fontWeight: 500 }}>({m.count}×)</small>
                    </span>
                    <span className={styles.breakdownAmount}>
                      {formatRupiah(m.totalVolume)} · {m.sharePct}%
                    </span>
                  </div>
                  <div className={styles.breakdownTrack}>
                    <div
                      className={styles.breakdownFill}
                      style={{ width: `${Math.max(4, m.sharePct)}%`, background: "#16191d" }}
                    />
                  </div>
                  <div className={styles.breakdownRow} style={{ fontSize: 10.5, color: "#9aa1ab" }}>
                    <span>Masuk: {formatCompactRupiah(m.income)}</span>
                    <span>Keluar: {formatCompactRupiah(m.expense)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Top Profitable Themes */}
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <div>
              <h2 className={styles.cardTitle}>Tema Terlaris</h2>
              <p className={styles.cardSub}>Omzet per tema pada periode ini</p>
            </div>
          </div>

          {themeRanking.length === 0 ? (
            <div className={styles.emptyInline}>
              Belum ada pesanan terkonfirmasi pada periode ini.
            </div>
          ) : (
            <div className={styles.rankList}>
              {themeRanking.map((t, idx) => (
                <div key={t.themeName} className={styles.rankItem}>
                  <div className={styles.rankLeft}>
                    <span className={styles.rankNum}>{idx + 1}</span>
                    <div>
                      <div className={styles.rankTitle}>{t.themeName}</div>
                      <div className={styles.rankSub}>
                        {t.orderCount} pesanan · rata-rata {formatCompactRupiah(t.avgPrice)}
                      </div>
                    </div>
                  </div>
                  <div className={styles.rankRight}>
                    <div className={styles.rankVal}>{formatRupiah(t.revenue)}</div>
                    <div className={styles.rankSub}>{t.sharePct}% omzet</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
