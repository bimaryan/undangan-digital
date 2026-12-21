"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconClock,
  IconExternalLink,
  IconFacebook,
  IconInstagram,
  IconMail,
  IconMapPin,
  IconSave,
  IconTikTok,
  IconWhatsApp,
  IconYouTube,
} from "@/components/icons";
import type { SiteSettings } from "@/lib/siteSettings";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import styles from "./kontak.module.css";

type QrisStatisMeta = {
  exists: boolean;
  filename: string | null;
  content_type: string | null;
  size: number | null;
  updated_at: string | null;
  has_payload: boolean;
};

function formatFileSize(bytes: number | null): string {
  if (bytes === null) return "-";
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatWaPreview(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  const normalized = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("8")
      ? `62${digits}`
      : digits;
  if (!normalized) return "Belum diisi";
  return normalized.startsWith("62")
    ? `+${normalized.slice(0, 2)} ${normalized.slice(2, 5)}-${normalized.slice(5, 9)}-${normalized.slice(9)}`
    : normalized;
}

export default function KontakClient({
  email,
  initialSettings,
  pendingOrdersCount = 0,
}: {
  email: string;
  initialSettings: SiteSettings;
  pendingOrdersCount?: number;
}) {
  const router = useRouter();
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialSettings));
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  // Gambar QRIS pembayaran private (ditampilkan per pesanan di checkout).
  const [qrisMeta, setQrisMeta] = useState<QrisStatisMeta | null>(null);
  const [qrisBusy, setQrisBusy] = useState(false);
  const [qrisPayloadInput, setQrisPayloadInput] = useState("");
  const [qrisVersion, setQrisVersion] = useState(0);
  const qrisFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/qris-statis");
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.status === 401) {
          router.replace("/admin/login?next=/admin/kontak");
          router.refresh();
          return;
        }
        if (res.ok && data.qris) setQrisMeta(data.qris as QrisStatisMeta);
      } catch {
        // Kartu QRIS tetap tampil dengan status belum termuat; admin bisa coba lagi via upload.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleQrisUpload = async (file: File | undefined) => {
    if (!file) return;
    setQrisBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/qris-statis", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/admin/login?next=/admin/kontak");
        router.refresh();
        return;
      }
      if (!res.ok || !data.qris) {
        void toastError("Gagal mengunggah QRIS", data.error || "Gagal menyimpan gambar QRIS statis.");
        return;
      }
      setQrisMeta(data.qris as QrisStatisMeta);
      setQrisVersion((v) => v + 1);
      void toastSuccess("QRIS statis tersimpan", "Gambar tersimpan private dan hanya bisa dilihat admin di sini.");
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setQrisBusy(false);
      if (qrisFileRef.current) qrisFileRef.current.value = "";
    }
  };

  const handleQrisExtract = async () => {
    setQrisBusy(true);
    try {
      const res = await fetch("/api/admin/qris-statis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "extract" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/admin/login?next=/admin/kontak");
        router.refresh();
        return;
      }
      if (!res.ok || !data.qris) {
        void toastError("Payload gagal diekstrak", data.error || "Gambar tidak terbaca sebagai QR yang valid.");
        return;
      }
      setQrisMeta(data.qris as QrisStatisMeta);
      void toastSuccess("Payload dinamis tersimpan", "Checkout sekarang memakai QR dinamis dengan nominal terkunci per pesanan.");
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setQrisBusy(false);
    }
  };

  const handleQrisSavePayload = async () => {
    const payload = qrisPayloadInput.trim();
    setQrisBusy(true);
    try {
      const res = await fetch("/api/admin/qris-statis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set-payload", payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/admin/login?next=/admin/kontak");
        router.refresh();
        return;
      }
      if (!res.ok || !data.qris) {
        void toastError("Payload ditolak", data.error || "Payload QRIS tidak valid.");
        return;
      }
      setQrisMeta(data.qris as QrisStatisMeta);
      setQrisPayloadInput("");
      void toastSuccess(
        "Payload tersimpan",
        payload ? "Checkout memakai QR dinamis dengan nominal terkunci." : "Payload dihapus; checkout kembali ke gambar statis."
      );
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setQrisBusy(false);
    }
  };

  const handleQrisDelete = async () => {
    const confirmed = await confirmDialog({
      title: "Hapus QRIS statis?",
      text: "Gambar QRIS pembayaran beserta payload dinamisnya akan dihapus permanen. Halaman checkout tidak lagi menampilkan QRIS sampai gambar baru diunggah.",
      confirmText: "Ya, Hapus",
      cancelText: "Batal",
      danger: true,
    });
    if (!confirmed) return;
    setQrisBusy(true);
    try {
      const res = await fetch("/api/admin/qris-statis", { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/admin/login?next=/admin/kontak");
        router.refresh();
        return;
      }
      if (!res.ok) {
        void toastError("Gagal menghapus QRIS", data.error || "Gagal menghapus gambar QRIS statis.");
        return;
      }
      setQrisMeta({
        exists: false,
        filename: null,
        content_type: null,
        size: null,
        updated_at: null,
        has_payload: false,
      });
      setQrisVersion((v) => v + 1);
      void toastSuccess("QRIS statis dihapus", "Gambar QRIS cadangan sudah dihapus.");
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setQrisBusy(false);
    }
  };

  const isDirty = useMemo(() => JSON.stringify(form) !== savedSnapshot, [form, savedSnapshot]);

  const update = (patch: Partial<SiteSettings>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.replace("/admin/login?next=/admin/kontak");
        router.refresh();
        return;
      }
      if (!res.ok || !data.settings) {
        const msg = data.error || "Gagal menyimpan pengaturan kontak & sosial media.";
        setNotice({ type: "error", text: msg });
        void toastError("Gagal menyimpan", msg);
        return;
      }

      setForm(data.settings);
      setSavedSnapshot(JSON.stringify(data.settings));
      const okMsg =
        "Pengaturan kontak & sosial media berhasil disimpan dan langsung aktif di halaman beranda.";
      setNotice({ type: "success", text: okMsg });
      void toastSuccess("Pengaturan tersimpan", okMsg);
    } catch {
      const msg = "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";
      setNotice({ type: "error", text: msg });
      void toastError("Koneksi terputus", msg);
    } finally {
      setSaving(false);
    }
  };

  const activeSocials = [
    form.instagram_url.trim()
      ? { id: "ig", label: "Instagram", icon: <IconInstagram size={15} /> }
      : null,
    form.tiktok_url.trim()
      ? { id: "tt", label: "TikTok", icon: <IconTikTok size={14} /> }
      : null,
    form.facebook_url.trim()
      ? { id: "fb", label: "Facebook", icon: <IconFacebook size={14} /> }
      : null,
    form.youtube_url.trim()
      ? { id: "yt", label: "YouTube", icon: <IconYouTube size={15} /> }
      : null,
  ].filter(Boolean) as Array<{ id: string; label: string; icon: React.ReactNode }>;

  return (
    <AdminShell
      email={email}
      pendingOrdersCount={pendingOrdersCount}
      onLogout={handleLogout}
      loggingOut={loggingOut}
      eyebrow="Pengaturan Beranda"
      title="Kontak & Sosial Media"
      subtitle="Atur WhatsApp admin, email bantuan, jam layanan, lokasi, serta ikon Instagram, TikTok, Facebook, dan YouTube yang tampil pada section Bantuan di halaman depan."
      status={
        <span className={`${shellStyles.pill} ${isDirty ? shellStyles.pillAmber : shellStyles.pillSage}`}>
          <span className={shellStyles.pillDot} />
          {isDirty ? "Perubahan belum disimpan" : "Tersimpan"}
        </span>
      }
      actions={
        <a
          href="/#bantuan"
          target="_blank"
          rel="noopener noreferrer"
          className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
        >
          <span>Lihat Section Bantuan</span>
          <IconExternalLink size={13} />
        </a>
      }
    >
      {notice ? (
        <div
          role="status"
          className={`${styles.alert} ${
            notice.type === "success" ? styles.alertSuccess : styles.alertError
          }`}
          style={{ marginBottom: 18 }}
        >
          <span>
            {notice.type === "success" ? "✓ " : "⚠ "}
            {notice.text}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className={styles.alertClose}
            aria-label="Tutup pemberitahuan"
          >
            ✕
          </button>
        </div>
      ) : null}

      <form onSubmit={handleSave} className={styles.layoutGrid}>
        <div className={styles.formCol}>
          {/* KARTU 01: KONTAK LAYANAN */}
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.sectionBadge}>01</span>
              <div>
                <h2 className={styles.cardTitle}>Kontak Layanan Utama</h2>
                <p className={styles.cardDesc}>
                  Nomor WhatsApp di sini juga otomatis dipakai untuk tautan konfirmasi pesanan dari
                  halaman depan.
                </p>
              </div>
            </div>

            <div className={styles.grid2}>
              <div className={styles.field}>
                <label htmlFor="set-wa" className={styles.fieldLabel}>
                  <IconWhatsApp size={14} />
                  <span>Nomor WhatsApp Admin *</span>
                </label>
                <input
                  id="set-wa"
                  type="text"
                  required
                  value={form.whatsapp}
                  onChange={(e) => update({ whatsapp: e.target.value })}
                  placeholder="087892603030 atau 6287892603030"
                  className={styles.input}
                />
                <p className={styles.fieldHint}>
                  Boleh diawali 08 atau 62 — otomatis dinormalkan ke format internasional 62.
                </p>
              </div>

              <div className={styles.field}>
                <label htmlFor="set-email" className={styles.fieldLabel}>
                  <IconMail size={14} />
                  <span>Email Bantuan</span>
                </label>
                <input
                  id="set-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => update({ email: e.target.value })}
                  placeholder="admin@inovainvite.com"
                  className={styles.input}
                />
                <p className={styles.fieldHint}>
                  Kosongkan jika hanya ingin menampilkan WhatsApp.
                </p>
              </div>

              <div className={styles.field}>
                <label htmlFor="set-jam" className={styles.fieldLabel}>
                  <IconClock size={14} />
                  <span>Jam Layanan</span>
                </label>
                <input
                  id="set-jam"
                  type="text"
                  value={form.jam_layanan}
                  onChange={(e) => update({ jam_layanan: e.target.value })}
                  placeholder="Setiap hari · 08.00 – 21.00 WIB"
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="set-lokasi" className={styles.fieldLabel}>
                  <IconMapPin size={14} />
                  <span>Lokasi / Kota</span>
                </label>
                <input
                  id="set-lokasi"
                  type="text"
                  value={form.lokasi}
                  onChange={(e) => update({ lokasi: e.target.value })}
                  placeholder="Indramayu — Indonesia"
                  className={styles.input}
                />
              </div>
            </div>
          </section>

          {/* KARTU 02: SOSIAL MEDIA */}
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.sectionBadge}>02</span>
              <div>
                <h2 className={styles.cardTitle}>Sosial Media (Tampil sebagai Ikon)</h2>
                <p className={styles.cardDesc}>
                  Isi username seperti <code>@inovainvite</code> atau tempel URL profil lengkap.
                  Kolom kosong otomatis disembunyikan dari beranda.
                </p>
              </div>
            </div>

            <div className={styles.grid2}>
              <div className={styles.field}>
                <label htmlFor="set-ig" className={styles.fieldLabel}>
                  <IconInstagram size={14} />
                  <span>Instagram</span>
                </label>
                <input
                  id="set-ig"
                  type="text"
                  value={form.instagram_url}
                  onChange={(e) => update({ instagram_url: e.target.value })}
                  placeholder="@inovainvite atau https://instagram.com/..."
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="set-tt" className={styles.fieldLabel}>
                  <IconTikTok size={14} />
                  <span>TikTok</span>
                </label>
                <input
                  id="set-tt"
                  type="text"
                  value={form.tiktok_url}
                  onChange={(e) => update({ tiktok_url: e.target.value })}
                  placeholder="@inovainvite atau https://tiktok.com/@..."
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="set-fb" className={styles.fieldLabel}>
                  <IconFacebook size={14} />
                  <span>Facebook (Opsional)</span>
                </label>
                <input
                  id="set-fb"
                  type="text"
                  value={form.facebook_url}
                  onChange={(e) => update({ facebook_url: e.target.value })}
                  placeholder="https://facebook.com/inovainvite"
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="set-yt" className={styles.fieldLabel}>
                  <IconYouTube size={14} />
                  <span>YouTube (Opsional)</span>
                </label>
                <input
                  id="set-yt"
                  type="text"
                  value={form.youtube_url}
                  onChange={(e) => update({ youtube_url: e.target.value })}
                  placeholder="@inovainvite atau https://youtube.com/..."
                  className={styles.input}
                />
              </div>
            </div>
          </section>

          {/* KARTU 03: QRIS STATIS PRIVATE */}
          <section className={styles.card} aria-label="QRIS statis private">
            <div className={styles.cardHeader}>
              <span className={styles.sectionBadge}>03</span>
              <div>
                <h2 className={styles.cardTitle}>QRIS Pembayaran — Private</h2>
                <p className={styles.cardDesc}>
                  Bila payload merchant tersimpan, checkout membuat <strong>QR dinamis per
                  pesanan</strong> dengan nominal terkunci langsung di dalam QR. Tanpa payload,
                  checkout menampilkan gambar statis ini (pembeli mengetik nominal sendiri).
                  Pelanggan tetap mengirim bukti bayar via WhatsApp untuk diverifikasi manual.
                  Semua tersimpan <strong>private di database</strong> — hanya admin yang sudah
                  login yang bisa mengelolanya, tidak pernah dipublikasikan sebagai URL publik.
                  Maksimal 2 MB (JPG/PNG/WebP/dll).
                </p>
              </div>
            </div>

            {qrisMeta?.exists ? (
              <div className={styles.qrisBody}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/admin/qris-statis?file=1&v=${qrisVersion}`}
                  alt="Pratinjau QRIS statis private"
                  className={styles.qrisPreview}
                />
                <div className={styles.qrisMetaText}>
                  <strong>{qrisMeta.filename || "qris-statis"}</strong>
                  <span>
                    {qrisMeta.content_type || "-"} · {formatFileSize(qrisMeta.size)}
                    {qrisMeta.updated_at ? ` · ${qrisMeta.updated_at}` : ""}
                  </span>
                  <span className={styles.qrisPrivateNote}>
                    🔒 Private — route ini menolak pengunjung tanpa sesi admin (401).
                  </span>
                </div>
              </div>
            ) : (
              <p className={styles.fieldHint}>
                Belum ada gambar QRIS yang disimpan. Unggah gambar QRIS merchant Anda agar
                halaman checkout bisa menampilkan QRIS untuk pembayaran.
              </p>
            )}

            <div className={styles.qrisPayloadBlock}>
              <p className={styles.qrisPayloadStatus}>
                Payload dinamis:{" "}
                <strong>
                  {qrisMeta?.has_payload
                    ? "Tersimpan ✓ — checkout memakai QR dinamis (nominal terkunci)"
                    : "Belum ada — checkout memakai gambar statis di atas"}
                </strong>
              </p>
              {qrisMeta?.exists && !qrisMeta.has_payload ? (
                <button
                  type="button"
                  className={styles.btnPrimary}
                  disabled={qrisBusy}
                  onClick={() => void handleQrisExtract()}
                >
                  Ambil Payload dari Gambar
                </button>
              ) : null}
              <label htmlFor="qris-payload" className={styles.fieldLabel}>
                <span>Payload QRIS manual (teks EMVCo)</span>
              </label>
              <textarea
                id="qris-payload"
                value={qrisPayloadInput}
                onChange={(e) => setQrisPayloadInput(e.target.value)}
                placeholder={
                  qrisMeta?.has_payload
                    ? "Payload sudah tersimpan. Tempel payload baru untuk mengganti…"
                    : "Tempel teks payload QR merchant di sini bila ekstrak dari gambar gagal…"
                }
                className={styles.qrisTextarea}
                disabled={qrisBusy || !qrisMeta?.exists}
              />
              <div className={styles.qrisActions}>
                <button
                  type="button"
                  className={styles.btnPrimary}
                  disabled={qrisBusy || !qrisMeta?.exists || !qrisPayloadInput.trim()}
                  onClick={() => void handleQrisSavePayload()}
                >
                  Simpan Payload
                </button>
                {qrisMeta?.has_payload ? (
                  <button
                    type="button"
                    className={styles.btnDangerOutline}
                    disabled={qrisBusy}
                    onClick={() => {
                      setQrisPayloadInput("");
                      void (async () => {
                        setQrisBusy(true);
                        try {
                          const res = await fetch("/api/admin/qris-statis", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ action: "set-payload", payload: "" }),
                          });
                          const data = await res.json().catch(() => ({}));
                          if (res.ok && data.qris) {
                            setQrisMeta(data.qris as QrisStatisMeta);
                            void toastSuccess("Payload dihapus", "Checkout kembali ke gambar statis.");
                          } else {
                            void toastError("Gagal menghapus payload", data.error || "Coba lagi.");
                          }
                        } catch {
                          void toastError("Koneksi terputus", "Tidak dapat terhubung ke server. Coba lagi.");
                        } finally {
                          setQrisBusy(false);
                        }
                      })();
                    }}
                  >
                    Hapus Payload
                  </button>
                ) : null}
              </div>
              <p className={styles.fieldHint}>
                Payload hanya disimpan di database dan dipakai server untuk membuat QR per
                pesanan — tidak pernah ditampilkan ke pelanggan.
              </p>
            </div>

            <div className={styles.qrisActions}>
              <input
                ref={qrisFileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp"
                className={styles.qrisFileInput}
                disabled={qrisBusy}
                onChange={(e) => void handleQrisUpload(e.target.files?.[0])}
                aria-label="Pilih gambar QRIS statis"
              />
              <button
                type="button"
                className={styles.btnPrimary}
                disabled={qrisBusy}
                onClick={() => qrisFileRef.current?.click()}
              >
                {qrisBusy ? "Memproses..." : qrisMeta?.exists ? "Ganti Gambar QRIS" : "Unggah QRIS Statis"}
              </button>
              {qrisMeta?.exists ? (
                <button
                  type="button"
                  className={styles.btnDangerOutline}
                  disabled={qrisBusy}
                  onClick={() => void handleQrisDelete()}
                >
                  Hapus QRIS
                </button>
              ) : null}
            </div>
          </section>

          <div className={styles.saveBar}>
            <div className={styles.saveBarInfo}>
              <strong>
                {isDirty ? "Ada perubahan yang belum disimpan" : "Semua pengaturan sudah tersimpan"}
              </strong>
              <span>Perubahan langsung tampil di bagian Bantuan halaman beranda.</span>
            </div>
            <button type="submit" disabled={saving} className={styles.btnPrimary}>
              <IconSave size={14} />
              <span>{saving ? "Menyimpan..." : "Simpan Pengaturan"}</span>
            </button>
          </div>
        </div>

        {/* LIVE PREVIEW */}
        <aside className={styles.previewSticky} aria-label="Pratinjau section bantuan">
          <div className={styles.previewWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/flora-bl.png"
              alt=""
              aria-hidden="true"
              className={styles.previewFlora}
            />

            <span className={styles.previewHeading}>Pratinjau Bantuan &amp; Kontak</span>

            <div className={styles.previewCardList}>
              <div className={styles.previewContactCard}>
                <span className={`${styles.previewIconBadge} ${styles.previewIconWa}`}>
                  <IconWhatsApp size={16} />
                </span>
                <span className={styles.previewCardText}>
                  <strong className={styles.previewCardTitle}>WhatsApp Admin</strong>
                  <span className={styles.previewCardSub}>{formatWaPreview(form.whatsapp)}</span>
                </span>
              </div>

              {form.email.trim() ? (
                <div className={styles.previewContactCard}>
                  <span className={`${styles.previewIconBadge} ${styles.previewIconMail}`}>
                    <IconMail size={15} />
                  </span>
                  <span className={styles.previewCardText}>
                    <strong className={styles.previewCardTitle}>Email Bantuan</strong>
                    <span className={styles.previewCardSub}>{form.email.trim()}</span>
                  </span>
                </div>
              ) : null}
            </div>

            {activeSocials.length > 0 ? (
              <div className={styles.previewSocialPills}>
                {activeSocials.map((item) => (
                  <span key={item.id} className={styles.previewSocialPill}>
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            ) : null}

            {form.jam_layanan.trim() || form.lokasi.trim() ? (
              <div className={styles.previewMeta}>
                {form.jam_layanan.trim() ? (
                  <span className={styles.previewMetaItem}>
                    <IconClock size={12} />
                    <span>{form.jam_layanan.trim()}</span>
                  </span>
                ) : null}
                {form.lokasi.trim() ? (
                  <span className={styles.previewMetaItem}>
                    <IconMapPin size={12} />
                    <span>{form.lokasi.trim()}</span>
                  </span>
                ) : null}
              </div>
            ) : null}

            <div className={styles.previewSocialDivider}>Ikon Cepat di Footer</div>
            <div className={styles.previewSocialRow}>
              <span className={styles.previewSocialIcon} title="WhatsApp">
                <IconWhatsApp size={16} />
              </span>
              {form.email.trim() ? (
                <span className={styles.previewSocialIcon} title="Email">
                  <IconMail size={15} />
                </span>
              ) : null}
              {activeSocials.map((item) => (
                <span key={item.id} className={styles.previewSocialIcon} title={item.label}>
                  {item.icon}
                </span>
              ))}
            </div>

            {activeSocials.length === 0 ? (
              <p className={styles.previewEmptySocial}>
                Isi Instagram atau TikTok di sebelah kiri untuk langsung melihat ikonnya muncul di
                sini.
              </p>
            ) : null}
          </div>

          <p className={styles.previewNote}>
            Pratinjau di atas mencerminkan tampilan langsung section <strong>#bantuan</strong> pada
            footer halaman depan.
          </p>
        </aside>
      </form>
    </AdminShell>
  );
}
