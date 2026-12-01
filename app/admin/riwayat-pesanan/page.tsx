import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getPendingOrdersCount, listOrders } from "@/lib/orders";
import RiwayatPesananClient from "./RiwayatPesananClient";

export const metadata: Metadata = {
  title: "Riwayat Pesanan",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminRiwayatPesananPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/riwayat-pesanan");
  }

  const [orders, pendingOrdersCount] = await Promise.all([
    listOrders(),
    getPendingOrdersCount(),
  ]);

  return (
    <RiwayatPesananClient
      orders={orders}
      adminEmail={session.sub}
      pendingOrdersCount={pendingOrdersCount}
    />
  );
}
