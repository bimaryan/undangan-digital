"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { IconExternalLink, IconSave, IconUsers } from "@/components/icons";
import { normalizeImageUrl, prepareImageForUpload } from "@/lib/imageUrl";
import { AdminSidebar } from "./_components/AdminSidebar";
import { PhotoFieldCard } from "./_components/PhotoFieldCard";
import { SectionAcara } from "./_components/SectionAcara";
import { SectionAmplop } from "./_components/SectionAmplop";
import { SectionIdentitas } from "./_components/SectionIdentitas";
import { SectionKelolaStatus } from "./_components/SectionKelolaStatus";
import { SectionKeluarga } from "./_components/SectionKeluarga";
import { SectionMusik } from "./_components/SectionMusik";
import {
  NAV_SECTIONS,
  type AdminUndangan,
  type FeedbackMessage,
  type InvitationSummary,
  type Orang,
  type Rekening,
  type UploadedImageItem,
} from "./_components/types";
import styles from "./admin.module.css";

export default function AdminEditor({
  adminEmail,
  initialSlug,
}: {
  adminEmail?: string;
  initialSlug?: string;
}) {
  const router = useRouter();
  const configuredSlug = process.env.NEXT_PUBLIC_FIXED_SLUG || "khitanan-zayyan-arkana-alfarizqi";

  const [activeSlug, setActiveSlug] = useState(initialSlug?.trim() || configuredSlug);
  const [invitations, setInvitations] = useState<InvitationSummary[]>([]);
  const [invitationsLoaded, setInvitationsLoaded] = useState(false);
  const [listFilter, setListFilter] = useState<"active" | "archived">("active");
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [activeSection, setActiveSection] = useState<string>("identitas");
  const [slugUnlocked, setSlugUnlocked] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editing, setEditing] = useState<AdminUndangan | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [savedToken, setSavedToken] = useState("");
  const [uploadedImages, setUploadedImages] = useState<UploadedImageItem[]>([]);
  const [localPreviews, setLocalPreviews] = useState<{
    foto_cover: string | null;
    foto_acara: string | null;
  }>({ foto_cover: null, foto_acara: null });
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState<FeedbackMessage | null>(null);
  const [statusNotice, setStatusNotice] = useState<FeedbackMessage | null>(null);
  const [uploading, setUploading] = useState<"cover" | "acara" | "musik" | null>(null);
  const [copiedHostLink, setCopiedHostLink] = useState(false);

  const isDirty = useMemo(() => {
    if (!editing || !savedSnapshot) return false;
    return JSON.stringify(editing) !== savedSnapshot;
  }, [editing, savedSnapshot]);

  const updateEditing = (patch: Partial<AdminUndangan>) => {
    setEditing((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const logout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const generateToken = () => {
    if (!editing) return;
    const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
    const bytes = new Uint32Array(10);
    crypto.getRandomValues(bytes);
    const token = Array.from(bytes, (value) => alphabet[value % alphabet.length]).join("");
    updateEditing({ akses_token: token, musik_disabled: editing.musik_disabled });
    setPesan({
      text: "Token baru dibuat. Klik Simpan Perubahan untuk menerapkannya ke undangan.",
      tipe: "success",
    });
  };

  const copyHostLink = () => {
    if (!editing) return;
    const hostToken = editing.akses_token?.trim();
    if (!hostToken) {
      setPesan({ tipe: "error", text: "Isi atau buat token terlebih dahulu." });
      return;
    }
    const hostUrl = `${window.location.origin}/admin/u/${editing.slug}?token=${hostToken}`;
    navigator.clipboard.writeText(hostUrl);
    setCopiedHostLink(true);
    setTimeout(() => setCopiedHostLink(false), 2000);
    setPesan({ tipe: "success", text: `Tautan Tuan Rumah berhasil disalin: ${hostUrl}` });
  };

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/undangan")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!mounted || !data) return;
        if (Array.isArray(data.undangan)) {
          const list = data.undangan as InvitationSummary[];
          setInvitations(list);
          setInvitationsLoaded(true);

          if (list.length > 0 && !list.some((item) => item.slug === activeSlug)) {
            const fallback =
              list.find((item) => (item.status || "active") !== "archived") || list[0];
            if (fallback) {
              setActiveSlug(fallback.slug);
              setListFilter(fallback.status === "archived" ? "archived" : "active");
              router.replace(`/admin?slug=${encodeURIComponent(fallback.slug)}`);
            }
          } else if (list.length === 0) {
            setEditing(null);
          }
        }
        if (typeof data.pendingOrdersCount === "number") {
          setPendingOrdersCount(data.pendingOrdersCount);
        }
      })
      .catch(() => {
        if (mounted) setInvitationsLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, [activeSlug, router]);

  useEffect(() => {
    async function muat() {
      try {
        const res = await fetch(`/api/admin/u/${encodeURIComponent(activeSlug)}`);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          const errMsg = errData.detail || errData.error || "";
          setPesan({
            text: errMsg
              ? `Gagal memuat database: ${errMsg}`
              : "Gagal memuat data dari database. Pastikan database aktif dan sesi valid.",
            tipe: "error",
          });
          return;
        }
        const data = await res.json();
        const u = data.undangan;
        const dj = u.data_json || {};

        const parseJson = <T,>(val: unknown, fallback: T): T => {
          if (Array.isArray(val)) return val as T;
          if (typeof val === "string") {
            try {
              const parsed = JSON.parse(val);
              if (Array.isArray(parsed)) return parsed as T;
            } catch {}
          }
          return fallback;
        };

        const loadedOrangBerbahagia = parseJson<Orang[]>(u.orang_berbahagia, []);

        const normalized: AdminUndangan = {
          ...u,
          status: u.status === "archived" ? "archived" : "active",
          archived_at: u.archived_at || null,
          kategori: u.kategori || dj.kategori || "khitanan",
          tema_id: u.tema_id || dj.tema_id || "biru-lavender",
          judul_sampul: dj.judul_sampul || "UNDANGAN",
          tanggal_sampul: dj.tanggal_sampul || "Rabu, 18 November 2026",
          label_acara: dj.label_acara || "Khitanan :",
          tempat_singkat: dj.tempat_singkat || "Rambatan Kulon, November 2026",
          hari_acara: dj.hari_acara || "Rabu malam Kamis",
          tanggal_acara: dj.tanggal_acara || "18 – 19 November 2026",
          jam_acara:
            dj.jam_acara ||
            (u.jam ? `Pkl. ${String(u.jam).slice(0, 5)} Wib s/d Selesai` : "Pkl. 08.00 Wib s/d Selesai"),
          sekeluarga: dj.sekeluarga || "Sekeluarga",
          alamat_keluarga:
            dj.alamat_keluarga ||
            "Desa Rambatan Kulon (Bangkir) Rt. 07 Rw. 01\nblok Kangkung Kec. Lohbener\nKab. Indramayu",
          footer_text: dj.footer_text || "Terima kasih atas do'a restu Bapak/Ibu/Saudara/i",
          turut_mengundang: parseJson<string[]>(u.turut_mengundang, []),
          orang_berbahagia:
            loadedOrangBerbahagia.length > 0
              ? loadedOrangBerbahagia
              : [
                  {
                    nama: "Bpk. KASTAM",
                    keterangan: "Bin Bpk. Rekiwan, Alm. - Ibu Minah, Almh.\n(Telukagung)",
                  },
                  {
                    nama: "Ibu SARINIH",
                    keterangan: "Binti Bpk. Kartam, Alm. - Ibu Sari, Almh.\n(Rambatan Kulon-Bangkir)",
                  },
                ],
          rekening: parseJson<Rekening[]>(u.rekening, []),
          musik_url: dj.musik_url || "",
          musik_judul: dj.musik_judul || "",
          musik_start: dj.musik_start || "",
          musik_end: dj.musik_end || "",
          musik_disabled: dj.musik_disabled === true,
          akses_token: u.akses_token || "",
        };

        setEditing(normalized);
        setSavedSnapshot(JSON.stringify(normalized));
        setSavedToken(normalized.akses_token || "");
        setListFilter(normalized.status === "archived" ? "archived" : "active");
        setUploadedImages(Array.isArray(data.uploadedImages) ? data.uploadedImages : []);

        if (data.musicRecovered) {
          setPesan({
            text: "File musik sebelumnya ditemukan kembali. Klik Simpan Perubahan agar tersambung permanen ke undangan.",
            tipe: "success",
          });
        }
      } catch (err) {
        setPesan({ text: "Terjadi kesalahan saat memuat data: " + String(err), tipe: "error" });
      }
    }
    if (activeSlug) muat();
  }, [activeSlug]);

  useEffect(() => {
    if (!editing) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.35] }
    );

    NAV_SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [editing]);

  async function handleSave() {
    if (!editing) return;
    setLoading(true);
    setPesan(null);

    const payload: AdminUndangan = {
      ...editing,
      foto_cover: normalizeImageUrl(editing.foto_cover).src || "",
      foto_acara: normalizeImageUrl(editing.foto_acara).src || "",
    };

    try {
      const res = await fetch(`/api/admin/u/${encodeURIComponent(activeSlug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        const updatedEditing = data.undangan?.slug
          ? { ...payload, slug: data.undangan.slug }
          : payload;

        if (data.undangan?.slug && data.undangan.slug !== activeSlug) {
          setActiveSlug(data.undangan.slug);
        }
        setEditing(updatedEditing);
        setSavedSnapshot(JSON.stringify(updatedEditing));
        setSavedToken(updatedEditing.akses_token || "");
        setSlugUnlocked(false);
        setPesan({
          text: "Perubahan berhasil disimpan dan langsung aktif pada halaman undangan.",
          tipe: "success",
        });
      } else {
        const errData = await res.json().catch(() => ({}));
        setPesan({
          text: "Gagal menyimpan perubahan: " + (errData.error || res.statusText),
          tipe: "error",
        });
      }
    } catch (err) {
      setPesan({ text: "Terjadi kesalahan saat menyimpan: " + String(err), tipe: "error" });
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleArchive(nextStatus: "active" | "archived") {
    if (!editing) return;
    setArchiving(true);
    setPesan(null);
    setStatusNotice(null);

    try {
      const targetSlug = editing.slug || activeSlug;
      const res = await fetch(`/api/admin/u/${encodeURIComponent(targetSlug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg: FeedbackMessage = {
          text: data.error || "Gagal mengubah status arsip undangan.",
          tipe: "error",
        };
        setPesan(msg);
        setStatusNotice(msg);
        return;
      }

      const archivedAt = data.undangan?.archived_at || null;
      const updatedEditing: AdminUndangan = {
        ...editing,
        status: nextStatus,
        archived_at: archivedAt,
      };
      setEditing(updatedEditing);
      setSavedSnapshot(JSON.stringify(updatedEditing));
      setListFilter(nextStatus);
      setInvitations((prev) =>
        prev.map((inv) =>
          inv.slug === editing.slug
            ? { ...inv, status: nextStatus, archived_at: archivedAt }
            : inv
        )
      );
      const okMsg: FeedbackMessage = {
        text:
          nextStatus === "archived"
            ? `Undangan "${editing.nama_anak}" berhasil diarsipkan. Halaman publik sekarang menampilkan pemberitahuan acara telah berlangsung.`
            : `Undangan "${editing.nama_anak}" diaktifkan kembali dan dapat diakses oleh tamu.`,
        tipe: "success",
      };
      setPesan(okMsg);
      setStatusNotice(okMsg);
    } catch (err) {
      const errMsg: FeedbackMessage = {
        text: "Terjadi kesalahan saat mengubah status undangan: " + String(err),
        tipe: "error",
      };
      setPesan(errMsg);
      setStatusNotice(errMsg);
    } finally {
      setArchiving(false);
    }
  }

  async function handleDeleteInvitation(confirmSlug: string) {
    if (!editing) return;
    setDeleting(true);
    setPesan(null);

    try {
      const res = await fetch(
        `/api/admin/u/${encodeURIComponent(activeSlug)}?scope=undangan`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmSlug }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus undangan.");
      }

      const deletedName = editing.nama_anak;
      const remaining = invitations.filter((inv) => inv.slug !== editing.slug);
      setInvitations(remaining);

      if (remaining.length > 0) {
        const nextInv =
          remaining.find((inv) => (inv.status || "active") !== "archived") || remaining[0];
        setActiveSlug(nextInv.slug);
        setListFilter(nextInv.status === "archived" ? "archived" : "active");
        router.replace(`/admin?slug=${encodeURIComponent(nextInv.slug)}`);
      } else {
        setEditing(null);
        setActiveSlug("");
        router.replace("/admin");
      }

      setPesan({
        text: `Undangan "${deletedName}" beserta seluruh tamu, RSVP, dan file medianya telah dihapus permanen.`,
        tipe: "success",
      });
    } finally {
      setDeleting(false);
    }
  }

  const handleUploadImageFile = async (
    rawFile: File,
    field: "foto_cover" | "foto_acara"
  ) => {
    if (!editing) return;

    const previewBlobUrl = URL.createObjectURL(rawFile);
    setLocalPreviews((prev) => {
      if (prev[field]) URL.revokeObjectURL(prev[field]!);
      return { ...prev, [field]: previewBlobUrl };
    });

    setUploading(field === "foto_cover" ? "cover" : "acara");

    try {
      const { file: readyFile, optimized } = await prepareImageForUpload(rawFile);
      const formData = new FormData();
      formData.append("file", readyFile);
      formData.append("slug", activeSlug);
      formData.append("field", field);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        updateEditing({ [field]: data.url });
        if (data.id) {
          setUploadedImages((prev) =>
            [
              {
                id: data.id,
                filename: data.filename || readyFile.name,
                content_type: data.mime || readyFile.type || "image/jpeg",
                size: data.size || readyFile.size,
              },
              ...prev.filter((item) => item.id !== data.id),
            ].slice(0, 8)
          );
        }
        setPesan({
          text: optimized
            ? "Foto otomatis dioptimalkan dan berhasil diunggah ke database. Klik Simpan Perubahan untuk memastikan seluruh data sinkron."
            : "Foto berhasil diunggah ke database. Klik Simpan Perubahan untuk memastikan seluruh data sinkron.",
          tipe: "success",
        });
      } else {
        setPesan({ text: data.error || "Gagal mengunggah foto.", tipe: "error" });
      }
    } catch (error) {
      setPesan({ text: `Terjadi kesalahan saat mengunggah foto: ${String(error)}`, tipe: "error" });
    } finally {
      setUploading(null);
      setLocalPreviews((prev) => {
        if (prev[field] === previewBlobUrl) {
          URL.revokeObjectURL(previewBlobUrl);
          return { ...prev, [field]: null };
        }
        return prev;
      });
    }
  };

  const handleUploadMusik = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading("musik");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("slug", activeSlug);
    formData.append("field", "musik");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const defaultJudul = file.name.replace(/^\d+-/, "").replace(/\.[^.]+$/, "").replace(/-/g, " ");
        updateEditing({
          musik_url: data.url,
          musik_judul: editing.musik_judul || defaultJudul,
          musik_disabled: false,
        });
        setPesan({
          text: "Musik berhasil diunggah. Klik Simpan Perubahan agar aktif di undangan.",
          tipe: "success",
        });
      } else {
        setPesan({ text: data.error || "Gagal mengunggah musik.", tipe: "error" });
      }
    } catch {
      setPesan({ text: "Terjadi kesalahan saat mengunggah musik.", tipe: "error" });
    } finally {
      setUploading(null);
      e.target.value = "";
    }
  };

  if (!editing) {
    if (invitationsLoaded && invitations.length === 0) {
      return (
        <main className={styles.loadingPage}>
          <div className={styles.emptyStateCard}>
            <p className={styles.eyebrow}>Editor Undangan</p>
            <h1 className={styles.emptyStateTitle}>Belum Ada Undangan</h1>
            <p className={styles.emptyStateDesc}>
              {pesan?.text ||
                "Semua undangan telah dibersihkan atau belum ada pesanan yang dikonfirmasi. Konfirmasi pesanan masuk untuk membuat undangan baru secara otomatis."}
            </p>
            <div className={styles.emptyStateActions}>
              <button
                type="button"
                onClick={() => router.push("/admin/pesanan")}
                className={styles.btnPrimary}
              >
                <span>Buka Pesanan Masuk</span>
                {pendingOrdersCount > 0 ? <span>({pendingOrdersCount})</span> : null}
              </button>
              <button
                type="button"
                onClick={() => router.push("/")}
                className={styles.btnSecondary}
              >
                <span>Kembali ke Beranda</span>
              </button>
            </div>
          </div>
        </main>
      );
    }

    return (
      <main className={styles.loadingPage}>
        <div className={styles.loadingCard}>
          <div className={styles.spinner} />
          <p className={styles.loadingTitle}>{pesan ? pesan.text : "Memuat Editor Undangan..."}</p>
          <p className={styles.loadingSub}>Menghubungkan ke basis data PostgreSQL.</p>
        </div>
      </main>
    );
  }

  const hostAccessPath = editing.akses_token
    ? `/admin/u/${editing.slug}?token=${editing.akses_token}`
    : `/admin/u/${editing.slug}/akses`;
  const currentSummary = invitations.find((inv) => inv.slug === editing.slug);
  const isArchived = editing.status === "archived";

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <AdminSidebar
          adminEmail={adminEmail}
          activeSection={activeSection}
          activeSlug={activeSlug}
          listFilter={listFilter}
          invitations={invitations}
          pendingOrdersCount={pendingOrdersCount}
          loggingOut={loggingOut}
          onChangeListFilter={setListFilter}
          onSelectSection={setActiveSection}
          onSelectInvitation={(nextSlug) => {
            if (isDirty && !confirm("Ada perubahan belum disimpan. Pindah undangan sekarang?")) {
              return;
            }
            setActiveSlug(nextSlug);
            setPesan(null);
            setStatusNotice(null);
            router.replace(`/admin?slug=${encodeURIComponent(nextSlug)}`);
          }}
          onGoPesanan={() => router.push("/admin/pesanan")}
          onGoKelolaTamu={() => router.push(`/admin/u/${activeSlug}`)}
          onGoAkun={() => router.push("/admin/akun")}
          onLogout={logout}
        />

        <div className={styles.content}>
          {/* TOP ACTION HEADER */}
          <header className={styles.topBar}>
            <div className={styles.topBarInfo}>
              <div className={styles.topBarMeta}>
                <span className={styles.eyebrow}>Editor Undangan</span>
                {isArchived ? (
                  <span className={styles.statusPillArchived}>Diarsipkan</span>
                ) : null}
                <span
                  className={`${styles.statusPill} ${
                    isDirty ? styles.statusDirty : styles.statusSaved
                  }`}
                >
                  <span className={styles.statusDot} />
                  {isDirty ? "Perubahan belum disimpan" : "Semua perubahan tersimpan"}
                </span>
              </div>
              <h1 className={styles.topBarTitle}>
                {editing.nama_anak || "Editor Undangan Digital"}
              </h1>
              <p className={styles.topBarSub}>
                <span>Tautan publik:</span>
                <span className={styles.slugBadge}>/u/{editing.slug}</span>
              </p>
            </div>

            <div className={styles.topBarActions}>
              <a
                href={`/u/${editing.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.btnSecondary}
              >
                <span>Lihat Undangan</span>
                <IconExternalLink />
              </a>

              <button
                type="button"
                onClick={() => router.push(`/admin/u/${activeSlug}`)}
                className={styles.btnRoseOutline}
              >
                <IconUsers />
                <span>Kelola Tamu</span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={loading}
                className={styles.btnPrimary}
              >
                <IconSave />
                <span>{loading ? "Menyimpan..." : "Simpan Perubahan"}</span>
              </button>
            </div>
          </header>

          {/* MOBILE / TABLET SECTION NAVIGATION */}
          <nav aria-label="Navigasi bagian form" className={styles.mobileNav}>
            <button
              type="button"
              onClick={() => router.push("/admin/pesanan")}
              className={styles.mobileNavChip}
            >
              Pesanan Masuk{pendingOrdersCount > 0 ? ` (${pendingOrdersCount})` : ""}
            </button>
            {NAV_SECTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveSection(item.id)}
                className={`${styles.mobileNavChip} ${
                  activeSection === item.id ? styles.mobileNavChipActive : ""
                }`}
              >
                <span>{item.num}</span>
                <span>{item.label}</span>
              </a>
            ))}
            <button
              type="button"
              onClick={() => router.push("/admin/akun")}
              className={styles.mobileNavChip}
            >
              Akun &amp; Keamanan
            </button>
          </nav>

          {/* ARCHIVED STATUS BANNER */}
          {isArchived ? (
            <div className={styles.archivedBanner} role="status">
              <div className={styles.archivedBannerText}>
                <strong>Undangan ini sedang diarsipkan.</strong>
                <span>
                  Halaman publik <code>/u/{editing.slug}</code> kini menampilkan pemberitahuan
                  bahwa acara telah berlangsung. Anda dapat mengaktifkannya kembali atau
                  menghapusnya permanen pada Seksi 07.
                </span>
              </div>
              <button
                type="button"
                disabled={archiving}
                onClick={() => handleToggleArchive("active")}
                className={styles.btnPrimary}
              >
                {archiving ? "Memproses..." : "Aktifkan Kembali"}
              </button>
            </div>
          ) : null}

          {/* ALERT BANNER */}
          {pesan ? (
            <div
              role="status"
              className={`${styles.alert} ${
                pesan.tipe === "success" ? styles.alertSuccess : styles.alertError
              }`}
            >
              <div className={styles.alertBody}>
                <span>{pesan.tipe === "success" ? "✓" : "⚠"}</span>
                <span>{pesan.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setPesan(null)}
                className={styles.alertClose}
                aria-label="Tutup pemberitahuan"
              >
                ✕
              </button>
            </div>
          ) : null}

          <SectionIdentitas
            editing={editing}
            slugUnlocked={slugUnlocked}
            copiedHostLink={copiedHostLink}
            tokenUnsaved={(editing.akses_token || "") !== savedToken}
            hostAccessPath={hostAccessPath}
            onUpdate={updateEditing}
            onToggleSlugLock={() => setSlugUnlocked((v) => !v)}
            onGenerateToken={generateToken}
            onCopyHostLink={copyHostLink}
          />

          {/* 02. FOTO DOKUMENTASI UNDANGAN */}
          <article id="media" className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardHeaderLeft}>
                <span className={styles.sectionBadge}>02</span>
                <div>
                  <h2 className={styles.cardTitle}>Foto Dokumentasi Undangan</h2>
                  <p className={styles.cardDesc}>
                    Pratinjau langsung bentuk bingkai foto sesuai tampilannya pada undangan.
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.grid2}>
              <PhotoFieldCard
                title="Foto Cover (Bingkai Lengkung)"
                badge="Halaman Depan"
                hint="Disarankan foto portrait agar wajah berada tepat di tengah bingkai lengkung."
                shape="arch"
                value={editing.foto_cover || ""}
                localPreview={localPreviews.foto_cover}
                uploading={uploading === "cover"}
                disabled={uploading !== null}
                uploadLabel="Unggah Foto Cover"
                uploadedImages={uploadedImages}
                onChangeUrl={(nextUrl) => updateEditing({ foto_cover: nextUrl })}
                onSelectFile={(file) => handleUploadImageFile(file, "foto_cover")}
              />

              <PhotoFieldCard
                title="Foto Profil Acara (Bingkai Bulat)"
                badge="Detail Acara"
                hint="Disarankan foto rasio 1:1 (persegi) dengan subjek berada di tengah."
                shape="circle"
                value={editing.foto_acara || ""}
                localPreview={localPreviews.foto_acara}
                uploading={uploading === "acara"}
                disabled={uploading !== null}
                uploadLabel="Unggah Foto Acara"
                uploadedImages={uploadedImages}
                onChangeUrl={(nextUrl) => updateEditing({ foto_acara: nextUrl })}
                onSelectFile={(file) => handleUploadImageFile(file, "foto_acara")}
              />
            </div>
          </article>

          <SectionAcara editing={editing} onUpdate={updateEditing} />
          <SectionKeluarga editing={editing} onUpdate={updateEditing} />
          <SectionAmplop editing={editing} onUpdate={updateEditing} />
          <SectionMusik
            editing={editing}
            uploading={uploading === "musik"}
            disabled={uploading !== null}
            onUpdate={updateEditing}
            onUploadMusik={handleUploadMusik}
          />
          <SectionKelolaStatus
            editing={editing}
            summary={currentSummary}
            archiving={archiving}
            deleting={deleting}
            statusNotice={statusNotice}
            onToggleArchive={handleToggleArchive}
            onDeletePermanent={handleDeleteInvitation}
          />

          {/* BOTTOM SAVE BAR */}
          <div className={styles.bottomSaveBar}>
            <div className={styles.bottomSaveText}>
              <strong>
                {isDirty ? "Ada perubahan yang belum disimpan" : "Semua pengaturan sudah tersimpan"}
              </strong>
              <span>
                Periksa kembali data sebelum menyimpan agar perubahan langsung tampil rapi di halaman undangan.
              </span>
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className={styles.bottomSaveBtn}
            >
              <IconSave />
              <span>{loading ? "Menyimpan..." : "Simpan Perubahan"}</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
