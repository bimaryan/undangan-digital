"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AdminLoading from "@/app/admin/_components/AdminLoading";
import styles from "../kelola.module.css";

export default function HostTokenExchange({ slug }: { slug: string }) {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState("");
  const cleanPath = `/kelola/${encodeURIComponent(slug)}`;

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const match = window.location.hash.match(/(?:^#|&)token=([^&#]+)/i);
    const token = match?.[1] ? decodeURIComponent(match[1]) : "";
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);

    if (!token) {
      router.replace(`${cleanPath}/akses?error=token`);
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/auth/host", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug, token }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error || "Token akses tidak valid.");
          return;
        }
        router.replace(data.redirect || cleanPath);
      } catch {
        setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
      }
    })();
  }, [cleanPath, router, slug]);

  if (!error) {
    return (
      <AdminLoading
        eyebrow="Panel Tuan Rumah"
        title="Membuka Akses Tuan Rumah..."
        subtitle="Memverifikasi token dan menyiapkan panel pengelolaan tamu Anda."
      />
    );
  }

  return (
    <main className={styles.statePage}>
      <section className={styles.stateCard}>
        <h1 className={styles.stateTitle}>Akses Tuan Rumah Gagal</h1>
        <p className={styles.stateDesc}>{error}</p>
        <Link
          href={`${cleanPath}/akses`}
          className={styles.btnPrimary}
          style={{ width: "100%", marginTop: 20 }}
        >
          <span>Masukkan Token Manual</span>
        </Link>
      </section>
    </main>
  );
}
