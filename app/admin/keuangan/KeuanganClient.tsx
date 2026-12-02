"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconDownload,
  IconFinance,
  IconPlus,
  IconReceipt,
  IconRefresh,
  IconSparkles,
} from "@/components/icons";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import styles from "./keuangan.module.css";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";
import type {
  FinanceBudget,
  FinanceEntry,
  FinanceEntryType,
  FinanceSnapshot,
  PaymentStatus,
} from "@/lib/finance";
import {
  attachRunningBalance,
  buildMonthlySeries,
  EXPENSE_PRESETS,
  filterEntriesByPeriod,
  formatRupiah,
  getPeriodLabel,
  getPreviousPeriodEntries,
  INCOME_PRESETS,
  paymentStatusLabel,
  triggerCsvDownload,
  type FinanceTab,
  type PeriodMode,
} from "./_components/financeUtils";
import { OverviewTab } from "./_components/OverviewTab";
import { ProfitLossTab } from "./_components/ProfitLossTab";
import { LedgerTab } from "./_components/LedgerTab";
import { BudgetTab } from "./_components/BudgetTab";
import {
  OrderPaymentModal,
  TransactionModal,
  type TxFormState,
} from "./_components/FinanceModals";

type KeuanganClientProps = {
  initialSnapshot: FinanceSnapshot;
  adminEmail?: string;
  todayIso: string; // YYYY-MM-DD
};

