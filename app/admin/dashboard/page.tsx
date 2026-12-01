import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getAllUndangan } from "@/lib/undangan";
import { getPendingOrdersCount, listOrders, type OrderRecord } from "@/lib/orders";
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
      }}
      recentUndangan={recentUndangan}
      recentOrders={recentOrders}
    />
  );
}
