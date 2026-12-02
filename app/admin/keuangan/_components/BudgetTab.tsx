"use client";

import { useMemo, useState } from "react";
import { IconPlus, IconTrash } from "@/components/icons";
import shellStyles from "../../_components/AdminShell.module.css";
import type { FinanceBudget, FinanceEntry } from "@/lib/finance";
import styles from "../keuangan.module.css";
import { EXPENSE_PRESETS, formatRupiah, getMonthLabel } from "./financeUtils";

type BudgetTabProps = {
  entries: FinanceEntry[];
  budgets: FinanceBudget[];
  monthlyTarget: number;
  todayIso: string;
  onSaveTarget: (target: number) => Promise<void>;
  onSaveBudget: (kategori: string, batasBulanan: number) => Promise<void>;
  onDeleteBudget: (budget: FinanceBudget) => Promise<void>;
};

export function BudgetTab({
  entries,
  budgets,
  monthlyTarget,
  todayIso,
  onSaveTarget,
  onSaveBudget,
  onDeleteBudget,
}: BudgetTabProps) {
  const currentMonth = todayIso.slice(0, 7);
  const [targetInput, setTargetInput] = useState(String(monthlyTarget));
  const [savingTarget, setSavingTarget] = useState(false);

  const [budgetCat, setBudgetCat] = useState(EXPENSE_PRESETS[0]);
  const [budgetLimit, setBudgetLimit] = useState("");
  const [savingBudget, setSavingBudget] = useState(false);

  const monthStats = useMemo(() => {
    const [y, m, d] = todayIso.split("-").map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const daysRemaining = Math.max(0, daysInMonth - d + 1);

    let monthIncome = 0;
    let monthExpense = 0;
    const spentByCategory = new Map<string, number>();

    for (const e of entries) {
      if (!e.tanggal.startsWith(currentMonth)) continue;
      if (e.tipe === "income") {
        monthIncome += e.nominal;
      } else {
        monthExpense += e.nominal;
        spentByCategory.set(e.kategori, (spentByCategory.get(e.kategori) || 0) + e.nominal);
      }
    }

    const gap = Math.max(0, monthlyTarget - monthIncome);
    const pct = monthlyTarget > 0 ? Math.min(100, Math.round((monthIncome / monthlyTarget) * 100)) : 0;
    const dailyNeeded = daysRemaining > 0 && gap > 0 ? Math.ceil(gap / daysRemaining) : 0;

    return {
      monthIncome,
      monthExpense,
      spentByCategory,
      gap,
      pct,
      daysRemaining,
      dailyNeeded,
    };
  }, [entries, currentMonth, todayIso, monthlyTarget]);

  const totalBudgetAllocated = useMemo(
    () => budgets.reduce((sum, b) => sum + b.batas_bulanan, 0),
    [budgets]
  );

  const handleTargetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(targetInput.replace(/[^0-9]/g, ""));
    if (!Number.isFinite(val) || val < 100_000) return;
    setSavingTarget(true);
    try {
      await onSaveTarget(val);
    } finally {
      setSavingTarget(false);
    }
  };

  const handleBudgetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(budgetLimit.replace(/[^0-9]/g, ""));
    if (!budgetCat.trim() || !Number.isFinite(val) || val < 1000) return;
    setSavingBudget(true);
    try {
      await onSaveBudget(budgetCat.trim(), val);
      setBudgetLimit("");
    } finally {
      setSavingBudget(false);
    }
  };

  return (
    <>
      {/* Monthly Revenue Target Card */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>
              Target Pendapatan · {getMonthLabel(currentMonth, true)}
            </h2>
            <p className={styles.cardSub}>
              Pantau pencapaian omzet bulanan dan estimasi pendapatan harian yang dibutuhkan.
            </p>
          </div>
          <span
            className={`${shellStyles.pill} ${
              monthStats.pct >= 100 ? shellStyles.pillSuccess : shellStyles.pillWarning
            }`}
          >
            {monthStats.pct >= 100 ? "Target Tercapai!" : `${monthStats.pct}% Tercapai`}
          </span>
        </div>

        <div className={styles.targetCard}>
          <div className={styles.breakdownRow} style={{ fontSize: 13.5 }}>
            <span>
              Realisasi Bulan Ini:{" "}
              <strong style={{ color: "#1f6347" }}>{formatRupiah(monthStats.monthIncome)}</strong>
            </span>
            <span>
              Target: <strong style={{ color: "#131b2e" }}>{formatRupiah(monthlyTarget)}</strong>
            </span>
          </div>

          <div className={styles.targetProgressBar}>
            <div className={styles.targetProgressFill} style={{ width: `${monthStats.pct}%` }} />
          </div>

          <div className={styles.pnlMetricsStrip}>
            <div className={styles.pnlMetricBox} style={{ background: "#ffffff" }}>
              <div className={styles.pnlMetricLabel}>Sisa Target</div>
              <div className={styles.pnlMetricVal}>{formatRupiah(monthStats.gap)}</div>
            </div>
            <div className={styles.pnlMetricBox} style={{ background: "#ffffff" }}>
              <div className={styles.pnlMetricLabel}>Sisa Hari Bulan Ini</div>
              <div className={styles.pnlMetricVal}>{monthStats.daysRemaining} hari</div>
            </div>
            <div className={styles.pnlMetricBox} style={{ background: "#ffffff" }}>
              <div className={styles.pnlMetricLabel}>Butuh Rata-Rata / Hari</div>
              <div className={styles.pnlMetricVal}>{formatRupiah(monthStats.dailyNeeded)}</div>
            </div>
            <div className={styles.pnlMetricBox} style={{ background: "#ffffff" }}>
              <div className={styles.pnlMetricLabel}>Total Pengeluaran Bulan Ini</div>
              <div className={styles.pnlMetricVal} style={{ color: "#a44b5c" }}>
                {formatRupiah(monthStats.monthExpense)}
              </div>
            </div>
          </div>

          <form className={styles.inlineForm} onSubmit={(e) => void handleTargetSubmit(e)}>
            <div className={styles.field} style={{ flex: "1 1 220px", maxWidth: 320 }}>
              <label htmlFor="target-bulanan-input" className={styles.fieldLabel}>
                Ubah Target Pendapatan Bulanan (Rp)
              </label>
              <input
                id="target-bulanan-input"
                type="text"
                inputMode="numeric"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="Contoh: 5000000"
                className={styles.input}
              />
            </div>
            <button
              type="submit"
              disabled={savingTarget}
              className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
            >
              {savingTarget ? "Menyimpan..." : "Simpan Target"}
            </button>
          </form>
        </div>
      </section>

      {/* Expense Category Budgeting */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Anggaran Pengeluaran per Kategori</h2>
            <p className={styles.cardSub}>
              Tetapkan batas pengeluaran bulanan agar biaya iklan, hosting, dan operasional tetap
              terkendali. Total pagu:{" "}
              <strong>{formatRupiah(totalBudgetAllocated)} / bulan</strong>.
            </p>
          </div>
        </div>

        <form className={styles.inlineForm} onSubmit={(e) => void handleBudgetSubmit(e)}>
          <div className={styles.field} style={{ flex: "1 1 200px" }}>
            <label htmlFor="budget-kat-input" className={styles.fieldLabel}>
              Kategori Pengeluaran
            </label>
            <input
              id="budget-kat-input"
              type="text"
              required
              value={budgetCat}
              onChange={(e) => setBudgetCat(e.target.value)}
              placeholder="Contoh: Iklan & Promosi"
              className={styles.input}
            />
          </div>
          <div className={styles.field} style={{ flex: "1 1 180px", maxWidth: 240 }}>
            <label htmlFor="budget-limit-input" className={styles.fieldLabel}>
              Batas Bulanan (Rp)
            </label>
            <input
              id="budget-limit-input"
              type="text"
              inputMode="numeric"
              required
              value={budgetLimit}
              onChange={(e) => setBudgetLimit(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="Contoh: 500000"
              className={styles.input}
            />
          </div>
          <button
            type="submit"
            disabled={savingBudget}
            className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
          >
            <IconPlus size={13} />
            <span>{savingBudget ? "Menyimpan..." : "Simpan Anggaran"}</span>
          </button>
        </form>

        <div className={styles.presetWrap}>
          {EXPENSE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setBudgetCat(preset)}
              className={styles.presetChip}
            >
              {preset}
            </button>
          ))}
        </div>

        {budgets.length === 0 ? (
          <div className={styles.emptyInline}>
            Belum ada anggaran kategori yang ditetapkan. Tambahkan batas pengeluaran bulanan di atas
            untuk mulai memantau realisasi anggaran.
          </div>
        ) : (
          <div className={styles.budgetGrid}>
            {budgets.map((b) => {
              const spent = monthStats.spentByCategory.get(b.kategori) || 0;
              const pct = b.batas_bulanan > 0 ? Math.round((spent / b.batas_bulanan) * 100) : 0;
              const isOver = pct >= 100;
              const isWarn = !isOver && pct >= 75;
              const remaining = b.batas_bulanan - spent;

              return (
                <div
                  key={b.id}
                  className={`${styles.budgetItem} ${
                    isOver ? styles.budgetItemOver : isWarn ? styles.budgetItemWarn : ""
                  }`}
                >
                  <div className={styles.budgetHead}>
                    <div>
                      <strong style={{ fontSize: 13.5, color: "#131b2e" }}>{b.kategori}</strong>
                      <div style={{ fontSize: 11.5, color: "#767e92" }}>
                        Terpakai {formatRupiah(spent)} dari {formatRupiah(b.batas_bulanan)}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span
                        className={
                          isOver
                            ? styles.statusUnpaid
                            : isWarn
                            ? styles.statusPartial
                            : styles.statusPaid
                        }
                      >
                        {isOver ? `Over ${pct}%` : `${pct}%`}
                      </span>
                      <button
                        type="button"
                        onClick={() => void onDeleteBudget(b)}
                        className={`${styles.iconActionBtn} ${styles.iconActionDanger}`}
                        title={`Hapus anggaran ${b.kategori}`}
                        aria-label={`Hapus anggaran ${b.kategori}`}
                      >
                        <IconTrash size={11} />
                      </button>
                    </div>
                  </div>

                  <div className={styles.budgetTrack}>
                    <div
                      className={
                        isOver
                          ? styles.budgetFillOver
                          : isWarn
                          ? styles.budgetFillWarn
                          : styles.budgetFillOk
                      }
                      style={{ width: `${Math.min(100, Math.max(spent > 0 ? 4 : 0, pct))}%` }}
                    />
                  </div>

                  <div style={{ fontSize: 11.5, color: isOver ? "#a44b5c" : "#4e566a" }}>
                    {isOver
                      ? `Melebihi anggaran sebesar ${formatRupiah(Math.abs(remaining))}`
                      : `Sisa anggaran bulan ini: ${formatRupiah(remaining)}`}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
