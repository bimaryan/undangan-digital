"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./checkout.module.css";

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Badge batas pembayaran realtime:
 * - countdown berjalan per detik menuju deadline (server tetap otoritas:
 *   saat nol, halaman di-refresh dan server menampilkan status kedaluwarsa),
 * - polling status tiap 10 detik; bila admin menandai lunas / status berubah
 *   di server, halaman otomatis refresh tanpa pelanggan memuat ulang manual.
 */
export default function CheckoutLive({
  kodePesanan,
  deadlineMs,
  deadlineLabel,
}: {
  kodePesanan: string;
  deadlineMs: number | null;
  deadlineLabel: string | null;
}) {
  const router = useRouter();
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const refreshedRef = useRef(false);

  // Countdown per detik.
  useEffect(() => {
    if (!deadlineMs) return;
    const tick = () => {
      const left = deadlineMs - Date.now();
      setRemainingMs(left);
      if (left <= 0 && !refreshedRef.current) {
        refreshedRef.current = true;
        router.refresh();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [deadlineMs, router]);

  // Polling status lunas/kedaluwarsa dari server.
  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        const res = await fetch(`/api/checkout/${encodeURIComponent(kodePesanan)}`, {
          cache: "no-store",
        });
        if (cancelled || !res.ok) return;
        const data = await res.json().catch(() => null);
        if (
          !cancelled &&
          data &&
          (data.paid === true ||
            data.verified === true ||
            data.expired === true ||
            data.cancelled === true)
        ) {
          if (!refreshedRef.current) {
            refreshedRef.current = true;
            router.refresh();
          }
        }
      } catch {
        // Polling gagal sesekali (jaringan) — coba lagi interval berikutnya.
      }
    };
    void check();
    const id = window.setInterval(() => void check(), 10_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [kodePesanan, router]);

  if (!deadlineLabel && remainingMs === null) return null;

  const countdown =
    remainingMs !== null && remainingMs > 0 ? formatCountdown(remainingMs) : null;

  return (
    <p className={styles.deadlineBadge} role="timer" aria-live="off">
      Batas pembayaran: <strong>{deadlineLabel ?? "…"}</strong>
      {countdown ? <> · tersisa <strong>{countdown}</strong></> : null}
    </p>
  );
}
