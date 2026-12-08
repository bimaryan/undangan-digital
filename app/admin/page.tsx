import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import { getAllUndangan } from "@/lib/undangan";
import styles from "./admin.module.css";

export const metadata: Metadata = {
  title: "Editor Undangan",
  robots: { index: false, follow: false },
};

// Halaman ini membaca cookie sesi, query slug, dan daftar undangan saat request.
export const instant = false;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/admin/dashboard");
  }

  const { slug } = await searchParams;
  const requestedSlug = slug?.trim();

  let targetSlug: string | null = null;
  let dbError: string | null = null;

  try {
    const list = await getAllUndangan();
    if (list.length > 0) {
      const matched = requestedSlug
        ? list.find((item) => item.slug.toLowerCase() === requestedSlug.toLowerCase())
        : undefined;
      const preferred =
        matched ||
        list.find((item) => (item.status || "active") !== "archived") ||
        list[0];
      targetSlug = preferred.slug;
    }
  } catch (error) {
    dbError = error instanceof Error ? error.message : String(error);
  }

  if (targetSlug) {
    redirect(`/admin/editor/${encodeURIComponent(targetSlug)}/identitas`);
  }

  if (dbError) {
    return (
      <main className={styles.loadingPage}>
        <div className={styles.emptyStateCard}>
          <p className={styles.eyebrow}>Editor Undangan</p>
          <h1 className={styles.emptyStateTitle}>Gagal Memuat Database</h1>
          <p className={styles.emptyStateDesc}>{dbError}</p>
          <div className={styles.emptyStateActions}>
            <Link href="/admin" prefetch={false} className={styles.btnPrimary}>
              <span>Coba Lagi</span>
            </Link>
            <Link href="/admin/pesanan" prefetch={false} className={styles.btnSecondary}>
              <span>Buka Pesanan Masuk</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.loadingPage}>
      <div className={styles.emptyStateCard}>
        <p className={styles.eyebrow}>Editor Undangan</p>
        <h1 className={styles.emptyStateTitle}>Belum Ada Undangan</h1>
        <p className={styles.emptyStateDesc}>
          Semua undangan telah dibersihkan atau belum ada pesanan yang dikonfirmasi. Konfirmasi
          pesanan masuk untuk membuat undangan baru secara otomatis.
        </p>
        <div className={styles.emptyStateActions}>
          <Link href="/admin/pesanan" prefetch={false} className={styles.btnPrimary}>
            <span>Buka Pesanan Masuk</span>
          </Link>
          <Link href="/" prefetch={false} className={styles.btnSecondary}>
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
