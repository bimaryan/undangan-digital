"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  IconCopy,
  IconDownload,
  IconEdit,
  IconExternalLink,
  IconPlus,
  IconReceipt,
  IconSearch,
  IconTrash,
} from "@/components/icons";
import shellStyles from "../../_components/AdminShell.module.css";
import type { FinanceEntry, PaymentStatus } from "@/lib/finance";
import styles from "../keuangan.module.css";
import {
  attachRunningBalance,
  formatDateId,
  formatRupiah,
  PAYMENT_METHODS,
  paymentStatusLabel,
  triggerCsvDownload,
} from "./financeUtils";

type EntryFilter = "all" | "income" | "expense" | "order" | "manual";
type SortMode = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

type LedgerTabProps = {
  allEntries: FinanceEntry[];
  periodEntries: FinanceEntry[];
  periodLabel: string;
  onCreateIncome: () => void;
  onEditManual: (entry: FinanceEntry) => void;
  onDuplicateManual: (entry: FinanceEntry) => void;
  onDeleteManual: (entry: FinanceEntry) => void;
  onBulkDeleteManual: (ids: number[]) => Promise<void>;
  onEditOrder: (entry: FinanceEntry) => void;
  onToastSuccess: (title: string, text?: string) => void;
  onToastError: (title: string, text?: string) => void;
};

