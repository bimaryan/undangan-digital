import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getPendingOrdersCount } from "@/lib/orders";
import { getSiteSettings } from "@/lib/siteSettings";
import KontakClient from "./KontakClient";

export const metadata: Metadata = {
  title: "Kontak & Sosial Media",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminKontakPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/kontak");
  }

  const [initialSettings, pendingOrdersCount] = await Promise.all([
    getSiteSettings(),
    getPendingOrdersCount().catch(() => 0),
  ]);

  return (
    <KontakClient
      email={session.sub}
      initialSettings={initialSettings}
      pendingOrdersCount={pendingOrdersCount}
    />
  );
}
