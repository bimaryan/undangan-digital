"use client";

import { useMemo } from "react";
import { IconDownload, IconReceipt } from "@/components/icons";
import shellStyles from "../../_components/AdminShell.module.css";
import type { FinanceEntry } from "@/lib/finance";
import styles from "../keuangan.module.css";
import {
  buildCategoryBreakdown,
  formatRupiah,
  triggerCsvDownload,
  type MonthlyCashflowPoint,
} from "./financeUtils";

type ProfitLossTabProps = {
  periodEntries: FinanceEntry[];
  monthlySeries: MonthlyCashflowPoint[];
  periodLabel: string;
  onToastSuccess: (title: string, text?: string) => void;
};

export function ProfitLossTab({
  periodEntries,
  monthlySeries,
  periodLabel,
  onToastSuccess,
}: ProfitLossTabProps) {
  const statement = useMemo(() => {
    const orderEntries = periodEntries.filter((e) => e.tipe === "income" && e.source === "order");
    const manualIncomeEntries = periodEntries.filter(
      (e) => e.tipe === "income" && e.source === "manual"
    );
    const expenseEntries = periodEntries.filter((e) => e.tipe === "expense");

    const orderByCat = buildCategoryBreakdown(orderEntries, "income");
    const manualByCat = buildCategoryBreakdown(manualIncomeEntries, "income");
    const expenseByCat = buildCategoryBreakdown(expenseEntries, "expense");

    const totalRevenue = orderByCat.total + manualByCat.total;
    const totalExpense = expenseByCat.total;
    const netIncome = totalRevenue - totalExpense;
    const profitMargin = totalRevenue > 0 ? Math.round((netIncome / totalRevenue) * 100) : 0;
    const expenseRatio = totalRevenue > 0 ? Math.round((totalExpense / totalRevenue) * 100) : 0;

    // Annualized run rate from active months in the 12-month series
    const activeMonths = monthlySeries.filter((m) => m.income > 0 || m.expense > 0);
    const avgMonthlyNet =
      activeMonths.length > 0
        ? Math.round(activeMonths.reduce((s, m) => s + m.net, 0) / activeMonths.length)
        : 0;
    const projectedAnnualNet = avgMonthlyNet * 12;

    return {
      orderByCat,
      manualByCat,
      expenseByCat,
      totalRevenue,
      totalExpense,
      netIncome,
      profitMargin,
      expenseRatio,
      avgMonthlyNet,
      projectedAnnualNet,
    };
  }, [periodEntries, monthlySeries]);

  const exportPnLCsv = () => {
    const rows: Array<Array<string | number>> = [
      ["LAPORAN LABA RUGI (INOVAINVITE)", periodLabel, ""],
      ["Bagian", "Akun / Kategori", "Nominal (Rp)"],
      ["Pendapatan Pesanan", "", ""],
      ...statement.orderByCat.items.map((i) => ["Pendapatan Pesanan", i.name, i.total]),
      ["Subtotal Pendapatan Pesanan", "", statement.orderByCat.total],
      ["Pendapatan Lainnya (Manual)", "", ""],
      ...statement.manualByCat.items.map((i) => ["Pendapatan Lainnya", i.name, i.total]),
      ["Subtotal Pendapatan Lainnya", "", statement.manualByCat.total],
      ["TOTAL PENDAPATAN KOTOR", "", statement.totalRevenue],
      ["Beban & Pengeluaran Operasional", "", ""],
      ...statement.expenseByCat.items.map((i) => ["Beban Operasional", i.name, -i.total]),
      ["TOTAL BEBAN OPERASIONAL", "", -statement.totalExpense],
      ["LABA / RUGI BERSIH", "", statement.netIncome],
      ["Margin Laba Bersih (%)", "", `${statement.profitMargin}%`],
    ];

    const slug = periodLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    triggerCsvDownload(`laporan-laba-rugi-${slug}.csv`, rows);
    onToastSuccess("Laporan Laba Rugi diunduh", `Periode ${periodLabel}`);
  };

  return (
    <>
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Laporan Laba Rugi (Profit &amp; Loss)</h2>
            <p className={styles.cardSub}>
              Ikhtisar pendapatan usaha, beban operasional, dan laba bersih periode{" "}
              <strong>{periodLabel}</strong>.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={exportPnLCsv} className={shellStyles.btn}>
              <IconDownload size={13} />
              <span>Ekspor P&amp;L CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
            >
              <IconReceipt size={13} />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>

        <div className={styles.pnlMetricsStrip}>
          <div className={styles.pnlMetricBox}>
            <div className={styles.pnlMetricLabel}>Margin Laba Bersih</div>
            <div
              className={styles.pnlMetricVal}
              style={{ color: statement.profitMargin >= 0 ? "#1f6347" : "#a44b5c" }}
            >
              {statement.profitMargin}%
            </div>
          </div>
          <div className={styles.pnlMetricBox}>
            <div className={styles.pnlMetricLabel}>Rasio Beban / Omzet</div>
            <div className={styles.pnlMetricVal}>{statement.expenseRatio}%</div>
          </div>
          <div className={styles.pnlMetricBox}>
            <div className={styles.pnlMetricLabel}>Rata-Rata Laba / Bulan</div>
            <div className={styles.pnlMetricVal}>{formatRupiah(statement.avgMonthlyNet)}</div>
          </div>
          <div className={styles.pnlMetricBox}>
            <div className={styles.pnlMetricLabel}>Proyeksi Tahunan (Run Rate)</div>
            <div className={styles.pnlMetricVal}>{formatRupiah(statement.projectedAnnualNet)}</div>
          </div>
        </div>

        <div className={styles.pnlStatement}>
          {/* A. REVENUE */}
          <div className={styles.pnlSectionHead}>
            <span>A. Pendapatan Usaha</span>
            <span>Nominal</span>
          </div>

          {statement.orderByCat.items.length === 0 ? (
            <div className={`${styles.pnlRow} ${styles.pnlRowIndent}`}>
              <span>Pendapatan Pesanan Undangan</span>
              <span>{formatRupiah(0)}</span>
            </div>
          ) : (
            statement.orderByCat.items.map((item) => (
              <div key={`ord-${item.name}`} className={`${styles.pnlRow} ${styles.pnlRowIndent}`}>
                <span>
                  {item.name} <small style={{ color: "#767e92" }}>({item.count} pesanan)</small>
                </span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>{formatRupiah(item.total)}</span>
              </div>
            ))
          )}

          {statement.manualByCat.items.map((item) => (
            <div key={`man-${item.name}`} className={`${styles.pnlRow} ${styles.pnlRowIndent}`}>
              <span>
                {item.name} <small style={{ color: "#767e92" }}>(Manual · {item.count}×)</small>
              </span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{formatRupiah(item.total)}</span>
            </div>
          ))}

          <div className={`${styles.pnlRow} ${styles.pnlRowSubtotal}`}>
            <span>Total Pendapatan Kotor</span>
            <span style={{ color: "#1f6347", fontVariantNumeric: "tabular-nums" }}>
              {formatRupiah(statement.totalRevenue)}
            </span>
          </div>

          {/* B. EXPENSES */}
          <div className={styles.pnlSectionHead}>
            <span>B. Beban &amp; Pengeluaran Operasional</span>
            <span>Nominal</span>
          </div>

          {statement.expenseByCat.items.length === 0 ? (
            <div className={`${styles.pnlRow} ${styles.pnlRowIndent}`}>
              <span>Tidak ada beban operasional tercatat pada periode ini</span>
              <span>{formatRupiah(0)}</span>
            </div>
          ) : (
            statement.expenseByCat.items.map((item) => (
              <div key={`exp-${item.name}`} className={`${styles.pnlRow} ${styles.pnlRowIndent}`}>
                <span>
                  {item.name} <small style={{ color: "#767e92" }}>({item.count} transaksi)</small>
                </span>
                <span style={{ color: "#a44b5c", fontVariantNumeric: "tabular-nums" }}>
                  ({formatRupiah(item.total)})
                </span>
              </div>
            ))
          )}

          <div className={`${styles.pnlRow} ${styles.pnlRowSubtotal}`}>
            <span>Total Beban Operasional</span>
            <span style={{ color: "#a44b5c", fontVariantNumeric: "tabular-nums" }}>
              ({formatRupiah(statement.totalExpense)})
            </span>
          </div>

          {/* C. NET INCOME */}
          <div className={styles.pnlRowNet}>
            <span>C. LABA / RUGI BERSIH ({periodLabel.toUpperCase()})</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>
              {formatRupiah(statement.netIncome)}
            </span>
          </div>
        </div>
      </section>

      {/* Monthly Accounting Recap Table */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Rekapitulasi Bulanan (12 Bulan)</h2>
            <p className={styles.cardSub}>
              Perbandingan kinerja bulanan termasuk jumlah pesanan, arus masuk/keluar, margin, dan
              saldo kumulatif.
            </p>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Bulan</th>
                <th className={styles.colRight}>Pesanan</th>
                <th className={styles.colRight}>Omzet Pesanan</th>
                <th className={styles.colRight}>Masuk Manual</th>
                <th className={styles.colRight}>Total Keluar</th>
                <th className={styles.colRight}>Laba Bersih</th>
                <th className={styles.colRight}>Margin</th>
                <th className={styles.colRight}>Kumulatif</th>
              </tr>
            </thead>
            <tbody>
              {[...monthlySeries].reverse().map((row) => (
                <tr key={row.ym}>
                  <td className={styles.dateCell}>{row.fullLabel}</td>
                  <td className={styles.colRight}>{row.orderCount}</td>
                  <td className={styles.colRight} style={{ fontVariantNumeric: "tabular-nums" }}>
                    {formatRupiah(row.orderIncome)}
                  </td>
                  <td className={styles.colRight} style={{ fontVariantNumeric: "tabular-nums" }}>
                    {formatRupiah(row.manualIncome)}
                  </td>
                  <td className={`${styles.colRight} ${styles.amountExpense}`}>
                    {row.expense > 0 ? `-${formatRupiah(row.expense)}` : "Rp 0"}
                  </td>
                  <td
                    className={`${styles.colRight} ${
                      row.net >= 0 ? styles.amountIncome : styles.amountExpense
                    }`}
                  >
                    {formatRupiah(row.net)}
                  </td>
                  <td className={styles.colRight}>{row.marginPct}%</td>
                  <td className={`${styles.colRight} ${styles.balanceCell}`}>
                    {formatRupiah(row.cumulativeBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
