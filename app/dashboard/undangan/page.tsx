import type { Metadata } from "next";
import DaftarUndangan from "@/components/dashboard/DaftarUndangan";

export const metadata: Metadata = {
  title: "Daftar Undangan",
  robots: { index: false, follow: false },
};

export const instant = false;

export default function DaftarUndanganPage() {
  return <DaftarUndangan />;
}
