import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getHostAccess } from "@/lib/auth";
import KelolaClient from "./KelolaClient";

export const metadata: Metadata = {
  title: "Kelola Tamu",
  robots: { index: false, follow: false },
};

// Membaca cookie sesi + query token, jadi tidak boleh diprerender statis.
export const instant = false;

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  await connection();
  const { slug } = await params;
  const { token } = await searchParams;

  if (token) {
    redirect(
      `/admin/u/${encodeURIComponent(slug)}/masuk#token=${encodeURIComponent(token)}`
    );
  }

  const access = await getHostAccess(slug);
  if (!access) {
    redirect(`/admin/u/${encodeURIComponent(slug)}/akses`);
  }

  return <KelolaClient />;
}
