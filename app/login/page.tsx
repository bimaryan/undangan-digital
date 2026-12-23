"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { IconCircleExclamation, IconEye } from "@/components/icons";
import AdminLoading from "../admin/_components/AdminLoading";
import styles from "./login.module.css";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin/dashboard";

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

      router.replace(data.redirect || "/admin/dashboard");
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
          <div className={styles.mobileBrand}>
            <span className={styles.mobileBrandMark} aria-hidden="true">
              I
            </span>
            <span className={styles.mobileBrandName}>InovaInvite</span>
          </div>
          <h2 className={styles.formTitle}>Masuk</h2>
          <p className={styles.formLead}>
            Masukkan email dan kata sandi untuk melanjutkan.
          </p>

          {error ? (
            <div role="alert" className={styles.error}>
              <IconCircleExclamation size={16} className={styles.errorIcon} />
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
                <IconEye open={showPassword} size={17} />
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
        <AdminLoading
          eyebrow="Konsol Admin"
          title="Memuat Halaman Masuk..."
          subtitle="Menyiapkan autentikasi pengelola InovaInvite."
        />
      }
    >
      <LoginForm />
    </Suspense>
  );
}
