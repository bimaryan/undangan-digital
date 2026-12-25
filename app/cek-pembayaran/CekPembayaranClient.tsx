"use client";

import { useState } from "react";
import Link from "next/link";
import SiteFooter from "../_components/SiteFooter";
import SiteHeader from "../_components/SiteHeader";
import type { SiteSettings } from "@/lib/siteSettings";
import styles from "./cek-pembayaran.module.css";

type LookupResult = {
  kode_pesanan: string;
  nama_pemesan: string;
  nama_tema: string;
  nominal: number;
  statusLabel: string;
  paid: boolean;
  cancelled: boolean;
  expired: boolean;
  createdLabel: string;
  deadlineLabel: string | null;
  checkoutUrl: string | null;
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export default function CekPembayaranClient({
  siteSettings,
  isAdmin = false,
  hostSlug = null,
}: {
  siteSettings: SiteSettings;
  isAdmin?: boolean;
  hostSlug?: string | null;
}) {
  const [kode, setKode] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<LookupResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode_pesanan: kode.trim(), whatsapp: whatsapp.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order) {
        setError(data.error || "Kode pesanan atau nomor WhatsApp tidak cocok.");
        return;
      }
      setResult(data.order as LookupResult);
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const pillClass = result?.paid
    ? styles.pillPaid
    : result?.cancelled
      ? styles.pillCancelled
      : result?.expired
        ? styles.pillExpired
        : styles.pillPending;

  return (
    <main className={styles.page}>
      <SiteHeader basePath="/" isAdmin={isAdmin} hostSlug={hostSlug} />

      <div className={styles.container}>
        <p className={styles.eyebrow}>Pembayaran</p>
        <h1 className={styles.title}>Cek Pembayaran</h1>
        <p className={styles.lead}>
          Lupa sudah membayar atau tautan pembayarannya hilang? Masukkan kode pesanan dan
          nomor WhatsApp yang dipakai saat memesan untuk melihat status pembayaran Anda.
        </p>

        <form onSubmit={handleSubmit} className={styles.card}>
          <label className={styles.field} htmlFor="cek-kode">
            <span>Kode Pesanan</span>
            <input
              id="cek-kode"
              type="text"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              placeholder="Contoh: INV-261221-9278"
              required
              autoComplete="off"
            />
          </label>
          <label className={styles.field} htmlFor="cek-wa">
            <span>Nomor WhatsApp Pemesan</span>
            <input
              id="cek-wa"
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="08xxxxxxxxxx"
              required
              autoComplete="tel"
            />
          </label>
          {error ? <p className={styles.error}>{error}</p> : null}
          <button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? "Memeriksa…" : "Cek Status Pembayaran"}
          </button>
          <p className={styles.hint}>
            Kode pesanan ada di halaman setelah pemesanan selesai dan di pesan WhatsApp dari
            admin. Pemeriksaan dibatasi demi keamanan.
          </p>
        </form>

        {result ? (
          <section className={styles.card} aria-live="polite">
            <div className={styles.resultTop}>
              <span className={`${styles.pill} ${pillClass}`}>{result.statusLabel}</span>
              <strong className={styles.resultCode}>{result.kode_pesanan}</strong>
            </div>
            <dl className={styles.resultGrid}>
              <div>
                <dt>Pemesan</dt>
                <dd>{result.nama_pemesan}</dd>
              </div>
              <div>
                <dt>Tema</dt>
                <dd>{result.nama_tema}</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>{formatRupiah(result.nominal)}</dd>
              </div>
              <div>
                <dt>Dipesan</dt>
                <dd>{result.createdLabel}</dd>
              </div>
              {!result.paid && result.deadlineLabel ? (
                <div>
                  <dt>Batas Bayar</dt>
                  <dd>{result.deadlineLabel}</dd>
                </div>
              ) : null}
            </dl>

            {result.paid ? (
              <p className={styles.note}>
                Pembayaran sudah lunas. Admin akan menyiapkan undangan Anda dan mengirimkan
                tautannya lewat WhatsApp.
              </p>
            ) : result.cancelled ? (
              <p className={styles.note}>
                Pesanan ini sudah dibatalkan. Hubungi admin bila perlu bantuan.
              </p>
            ) : result.expired ? (
              <p className={styles.note}>
                Tautan pembayaran sudah kedaluwarsa. Hubungi admin via WhatsApp untuk
                menerbitkan ulang tautan pembayaran pesanan ini.
              </p>
            ) : result.checkoutUrl ? (
              <Link href={result.checkoutUrl} className={styles.payBtn}>
                Lanjut ke Pembayaran →
              </Link>
            ) : null}
          </section>
        ) : null}

      </div>

      <SiteFooter siteSettings={siteSettings} basePath="/" />
    </main>
  );
}
