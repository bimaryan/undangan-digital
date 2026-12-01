import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { DEFAULT_MONTHLY_TARGET, getFinanceSnapshot, type FinanceSnapshot } from "@/lib/finance";
import KeuanganClient from "./KeuanganClient";

export const metadata: Metadata = {
  title: "Laporan Keuangan",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminKeuanganPage() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/keuangan");
  }

  let snapshot: FinanceSnapshot = {
    entries: [],
    budgets: [],
    monthlyTarget: DEFAULT_MONTHLY_TARGET,
    pendingOrdersCount: 0,
    pendingOrdersValue: 0,
    confirmedOrdersCount: 0,
    cancelledOrdersCount: 0,
  };
  let dbError: string | null = null;

  try {
    snapshot = await getFinanceSnapshot();
  } catch (error) {
    dbError = error instanceof Error ? error.message : String(error);
  }

  if (dbError) {
    return (
      <main style={{ padding: 32 }}>
        <h1>Laporan Keuangan</h1>
        <p>Gagal memuat data keuangan dari database.</p>
        <p>{dbError}</p>
      </main>
    );
  }

  const todayIso = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" });

  return (
    <KeuanganClient
      initialSnapshot={snapshot}
      adminEmail={session.sub}
      todayIso={todayIso}
    />
  );
}
