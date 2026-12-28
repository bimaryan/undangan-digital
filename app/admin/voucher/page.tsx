import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getPendingOrdersCount } from "@/lib/orders";
import { listVouchers } from "@/lib/vouchers";
import VoucherClient from "./VoucherClient";

export const metadata: Metadata = {
  title: "Voucher Promo",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminVoucherPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/login?next=/admin/voucher");
  }

  const [initialVouchers, pendingOrdersCount] = await Promise.all([
    listVouchers().catch(() => []),
    getPendingOrdersCount().catch(() => 0),
  ]);

  return (
    <VoucherClient
      email={session.sub}
      initialVouchers={initialVouchers}
      pendingOrdersCount={pendingOrdersCount}
    />
  );
}
