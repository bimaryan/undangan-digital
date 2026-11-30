"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import styles from "../../../login/login.module.css";

export default function HostAccessPage() {
  return (
    <Suspense
      fallback={
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#F7F4EC",
            color: "#131B2E",
            fontFamily: "Inter, sans-serif",
            fontSize: 13,
          }}
        >
          Memuat halaman akses...
        </main>
      }
    >
      <HostAccessForm />
    </Suspense>
  );
}

function HostAccessForm() {
  const params = useParams<{ slug: string }>();
  const search = useSearchParams();

  const [token, setToken] = useState("");
  const [error, setError] = useState(() => {
    const code = search.get("error");
    if (code === "token") return "Tautan akses tidak valid atau token sudah diganti admin.";
    if (code === "limit") return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
    return "";
  });
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/host", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: params.slug, token }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Token akses tidak sesuai.");
        return;
      }

      window.location.assign(data.redirect || `/admin/u/${params.slug}`);
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.leftPanel} aria-label="Panel Tuan Rumah InovaInvite">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-tl.png"
          alt=""
          aria-hidden="true"
          className={styles.floraTopLeft}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-br.png"
          alt=""
          aria-hidden="true"
          className={styles.floraBottomRight}
        />

        <Link href="/" prefetch={false} className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true">
            I
          </span>
          <span className={styles.brandName}>InovaInvite</span>
        </Link>

        <div className={styles.hero}>
          <p className={styles.eyebrow}>Panel Tuan Rumah</p>
          <h1 className={styles.title}>
            Bagikan kabar
            <br />
            dengan <em>anggun.</em>
          </h1>
          <p className={styles.heroDesc}>
            Tambahkan daftar tamu, pantau konfirmasi kehadiran, dan kirim tautan undangan khusus
            dari satu tempat.
          </p>
        </div>

        <div className={styles.leftFooter}>
          <span>InovaInvite</span>
          <span>Indramayu — Indonesia</span>
        </div>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.formWrap}>
          <h2 className={styles.formTitle}>Akses Tuan Rumah</h2>
          <p className={styles.formLead}>
            Masukkan token akses dari admin untuk mengelola tamu dan RSVP.
          </p>

          {error ? (
            <div role="alert" className={styles.error}>
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={styles.errorIcon}
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5M12 16.5v.01" />
              </svg>
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={submit} className={styles.form}>
            <label htmlFor="host-token" className={styles.fieldLabel}>
              Token Akses
            </label>
            <input
              id="host-token"
              type="text"
              autoComplete="one-time-code"
              required
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="Contoh: keluarga-budi"
              className={styles.input}
            />

            <button type="submit" disabled={loading} className={styles.submit}>
              <span>{loading ? "Memeriksa..." : "Buka Panel Tamu"}</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className={styles.hintText}>
            Atau buka langsung tautan akses yang diberikan admin berbentuk{" "}
            <span style={{ fontFamily: "ui-monospace, monospace", color: "#131B2E" }}>
              /admin/u/{params.slug}?token=...
            </span>
          </p>

          <div className={styles.bottomRow}>
            <Link href="/" prefetch={false} className={styles.backLink}>
              Kembali ke Beranda
            </Link>
            <Link href={`/u/${params.slug}`} className={styles.roseLink}>
              Lihat Undangan →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
