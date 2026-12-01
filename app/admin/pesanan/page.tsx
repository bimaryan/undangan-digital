import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import PesananClient from "./PesananClient";

export const metadata: Metadata = {
  title: "Kelola Pesanan",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminPesananPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/pesanan");
  }

  return <PesananClient adminEmail={session.sub} />;
}
