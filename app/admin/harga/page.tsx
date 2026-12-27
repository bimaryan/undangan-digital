import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getPendingOrdersCount } from "@/lib/orders";
import { listThemePrices } from "@/lib/themePrices";
import { getFeaturedThemeBundle } from "@/lib/featuredTheme";
import HargaTemaClient from "./HargaTemaClient";

export const metadata: Metadata = {
  title: "Kelola Tema & Harga",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminHargaTemaPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/login?next=/admin/harga");
  }

  const [initialItems, pendingOrdersCount, featuredBundle] = await Promise.all([
    listThemePrices(),
    getPendingOrdersCount().catch(() => 0),
    getFeaturedThemeBundle(),
  ]);

  return (
    <HargaTemaClient
      email={session.sub}
      initialItems={initialItems}
      initialFeatured={featuredBundle.featured}
      initialMetrics={featuredBundle.metrics}
      pendingOrdersCount={pendingOrdersCount}
    />
  );
}
