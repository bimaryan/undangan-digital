import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getAllUndangan } from "@/lib/undangan";
import { getPendingOrdersCount, listOrders, type OrderRecord } from "@/lib/orders";
import { getFinanceSnapshot } from "@/lib/finance";
import DashboardClient from "./DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export const instant = false;

type UndanganRow = {
  id: number;
  slug: string;
  nama_anak: string;
  nama_orang_tua: string;
  status?: "active" | "archived";
  total_tamu?: number;
  total_rsvp?: number;
};

export default async function AdminDashboardPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/dashboard");
  }

  let undangan: UndanganRow[] = [];
  let pendingOrders = 0;
  let orders: OrderRecord[] = [];
  let dbError: string | null = null;

  try {
    const [list, pending, allOrders] = await Promise.all([
      getAllUndangan(),
      getPendingOrdersCount(),
      listOrders(),
    ]);
    undangan = list as UndanganRow[];
    pendingOrders = pending;
    orders = allOrders;
  } catch (error) {
    dbError = error instanceof Error ? error.message : String(error);
  }

  if (dbError) {
    return (
      <main style={{ padding: 32 }}>
        <h1>Dashboard</h1>
        <p>Gagal memuat data dashboard dari database.</p>
        <p>{dbError}</p>
      </main>
    );
  }

  const aktif = undangan.filter((u) => (u.status || "active") !== "archived").length;
  const arsip = undangan.filter((u) => u.status === "archived").length;
  const totalTamu = undangan.reduce((sum, u) => sum + (Number(u.total_tamu) || 0), 0);
  const totalRsvp = undangan.reduce((sum, u) => sum + (Number(u.total_rsvp) || 0), 0);

  const recentUndangan = undangan.slice(0, 5).map((u) => ({
    id: u.id,
    slug: u.slug,
    nama_anak: u.nama_anak,
    nama_orang_tua: u.nama_orang_tua,
    status: u.status,
    total_tamu: Number(u.total_tamu) || 0,
    total_rsvp: Number(u.total_rsvp) || 0,
  }));

  const recentOrders = orders.slice(0, 5).map((o) => ({
    id: o.id,
    kode_pesanan: o.kode_pesanan,
    nama_pemesan: o.nama_pemesan,
    judul_acara: o.judul_acara,
    nama_tema: o.nama_tema,
    status: o.status,
    created_at: o.created_at,
  }));

  const orderConfirmed = orders.filter((o) => o.status === "confirmed").length;
  const orderCancelled = orders.filter((o) => o.status === "cancelled").length;

  const topUndangan = [...undangan]
    .sort((a, b) => (Number(b.total_tamu) || 0) - (Number(a.total_tamu) || 0))
    .slice(0, 3)
    .map((u) => ({
      id: u.id,
      slug: u.slug,
      nama_anak: u.nama_anak,
      total_tamu: Number(u.total_tamu) || 0,
      total_rsvp: Number(u.total_rsvp) || 0,
    }));

  let financeChart: Array<{ month: string; income: number; expense: number }> = [];
  let financeSummary: { income: number; expense: number; net: number } | null = null;

  try {
    const snapshot = await getFinanceSnapshot();
    const byMonth = new Map<string, { income: number; expense: number }>();

    for (const entry of snapshot.entries) {
      const month = entry.tanggal.slice(0, 7);
      const bucket = byMonth.get(month) ?? { income: 0, expense: 0 };
      if (entry.tipe === "income") bucket.income += entry.nominal;
      else bucket.expense += entry.nominal;
      byMonth.set(month, bucket);
    }

    financeChart = [...byMonth.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([month, value]) => ({ month, ...value }));

    const income = snapshot.entries
      .filter((entry) => entry.tipe === "income")
      .reduce((sum, entry) => sum + entry.nominal, 0);
    const expense = snapshot.entries
      .filter((entry) => entry.tipe === "expense")
      .reduce((sum, entry) => sum + entry.nominal, 0);

    financeSummary = { income, expense, net: income - expense };
  } catch {
    financeChart = [];
    financeSummary = null;
  }

  return (
    <DashboardClient
      adminEmail={session.sub}
      stats={{
        totalUndangan: undangan.length,
        aktif,
        arsip,
        totalTamu,
        totalRsvp,
        pendingOrders,
        totalOrders: orders.length,
        orderConfirmed,
        orderCancelled,
      }}
      recentUndangan={recentUndangan}
      recentOrders={recentOrders}
      topUndangan={topUndangan}
      financeChart={financeChart}
      financeSummary={financeSummary}
    />
  );
}
