import type { FinanceEntry, FinanceEntryType, PaymentStatus } from "@/lib/finance";

export type FinanceTab = "overview" | "pnl" | "ledger" | "budget";
export type PeriodMode =
  | "all"
  | "this_month"
  | "last_month"
  | "last_3_months"
  | "this_year"
  | "custom_month"
  | "custom_range";

export const INCOME_PRESETS = [
  "Jasa Custom Tema",
  "Tambahan Fitur",
  "DP / Pelunasan",
  "Reseller / Mitra",
  "Lainnya",
];

export const EXPENSE_PRESETS = [
  "Hosting & Domain",
  "Iklan & Promosi",
  "Desain & Aset",
  "Operasional",
  "Komisi / Fee",
  "Lainnya",
];

export const PAYMENT_METHODS = ["Transfer Bank", "QRIS", "E-Wallet", "Tunai", "Lainnya"];

export const DONUT_PALETTE = [
  "#1f6347",
  "#131b2e",
  "#a44b5c",
  "#8a5a18",
  "#3b6998",
  "#6d5a7c",
];

export const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export const MONTH_NAMES_FULL = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function formatRupiah(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat("id-ID").format(abs);
  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatCompactRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    const val = (abs / 1_000_000_000).toFixed(1).replace(".", ",");
    return `${sign}${val}M`;
  }
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1).replace(".", ",");
    return `${sign}${val}jt`;
  }
  if (abs >= 1_000) {
    return `${sign}${Math.round(abs / 1_000)}rb`;
  }
  return `${sign}${abs}`;
}

export function formatDateId(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${d} ${MONTH_NAMES_SHORT[(m || 1) - 1]} ${y}`;
}

export function getMonthKey(year: number, monthIndex0: number): string {
  const d = new Date(Date.UTC(year, monthIndex0, 1));
  const yy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${yy}-${mm}`;
}

export function getMonthLabel(ym: string, full = false): string {
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return ym;
  if (full) return `${MONTH_NAMES_FULL[m - 1]} ${y}`;
  return `${MONTH_NAMES_SHORT[m - 1]} ${String(y).slice(-2)}`;
}

export function paymentStatusLabel(status: PaymentStatus): string {
  if (status === "partial") return "DP / Sebagian";
  if (status === "unpaid") return "Belum Lunas";
  return "Lunas";
}

export function computeGrowthPct(current: number, previous: number): number | null {
  if (previous <= 0 && current <= 0) return null;
  if (previous <= 0) return 100;
  return Math.round(((current - previous) / previous) * 100);
}

export type PeriodConfig = {
  mode: PeriodMode;
  todayIso: string;
  customMonth: string;
  rangeStart: string;
  rangeEnd: string;
};

export function filterEntriesByPeriod(entries: FinanceEntry[], cfg: PeriodConfig): FinanceEntry[] {
  const currentMonth = cfg.todayIso.slice(0, 7);
  const currentYear = cfg.todayIso.slice(0, 4);
  const [cy, cm] = currentMonth.split("-").map(Number);
  const lastMonth = getMonthKey(cy, cm - 2);
  const last3 = new Set([
    getMonthKey(cy, cm - 1),
    getMonthKey(cy, cm - 2),
    getMonthKey(cy, cm - 3),
  ]);

  return entries.filter((entry) => {
    const ym = entry.tanggal.slice(0, 7);
    if (cfg.mode === "this_month") return ym === currentMonth;
    if (cfg.mode === "last_month") return ym === lastMonth;
    if (cfg.mode === "last_3_months") return last3.has(ym);
    if (cfg.mode === "this_year") return entry.tanggal.startsWith(currentYear);
    if (cfg.mode === "custom_month") return ym === cfg.customMonth;
    if (cfg.mode === "custom_range") {
      if (cfg.rangeStart && entry.tanggal < cfg.rangeStart) return false;
      if (cfg.rangeEnd && entry.tanggal > cfg.rangeEnd) return false;
      return true;
    }
    return true;
  });
}