export default function KeuanganClient({
  initialSnapshot,
  adminEmail,
  todayIso,
}: KeuanganClientProps) {
  const router = useRouter();
  const currentMonth = todayIso.slice(0, 7);
  const currentYear = todayIso.slice(0, 4);

  const [snapshot, setSnapshot] = useState<FinanceSnapshot>(initialSnapshot);
  const [refreshing, setRefreshing] = useState(false);

  const [activeTab, setActiveTab] = useState<FinanceTab>("overview");
  const [periodMode, setPeriodMode] = useState<PeriodMode>("all");
  const [customMonth, setCustomMonth] = useState<string>(currentMonth);
  const [rangeStart, setRangeStart] = useState<string>(`${currentYear}-01-01`);
  const [rangeEnd, setRangeEnd] = useState<string>(todayIso);

  // Manual Transaction Modal
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txSubmitting, setTxSubmitting] = useState(false);
  const [txForm, setTxForm] = useState<TxFormState>({
    id: null,
    tipe: "expense",
    tanggal: todayIso,
    kategori: EXPENSE_PRESETS[0],
    deskripsi: "",
    nominal: "",
    metode: "Transfer Bank",
    status_bayar: "paid",
    referensi: "",
    catatan: "",
  });

  // Order Payment Modal
  const [orderModalEntry, setOrderModalEntry] = useState<FinanceEntry | null>(null);
  const [orderNominalInput, setOrderNominalInput] = useState("");
  const [orderMetodeInput, setOrderMetodeInput] = useState("Transfer Bank");
  const [orderStatusInput, setOrderStatusInput] = useState<PaymentStatus>("paid");
  const [orderSubmitting, setOrderSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (txModalOpen && !txSubmitting) setTxModalOpen(false);
        if (orderModalEntry && !orderSubmitting) setOrderModalEntry(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [txModalOpen, txSubmitting, orderModalEntry, orderSubmitting]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
    router.refresh();
  };

  const refreshData = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/finance", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        toastError("Gagal memuat data", data.error || "Terjadi kesalahan server.");
        return;
      }
      setSnapshot(data as FinanceSnapshot);
    } catch {
      toastError("Koneksi bermasalah", "Tidak dapat menghubungi server.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  const periodConfig = useMemo(
    () => ({
      mode: periodMode,
      todayIso,
      customMonth,
      rangeStart,
      rangeEnd,
    }),
    [periodMode, todayIso, customMonth, rangeStart, rangeEnd]
  );

  const periodLabel = useMemo(() => getPeriodLabel(periodConfig), [periodConfig]);

  const periodEntries = useMemo(
    () => filterEntriesByPeriod(snapshot.entries, periodConfig),
    [snapshot.entries, periodConfig]
  );

  const prevPeriod = useMemo(
    () => getPreviousPeriodEntries(snapshot.entries, periodConfig),
    [snapshot.entries, periodConfig]
  );

  const anchorMonth =
    periodMode === "custom_month" && /^\d{4}-\d{2}$/.test(customMonth)
      ? customMonth
      : currentMonth;

  const monthlySeries = useMemo(
    () => buildMonthlySeries(snapshot.entries, anchorMonth, 12),
    [snapshot.entries, anchorMonth]
  );

  const periodNet = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const e of periodEntries) {
      if (e.tipe === "income") income += e.nominal;
      else expense += e.nominal;
    }
    return income - expense;
  }, [periodEntries]);

  const currentMonthIncome = useMemo(() => {
    let total = 0;
    for (const e of snapshot.entries) {
      if (e.tipe === "income" && e.tanggal.startsWith(currentMonth)) {
        total += e.nominal;
      }
    }
    return total;
  }, [snapshot.entries, currentMonth]);

  // Count how many category budgets are currently over 100% this month
  const overBudgetCount = useMemo(() => {
    if (snapshot.budgets.length === 0) return 0;
    const spent = new Map<string, number>();
    for (const e of snapshot.entries) {
      if (e.tipe === "expense" && e.tanggal.startsWith(currentMonth)) {
        spent.set(e.kategori, (spent.get(e.kategori) || 0) + e.nominal);
      }
    }
    return snapshot.budgets.filter((b) => (spent.get(b.kategori) || 0) >= b.batas_bulanan).length;
  }, [snapshot.budgets, snapshot.entries, currentMonth]);

  // Modal openers
  const openCreateModal = (defaultType: FinanceEntryType = "expense") => {
    setTxForm({
      id: null,
      tipe: defaultType,
      tanggal: todayIso,
      kategori: defaultType === "income" ? INCOME_PRESETS[0] : EXPENSE_PRESETS[0],
      deskripsi: "",
      nominal: "",
      metode: "Transfer Bank",
      status_bayar: "paid",
      referensi: "",
      catatan: "",
    });
    setTxModalOpen(true);
  };

  const openEditModal = (entry: FinanceEntry) => {
    setTxForm({
      id: entry.id,
      tipe: entry.tipe,
      tanggal: entry.tanggal,
      kategori: entry.kategori,
      deskripsi: entry.deskripsi,
      nominal: String(entry.nominal),
      metode: entry.metode || "Transfer Bank",
      status_bayar: entry.status_bayar,
      referensi: entry.referensi || "",
      catatan: entry.catatan || "",
    });
    setTxModalOpen(true);
  };

  const openDuplicateModal = (entry: FinanceEntry) => {
    setTxForm({
      id: null,
      tipe: entry.tipe,
      tanggal: todayIso,
      kategori: entry.kategori,
      deskripsi: entry.deskripsi,
      nominal: String(entry.nominal),
      metode: entry.metode || "Transfer Bank",
      status_bayar: entry.status_bayar,
      referensi: "",
      catatan: entry.catatan || "",
    });
    setTxModalOpen(true);
  };

  const handleTxSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNominal = Number(txForm.nominal.replace(/[^0-9]/g, ""));
    if (!txForm.deskripsi.trim()) {
      toastError("Deskripsi kosong", "Isi deskripsi transaksi terlebih dahulu.");
      return;
    }
    if (!Number.isFinite(cleanNominal) || cleanNominal <= 0) {
      toastError("Nominal tidak valid", "Masukkan angka nominal lebih dari 0.");
      return;
    }

    setTxSubmitting(true);
    try {
      const isEdit = txForm.id !== null;
      const url = isEdit ? `/api/admin/finance/${txForm.id}` : "/api/admin/finance";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipe: txForm.tipe,
          tanggal: txForm.tanggal,
          kategori: txForm.kategori.trim() || "Lainnya",
          deskripsi: txForm.deskripsi.trim(),
          nominal: cleanNominal,
          metode: txForm.metode,
          status_bayar: txForm.status_bayar,
          referensi: txForm.referensi.trim() || null,
          catatan: txForm.catatan.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toastError("Gagal menyimpan", data.error || "Periksa kembali isian formulir.");
        return;
      }

      setTxModalOpen(false);
      toastSuccess(
        isEdit ? "Transaksi diperbarui" : "Transaksi dicatat",
        `${txForm.tipe === "income" ? "+" : "-"}${formatRupiah(cleanNominal)}`
      );
      await refreshData();
    } catch {
      toastError("Gagal menyimpan", "Koneksi ke server bermasalah.");
    } finally {
      setTxSubmitting(false);
    }
  };

  const handleDeleteTx = async (entry: FinanceEntry) => {
    const ok = await confirmDialog({
      title: "Hapus transaksi ini?",
      text: `${entry.deskripsi} (${formatRupiah(entry.nominal)}) akan dihapus permanen.`,
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/admin/finance/${entry.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toastError("Gagal menghapus", data.error || "Terjadi kesalahan server.");
        return;
      }
      toastSuccess("Transaksi dihapus");
      await refreshData();
    } catch {
      toastError("Gagal menghapus", "Koneksi ke server bermasalah.");
    }
  };

  const handleBulkDeleteManual = async (ids: number[]) => {
    const ok = await confirmDialog({
      title: `Hapus ${ids.length} transaksi terpilih?`,
      text: "Seluruh transaksi manual yang dicentang akan dihapus permanen dari buku kas.",
      confirmText: `Hapus ${ids.length} Transaksi`,
      danger: true,
    });
    if (!ok) return;

    try {
      const res = await fetch("/api/admin/finance", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const data = await res.json();
      if (!res.ok) {
        toastError("Gagal menghapus", data.error || "Terjadi kesalahan.");
        return;
      }
      toastSuccess(`${data.deletedCount || ids.length} transaksi dihapus`);
      await refreshData();
    } catch {
      toastError("Gagal menghapus", "Koneksi ke server bermasalah.");
    }
  };

  const openOrderModal = (entry: FinanceEntry) => {
    setOrderModalEntry(entry);
    setOrderNominalInput(String(entry.nominal));
    setOrderMetodeInput(entry.metode || "Transfer Bank");
    setOrderStatusInput(entry.status_bayar);
  };

  const handleSaveOrderPayment = async (resetToDefault = false) => {
    if (!orderModalEntry) return;
    let payloadNominal: number | null = null;
    if (!resetToDefault) {
      const parsed = Number(orderNominalInput.replace(/[^0-9]/g, ""));
      if (!Number.isFinite(parsed) || parsed < 0) {
        toastError("Nominal tidak valid", "Masukkan angka nominal yang benar.");
        return;
      }
      payloadNominal = parsed;
    }

    setOrderSubmitting(true);
    try {
      const res = await fetch("/api/admin/finance/order-nominal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderModalEntry.id,
          nominal: payloadNominal,
          metode_bayar: orderMetodeInput,
          status_bayar: orderStatusInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toastError("Gagal memperbarui", data.error || "Terjadi kesalahan.");
        return;
      }
      setOrderModalEntry(null);
      toastSuccess(
        resetToDefault ? "Nominal dikembalikan ke harga dasar" : "Pembayaran pesanan diperbarui"
      );
      await refreshData();
    } catch {
      toastError("Gagal memperbarui", "Koneksi ke server bermasalah.");
    } finally {
      setOrderSubmitting(false);
    }
  };

  // Budget & Target Settings Handlers
  const handleSaveTarget = async (target: number) => {
    try {
      const res = await fetch("/api/admin/finance/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthlyTarget: target }),
      });
      const data = await res.json();
      if (!res.ok) {
        toastError("Gagal menyimpan target", data.error || "Terjadi kesalahan.");
        return;
      }
      toastSuccess("Target bulanan diperbarui", formatRupiah(target));
      await refreshData();
    } catch {
      toastError("Gagal menyimpan target", "Koneksi ke server bermasalah.");
    }
  };

  const handleSaveBudget = async (kategori: string, batasBulanan: number) => {
    try {
      const res = await fetch("/api/admin/finance/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kategori, batas_bulanan: batasBulanan }),
      });
      const data = await res.json();
      if (!res.ok) {
        toastError("Gagal menyimpan anggaran", data.error || "Terjadi kesalahan.");
        return;
      }
      toastSuccess("Anggaran kategori disimpan", `${kategori}: ${formatRupiah(batasBulanan)}/bln`);
      await refreshData();
    } catch {
      toastError("Gagal menyimpan anggaran", "Koneksi ke server bermasalah.");
    }
  };

  const handleDeleteBudget = async (budget: FinanceBudget) => {
    const ok = await confirmDialog({
      title: `Hapus anggaran "${budget.kategori}"?`,
      text: "Catatan transaksi pengeluaran tidak akan terhapus, hanya batas anggarannya saja.",
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;

    try {
      const res = await fetch("/api/admin/finance/settings", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: budget.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        toastError("Gagal menghapus anggaran", data.error || "Terjadi kesalahan.");
        return;
      }
      toastSuccess("Anggaran dihapus");
      await refreshData();
    } catch {
      toastError("Gagal menghapus anggaran", "Koneksi ke server bermasalah.");
    }
  };

  const exportFullCsv = () => {
    if (periodEntries.length === 0) {
      toastError("Tidak ada data", "Belum ada transaksi pada periode ini untuk diekspor.");
      return;
    }
    const balances = attachRunningBalance(snapshot.entries);
    const header = [
      "Tanggal",
      "Sumber",
      "Referensi",
      "Tipe",
      "Kategori",
      "Deskripsi",
      "Metode",
      "Status Bayar",
      "Debit (Rp)",
      "Kredit (Rp)",
      "Saldo Berjalan (Rp)",
      "Catatan",
    ];
    const rows = periodEntries.map((e) => [
      e.tanggal,
      e.source === "order" ? "Pesanan" : "Manual",
      e.referensi || e.kode_pesanan || "",
      e.tipe === "income" ? "Pemasukan" : "Pengeluaran",
      e.kategori,
      e.deskripsi,
      e.metode || "",
      paymentStatusLabel(e.status_bayar),
      e.tipe === "income" ? e.nominal : 0,
      e.tipe === "expense" ? e.nominal : 0,
      balances.get(e.key) ?? 0,
      e.catatan || "",
    ]);
    const slug = periodLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    triggerCsvDownload(`laporan-keuangan-${slug}.csv`, [header, ...rows]);
    toastSuccess("Laporan CSV diunduh", `${periodEntries.length} baris transaksi diekspor.`);
  };

  return (
    <div className={styles.page}>
      <AdminShell
        eyebrow="Manajemen Keuangan"
        title="Laporan Keuangan"
        subtitle="Analitik arus kas 12 bulan, laporan laba rugi formal, buku kas bersaldo berjalan, serta kontrol target & anggaran bulanan."
        status={
          <span
            className={`${shellStyles.pill} ${
              periodNet >= 0 ? shellStyles.pillSuccess : shellStyles.pillDanger
            }`}
          >
            Laba {periodLabel}: {formatRupiah(periodNet)}
          </span>
        }
        actions={
          <>
            <button
              type="button"
              onClick={exportFullCsv}
              className={shellStyles.btn}
              disabled={periodEntries.length === 0}
            >
              <IconDownload size={14} />
              <span>Ekspor CSV</span>
            </button>
            <button
              type="button"
              onClick={() => void refreshData()}
              className={shellStyles.btn}
              disabled={refreshing}
            >
              <IconRefresh size={14} />
              <span>{refreshing ? "Menyegarkan..." : "Segarkan"}</span>
            </button>
            <span className={shellStyles.actionDivider} aria-hidden="true" />
            <button
              type="button"
              onClick={() => openCreateModal("expense")}
              className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
            >
              <IconPlus size={14} />
              <span>Catat Transaksi</span>
            </button>
          </>
        }
        email={adminEmail}
        pendingOrdersCount={snapshot.pendingOrdersCount}
        onLogout={logout}
      >
        <div className={styles.container}>
          {/* Formal Print Header (Visible only when printing / Save as PDF) */}
          <div className={styles.printOnlyHeader}>
            <h1 style={{ margin: 0, fontFamily: '"Playfair Display", Georgia, serif', fontSize: 22 }}>
              INOVAINVITE — Laporan Keuangan Resmi
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#4e566a" }}>
              Periode: <strong>{periodLabel}</strong> · Dicetak pada {todayIso}
            </p>
          </div>

          {/* Top Navigation Tabs + Period Filter Bar */}
          <div className={styles.toolbarStack}>
            <div className={styles.tabBar}>
              <div className={styles.tabList} role="tablist" aria-label="Menu laporan keuangan">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "overview"}
                  onClick={() => setActiveTab("overview")}
                  className={`${styles.tabBtn} ${
                    activeTab === "overview" ? styles.tabBtnActive : ""
                  }`}
                >
                  <IconFinance size={14} />
                  <span>Ringkasan &amp; Analitik</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "pnl"}
                  onClick={() => setActiveTab("pnl")}
                  className={`${styles.tabBtn} ${activeTab === "pnl" ? styles.tabBtnActive : ""}`}
                >
                  <IconReceipt size={14} />
                  <span>Laba Rugi (P&amp;L)</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "ledger"}
                  onClick={() => setActiveTab("ledger")}
                  className={`${styles.tabBtn} ${
                    activeTab === "ledger" ? styles.tabBtnActive : ""
                  }`}
                >
                  <span>Buku Kas</span>
                  <span className={styles.tabBadge}>{periodEntries.length}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "budget"}
                  onClick={() => setActiveTab("budget")}
                  className={`${styles.tabBtn} ${
                    activeTab === "budget" ? styles.tabBtnActive : ""
                  }`}
                >
                  <IconSparkles size={13} />
                  <span>Anggaran &amp; Target</span>
                  {overBudgetCount > 0 ? (
                    <span className={`${styles.tabBadge} ${styles.tabBadgeAlert}`}>
                      {overBudgetCount} over
                    </span>
                  ) : null}
                </button>
              </div>
            </div>

            {activeTab !== "budget" ? (
              <div className={styles.periodBar}>
                <div className={styles.periodPills} role="group" aria-label="Filter periode">
                  {(
                    [
                      ["all", "Semua Waktu"],
                      ["this_month", "Bulan Ini"],
                      ["last_month", "Bulan Lalu"],
                      ["last_3_months", "3 Bulan"],
                      ["this_year", `Tahun ${currentYear}`],
                    ] as Array<[PeriodMode, string]>
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPeriodMode(mode)}
                      className={`${styles.periodPill} ${
                        periodMode === mode ? styles.periodPillActive : ""
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className={styles.periodPickers}>
                  <label className={styles.pickerWrap}>
                    <span>Bulan:</span>
                    <input
                      type="month"
                      value={customMonth}
                      onChange={(e) => {
                        if (e.target.value) {
                          setCustomMonth(e.target.value);
                          setPeriodMode("custom_month");
                        }
                      }}
                      className={styles.dateInput}
                      aria-label="Pilih bulan laporan"
                    />
                  </label>
                  <label className={styles.pickerWrap}>
                    <span>Rentang:</span>
                    <input
                      type="date"
                      value={rangeStart}
                      onChange={(e) => {
                        setRangeStart(e.target.value);
                        setPeriodMode("custom_range");
                      }}
                      className={styles.dateInput}
                      aria-label="Tanggal mulai"
                    />
                    <span>–</span>
                    <input
                      type="date"
                      value={rangeEnd}
                      onChange={(e) => {
                        setRangeEnd(e.target.value);
                        setPeriodMode("custom_range");
                      }}
                      className={styles.dateInput}
                      aria-label="Tanggal akhir"
                    />
                  </label>
                </div>
              </div>
            ) : null}
          </div>

          {/* Active Tab Content */}
          {activeTab === "overview" ? (
            <OverviewTab
              periodEntries={periodEntries}
              prevPeriod={prevPeriod}
              monthlySeries={monthlySeries}
              periodLabel={periodLabel}
              currentMonthIncome={currentMonthIncome}
              monthlyTarget={snapshot.monthlyTarget}
              pendingOrdersCount={snapshot.pendingOrdersCount}
              pendingOrdersValue={snapshot.pendingOrdersValue}
              confirmedOrdersCount={snapshot.confirmedOrdersCount}
              cancelledOrdersCount={snapshot.cancelledOrdersCount}
              onJumpBudget={() => setActiveTab("budget")}
            />
          ) : null}

          {activeTab === "pnl" ? (
            <ProfitLossTab
              periodEntries={periodEntries}
              monthlySeries={monthlySeries}
              periodLabel={periodLabel}
              onToastSuccess={toastSuccess}
            />
          ) : null}

          {activeTab === "ledger" ? (
            <LedgerTab
              allEntries={snapshot.entries}
              periodEntries={periodEntries}
              periodLabel={periodLabel}
              onCreateIncome={() => openCreateModal("income")}
              onEditManual={openEditModal}
              onDuplicateManual={openDuplicateModal}
              onDeleteManual={(entry) => void handleDeleteTx(entry)}
              onBulkDeleteManual={handleBulkDeleteManual}
              onEditOrder={openOrderModal}
              onToastSuccess={toastSuccess}
              onToastError={toastError}
            />
          ) : null}

          {activeTab === "budget" ? (
            <BudgetTab
              entries={snapshot.entries}
              budgets={snapshot.budgets}
              monthlyTarget={snapshot.monthlyTarget}
              todayIso={todayIso}
              onSaveTarget={handleSaveTarget}
              onSaveBudget={handleSaveBudget}
              onDeleteBudget={handleDeleteBudget}
            />
          ) : null}
        </div>
      </AdminShell>

      <TransactionModal
        open={txModalOpen}
        submitting={txSubmitting}
        form={txForm}
        onChange={setTxForm}
        onClose={() => setTxModalOpen(false)}
        onSubmit={(e) => void handleTxSubmit(e)}
      />

      <OrderPaymentModal
        entry={orderModalEntry}
        nominalInput={orderNominalInput}
        metodeInput={orderMetodeInput}
        statusInput={orderStatusInput}
        submitting={orderSubmitting}
        onChangeNominal={setOrderNominalInput}
        onChangeMetode={setOrderMetodeInput}
        onChangeStatus={setOrderStatusInput}
        onClose={() => setOrderModalEntry(null)}
        onSave={(reset) => void handleSaveOrderPayment(reset)}
      />
    </div>
  );
}
