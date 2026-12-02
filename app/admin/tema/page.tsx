import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { listCustomThemes, listThemeTemplates } from "@/lib/customThemes";
import { getPendingOrdersCount } from "@/lib/orders";
import TemaGalleryClient from "./TemaGalleryClient";

export const metadata: Metadata = {
  title: "Studio Tema",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminTemaPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/tema");
  }

  const [themes, templates, pendingOrdersCount] = await Promise.all([
    listCustomThemes(false).catch(() => []),
    listThemeTemplates().catch(() => []),
    getPendingOrdersCount().catch(() => 0),
  ]);

  return (
    <TemaGalleryClient
      initialThemes={themes}
      initialTemplates={templates}
      adminEmail={session.sub}
      pendingOrdersCount={pendingOrdersCount}
    />
  );
}