export function getPreviousPeriodEntries(
  entries: FinanceEntry[],
  cfg: PeriodConfig
): { entries: FinanceEntry[]; label: string } | null {
  const currentMonth = cfg.todayIso.slice(0, 7);
  const currentYear = Number(cfg.todayIso.slice(0, 4));
  const [cy, cm] = currentMonth.split("-").map(Number);

  if (cfg.mode === "this_month") {
    const prevYm = getMonthKey(cy, cm - 2);
    return {
      entries: entries.filter((e) => e.tanggal.startsWith(prevYm)),
      label: getMonthLabel(prevYm),
    };
  }
  if (cfg.mode === "last_month") {
    const prevYm = getMonthKey(cy, cm - 3);
    return {
      entries: entries.filter((e) => e.tanggal.startsWith(prevYm)),
      label: getMonthLabel(prevYm),
    };
  }
  if (cfg.mode === "custom_month" && /^\d{4}-\d{2}$/.test(cfg.customMonth)) {
    const [my, mm] = cfg.customMonth.split("-").map(Number);
    const prevYm = getMonthKey(my, mm - 2);
    return {
      entries: entries.filter((e) => e.tanggal.startsWith(prevYm)),
      label: getMonthLabel(prevYm),
    };
  }
  if (cfg.mode === "last_3_months") {
    const prev3 = new Set([
      getMonthKey(cy, cm - 4),
      getMonthKey(cy, cm - 5),
      getMonthKey(cy, cm - 6),
    ]);
    return {
      entries: entries.filter((e) => prev3.has(e.tanggal.slice(0, 7))),
      label: "3 bln sebelumnya",
    };
  }
  if (cfg.mode === "this_year") {
    const prevYear = String(currentYear - 1);
    return {
      entries: entries.filter((e) => e.tanggal.startsWith(prevYear)),
      label: `Tahun ${prevYear}`,
    };
  }
  return null;
}

export function getPeriodLabel(cfg: PeriodConfig): string {
  const currentMonth = cfg.todayIso.slice(0, 7);
  const currentYear = cfg.todayIso.slice(0, 4);
  const [cy, cm] = currentMonth.split("-").map(Number);
  if (cfg.mode === "this_month") return getMonthLabel(currentMonth, true);
  if (cfg.mode === "last_month") return getMonthLabel(getMonthKey(cy, cm - 2), true);
  if (cfg.mode === "last_3_months") return "3 Bulan Terakhir";
  if (cfg.mode === "this_year") return `Tahun ${currentYear}`;
  if (cfg.mode === "custom_month") return getMonthLabel(cfg.customMonth, true);
  if (cfg.mode === "custom_range") {
    const from = cfg.rangeStart ? formatDateId(cfg.rangeStart) : "Awal";
    const to = cfg.rangeEnd ? formatDateId(cfg.rangeEnd) : "Sekarang";
    return `${from} – ${to}`;
  }
  return "Semua Waktu";
}

export type MonthlyCashflowPoint = {
  ym: string;
  label: string;
  fullLabel: string;
  orderIncome: number;
  manualIncome: number;
  income: number;
  expense: number;
  net: number;
  marginPct: number;
  orderCount: number;
  txCount: number;
  cumulativeBalance: number;
};

export function buildMonthlySeries(
  entries: FinanceEntry[],
  anchorMonth: string,
  monthCount = 12
): MonthlyCashflowPoint[] {
  const [y, m] = anchorMonth.split("-").map(Number);
  const months: string[] = [];
  for (let offset = monthCount - 1; offset >= 0; offset -= 1) {
    months.push(getMonthKey(y, m - 1 - offset));
  }

  const map = new Map<
    string,
    { orderIncome: number; manualIncome: number; expense: number; orderCount: number; txCount: number }
  >();
  for (const ym of months) {
    map.set(ym, { orderIncome: 0, manualIncome: 0, expense: 0, orderCount: 0, txCount: 0 });
  }

  for (const e of entries) {
    const ym = e.tanggal.slice(0, 7);
    const bucket = map.get(ym);
    if (!bucket) continue;
    bucket.txCount += 1;
    if (e.tipe === "income") {
      if (e.source === "order") {
        bucket.orderIncome += e.nominal;
        bucket.orderCount += 1;
      } else {
        bucket.manualIncome += e.nominal;
      }
    } else {
      bucket.expense += e.nominal;
    }
  }

  let running = 0;
  return months.map((ym) => {
    const b = map.get(ym)!;
    const income = b.orderIncome + b.manualIncome;
    const net = income - b.expense;
    running += net;
    return {
      ym,
      label: getMonthLabel(ym, false),
      fullLabel: getMonthLabel(ym, true),
      orderIncome: b.orderIncome,
      manualIncome: b.manualIncome,
      income,
      expense: b.expense,
      net,
      marginPct: income > 0 ? Math.round((net / income) * 100) : 0,
      orderCount: b.orderCount,
      txCount: b.txCount,
      cumulativeBalance: running,
    };
  });
}

