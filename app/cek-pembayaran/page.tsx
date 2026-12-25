import type { Metadata } from "next";
import { connection } from "next/server";
import { getHeaderSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/siteSettings";
import CekPembayaranClient from "./CekPembayaranClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Cek Pembayaran — InovaInvite",
  description:
    "Periksa status pembayaran pesanan undangan digital dengan kode pesanan dan nomor WhatsApp Anda.",
  robots: { index: false, follow: false },
};

export default async function CekPembayaranPage() {
  await connection();
  const [{ isAdmin, hostSlug }, siteSettings] = await Promise.all([
    getHeaderSession(),
    getSiteSettings(),
  ]);
  return (
    <CekPembayaranClient siteSettings={siteSettings} isAdmin={isAdmin} hostSlug={hostSlug} />
  );
}
