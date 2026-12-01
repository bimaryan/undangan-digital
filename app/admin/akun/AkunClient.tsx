"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconEdit,
  IconEye,
  IconInvitations,
  IconShieldCheck,
  IconSparkles,
} from "@/components/icons";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";
import AdminShell from "../_components/AdminShell";
import { AdminNavSidebar } from "../_components/AdminNavSidebar";
import shellStyles from "../_components/AdminShell.module.css";
import styles from "./akun.module.css";

type Message = { type: "success" | "error"; text: string } | null;

export default function AkunClient({ email }: { email: string }) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [endingSessions, setEndingSessions] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const hasMinLength = newPassword.length >= 12;
  const isDifferent = Boolean(newPassword) && newPassword !== currentPassword;
  const isMatching = Boolean(confirmPassword) && newPassword === confirmPassword;
  const avatarInitial = (email.trim()[0] || "A").toUpperCase();

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage({ type: "error", text: "Semua kolom kata sandi wajib diisi." });
      return;
    }
    if (newPassword.length < 12) {
      setMessage({ type: "error", text: "Kata sandi baru minimal 12 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Konfirmasi kata sandi baru tidak cocok." });
      return;
    }
    if (newPassword === currentPassword) {
      setMessage({
        type: "error",
        text: "Kata sandi baru harus berbeda dari kata sandi saat ini.",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.replace("/admin/login?next=/admin/akun");
        router.refresh();
        return;
      }
      if (!res.ok) {
        const msg = data.error || "Kata sandi gagal diubah. Coba lagi.";
        setMessage({ type: "error", text: msg });
        void toastError("Gagal mengubah kata sandi", msg);
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      const okMsg =
        data.message ||
        "Kata sandi berhasil diubah. Semua perangkat lain telah dikeluarkan.";
      setMessage({ type: "success", text: okMsg });
      void toastSuccess("Kata sandi diperbarui", okMsg);
    } catch {
      const msg = "Tidak dapat terhubung ke server. Coba lagi.";
      setMessage({ type: "error", text: msg });
      void toastError("Gagal terhubung", msg);
    } finally {
      setSaving(false);
    }
  };

  const logoutAll = async () => {
    const confirmed = await confirmDialog({
      title: "Keluar dari semua perangkat?",
      text: "Sesi ini juga akan berakhir dan Anda harus masuk ulang menggunakan email dan kata sandi.",
      confirmText: "Ya, Keluar Semua",
      danger: true,
    });
    if (!confirmed) return;

    setMessage(null);
    setEndingSessions(true);
    try {
      const res = await fetch("/api/admin/account/logout-all", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || "Gagal mengakhiri semua sesi. Coba lagi.";
        setMessage({ type: "error", text: msg });
        void toastError("Gagal mengakhiri sesi", msg);
        return;
      }
      void toastSuccess("Semua sesi telah diakhiri");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      const msg = "Tidak dapat terhubung ke server. Coba lagi.";
      setMessage({ type: "error", text: msg });
      void toastError("Gagal terhubung", msg);
    } finally {
      setEndingSessions(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <main className={styles.page}>
      <AdminShell
        eyebrow="Pengaturan Akun"
        title="Akun & Keamanan"
        subtitle={email}
        status={<span className={`${shellStyles.pill} ${shellStyles.pillSuccess}`}>Admin Aktif</span>}
        sidebar={
          <AdminNavSidebar
            groupLabel="Pengaturan"
            items={[
              {
                label: "Daftar Undangan",
                href: "/admin/undangan",
                icon: <IconInvitations size={15} />,
              },
              {
                label: "Pesanan Masuk",
                href: "/admin/pesanan",
                icon: <IconSparkles size={15} />,
              },
              {
                label: "Editor Undangan",
                href: "/admin",
                icon: <IconEdit size={15} />,
              },
            ]}
          />
        }
        email={email}
        onLogout={logout}
      >
        <div className={styles.container}>
        {message ? (
          <div
            role={message.type === "error" ? "alert" : "status"}
            className={`${styles.alert} ${
              message.type === "success" ? styles.alertSuccess : styles.alertError
            }`}
          >
            <div className={styles.alertBody}>
              <span aria-hidden="true">{message.type === "success" ? "✓" : "⚠"}</span>
              <span>{message.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setMessage(null)}
              className={styles.alertClose}
              aria-label="Tutup pemberitahuan"
            >
              ✕
            </button>
          </div>
        ) : null}

        <div className={styles.grid}>
          {/* LEFT: FORM UBAH KATA SANDI */}
          <article className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardIconBadge}>
                <IconShieldCheck />
              </div>
              <div>
                <h2 className={styles.cardTitle}>Ubah Kata Sandi</h2>
                <p className={styles.cardDesc}>
                  Gunakan kombinasi minimal 12 karakter yang unik dan tidak dipakai di layanan lain.
                </p>
              </div>
            </div>

            <form onSubmit={submit} className={styles.form} noValidate>
              <div className={styles.field}>
                <label htmlFor="current-password" className={styles.fieldLabel}>
                  Kata Sandi Saat Ini
                </label>
                <div className={styles.inputWrap}>
                  <input
                    id="current-password"
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi saat ini"
                    className={styles.input}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    aria-label={showCurrent ? "Sembunyikan kata sandi saat ini" : "Tampilkan kata sandi saat ini"}
                    aria-pressed={showCurrent}
                    className={styles.eyeBtn}
                  >
                    <IconEye open={showCurrent} />
                  </button>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="new-password" className={styles.fieldLabel}>
                  Kata Sandi Baru
                </label>
                <div className={styles.inputWrap}>
                  <input
                    id="new-password"
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="Minimal 12 karakter"
                    className={styles.input}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    aria-label={showNew ? "Sembunyikan kata sandi baru" : "Tampilkan kata sandi baru"}
                    aria-pressed={showNew}
                    className={styles.eyeBtn}
                  >
                    <IconEye open={showNew} />
                  </button>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="confirm-password" className={styles.fieldLabel}>
                  Konfirmasi Kata Sandi Baru
                </label>
                <div className={styles.inputWrap}>
                  <input
                    id="confirm-password"
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="Ulangi kata sandi baru"
                    className={styles.input}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? "Sembunyikan konfirmasi kata sandi" : "Tampilkan konfirmasi kata sandi"}
                    aria-pressed={showConfirm}
                    className={styles.eyeBtn}
                  >
                    <IconEye open={showConfirm} />
                  </button>
                </div>
              </div>

              <div className={styles.checklist} aria-live="polite">
                <div className={`${styles.checkItem} ${hasMinLength ? styles.checkItemOk : ""}`}>
                  <span className={styles.checkDot} aria-hidden="true">
                    {hasMinLength ? "✓" : ""}
                  </span>
                  <span>Minimal 12 karakter ({newPassword.length}/12)</span>
                </div>
                <div className={`${styles.checkItem} ${isDifferent ? styles.checkItemOk : ""}`}>
                  <span className={styles.checkDot} aria-hidden="true">
                    {isDifferent ? "✓" : ""}
                  </span>
                  <span>Berbeda dari kata sandi saat ini</span>
                </div>
                <div className={`${styles.checkItem} ${isMatching ? styles.checkItemOk : ""}`}>
                  <span className={styles.checkDot} aria-hidden="true">
                    {isMatching ? "✓" : ""}
                  </span>
                  <span>Konfirmasi kata sandi baru cocok</span>
                </div>
              </div>

              <div className={styles.infoNote}>
                Setelah kata sandi disimpan, perangkat ini tetap masuk. Semua sesi admin pada
                perangkat lain akan otomatis dikeluarkan demi keamanan.
              </div>

              <button type="submit" disabled={saving} className={styles.submitBtn}>
                <span>{saving ? "Menyimpan..." : "Simpan Kata Sandi Baru"}</span>
                <span aria-hidden="true">→</span>
              </button>
            </form>
          </article>

          {/* RIGHT: IDENTITAS PENGELOLA & KEAMANAN SESI */}
          <div className={styles.sideCol}>
            <article className={styles.profileCard}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/flora-br.png"
                alt=""
                aria-hidden="true"
                className={styles.profileFlora}
              />

              <div className={styles.profileHead}>
                <span className={styles.profileAvatar} aria-hidden="true">
                  {avatarInitial}
                </span>
                <div>
                  <span className={styles.profileBadge}>Admin Aktif</span>
                  <p className={styles.profileEmail}>{email}</p>
                </div>
              </div>

              <p className={styles.profileNote}>
                Email ini digunakan untuk masuk ke panel pengelola InovaInvite. Perubahan alamat
                email dilakukan melalui skrip server untuk menjaga keamanan akun.
              </p>
            </article>

            <article className={styles.sessionCard}>
              <p className={styles.eyebrow}>Keamanan Sesi</p>
              <h2 className={styles.sessionTitle}>Keluar Semua Perangkat</h2>
              <p className={styles.sessionDesc}>
                Mengakhiri seluruh sesi admin yang aktif di semua browser maupun perangkat,
                termasuk sesi yang sedang dipakai saat ini.
              </p>
              <button
                type="button"
                onClick={logoutAll}
                disabled={endingSessions}
                className={styles.dangerOutlineBtn}
              >
                {endingSessions ? "Mengakhiri sesi..." : "Keluar Semua Perangkat"}
              </button>
            </article>
          </div>
        </div>
        </div>
      </AdminShell>
    </main>
  );
}
