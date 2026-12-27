"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getCategoryById, type CategoryId } from "@/lib/catalog";
import { getCategoryEditorMeta } from "@/lib/editorCategoryMeta";
import {
  createEmptyIntakeData,
  type IntakeAccountRow,
  type IntakeLineupRow,
  type IntakeLoveStoryRow,
  type IntakeRundownRow,
  type IntakeStatus,
  type OrderIntakeData,
} from "@/lib/orderIntake";
import {
  getCategoryGridSpec,
  getCategoryLayoutLabel,
  getFeatureLabel,
  type FeatureId,
  type LayoutId,
} from "@/lib/orderPresets";
import { toastError, toastSuccess } from "@/lib/swal";
import styles from "./intake.module.css";

export type IntakeOrderPayload = {
  kode_pesanan: string;
  kategori: CategoryId;
  tema_id: string;
  nama_tema: string;
  nama_pemesan: string;
  judul_acara: string;
  tanggal_acara: string;
  fitur: FeatureId[];
  layout_id: LayoutId;
  status: "pending" | "confirmed" | "cancelled";
  intake_status: IntakeStatus;
  intake_updated_at: string | null;
  intake_data: OrderIntakeData;
};

type Props = {
  kodePesanan: string;
  initialToken: string;
  initialOrder: IntakeOrderPayload | null;
  orderExists: boolean;
  adminWhatsapp: string;
};

