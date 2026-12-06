import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getPendingOrdersCount } from "@/lib/orders";
import WhatsAppClient from "./WhatsAppClient";

export const metadata: Metadata = {
  title: "Bot WhatsApp",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminWhatsAppPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/whatsapp");
  }

  const pendingOrdersCount = await getPendingOrdersCount().catch(() => 0);

  return <WhatsAppClient email={session.sub} pendingOrdersCount={pendingOrdersCount} />;
}
