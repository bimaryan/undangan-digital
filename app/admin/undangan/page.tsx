import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import UndanganListClient from "./UndanganListClient";

export const metadata: Metadata = {
  title: "Daftar Undangan",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminUndanganPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/undangan");
  }

  return <UndanganListClient adminEmail={session.sub} />;
}
