"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./login.module.css";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, next }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.detail || data.error || "Gagal masuk. Periksa email dan kata sandi.");
        return;
      }

      router.replace(data.redirect || "/admin");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.leftPanel} aria-label="Identitas InovaInvite">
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
          <p className={styles.eyebrow}>Undangan Digital</p>
          <h1 className={styles.title}>
            Untuk momen
            <br />
            yang <em>berarti.</em>
          </h1>
          <p className={styles.heroDesc}>
            Kelola undangan, tamu, dan konfirmasi kehadiran dalam satu tempat.
          </p>
        </div>

        <div className={styles.leftFooter}>
          <span>InovaInvite</span>
          <span>Indramayu — Indonesia</span>
        </div>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.formWrap}>
          <h2 className={styles.formTitle}>Masuk</h2>
          <p className={styles.formLead}>
            Masukkan email dan kata sandi untuk melanjutkan.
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

          <form onSubmit={submit} noValidate className={styles.form}>
            <label htmlFor="admin-email" className={styles.fieldLabel}>
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@perusahaan.com"
              autoComplete="username"
              className={styles.input}
            />

            <label htmlFor="admin-password" className={styles.fieldLabel}>
              Kata Sandi
            </label>
            <div className={styles.passWrap}>
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                className={`${styles.input} ${styles.passInput}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                aria-pressed={showPassword}
                className={styles.eyeButton}
              >
                {showPassword ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.2A9.5 9.5 0 0112 5c6.5 0 10 7 10 7a16 16 0 01-3 4.1" />
                    <path d="M6.6 6.6C3.6 8.6 2 12 2 12s3.5 7 10 7a9.6 9.6 0 004.2-.9" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <button type="submit" disabled={loading} className={styles.submit}>
              <span>{loading ? "Memeriksa..." : "Masuk"}</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className={styles.bottomRow}>
            <Link href="/" prefetch={false} className={styles.backLink}>
              Kembali ke Beranda
            </Link>
            <span className={styles.bottomMeta}>
              Khusus pengelola ·{" "}
              <Link href="/#katalog" prefetch={false} className={styles.roseLink}>
                Lihat Katalog
              </Link>
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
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
          Memuat halaman masuk...
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