export type CategoryBreakdownItem = {
  name: string;
  total: number;
  count: number;
  pct: number;
  color: string;
};

export function buildCategoryBreakdown(
  entries: FinanceEntry[],
  tipe: FinanceEntryType
): { items: CategoryBreakdownItem[]; total: number } {
  const map = new Map<string, { total: number; count: number }>();
  let grandTotal = 0;
  for (const e of entries) {
    if (e.tipe !== tipe) continue;
    grandTotal += e.nominal;
    const cur = map.get(e.kategori) || { total: 0, count: 0 };
    cur.total += e.nominal;
    cur.count += 1;
    map.set(e.kategori, cur);
  }

  const items = Array.from(map.entries())
    .sort((a, b) => b[1].total - a[1].total)
    .map(([name, info], idx) => ({
      name,
      total: info.total,
      count: info.count,
      pct: grandTotal > 0 ? Math.round((info.total / grandTotal) * 100) : 0,
      color: DONUT_PALETTE[idx % DONUT_PALETTE.length],
    }));

  return { items, total: grandTotal };
}

export type ThemeRevenueItem = {
  themeName: string;
  categoryLabel: string;
  revenue: number;
  orderCount: number;
  avgPrice: number;
  sharePct: number;
};

export function buildThemeRevenueRanking(entries: FinanceEntry[]): ThemeRevenueItem[] {
  const map = new Map<string, { categoryLabel: string; revenue: number; orderCount: number }>();
  let totalOrderRev = 0;

  for (const e of entries) {
    if (e.source !== "order") continue;
    const name = e.nama_tema || e.kategori;
    totalOrderRev += e.nominal;
    const cur = map.get(name) || { categoryLabel: e.kategori, revenue: 0, orderCount: 0 };
    cur.revenue += e.nominal;
    cur.orderCount += 1;
    map.set(name, cur);
  }

  return Array.from(map.entries())
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 6)
    .map(([themeName, info]) => ({
      themeName,
      categoryLabel: info.categoryLabel,
      revenue: info.revenue,
      orderCount: info.orderCount,
      avgPrice: info.orderCount > 0 ? Math.round(info.revenue / info.orderCount) : 0,
      sharePct: totalOrderRev > 0 ? Math.round((info.revenue / totalOrderRev) * 100) : 0,
    }));
}

export type MethodStatsItem = {
  method: string;
  income: number;
  expense: number;
  totalVolume: number;
  count: number;
  sharePct: number;
};

export function buildPaymentMethodStats(entries: FinanceEntry[]): MethodStatsItem[] {
  const map = new Map<string, { income: number; expense: number; count: number }>();
  let totalVol = 0;

  for (const e of entries) {
    const key = e.metode?.trim() || "Tidak tercatat";
    totalVol += e.nominal;
    const cur = map.get(key) || { income: 0, expense: 0, count: 0 };
    if (e.tipe === "income") cur.income += e.nominal;
    else cur.expense += e.nominal;
    cur.count += 1;
    map.set(key, cur);
  }

  return Array.from(map.entries())
    .map(([method, info]) => {
      const totalVolume = info.income + info.expense;
      return {
        method,
        income: info.income,
        expense: info.expense,
        totalVolume,
        count: info.count,
        sharePct: totalVol > 0 ? Math.round((totalVolume / totalVol) * 100) : 0,
      };
    })
    .sort((a, b) => b.totalVolume - a.totalVolume);
}

export type EntryWithBalance = FinanceEntry & {
  runningBalance: number;
};

export function attachRunningBalance(entries: FinanceEntry[]): Map<string, number> {
  // Sort chronologically ascending so running balance reflects cumulative cash position
  const asc = [...entries].sort((a, b) => {
    if (a.tanggal !== b.tanggal) return a.tanggal < b.tanggal ? -1 : 1;
    return a.created_at.localeCompare(b.created_at);
  });

  const balanceMap = new Map<string, number>();
  let balance = 0;
  for (const e of asc) {
    balance += e.tipe === "income" ? e.nominal : -e.nominal;
    balanceMap.set(e.key, balance);
  }
  return balanceMap;
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function triggerCsvDownload(filename: string, rows: Array<Array<string | number | null | undefined>>) {
  const csvLines = rows.map((line) => line.map(escapeCsvCell).join(",")).join("\r\n");
  const blob = new Blob([`\uFEFF${csvLines}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
