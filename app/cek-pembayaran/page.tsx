import type { Metadata } from "next";
import CekPembayaranClient from "./CekPembayaranClient";

export const metadata: Metadata = {
  title: "Cek Pembayaran — InovaInvite",
  description:
    "Periksa status pembayaran pesanan undangan digital dengan kode pesanan dan nomor WhatsApp Anda.",
  robots: { index: false, follow: false },
};

export default function CekPembayaranPage() {
  return <CekPembayaranClient />;
}
