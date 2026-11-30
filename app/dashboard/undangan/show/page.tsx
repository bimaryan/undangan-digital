import type { Metadata } from "next";
import ShowUndangan from "@/components/dashboard/ShowUndangan";

export const metadata: Metadata = {
  title: "Detail Undangan",
  robots: { index: false, follow: false },
};

export const instant = false;

export default function ShowUndanganPage() {
  return <ShowUndangan />;
}
