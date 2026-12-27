import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getHostAccess } from "@/lib/auth";
import CetakBukuTamuClient from "./CetakBukuTamuClient";

export const metadata: Metadata = {
  title: "Cetak Buku Tamu & Daftar Hadir",
  robots: { index: false, follow: false },
};

// Membaca cookie sesi tuan rumah / admin, sehingga harus dirender dinamis.
export const instant = false;

export default async function CetakBukuTamuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;

  const access = await getHostAccess(slug);
  if (!access) {
    redirect(`/kelola/${encodeURIComponent(slug)}/akses`);
  }

  return <CetakBukuTamuClient />;
}