export default function IntakeFormClient({
  kodePesanan,
  initialToken,
  initialOrder,
  orderExists,
  adminWhatsapp,
}: Props) {
  const [token, setToken] = useState(initialToken);
  const [order, setOrder] = useState<IntakeOrderPayload | null>(initialOrder);
  const [form, setForm] = useState<OrderIntakeData>(() =>
    initialOrder?.intake_data ?? createEmptyIntakeData()
  );
  const [verifyWa, setVerifyWa] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [verifying, setVerifying] = useState(false);

  const [savingMode, setSavingMode] = useState<"draft" | "submitted" | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [lastSavedNotice, setLastSavedNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const featureSet = useMemo(() => new Set<FeatureId>(order?.fitur || []), [order]);

  const handleVerifyWhatsapp = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError("");
    const cleanWa = verifyWa.trim();
    if (cleanWa.replace(/[^0-9]/g, "").length < 8) {
      setVerifyError("Masukkan nomor WhatsApp yang dipakai saat memesan.");
      return;
    }
    setVerifying(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(kodePesanan)}/intake`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsapp: cleanWa }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order || !data.token) {
        setVerifyError(data.error || "Kode pesanan dan nomor WhatsApp tidak cocok.");
        return;
      }
      setToken(data.token as string);
      setOrder(data.order as IntakeOrderPayload);
      setForm((data.order as IntakeOrderPayload).intake_data);
      if (typeof window !== "undefined") {
        const nextUrl = `/lengkapi/${encodeURIComponent(kodePesanan)}?token=${encodeURIComponent(data.token)}`;
        window.history.replaceState(null, "", nextUrl);
      }
    } catch {
      setVerifyError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setVerifying(false);
    }
  };

  if (!orderExists && !order) {
    return (
      <main className={styles.page}>
        <div className={styles.container}>
          <header className={styles.header}>
            <Link href="/" className={styles.brand}>
              InovaInvite
            </Link>
            <span className={styles.headerTag}>Formulir Data Undangan</span>
          </header>
          <section className={styles.card}>
            <h1 className={styles.cardTitle}>Pesanan Tidak Ditemukan</h1>
            <p className={styles.lead}>
              Kode pesanan <strong>{kodePesanan}</strong> tidak ditemukan. Periksa kembali tautan
              dari halaman pesanan atau hubungi admin kami.
            </p>
            <Link href="/" className={styles.btnSecondary}>
              ← Kembali ke Beranda
            </Link>
          </section>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className={styles.page}>
        <div className={styles.container}>
          <header className={styles.header}>
            <Link href="/" className={styles.brand}>
              InovaInvite
            </Link>
            <span className={styles.headerTag}>Verifikasi Pesanan</span>
          </header>
          <section className={styles.card}>
            <span className={styles.kicker}>Kode Pesanan · {kodePesanan}</span>
            <h1 className={styles.cardTitle}>Buka Formulir Kelengkapan Data</h1>
            <p className={styles.lead}>
              Untuk menjaga privasi data acara Anda, masukkan nomor WhatsApp yang digunakan saat
              membuat pesanan ini.
            </p>

            <form onSubmit={handleVerifyWhatsapp} className={styles.verifyForm}>
              <label htmlFor="verify-wa" className={styles.label}>
                Nomor WhatsApp Pemesan
              </label>
              <input
                id="verify-wa"
                type="tel"
                required
                value={verifyWa}
                onChange={(e) => setVerifyWa(e.target.value)}
                placeholder="Contoh: 0812-3456-7890"
                className={styles.input}
              />
              {verifyError ? (
                <p role="alert" className={styles.errorBox}>
                  {verifyError}
                </p>
              ) : null}
              <button type="submit" disabled={verifying} className={styles.btnPrimary}>
                {verifying ? "Memverifikasi..." : "Buka Formulir Data →"}
              </button>
            </form>
          </section>
        </div>
      </main>
    );
  }

  const categoryMeta = getCategoryById(order.kategori);
  const editorMeta = getCategoryEditorMeta(order.kategori);
  const gridSpec = getCategoryGridSpec(order.kategori, order.layout_id);
  const isCancelled = order.status === "cancelled";

  const showProfilMempelai = featureSet.has("profil_mempelai");
  const showAkadResepsi = featureSet.has("akad_resepsi");
  const showProfilUtama = featureSet.has("profil_utama");
  const showRundown = featureSet.has("rundown");
  const showHiburan = featureSet.has("hiburan");
  const showDresscode = featureSet.has("dresscode");
  const showLoveStory = featureSet.has("love_story");
  const showTurutMengundang = featureSet.has("turut_mengundang");
  const showKepanitiaan = featureSet.has("susunan_kepanitiaan");
  const showAmplop = featureSet.has("amplop");
  const showMusik = featureSet.has("musik");
  const showGaleri = featureSet.has("galeri");
  const isEvent = order.kategori === "event";
  const isSyukuran = order.kategori === "syukuran";

  const patchForm = <K extends keyof OrderIntakeData>(key: K, val: OrderIntakeData[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleUploadPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (form.galeri_foto.length >= 12) {
      void toastError("Batas foto tercapai", "Maksimal 12 foto per formulir. Gunakan link Google Drive untuk tambahan.");
      return;
    }

    setUploadingPhoto(true);
    let uploadedCount = 0;
    try {
      const remaining = 12 - form.galeri_foto.length;
      const list = Array.from(files).slice(0, remaining);
      for (const file of list) {
        const fd = new FormData();
        fd.append("token", token);
        fd.append("file", file);
        const res = await fetch(`/api/orders/${encodeURIComponent(order.kode_pesanan)}/intake/upload`, {
          method: "POST",
          body: fd,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || typeof data.url !== "string") {
          void toastError("Gagal mengunggah foto", data.error || `File ${file.name} gagal diunggah.`);
          continue;
        }
        uploadedCount += 1;
        setForm((prev) => ({
          ...prev,
          galeri_foto: [...prev.galeri_foto, { url: data.url, caption: "" }],
        }));
      }
      if (uploadedCount > 0) {
        void toastSuccess(
          `${uploadedCount} foto berhasil diunggah`,
          "Jangan lupa klik Simpan Draf atau Kirim Data ke Admin di bawah."
        );
      }
    } catch {
      void toastError("Koneksi terputus", "Gagal mengunggah foto. Coba lagi.");
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async (targetStatus: "draft" | "submitted") => {
    if (isCancelled) return;
    if (targetStatus === "submitted" && !form.judul_acara.trim() && !form.nama_utama.trim() && !form.mempelai_pria.trim()) {
      void toastError(
        "Data inti masih kosong",
        "Mohon isi minimal judul/nama acara terlebih dahulu sebelum mengirim ke admin."
      );
      return;
    }

    setSavingMode(targetStatus);
    setLastSavedNotice(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.kode_pesanan)}/intake`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          status: targetStatus,
          data: form,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order) {
        void toastError("Gagal menyimpan", data.error || "Terjadi kesalahan saat menyimpan data.");
        return;
      }
      const nextOrder = data.order as IntakeOrderPayload;
      setOrder(nextOrder);
      setForm(nextOrder.intake_data);
      const msg =
        targetStatus === "submitted"
          ? "Data undangan berhasil dikirim ke admin sebagai acuan pengerjaan. Anda masih dapat memperbaruinya bila ada koreksi."
          : "Draf tersimpan! Anda bisa menutup halaman ini dan melanjutkannya kapan saja lewat tautan yang sama.";
      setLastSavedNotice(msg);
      void toastSuccess(
        targetStatus === "submitted" ? "Data Terkirim ke Admin" : "Draf Tersimpan",
        msg
      );
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSavingMode(null);
    }
  };

  const waHref = adminWhatsapp
    ? `https://api.whatsapp.com/send?phone=${adminWhatsapp}&text=${encodeURIComponent(
        `Halo Admin InovaInvite, saya sudah melengkapi data formulir untuk pesanan *${order.kode_pesanan}* (${order.nama_tema} · ${order.nama_pemesan}). Mohon dicek ya, terima kasih.`
      )}`
    : null;

  const updateRundown = (idx: number, patch: Partial<IntakeRundownRow>) => {
    setForm((prev) => ({
      ...prev,
      rundown: prev.rundown.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  };

  const updateLineup = (idx: number, patch: Partial<IntakeLineupRow>) => {
    setForm((prev) => ({
      ...prev,
      event_lineup: prev.event_lineup.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  };

  const updateLoveStory = (idx: number, patch: Partial<IntakeLoveStoryRow>) => {
    setForm((prev) => ({
      ...prev,
      love_story: prev.love_story.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  };

  const updateRekening = (idx: number, patch: Partial<IntakeAccountRow>) => {
    setForm((prev) => ({
      ...prev,
      rekening: prev.rekening.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <Link href="/" className={styles.brand}>
            InovaInvite
          </Link>
          <span className={styles.headerTag}>Formulir Data Undangan</span>
        </header>

        {/* RINGKASAN PESANAN */}
        <section className={styles.summaryCard}>
          <div className={styles.summaryTop}>
            <div>
              <span className={styles.kicker}>Kode Pesanan</span>
              <h1 className={styles.orderCode}>{order.kode_pesanan}</h1>
            </div>
            <span
              className={`${styles.statusPill} ${
                order.intake_status === "submitted"
                  ? styles.statusSubmitted
                  : order.intake_status === "draft"
                    ? styles.statusDraft
                    : styles.statusEmpty
              }`}
            >
              {order.intake_status === "submitted"
                ? "✓ Data Terkirim ke Admin"
                : order.intake_status === "draft"
                  ? "✎ Draf Tersimpan"
                  : "Belum Diisi"}
            </span>
          </div>

          <div className={styles.summaryMetaGrid}>
            <div>
              <span className={styles.metaLabel}>Tema &amp; Kategori</span>
              <strong>
                {order.nama_tema} · {categoryMeta.label}
              </strong>
            </div>
            <div>
              <span className={styles.metaLabel}>Pemesan</span>
              <strong>{order.nama_pemesan}</strong>
            </div>
            <div>
              <span className={styles.metaLabel}>Tampilan Grid</span>
              <strong>{getCategoryLayoutLabel(order.kategori, order.layout_id)}</strong>
            </div>
          </div>

          <div className={styles.featureChipsWrap}>
            <span className={styles.metaLabel}>
              Formulir otomatis disesuaikan dengan {order.fitur.length} fitur pilihan Anda:
            </span>
            <div className={styles.featureChips}>
              {order.fitur.map((fid) => (
                <span key={fid} className={styles.featureChip}>
                  {getFeatureLabel(fid)}
                </span>
              ))}
            </div>
          </div>

          <p className={styles.summaryHint}>
            Anda boleh mengisi bertahap lalu klik <strong>Simpan Draf</strong>. Setelah lengkap,
            klik <strong>Kirim Data ke Admin</strong> agar tim kami mengecek &amp; menata undangan
            Anda secara rapi.
          </p>
        </section>

        {isCancelled ? (
          <section className={styles.errorBanner}>
            Pesanan ini berstatus dibatalkan sehingga formulir tidak dapat diubah.
          </section>
        ) : null}

        {lastSavedNotice ? (
          <section role="status" className={styles.successBanner}>
            <strong>✓ Tersimpan.</strong> {lastSavedNotice}
            <div className={styles.bannerLinks}>
              <Link href={`/checkout/${encodeURIComponent(order.kode_pesanan)}`} className={styles.bannerLinkBtn}>
                Lihat Halaman Pembayaran QRIS →
              </Link>
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.bannerWaBtn}
                >
                  Kabari Admin via WhatsApp →
                </a>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* BAGIAN 1: DETAIL INTI ACARA & LOKASI (SELALU TAMPIL) */}
        <section className={styles.card}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionNum}>01</span>
            <div>
              <h2 className={styles.sectionTitle}>Detail Utama Acara &amp; Lokasi</h2>
              <p className={styles.sectionDesc}>
                Informasi inti yang tampil di sampul dan kartu jadwal utama undangan.
              </p>
            </div>
          </div>

          <div className={styles.grid2}>
            <div className={styles.field}>
              <label htmlFor="in-judul" className={styles.label}>
                {editorMeta.mainNameLabel}
              </label>
              <input
                id="in-judul"
                type="text"
                value={form.judul_acara}
                onChange={(e) => patchForm("judul_acara", e.target.value)}
                placeholder={editorMeta.mainNamePlaceholder}
                className={styles.input}
                disabled={isCancelled}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="in-hari" className={styles.label}>
                Hari Acara
              </label>
              <input
                id="in-hari"
                type="text"
                value={form.hari_acara}
                onChange={(e) => patchForm("hari_acara", e.target.value)}
                placeholder="Contoh: Minggu"
                className={styles.input}
                disabled={isCancelled}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="in-tgl" className={styles.label}>
                Tanggal Acara
              </label>
              <input
                id="in-tgl"
                type="date"
                value={form.tanggal_acara}
                onChange={(e) => patchForm("tanggal_acara", e.target.value)}
                className={styles.input}
                disabled={isCancelled}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="in-jam" className={styles.label}>
                Jam Pelaksanaan
              </label>
              <input
                id="in-jam"
                type="text"
                value={form.jam_acara}
                onChange={(e) => patchForm("jam_acara", e.target.value)}
                placeholder="Contoh: 09.00 WIB – Selesai"
                className={styles.input}
                disabled={isCancelled}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="in-tempat" className={styles.label}>
              Nama Gedung / Tempat Acara
            </label>
            <input
              id="in-tempat"
              type="text"
              value={form.nama_tempat}
              onChange={(e) => patchForm("nama_tempat", e.target.value)}
              placeholder="Contoh: Gedung Serbaguna Pendopo Nusantara / Kediaman Mempelai"
              className={styles.input}
              disabled={isCancelled}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="in-alamat" className={styles.label}>
              Alamat Lengkap Lokasi
            </label>
            <textarea
              id="in-alamat"
              rows={2}
              value={form.alamat_lengkap}
              onChange={(e) => patchForm("alamat_lengkap", e.target.value)}
              placeholder="Jl. Merdeka No. 12, Kecamatan..., Kota..."
              className={styles.textarea}
              disabled={isCancelled}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="in-maps" className={styles.label}>
              Tautan Google Maps (Opsional)
            </label>
            <input
              id="in-maps"
              type="url"
              value={form.maps_url}
              onChange={(e) => patchForm("maps_url", e.target.value)}
              placeholder="https://maps.app.goo.gl/..."
              className={styles.input}
              disabled={isCancelled}
            />
          </div>
        </section>

        {/* PROFIL 2 MEMPELAI (PERNIKAHAN) */}
        {showProfilMempelai ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Profil Kedua Mempelai</h2>
                <p className={styles.sectionDesc}>
                  Tulis nama lengkap beserta gelar (bila ada) dan nama kedua orang tua.
                </p>
              </div>
            </div>

            <div className={styles.grid2}>
              <div className={styles.field}>
                <label htmlFor="in-pria" className={styles.label}>
                  Nama Lengkap Mempelai Pria
                </label>
                <input
                  id="in-pria"
                  type="text"
                  value={form.mempelai_pria}
                  onChange={(e) => patchForm("mempelai_pria", e.target.value)}
                  placeholder="Contoh: Ahmad Rasyid, S.Kom."
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-ortu-pria" className={styles.label}>
                  Putra dari (Nama Orang Tua Pria)
                </label>
                <input
                  id="in-ortu-pria"
                  type="text"
                  value={form.ortu_pria}
                  onChange={(e) => patchForm("ortu_pria", e.target.value)}
                  placeholder="Contoh: Putra pertama Bpk. H. Hendra & Ibu Siti Aminah"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-wanita" className={styles.label}>
                  Nama Lengkap Mempelai Wanita
                </label>
                <input
                  id="in-wanita"
                  type="text"
                  value={form.mempelai_wanita}
                  onChange={(e) => patchForm("mempelai_wanita", e.target.value)}
                  placeholder="Contoh: Nadira Putri, S.Pd."
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-ortu-wanita" className={styles.label}>
                  Putri dari (Nama Orang Tua Wanita)
                </label>
                <input
                  id="in-ortu-wanita"
                  type="text"
                  value={form.ortu_wanita}
                  onChange={(e) => patchForm("ortu_wanita", e.target.value)}
                  placeholder="Contoh: Putri kedua Bpk. Budi Santoso & Ibu Rahmawati"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
            </div>
          </section>
        ) : null}

        {/* AKAD & RESEPSI (PERNIKAHAN) */}
        {showAkadResepsi ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Jadwal Akad Nikah &amp; Resepsi</h2>
                <p className={styles.sectionDesc}>
                  Pisahkan jam dan lokasi Akad Nikah dengan Resepsi jika berbeda.
                </p>
              </div>
            </div>

            <div className={styles.grid2}>
              <div className={styles.field}>
                <label htmlFor="in-akad-jam" className={styles.label}>
                  Hari &amp; Jam Akad Nikah
                </label>
                <input
                  id="in-akad-jam"
                  type="text"
                  value={form.akad_jam}
                  onChange={(e) => patchForm("akad_jam", e.target.value)}
                  placeholder="Contoh: Minggu, 14 Feb 2027 · 08.00 – 10.00 WIB"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-akad-lok" className={styles.label}>
                  Lokasi Akad Nikah
                </label>
                <input
                  id="in-akad-lok"
                  type="text"
                  value={form.akad_lokasi}
                  onChange={(e) => patchForm("akad_lokasi", e.target.value)}
                  placeholder="Contoh: Masjid Agung Al-Ikhlas"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-res-jam" className={styles.label}>
                  Hari &amp; Jam Resepsi
                </label>
                <input
                  id="in-res-jam"
                  type="text"
                  value={form.resepsi_jam}
                  onChange={(e) => patchForm("resepsi_jam", e.target.value)}
                  placeholder="Contoh: Minggu, 14 Feb 2027 · 11.00 – 15.00 WIB"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-res-lok" className={styles.label}>
                  Lokasi Resepsi
                </label>
                <input
                  id="in-res-lok"
                  type="text"
                  value={form.resepsi_lokasi}
                  onChange={(e) => patchForm("resepsi_lokasi", e.target.value)}
                  placeholder="Contoh: Ballroom Hotel Grand Kartika"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
            </div>
          </section>
        ) : null}

        {/* PROFIL UTAMA & SAMBUTAN */}
        {showProfilUtama ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Profil Utama &amp; Kata Sambutan / Doa</h2>
                <p className={styles.sectionDesc}>
                  Nama sosok utama, orang tua/penyelenggara, dan teks sambutan atau doa pembuka.
                </p>
              </div>
            </div>

            <div className={styles.grid2}>
              <div className={styles.field}>
                <label htmlFor="in-nama-utama" className={styles.label}>
                  {editorMeta.mainNameLabel}
                </label>
                <input
                  id="in-nama-utama"
                  type="text"
                  value={form.nama_utama}
                  onChange={(e) => patchForm("nama_utama", e.target.value)}
                  placeholder={editorMeta.mainNamePlaceholder}
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-ortu" className={styles.label}>
                  Nama Orang Tua / Keluarga / Penyelenggara
                </label>
                <input
                  id="in-ortu"
                  type="text"
                  value={form.nama_orang_tua}
                  onChange={(e) => patchForm("nama_orang_tua", e.target.value)}
                  placeholder={`Contoh: ${editorMeta.hostNamePlaceholder}`}
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="in-pembuka" className={styles.label}>
                Kata Pembuka / Doa / Kutipan (Opsional — kosongkan bila ikut bawaan tema)
              </label>
              <textarea
                id="in-pembuka"
                rows={3}
                value={form.kata_pembuka}
                onChange={(e) => patchForm("kata_pembuka", e.target.value)}
                placeholder="Contoh: Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu..."
                className={styles.textarea}
                disabled={isCancelled}
              />
            </div>
          </section>
        ) : null}

        {/* RUNDOWN ACARA */}
        {showRundown ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Rundown / Susunan Acara</h2>
                <p className={styles.sectionDesc}>
                  Tambahkan rangkaian waktu &amp; agenda acara secara berurutan.
                </p>
              </div>
            </div>

            <div className={styles.repeaterList}>
              {form.rundown.map((row, idx) => (
                <div key={idx} className={styles.repeaterRow}>
                  <input
                    type="text"
                    value={row.jam}
                    onChange={(e) => updateRundown(idx, { jam: e.target.value })}
                    placeholder="09.00 WIB"
                    className={styles.input}
                    style={{ maxWidth: 130 }}
                    disabled={isCancelled}
                  />
                  <input
                    type="text"
                    value={row.judul}
                    onChange={(e) => updateRundown(idx, { judul: e.target.value })}
                    placeholder="Nama sesi / agenda"
                    className={styles.input}
                    disabled={isCancelled}
                  />
                  <input
                    type="text"
                    value={row.keterangan}
                    onChange={(e) => updateRundown(idx, { keterangan: e.target.value })}
                    placeholder="Keterangan singkat (opsional)"
                    className={styles.input}
                    disabled={isCancelled}
                  />
                  <button
                    type="button"
                    disabled={isCancelled}
                    onClick={() =>
                      patchForm(
                        "rundown",
                        form.rundown.filter((_, i) => i !== idx)
                      )
                    }
                    className={styles.removeRowBtn}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={isCancelled || form.rundown.length >= 20}
              onClick={() =>
                patchForm("rundown", [...form.rundown, { jam: "", judul: "", keterangan: "" }])
              }
              className={styles.addRowBtn}
            >
              + Tambah Baris Rundown
            </button>
          </section>
        ) : null}

        {/* HIBURAN / LINEUP PENGISI ACARA */}
        {showHiburan ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>
                  {isEvent ? "Pengisi Acara / Pembicara / Lineup" : "Info Hiburan / Pengisi Acara"}
                </h2>
                <p className={styles.sectionDesc}>
                  {isEvent
                    ? "Daftar pembicara, instruktur, bintang tamu, atau penampil utama."
                    : "Keterangan hiburan, musik live, hadroh, MC, atau kegiatan pendukung."}
                </p>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="in-hiburan" className={styles.label}>
                Keterangan Hiburan / Ringkasan Pengisi Acara
              </label>
              <textarea
                id="in-hiburan"
                rows={2}
                value={form.hiburan_info}
                onChange={(e) => patchForm("hiburan_info", e.target.value)}
                placeholder={
                  isEvent
                    ? "Contoh: Keynote Session, Live Acoustic Performance & Doorprize"
                    : "Contoh: Hadroh Al-Falah & Live Akustik"
                }
                className={styles.textarea}
                disabled={isCancelled}
              />
            </div>

            {isEvent ? (
              <>
                <div className={styles.repeaterList}>
                  {form.event_lineup.map((row, idx) => (
                    <div key={idx} className={styles.repeaterRow}>
                      <input
                        type="text"
                        value={row.nama}
                        onChange={(e) => updateLineup(idx, { nama: e.target.value })}
                        placeholder="Nama Pembicara / Artis"
                        className={styles.input}
                        disabled={isCancelled}
                      />
                      <input
                        type="text"
                        value={row.peran}
                        onChange={(e) => updateLineup(idx, { peran: e.target.value })}
                        placeholder="Peran / Jabatan"
                        className={styles.input}
                        disabled={isCancelled}
                      />
                      <input
                        type="text"
                        value={row.sesi}
                        onChange={(e) => updateLineup(idx, { sesi: e.target.value })}
                        placeholder="Sesi / Jam (opsional)"
                        className={styles.input}
                        disabled={isCancelled}
                      />
                      <button
                        type="button"
                        disabled={isCancelled}
                        onClick={() =>
                          patchForm(
                            "event_lineup",
                            form.event_lineup.filter((_, i) => i !== idx)
                          )
                        }
                        className={styles.removeRowBtn}
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={isCancelled || form.event_lineup.length >= 16}
                  onClick={() =>
                    patchForm("event_lineup", [
                      ...form.event_lineup,
                      { nama: "", peran: "", sesi: "" },
                    ])
                  }
                  className={styles.addRowBtn}
                >
                  + Tambah Pembicara / Penampil
                </button>
              </>
            ) : null}
          </section>
        ) : null}

        {/* DRESSCODE */}
        {showDresscode ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Panduan Busana (Dresscode)</h2>
                <p className={styles.sectionDesc}>
                  Sebutkan warna atau gaya busana yang disarankan untuk tamu.
                </p>
              </div>
            </div>
            <input
              type="text"
              value={form.dresscode_note}
              onChange={(e) => patchForm("dresscode_note", e.target.value)}
              placeholder="Contoh: Smart Casual — Nuansa Krem, Sage Green, atau Putih"
              className={styles.input}
              disabled={isCancelled}
            />
          </section>
        ) : null}

        {/* KISAH CINTA (LOVE STORY) */}
        {showLoveStory ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Kisah Cinta (Love Story)</h2>
                <p className={styles.sectionDesc}>
                  Ceritakan momen singkat perjalanan cinta (mis. Pertama Bertemu, Lamaran, Menuju Hari H).
                </p>
              </div>
            </div>

            <div className={styles.repeaterList}>
              {form.love_story.map((row, idx) => (
                <div key={idx} className={styles.storyCard}>
                  <div className={styles.grid2}>
                    <input
                      type="text"
                      value={row.tahun}
                      onChange={(e) => updateLoveStory(idx, { tahun: e.target.value })}
                      placeholder="Tahun / Tanggal (mis. 2022)"
                      className={styles.input}
                      disabled={isCancelled}
                    />
                    <input
                      type="text"
                      value={row.judul}
                      onChange={(e) => updateLoveStory(idx, { judul: e.target.value })}
                      placeholder="Judul Momen (mis. Awal Pertemuan)"
                      className={styles.input}
                      disabled={isCancelled}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={row.cerita}
                    onChange={(e) => updateLoveStory(idx, { cerita: e.target.value })}
                    placeholder="Tulis kisah singkat pada momen tersebut..."
                    className={styles.textarea}
                    disabled={isCancelled}
                  />
                  <button
                    type="button"
                    disabled={isCancelled}
                    onClick={() =>
                      patchForm(
                        "love_story",
                        form.love_story.filter((_, i) => i !== idx)
                      )
                    }
                    className={styles.removeRowBtn}
                  >
                    Hapus Momen
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={isCancelled || form.love_story.length >= 10}
              onClick={() =>
                patchForm("love_story", [...form.love_story, { tahun: "", judul: "", cerita: "" }])
              }
              className={styles.addRowBtn}
            >
              + Tambah Momen Kisah Cinta
            </button>
          </section>
        ) : null}

        {/* TURUT MENGUNDANG / KEPANITIAAN */}
        {showTurutMengundang ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Turut Mengundang</h2>
                <p className={styles.sectionDesc}>
                  Tulis daftar nama keluarga besar / tokoh (pisahkan dengan baris baru / Enter).
                </p>
              </div>
            </div>
            <textarea
              rows={4}
              value={form.turut_mengundang}
              onChange={(e) => patchForm("turut_mengundang", e.target.value)}
              placeholder={"Keluarga Besar Bpk. ...\nKeluarga Besar Ibu ...\nBpk. H. ... (Paman)"}
              className={styles.textarea}
              disabled={isCancelled}
            />
          </section>
        ) : null}

        {showKepanitiaan ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Susunan Kepanitiaan</h2>
                <p className={styles.sectionDesc}>
                  Tulis jabatan &amp; nama panitia (1 baris per orang/divisi).
                </p>
              </div>
            </div>
            <textarea
              rows={4}
              value={form.kepanitiaan}
              onChange={(e) => patchForm("kepanitiaan", e.target.value)}
              placeholder={"Ketua Panitia: ...\nSekretaris: ...\nBendahara: ...\nKoordinator Acara: ..."}
              className={styles.textarea}
              disabled={isCancelled}
            />
          </section>
        ) : null}

        {/* AMPLOP DIGITAL */}
        {showAmplop ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Amplop Digital &amp; Alamat Kado</h2>
                <p className={styles.sectionDesc}>
                  Masukkan nomor rekening bank / e-wallet yang ingin ditampilkan pada undangan.
                </p>
              </div>
            </div>

            <div className={styles.repeaterList}>
              {form.rekening.map((row, idx) => (
                <div key={idx} className={styles.repeaterRow}>
                  <input
                    type="text"
                    value={row.bank}
                    onChange={(e) => updateRekening(idx, { bank: e.target.value })}
                    placeholder="BCA / Mandiri / GoPay"
                    className={styles.input}
                    style={{ maxWidth: 160 }}
                    disabled={isCancelled}
                  />
                  <input
                    type="text"
                    value={row.nomor}
                    onChange={(e) => updateRekening(idx, { nomor: e.target.value })}
                    placeholder="Nomor Rekening / HP"
                    className={styles.input}
                    disabled={isCancelled}
                  />
                  <input
                    type="text"
                    value={row.atas_nama}
                    onChange={(e) => updateRekening(idx, { atas_nama: e.target.value })}
                    placeholder="Atas Nama"
                    className={styles.input}
                    disabled={isCancelled}
                  />
                  <button
                    type="button"
                    disabled={isCancelled}
                    onClick={() =>
                      patchForm(
                        "rekening",
                        form.rekening.filter((_, i) => i !== idx)
                      )
                    }
                    className={styles.removeRowBtn}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={isCancelled || form.rekening.length >= 6}
              onClick={() =>
                patchForm("rekening", [...form.rekening, { bank: "", nomor: "", atas_nama: "" }])
              }
              className={styles.addRowBtn}
            >
              + Tambah Rekening / E-Wallet
            </button>

            <div className={styles.field} style={{ marginTop: 12 }}>
              <label htmlFor="in-kado" className={styles.label}>
                Alamat Pengiriman Kado Fisik (Opsional)
              </label>
              <input
                id="in-kado"
                type="text"
                value={form.alamat_kado}
                onChange={(e) => patchForm("alamat_kado", e.target.value)}
                placeholder="Kosongkan jika tidak perlu alamat kirim kado"
                className={styles.input}
                disabled={isCancelled}
              />
            </div>
          </section>
        ) : null}

        {/* MUSIK LATAR */}
        {showMusik ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Permintaan Musik Latar</h2>
                <p className={styles.sectionDesc}>
                  Sebutkan judul lagu atau tempel tautan YouTube yang Anda inginkan.
                </p>
              </div>
            </div>

            <div className={styles.grid2}>
              <div className={styles.field}>
                <label htmlFor="in-musik-judul" className={styles.label}>
                  Judul Lagu &amp; Penyanyi
                </label>
                <input
                  id="in-musik-judul"
                  type="text"
                  value={form.musik_judul}
                  onChange={(e) => patchForm("musik_judul", e.target.value)}
                  placeholder="Contoh: Nuca — Masa Ini, Nanti, dan Masa Indah Lainnya"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-musik-start" className={styles.label}>
                  Mulai dari Menit (Opsional)
                </label>
                <input
                  id="in-musik-start"
                  type="text"
                  value={form.musik_start}
                  onChange={(e) => patchForm("musik_start", e.target.value)}
                  placeholder="Contoh: 0:45 (langsung reff)"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="in-musik-url" className={styles.label}>
                Link YouTube (Opsional)
              </label>
              <input
                id="in-musik-url"
                type="url"
                value={form.musik_url}
                onChange={(e) => patchForm("musik_url", e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className={styles.input}
                disabled={isCancelled}
              />
            </div>
          </section>
        ) : null}

        {/* GALERI FOTO */}
        {showGaleri ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>
                  Galeri Foto ({gridSpec.photoHint})
                </h2>
                <p className={styles.sectionDesc}>
                  Unggah foto langsung di sini (maks. 12 foto, 5 MB/foto) atau cukup tempel link
                  folder Google Drive / iCloud jika foto masih tersimpan di cloud.
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: "none" }}
              onChange={(e) => void handleUploadPhotos(e.target.files)}
            />

            <div className={styles.uploadRow}>
              <button
                type="button"
                disabled={isCancelled || uploadingPhoto || form.galeri_foto.length >= 12}
                onClick={() => fileInputRef.current?.click()}
                className={styles.btnSecondary}
              >
                {uploadingPhoto
                  ? "Mengunggah Foto..."
                  : `⬆ Unggah Foto (${form.galeri_foto.length}/12)`}
              </button>
              <span className={styles.uploadHint}>
                Format JPG, PNG, WebP · Disarankan sesuai grid ({gridSpec.photoHint})
              </span>
            </div>

            {form.galeri_foto.length > 0 ? (
              <div className={styles.photoGrid}>
                {form.galeri_foto.map((photo, idx) => (
                  <div key={`${photo.url}-${idx}`} className={styles.photoCard}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt={`Foto ${idx + 1}`} className={styles.photoThumb} />
                    <input
                      type="text"
                      value={photo.caption}
                      onChange={(e) =>
                        patchForm(
                          "galeri_foto",
                          form.galeri_foto.map((p, i) =>
                            i === idx ? { ...p, caption: e.target.value } : p
                          )
                        )
                      }
                      placeholder={`Keterangan foto #${idx + 1} (opsional)`}
                      className={styles.photoCaptionInput}
                      disabled={isCancelled}
                    />
                    <button
                      type="button"
                      disabled={isCancelled}
                      onClick={() =>
                        patchForm(
                          "galeri_foto",
                          form.galeri_foto.filter((_, i) => i !== idx)
                        )
                      }
                      className={styles.photoRemoveBtn}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <div className={styles.field} style={{ marginTop: 12 }}>
              <label htmlFor="in-drive" className={styles.label}>
                Atau Tautan Folder Google Drive / Cloud (Opsional)
              </label>
              <input
                id="in-drive"
                type="url"
                value={form.galeri_drive_url}
                onChange={(e) => patchForm("galeri_drive_url", e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className={styles.input}
                disabled={isCancelled}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="in-galeri-note" className={styles.label}>
                Catatan Penempatan Foto (Opsional)
              </label>
              <input
                id="in-galeri-note"
                type="text"
                value={form.galeri_catatan}
                onChange={(e) => patchForm("galeri_catatan", e.target.value)}
                placeholder="Contoh: Foto #1 jadikan foto sampul utama"
                className={styles.input}
                disabled={isCancelled}
              />
            </div>
          </section>
        ) : null}

        {/* INFO TAMBAHAN KHUSUS EVENT / SYUKURAN */}
        {isEvent ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Informasi Tambahan Event</h2>
                <p className={styles.sectionDesc}>
                  Detail akses masuk, registrasi, dan narahubung peserta.
                </p>
              </div>
            </div>
            <div className={styles.grid2}>
              <div className={styles.field}>
                <label htmlFor="in-ev-acc" className={styles.label}>
                  Info Akses / Open Gate
                </label>
                <input
                  id="in-ev-acc"
                  type="text"
                  value={form.event_access}
                  onChange={(e) => patchForm("event_access", e.target.value)}
                  placeholder="Contoh: Open Gate 08.30 WIB · Khusus Tamu Terdaftar"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-ev-cta" className={styles.label}>
                  Link Registrasi / Tiket (Opsional)
                </label>
                <input
                  id="in-ev-cta"
                  type="url"
                  value={form.event_cta_url}
                  onChange={(e) => patchForm("event_cta_url", e.target.value)}
                  placeholder="https://..."
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-ev-cp" className={styles.label}>
                  Nama Narahubung (Contact Person)
                </label>
                <input
                  id="in-ev-cp"
                  type="text"
                  value={form.event_contact_name}
                  onChange={(e) => patchForm("event_contact_name", e.target.value)}
                  placeholder="Contoh: Rina (Panitia Registrasi)"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="in-ev-wa" className={styles.label}>
                  WhatsApp Narahubung
                </label>
                <input
                  id="in-ev-wa"
                  type="tel"
                  value={form.event_contact_wa}
                  onChange={(e) => patchForm("event_contact_wa", e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className={styles.input}
                  disabled={isCancelled}
                />
              </div>
            </div>
          </section>
        ) : null}

        {isSyukuran ? (
          <section className={styles.card}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>★</span>
              <div>
                <h2 className={styles.sectionTitle}>Catatan Khusus Syukuran</h2>
                <p className={styles.sectionDesc}>
                  Info tambahan seperti waktu doa bersama, pengajian, atau pesan khusus untuk tamu.
                </p>
              </div>
            </div>
            <textarea
              rows={2}
              value={form.catatan_syukuran}
              onChange={(e) => patchForm("catatan_syukuran", e.target.value)}
              placeholder="Contoh: Doa bersama dimulai pukul 10.00 WIB dilanjutkan ramah tamah"
              className={styles.textarea}
              disabled={isCancelled}
            />
          </section>
        ) : null}

        {/* CATATAN TAMBAHAN UNTUK ADMIN */}
        <section className={styles.card}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionNum}>✓</span>
            <div>
              <h2 className={styles.sectionTitle}>Catatan Tambahan untuk Admin</h2>
              <p className={styles.sectionDesc}>
                Request warna teks, penulisan gelar khusus, atau instruksi lain yang perlu dicek admin.
              </p>
            </div>
          </div>
          <textarea
            rows={3}
            value={form.catatan_tambahan}
            onChange={(e) => patchForm("catatan_tambahan", e.target.value)}
            placeholder="Tulis catatan tambahan di sini (opsional)..."
            className={styles.textarea}
            disabled={isCancelled}
          />
        </section>

        {/* STICKY ACTION BAR */}
        {!isCancelled ? (
          <div className={styles.actionBar}>
            <button
              type="button"
              disabled={savingMode !== null}
              onClick={() => void handleSave("draft")}
              className={styles.btnSecondary}
            >
              {savingMode === "draft" ? "Menyimpan Draf..." : "Simpan Draf"}
            </button>
            <button
              type="button"
              disabled={savingMode !== null}
              onClick={() => void handleSave("submitted")}
              className={styles.btnPrimary}
            >
              {savingMode === "submitted"
                ? "Mengirim Data..."
                : order.intake_status === "submitted"
                  ? "Perbarui & Kirim Ulang ke Admin →"
                  : "Kirim Data ke Admin →"}
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
