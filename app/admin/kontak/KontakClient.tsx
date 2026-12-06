"use client";

import React, { useMemo, useState } from "react";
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
import { toastError, toastSuccess } from "@/lib/swal";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import styles from "./kontak.module.css";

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