export function LedgerTab({
  allEntries,
  periodEntries,
  periodLabel,
  onCreateIncome,
  onEditManual,
  onDuplicateManual,
  onDeleteManual,
  onBulkDeleteManual,
  onEditOrder,
  onToastSuccess,
  onToastError,
}: LedgerTabProps) {
  const [entryFilter, setEntryFilter] = useState<EntryFilter>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | PaymentStatus>("all");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortMode, setSortMode] = useState<SortMode>("date_desc");
  const [search, setSearch] = useState("");
  const [selectedManualIds, setSelectedManualIds] = useState<number[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const runningBalances = useMemo(() => attachRunningBalance(allEntries), [allEntries]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const e of periodEntries) set.add(e.kategori);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [periodEntries]);

  const counts = useMemo(
    () => ({
      all: periodEntries.length,
      income: periodEntries.filter((e) => e.tipe === "income").length,
      expense: periodEntries.filter((e) => e.tipe === "expense").length,
      order: periodEntries.filter((e) => e.source === "order").length,
      manual: periodEntries.filter((e) => e.source === "manual").length,
    }),
    [periodEntries]
  );

  const visibleEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = periodEntries.filter((e) => {
      if (entryFilter === "income" && e.tipe !== "income") return false;
      if (entryFilter === "expense" && e.tipe !== "expense") return false;
      if (entryFilter === "order" && e.source !== "order") return false;
      if (entryFilter === "manual" && e.source !== "manual") return false;
      if (statusFilter !== "all" && e.status_bayar !== statusFilter) return false;
      if (methodFilter !== "all" && (e.metode || "") !== methodFilter) return false;
      if (categoryFilter !== "all" && e.kategori !== categoryFilter) return false;
      if (!q) return true;
      return (
        e.deskripsi.toLowerCase().includes(q) ||
        e.kategori.toLowerCase().includes(q) ||
        (e.kode_pesanan || "").toLowerCase().includes(q) ||
        (e.referensi || "").toLowerCase().includes(q) ||
        (e.metode || "").toLowerCase().includes(q) ||
        (e.catatan || "").toLowerCase().includes(q) ||
        e.tanggal.includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === "date_asc") {
        if (a.tanggal !== b.tanggal) return a.tanggal < b.tanggal ? -1 : 1;
        return a.created_at.localeCompare(b.created_at);
      }
      if (sortMode === "amount_desc") return b.nominal - a.nominal;
      if (sortMode === "amount_asc") return a.nominal - b.nominal;
      // default date_desc
      if (a.tanggal !== b.tanggal) return a.tanggal < b.tanggal ? 1 : -1;
      return b.created_at.localeCompare(a.created_at);
    });
  }, [periodEntries, entryFilter, statusFilter, methodFilter, categoryFilter, sortMode, search]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const e of visibleEntries) {
      if (e.tipe === "income") income += e.nominal;
      else expense += e.nominal;
    }
    return { income, expense, net: income - expense };
  }, [visibleEntries]);

  const visibleManualIds = useMemo(
    () => visibleEntries.filter((e) => e.source === "manual").map((e) => e.id),
    [visibleEntries]
  );

  const activeSelectedIds = useMemo(
    () => selectedManualIds.filter((id) => visibleManualIds.includes(id)),
    [selectedManualIds, visibleManualIds]
  );

  const allVisibleManualSelected =
    visibleManualIds.length > 0 && activeSelectedIds.length === visibleManualIds.length;

  const toggleSelectManual = (id: number) => {
    setSelectedManualIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAllManual = () => {
    if (allVisibleManualSelected) {
      setSelectedManualIds([]);
    } else {
      setSelectedManualIds(visibleManualIds);
    }
  };

  const handleBulkDelete = async () => {
    if (activeSelectedIds.length === 0) return;
    setBulkDeleting(true);
    try {
      await onBulkDeleteManual(activeSelectedIds);
      setSelectedManualIds([]);
    } finally {
      setBulkDeleting(false);
    }
  };

  const exportLedgerCsv = () => {
    if (visibleEntries.length === 0) {
      onToastError("Tidak ada data", "Tidak ada transaksi pada filter saat ini untuk diekspor.");
      return;
    }

    const header = [
      "Tanggal",
      "Sumber",
      "Referensi / Kode",
      "Tipe",
      "Kategori",
      "Deskripsi",
      "Metode",
      "Status Bayar",
      "Debit / Masuk (Rp)",
      "Kredit / Keluar (Rp)",
      "Saldo Berjalan (Rp)",
      "Catatan",
    ];
    const rows = visibleEntries.map((e) => [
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
      runningBalances.get(e.key) ?? 0,
      e.catatan || "",
    ]);

    const slug = periodLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    triggerCsvDownload(`buku-kas-${slug}.csv`, [header, ...rows]);
    onToastSuccess("Buku Kas CSV diunduh", `${visibleEntries.length} baris transaksi diekspor.`);
  };

  const renderStatusPill = (status: PaymentStatus) => {
    if (status === "partial") {
      return <span className={styles.statusPartial}>DP / Sebagian</span>;
    }
    if (status === "unpaid") {
      return <span className={styles.statusUnpaid}>Belum Lunas</span>;
    }
    return <span className={styles.statusPaid}>Lunas</span>;
  };

  return (
    <section className={styles.card}>
      <div className={styles.cardHead}>
        <div>
          <h2 className={styles.cardTitle}>Buku Kas &amp; Jurnal Transaksi</h2>
          <p className={styles.cardSub}>
            Dilengkapi saldo berjalan kronologis, status pembayaran, filter multi-dimensi, dan aksi
            massal.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={exportLedgerCsv}
            disabled={visibleEntries.length === 0}
            className={shellStyles.btn}
          >
            <IconDownload size={13} />
            <span>Ekspor Buku Kas</span>
          </button>
          <button type="button" onClick={onCreateIncome} className={shellStyles.btn}>
            <IconPlus size={13} />
            <span>Tambah Pemasukan</span>
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className={styles.ledgerFiltersRow}>
        <div className={styles.filterGroup} role="tablist" aria-label="Filter jenis transaksi">
          {(
            [
              ["all", `Semua (${counts.all})`],
              ["income", `Masuk (${counts.income})`],
              ["expense", `Keluar (${counts.expense})`],
              ["order", `Pesanan (${counts.order})`],
              ["manual", `Manual (${counts.manual})`],
            ] as Array<[EntryFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={entryFilter === key}
              onClick={() => setEntryFilter(key)}
              className={`${styles.filterPill} ${
                entryFilter === key ? styles.filterPillActive : ""
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Facet Filters + Search */}
      <div className={styles.advancedFilters}>
        <div className={styles.searchWrap}>
          <IconSearch size={14} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, deskripsi, referensi, catatan..."
            className={styles.searchInput}
            aria-label="Cari buku kas"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | PaymentStatus)}
          className={styles.filterSelect}
          aria-label="Filter status pembayaran"
        >
          <option value="all">Semua Status Bayar</option>
          <option value="paid">Lunas</option>
          <option value="partial">DP / Sebagian</option>
          <option value="unpaid">Belum Lunas</option>
        </select>

        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className={styles.filterSelect}
          aria-label="Filter metode pembayaran"
        >
          <option value="all">Semua Metode</option>
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={styles.filterSelect}
          aria-label="Filter kategori"
        >
          <option value="all">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value as SortMode)}
          className={styles.filterSelect}
          aria-label="Urutkan transaksi"
        >
          <option value="date_desc">Terbaru</option>
          <option value="date_asc">Terlama</option>
          <option value="amount_desc">Nominal Terbesar</option>
          <option value="amount_asc">Nominal Terkecil</option>
        </select>
      </div>

      {/* Bulk Action Bar */}
      {activeSelectedIds.length > 0 ? (
        <div className={styles.bulkBar}>
          <span>{activeSelectedIds.length} transaksi manual dipilih</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => setSelectedManualIds([])}
              className={styles.iconActionBtn}
            >
              Batal Pilih
            </button>
            <button
              type="button"
              onClick={() => void handleBulkDelete()}
              disabled={bulkDeleting}
              className={`${styles.iconActionBtn} ${styles.iconActionDanger}`}
            >
              <IconTrash size={12} />
              <span>{bulkDeleting ? "Menghapus..." : "Hapus Terpilih"}</span>
            </button>
          </div>
        </div>
      ) : null}

      {visibleEntries.length === 0 ? (
        <div className={styles.emptyInline}>
          Tidak ada transaksi yang cocok dengan filter saat ini.
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: 34 }}>
                  <input
                    type="checkbox"
                    checked={allVisibleManualSelected}
                    disabled={visibleManualIds.length === 0}
                    onChange={toggleSelectAllManual}
                    aria-label="Pilih semua transaksi manual"
                  />
                </th>
                <th>Tanggal</th>
                <th>Transaksi &amp; Detail</th>
                <th>Sumber &amp; Metode</th>
                <th>Status</th>
                <th className={styles.colRight}>Debit (Masuk)</th>
                <th className={styles.colRight}>Kredit (Keluar)</th>
                <th className={styles.colRight}>Saldo</th>
                <th className={styles.colRight}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visibleEntries.map((entry) => {
                const runningBal = runningBalances.get(entry.key) ?? 0;
                const isManual = entry.source === "manual";
                const checked = isManual && activeSelectedIds.includes(entry.id);
                return (
                  <tr key={entry.key}>
                    <td>
                      {isManual ? (
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelectManual(entry.id)}
                          aria-label={`Pilih ${entry.deskripsi}`}
                        />
                      ) : (
                        <span style={{ color: "#c9c2b4" }}>—</span>
                      )}
                    </td>
                    <td className={styles.dateCell}>{formatDateId(entry.tanggal)}</td>
                    <td>
                      <div className={styles.descMain}>{entry.deskripsi}</div>
                      <div className={styles.descSub}>
                        <span className={styles.catChip}>{entry.kategori}</span>
                        {entry.referensi ? (
                          <span className={styles.codeChip}>{entry.referensi}</span>
                        ) : null}
                        {entry.catatan ? <span>{entry.catatan}</span> : null}
                      </div>
                    </td>
                    <td>
                      {entry.source === "order" ? (
                        <span className={styles.sourceBadgeOrder}>
                          <IconReceipt size={10} /> Pesanan
                        </span>
                      ) : (
                        <span className={styles.sourceBadgeManual}>Manual</span>
                      )}
                      {entry.metode ? <div className={styles.methodText}>{entry.metode}</div> : null}
                    </td>
                    <td>{renderStatusPill(entry.status_bayar)}</td>
                    <td className={styles.colRight}>
                      {entry.tipe === "income" ? (
                        <>
                          <div className={styles.amountIncome}>+{formatRupiah(entry.nominal)}</div>
                          {entry.source === "order" ? (
                            <div className={styles.amountNote}>
                              {entry.isCustomNominal ? "Custom" : "Harga dasar"}
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <span style={{ color: "#b7b0a2" }}>—</span>
                      )}
                    </td>
                    <td className={styles.colRight}>
                      {entry.tipe === "expense" ? (
                        <div className={styles.amountExpense}>-{formatRupiah(entry.nominal)}</div>
                      ) : (
                        <span style={{ color: "#b7b0a2" }}>—</span>
                      )}
                    </td>
                    <td className={`${styles.colRight} ${styles.balanceCell}`}>
                      {formatRupiah(runningBal)}
                    </td>
                    <td className={styles.colRight}>
                      <div className={styles.rowActions}>
                        {entry.source === "order" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditOrder(entry)}
                              className={styles.iconActionBtn}
                              title="Sesuaikan nominal & status pembayaran pesanan"
                            >
                              <IconEdit size={11} />
                              <span>Bayar</span>
                            </button>
                            {entry.undangan_slug ? (
                              <Link
                                href={`/admin/editor/${encodeURIComponent(entry.undangan_slug)}/identitas`}
                                prefetch={false}
                                className={styles.iconActionBtn}
                                title="Buka editor undangan"
                              >
                                <IconExternalLink size={11} />
                              </Link>
                            ) : null}
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditManual(entry)}
                              className={styles.iconActionBtn}
                              title="Edit transaksi"
                            >
                              <IconEdit size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateManual(entry)}
                              className={styles.iconActionBtn}
                              title="Duplikat transaksi"
                            >
                              <IconCopy size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteManual(entry)}
                              className={`${styles.iconActionBtn} ${styles.iconActionDanger}`}
                              title="Hapus transaksi"
                            >
                              <IconTrash size={11} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className={styles.tableFooter}>
        <span>
          Menampilkan <strong>{visibleEntries.length}</strong> baris transaksi ({periodLabel})
        </span>
        <div className={styles.footerSums}>
          <span>
            Total Debit:{" "}
            <strong style={{ color: "var(--sage)" }}>+{formatRupiah(totals.income)}</strong>
          </span>
          <span>
            Total Kredit:{" "}
            <strong style={{ color: "var(--rose-dark)" }}>-{formatRupiah(totals.expense)}</strong>
          </span>
          <span>
            Selisih:{" "}
            <strong style={{ color: "var(--navy)" }}>{formatRupiah(totals.net)}</strong>
          </span>
        </div>
      </div>
    </section>
  );
}
