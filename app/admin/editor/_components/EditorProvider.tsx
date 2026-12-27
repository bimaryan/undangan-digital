"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { normalizeImageUrl, prepareImageForUpload } from "@/lib/imageUrl";
import { getCategoryEditorMeta } from "@/lib/editorCategoryMeta";
import {
  getRecommendedLayout,
  sanitizeFeatures,
  sanitizeLayoutId,
} from "@/lib/orderPresets";
import { confirmDialog, toastError, toastInfo, toastSuccess } from "@/lib/swal";
import type { CategoryId } from "@/themes/types";
import {
  type AdminUndangan,
  type EventLineupItem,
  type FeedbackMessage,
  type GalleryItem,
  type InvitationSummary,
  type Orang,
  type Rekening,
  type TimelineItem,
  type UploadedImageItem,
} from "../../_components/types";

type EditorContextValue = {
  slug: string;
  adminEmail?: string;
  editing: AdminUndangan | null;
  invitations: InvitationSummary[];
  invitationsLoaded: boolean;
  listFilter: "active" | "archived";
  pendingOrdersCount: number;
  isDirty: boolean;
  loading: boolean;
  pesan: FeedbackMessage | null;
  statusNotice: FeedbackMessage | null;
  uploading:
    | "cover"
    | "acara"
    | "pria"
    | "wanita"
    | "musik"
    | `gallery-${number}`
    | null;
  deletingMediaId: string | null;
  uploadedImages: UploadedImageItem[];
  localPreviews: {
    foto_cover: string | null;
    foto_acara: string | null;
    foto_mempelai_pria: string | null;
    foto_mempelai_wanita: string | null;
  };
  galleryPreviews: Record<number, string | null>;
  slugUnlocked: boolean;
  setSlugUnlocked: (value: boolean) => void;
  copiedHostLink: boolean;
  tokenUnsaved: boolean;
  currentSummary?: InvitationSummary;
  loggingOut: boolean;
  archiving: boolean;
  deleting: boolean;
  hostAccessPath: string;
  updateEditing: (patch: Partial<AdminUndangan>) => void;
  setPesan: (value: FeedbackMessage | null) => void;
  setStatusNotice: (value: FeedbackMessage | null) => void;
  setListFilter: (value: "active" | "archived") => void;
  save: () => Promise<void>;
  toggleArchive: (status: "active" | "archived") => Promise<void>;
  deleteInvitation: (confirmSlug: string) => Promise<void>;
  logout: () => Promise<void>;
  uploadImageFile: (
    file: File,
    field: "foto_cover" | "foto_acara" | "foto_mempelai_pria" | "foto_mempelai_wanita"
  ) => Promise<void>;
  uploadGalleryImage: (file: File, index: number) => Promise<void>;
  deleteUploadedImage: (item: UploadedImageItem) => Promise<void>;
  uploadMusik: (event: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  generateToken: () => void;
  copyHostLink: () => void;
  navigateToSection: (section: string) => void;
};

const EditorContext = createContext<EditorContextValue | null>(null);

export function useEditor(): EditorContextValue {
  const value = useContext(EditorContext);
  if (!value) throw new Error("useEditor harus dipakai di dalam EditorProvider.");
  return value;
}

function editorPath(slug: string, section: string) {
  return `/admin/editor/${encodeURIComponent(slug)}/${section}`;
}

export function EditorProvider({
  slug,
  adminEmail,
  children,
}: {
  slug: string;
  adminEmail?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [invitations, setInvitations] = useState<InvitationSummary[]>([]);
  const [invitationsLoaded, setInvitationsLoaded] = useState(false);
  const [listFilter, setListFilter] = useState<"active" | "archived">("active");
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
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
    foto_mempelai_pria: string | null;
    foto_mempelai_wanita: string | null;
  }>({
    foto_cover: null,
    foto_acara: null,
    foto_mempelai_pria: null,
    foto_mempelai_wanita: null,
  });
  const [galleryPreviews, setGalleryPreviews] = useState<Record<number, string | null>>({});
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState<FeedbackMessage | null>(null);
  const [statusNotice, setStatusNotice] = useState<FeedbackMessage | null>(null);
  const [uploading, setUploading] = useState<
    "cover" | "acara" | "pria" | "wanita" | "musik" | `gallery-${number}` | null
  >(null);
  const [deletingMediaId, setDeletingMediaId] = useState<string | null>(null);
  const [copiedHostLink, setCopiedHostLink] = useState(false);

  const isDirty = useMemo(() => {
    if (!editing || !savedSnapshot) return false;
    return JSON.stringify(editing) !== savedSnapshot;
  }, [editing, savedSnapshot]);

  const updateEditing = useCallback((patch: Partial<AdminUndangan>) => {
    setEditing((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const navigateToSection = useCallback(
    (section: string) => {
      router.push(editorPath(slug, section));
    },
    [router, slug]
  );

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
          if (list.length > 0 && !list.some((item) => item.slug === slug)) {
            const fallback =
              list.find((item) => (item.status || "active") !== "archived") || list[0];
            if (fallback) {
              setListFilter(fallback.status === "archived" ? "archived" : "active");
              router.replace(editorPath(fallback.slug, "identitas"));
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
  }, [router, slug]);

  useEffect(() => {
    let mounted = true;
    async function muat() {
      try {
        const res = await fetch(`/api/admin/u/${encodeURIComponent(slug)}`);
        if (!res.ok) {
          if (res.status === 404) {
            if (mounted) router.replace("/admin");
            return;
          }
          const errData = await res.json().catch(() => ({}));
          const errMsg = errData.detail || errData.error || "";
          if (mounted) {
            setPesan({
              text: errMsg
                ? `Gagal memuat database: ${errMsg}`
                : "Gagal memuat data dari database. Pastikan database aktif dan sesi valid.",
              tipe: "error",
            });
          }
          return;
        }
        const data = await res.json();
        const u = data.undangan;
        const dj = u.data_json || {};
        const parseJson = <T,>(value: unknown, fallback: T): T => {
          if (Array.isArray(value)) return value as T;
          if (typeof value === "string") {
            try {
              const parsed = JSON.parse(value);
              if (Array.isArray(parsed)) return parsed as T;
            } catch {}
          }
          return fallback;
        };
        const loadedOrangBerbahagia = parseJson<Orang[]>(u.orang_berbahagia, []);
        const resolvedKategori = (u.kategori || dj.kategori || "khitanan") as CategoryId;
        const resolvedFitur = sanitizeFeatures(dj.fitur, resolvedKategori);
        const resolvedLayoutId = sanitizeLayoutId(
          dj.layout_id,
          getRecommendedLayout(resolvedKategori, resolvedFitur)
        );
        const rawGallery = Array.isArray(dj.gallery) ? (dj.gallery as GalleryItem[]) : [];
        const resolvedGallery: GalleryItem[] = Array.from({ length: 8 }, (_, idx) => ({
          url: typeof rawGallery[idx]?.url === "string" ? rawGallery[idx].url : "",
          caption: typeof rawGallery[idx]?.caption === "string" ? rawGallery[idx].caption : "",
        }));
        const resolvedTimeline: TimelineItem[] = Array.isArray(dj.timeline)
          ? (dj.timeline as TimelineItem[]).map((item) => ({
              time: typeof item?.time === "string" ? item.time : "",
              title: typeof item?.title === "string" ? item.title : "",
              desc: typeof item?.desc === "string" ? item.desc : "",
            }))
          : [];
        const resolvedEventLineup: EventLineupItem[] = Array.isArray(dj.event_lineup)
          ? (dj.event_lineup as EventLineupItem[]).map((item) => ({
              nama: typeof item?.nama === "string" ? item.nama : "",
              peran: typeof item?.peran === "string" ? item.peran : "",
              sesi: typeof item?.sesi === "string" ? item.sesi : "",
            }))
          : [];
        const catMeta = getCategoryEditorMeta(resolvedKategori);
        const isKhitanan = resolvedKategori === "khitanan";
        const normalized: AdminUndangan = {
          ...u,
          status: u.status === "archived" ? "archived" : "active",
          archived_at: u.archived_at || null,
          kategori: resolvedKategori,
          tema_id: u.tema_id || dj.tema_id || "biru-lavender",
          fitur: resolvedFitur,
          layout_id: resolvedLayoutId,
          gallery: resolvedGallery,
          foto_mempelai_pria:
            typeof dj.foto_mempelai_pria === "string" ? dj.foto_mempelai_pria : "",
          foto_mempelai_wanita:
            typeof dj.foto_mempelai_wanita === "string" ? dj.foto_mempelai_wanita : "",
          akad_jam: typeof dj.akad_jam === "string" ? dj.akad_jam : "",
          akad_lokasi: typeof dj.akad_lokasi === "string" ? dj.akad_lokasi : "",
          resepsi_jam: typeof dj.resepsi_jam === "string" ? dj.resepsi_jam : "",
          resepsi_lokasi: typeof dj.resepsi_lokasi === "string" ? dj.resepsi_lokasi : "",
          timeline: resolvedTimeline,
          dresscode_note: typeof dj.dresscode_note === "string" ? dj.dresscode_note : "",
          dresscode_colors: Array.isArray(dj.dresscode_colors)
            ? dj.dresscode_colors.filter((c: unknown): c is string => typeof c === "string")
            : [],
          catatan_syukuran:
            typeof dj.catatan_syukuran === "string" ? dj.catatan_syukuran : "",
          kata_pembuka: typeof dj.kata_pembuka === "string" ? dj.kata_pembuka : "",
          event_access: typeof dj.event_access === "string" ? dj.event_access : "",
          event_cta_label: typeof dj.event_cta_label === "string" ? dj.event_cta_label : "",
          event_cta_url: typeof dj.event_cta_url === "string" ? dj.event_cta_url : "",
          event_contact_name:
            typeof dj.event_contact_name === "string" ? dj.event_contact_name : "",
          event_contact_wa: typeof dj.event_contact_wa === "string" ? dj.event_contact_wa : "",
          event_lineup: resolvedEventLineup,
          judul_sampul: dj.judul_sampul || catMeta.judulSampulDefault,
          tanggal_sampul:
            dj.tanggal_sampul || (isKhitanan ? "Rabu, 18 November 2026" : ""),
          label_acara: dj.label_acara || catMeta.labelAcaraDefault,
          tempat_singkat:
            dj.tempat_singkat || (isKhitanan ? "Rambatan Kulon, November 2026" : ""),
          hari_acara: dj.hari_acara || (isKhitanan ? "Rabu malam Kamis" : ""),
          tanggal_acara:
            dj.tanggal_acara || (isKhitanan ? "18 – 19 November 2026" : ""),
          jam_acara:
            dj.jam_acara ||
            (u.jam
              ? `Pkl. ${String(u.jam).slice(0, 5)} WIB s/d Selesai`
              : isKhitanan
                ? "Pkl. 08.00 Wib s/d Selesai"
                : ""),
          sekeluarga: dj.sekeluarga || catMeta.sekeluargaDefault,
          alamat_keluarga:
            dj.alamat_keluarga ||
            (isKhitanan
              ? "Desa Rambatan Kulon (Bangkir) Rt. 07 Rw. 01\nblok Kangkung Kec. Lohbener\nKab. Indramayu"
              : ""),
          footer_text: dj.footer_text || catMeta.footerDefault,
          turut_mengundang: parseJson<string[]>(u.turut_mengundang, []),
          orang_berbahagia:
            loadedOrangBerbahagia.length > 0
              ? loadedOrangBerbahagia
              : isKhitanan
                ? [
                    {
                      nama: "Bpk. KASTAM",
                      keterangan: "Bin Bpk. Rekiwan, Alm. - Ibu Minah, Almh.\n(Telukagung)",
                    },
                    {
                      nama: "Ibu SARINIH",
                      keterangan:
                        "Binti Bpk. Kartam, Alm. - Ibu Sari, Almh.\n(Rambatan Kulon-Bangkir)",
                    },
                  ]
                : [],
          rekening: parseJson<Rekening[]>(u.rekening, []),
          musik_url: dj.musik_url || "",
          musik_judul: dj.musik_judul || "",
          musik_start: dj.musik_start || "",
          musik_end: dj.musik_end || "",
          musik_disabled: dj.musik_disabled === true,
          akses_token: u.akses_token || "",
        };
        if (!mounted) return;
        setEditing(normalized);
        setSavedSnapshot(JSON.stringify(normalized));
        setSavedToken(normalized.akses_token || "");
        setListFilter(normalized.status === "archived" ? "archived" : "active");
        setUploadedImages(Array.isArray(data.uploadedImages) ? data.uploadedImages : []);
        if (data.musicRecovered) {
          const text =
            "File musik sebelumnya ditemukan kembali. Klik Simpan Perubahan agar tersambung permanen ke undangan.";
          setPesan({ text, tipe: "success" });
          void toastInfo("Musik ditemukan kembali", text);
        }
      } catch (err) {
        if (mounted) {
          const text = "Terjadi kesalahan saat memuat data: " + String(err);
          setPesan({ text, tipe: "error" });
          void toastError("Gagal memuat data", text);
        }
      }
    }
    if (slug) void muat();
    return () => {
      mounted = false;
    };
  }, [router, slug]);

  const save = useCallback(async () => {
    if (!editing) return;
    setLoading(true);
    setPesan(null);
    const payload: AdminUndangan = {
      ...editing,
      foto_cover: normalizeImageUrl(editing.foto_cover).src || "",
      foto_acara: normalizeImageUrl(editing.foto_acara).src || "",
      foto_mempelai_pria: normalizeImageUrl(editing.foto_mempelai_pria || "").src || "",
      foto_mempelai_wanita: normalizeImageUrl(editing.foto_mempelai_wanita || "").src || "",
      gallery: (editing.gallery || []).map((item) => ({
        url: normalizeImageUrl(item.url || "").src || "",
        caption: (item.caption || "").trim(),
      })),
    };
    try {
      const res = await fetch(`/api/admin/u/${encodeURIComponent(slug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        const updated = data.undangan?.slug ? { ...payload, slug: data.undangan.slug } : payload;
        setEditing(updated);
        setSavedSnapshot(JSON.stringify(updated));
        setSavedToken(updated.akses_token || "");
        setSlugUnlocked(false);
        setInvitations((prev) =>
          prev.map((inv) =>
            inv.slug === slug
              ? {
                  ...inv,
                  slug: updated.slug,
                  nama_anak: updated.nama_anak,
                  nama_orang_tua: updated.nama_orang_tua,
                  tanggal: updated.tanggal,
                  kategori: updated.kategori,
                  tema_id: updated.tema_id,
                }
              : inv
          )
        );
        const okText = "Perubahan berhasil disimpan dan langsung aktif pada halaman undangan.";
        setPesan({ text: okText, tipe: "success" });
        void toastSuccess("Perubahan tersimpan", okText);
        if (data.undangan?.slug && data.undangan.slug !== slug) {
          router.replace(editorPath(data.undangan.slug, "identitas"));
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        const errText = "Gagal menyimpan perubahan: " + (errData.error || res.statusText);
        setPesan({ text: errText, tipe: "error" });
        void toastError("Gagal menyimpan", errData.error || res.statusText);
      }
    } catch (err) {
      const errText = "Terjadi kesalahan saat menyimpan: " + String(err);
      setPesan({ text: errText, tipe: "error" });
      void toastError("Gagal menyimpan", String(err));
    } finally {
      setLoading(false);
    }
  }, [editing, router, slug]);

  const toggleArchive = useCallback(
    async (nextStatus: "active" | "archived") => {
      if (!editing) return;
      setArchiving(true);
      setPesan(null);
      setStatusNotice(null);
      try {
        const targetSlug = editing.slug || slug;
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
          void toastError("Gagal mengubah status", msg.text);
          return;
        }
        const archivedAt = data.undangan?.archived_at || null;
        const updated: AdminUndangan = { ...editing, status: nextStatus, archived_at: archivedAt };
        setEditing(updated);
        setSavedSnapshot(JSON.stringify(updated));
        setListFilter(nextStatus);
        setInvitations((prev) =>
          prev.map((inv) =>
            inv.slug === editing.slug ? { ...inv, status: nextStatus, archived_at: archivedAt } : inv
          )
        );
        const okMsg: FeedbackMessage = {
          text:
            nextStatus === "archived"
              ? `Undangan "${editing.nama_anak}" berhasil diarsipkan.`
              : `Undangan "${editing.nama_anak}" diaktifkan kembali.`,
          tipe: "success",
        };
        setPesan(okMsg);
        setStatusNotice(okMsg);
        void toastSuccess(
          nextStatus === "archived" ? "Undangan diarsipkan" : "Undangan diaktifkan",
          okMsg.text
        );
      } catch (err) {
        const errMsg: FeedbackMessage = {
          text: "Terjadi kesalahan saat mengubah status undangan: " + String(err),
          tipe: "error",
        };
        setPesan(errMsg);
        setStatusNotice(errMsg);
        void toastError("Gagal mengubah status", String(err));
      } finally {
        setArchiving(false);
      }
    },
    [editing, slug]
  );

  const deleteInvitation = useCallback(
    async (confirmSlug: string) => {
      if (!editing) return;
      setDeleting(true);
      setPesan(null);
      try {
        const res = await fetch(`/api/admin/u/${encodeURIComponent(slug)}?scope=undangan`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmSlug }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Gagal menghapus undangan.");
        const deletedName = editing.nama_anak;
        const remaining = invitations.filter((inv) => inv.slug !== editing.slug);
        setInvitations(remaining);
        if (remaining.length > 0) {
          const nextInv =
            remaining.find((inv) => (inv.status || "active") !== "archived") || remaining[0];
          setListFilter(nextInv.status === "archived" ? "archived" : "active");
          router.replace(editorPath(nextInv.slug, "identitas"));
        } else {
          setEditing(null);
          router.replace("/admin/pesanan");
        }
        const delText = `Undangan "${deletedName}" beserta tamu, RSVP, dan medianya telah dihapus permanen.`;
        setPesan({ text: delText, tipe: "success" });
        void toastSuccess("Undangan dihapus", delText);
      } finally {
        setDeleting(false);
      }
    },
    [editing, invitations, router, slug]
  );

  const logout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }, [router]);

  const uploadImageFile = useCallback(
    async (
      rawFile: File,
      field: "foto_cover" | "foto_acara" | "foto_mempelai_pria" | "foto_mempelai_wanita"
    ) => {
      if (!editing) return;
      const previewBlobUrl = URL.createObjectURL(rawFile);
      setLocalPreviews((prev) => {
        if (prev[field]) URL.revokeObjectURL(prev[field]!);
        return { ...prev, [field]: previewBlobUrl };
      });
      setUploading(
        field === "foto_cover"
          ? "cover"
          : field === "foto_acara"
            ? "acara"
            : field === "foto_mempelai_pria"
              ? "pria"
              : "wanita"
      );
      try {
        const { file: readyFile, optimized } = await prepareImageForUpload(rawFile);
        const formData = new FormData();
        formData.append("file", readyFile);
        formData.append("slug", slug);
        formData.append(
          "field",
          field === "foto_cover" || field === "foto_acara" ? field : "gallery"
        );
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
              ].slice(0, 24)
            );
          }
          const imgMsg = optimized
            ? "Foto dioptimalkan dan berhasil diunggah ke database."
            : "Foto berhasil diunggah ke database.";
          setPesan({ text: imgMsg, tipe: "success" });
          void toastSuccess("Foto diunggah", imgMsg);
        } else {
          const errText = data.error || "Gagal mengunggah foto.";
          setPesan({ text: errText, tipe: "error" });
          void toastError("Gagal mengunggah foto", errText);
        }
      } catch (error) {
        const errText = `Terjadi kesalahan saat mengunggah foto: ${String(error)}`;
        setPesan({ text: errText, tipe: "error" });
        void toastError("Gagal mengunggah foto", String(error));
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
    },
    [editing, slug, updateEditing]
  );

  const uploadGalleryImage = useCallback(
    async (rawFile: File, index: number) => {
      if (!editing) return;
      const previewBlobUrl = URL.createObjectURL(rawFile);
      setGalleryPreviews((prev) => {
        if (prev[index]) URL.revokeObjectURL(prev[index]!);
        return { ...prev, [index]: previewBlobUrl };
      });
      setUploading(`gallery-${index}`);
      try {
        const { file: readyFile, optimized } = await prepareImageForUpload(rawFile);
        const formData = new FormData();
        formData.append("file", readyFile);
        formData.append("slug", slug);
        formData.append("field", "gallery");
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.url) {
          setEditing((prev) => {
            if (!prev) return prev;
            const current = Array.from({ length: 8 }, (_, i) => ({
              url: prev.gallery?.[i]?.url || "",
              caption: prev.gallery?.[i]?.caption || "",
            }));
            current[index] = { ...current[index], url: data.url };
            return { ...prev, gallery: current };
          });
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
              ].slice(0, 24)
            );
          }
          const imgMsg = optimized
            ? `Foto Galeri #${index + 1} dioptimalkan dan berhasil diunggah. Klik Simpan Perubahan agar tampil.`
            : `Foto Galeri #${index + 1} berhasil diunggah. Klik Simpan Perubahan agar tampil.`;
          setPesan({ text: imgMsg, tipe: "success" });
          void toastSuccess("Foto galeri diunggah", imgMsg);
        } else {
          const errText = data.error || "Gagal mengunggah foto galeri.";
          setPesan({ text: errText, tipe: "error" });
          void toastError("Gagal mengunggah foto", errText);
        }
      } catch (error) {
        const errText = `Terjadi kesalahan saat mengunggah foto galeri: ${String(error)}`;
        setPesan({ text: errText, tipe: "error" });
        void toastError("Gagal mengunggah foto", String(error));
      } finally {
        setUploading(null);
        setGalleryPreviews((prev) => {
          if (prev[index] === previewBlobUrl) {
            URL.revokeObjectURL(previewBlobUrl);
            return { ...prev, [index]: null };
          }
          return prev;
        });
      }
    },
    [editing, slug]
  );

  const deleteUploadedImage = useCallback(
    async (item: UploadedImageItem) => {
      if (!editing || deletingMediaId) return;
      const targetUrl = `/api/media/${item.id}`;
      const usedIn: string[] = [];
      if (normalizeImageUrl(editing.foto_cover || "").src === targetUrl) usedIn.push("Foto Cover");
      if (normalizeImageUrl(editing.foto_acara || "").src === targetUrl) usedIn.push("Foto Profil Acara");
      if (normalizeImageUrl(editing.foto_mempelai_pria || "").src === targetUrl)
        usedIn.push("Foto Mempelai Pria");
      if (normalizeImageUrl(editing.foto_mempelai_wanita || "").src === targetUrl)
        usedIn.push("Foto Mempelai Wanita");
      (editing.gallery || []).forEach((g, idx) => {
        if (normalizeImageUrl(g.url || "").src === targetUrl) {
          usedIn.push(`Foto Galeri #${idx + 1}`);
        }
      });

      const confirmed = await confirmDialog({
        title: "Hapus foto dari database?",
        text:
          usedIn.length > 0
            ? `Foto "${item.filename}" sedang dipakai di ${usedIn.join(", ")}. Jika dihapus, foto akan dihapus permanen dari database dan dikosongkan dari slot tersebut.`
            : `Foto "${item.filename}" akan dihapus permanen dari database agar tidak menumpuk.`,
        confirmText: "Ya, Hapus Foto",
        cancelText: "Batal",
        danger: true,
      });
      if (!confirmed) return;

      const stripUrl = (inv: AdminUndangan): AdminUndangan => ({
        ...inv,
        foto_cover: normalizeImageUrl(inv.foto_cover || "").src === targetUrl ? "" : inv.foto_cover,
        foto_acara: normalizeImageUrl(inv.foto_acara || "").src === targetUrl ? "" : inv.foto_acara,
        foto_mempelai_pria:
          normalizeImageUrl(inv.foto_mempelai_pria || "").src === targetUrl
            ? ""
            : inv.foto_mempelai_pria,
        foto_mempelai_wanita:
          normalizeImageUrl(inv.foto_mempelai_wanita || "").src === targetUrl
            ? ""
            : inv.foto_mempelai_wanita,
        gallery: (inv.gallery || []).map((g) =>
          normalizeImageUrl(g.url || "").src === targetUrl ? { ...g, url: "" } : g
        ),
      });

      setDeletingMediaId(item.id);
      try {
        const res = await fetch(
          `/api/media/${encodeURIComponent(item.id)}?slug=${encodeURIComponent(slug)}`,
          { method: "DELETE" }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const errText = data.error || "Gagal menghapus foto dari database.";
          setPesan({ text: errText, tipe: "error" });
          void toastError("Gagal menghapus foto", errText);
          return;
        }

        if (Array.isArray(data.uploadedImages)) {
          setUploadedImages(data.uploadedImages);
        } else {
          setUploadedImages((prev) => prev.filter((img) => img.id !== item.id));
        }

        setEditing((prev) => (prev ? stripUrl(prev) : prev));
        setSavedSnapshot((prev) => {
          if (!prev) return prev;
          try {
            const parsed = JSON.parse(prev) as AdminUndangan;
            return JSON.stringify(stripUrl(parsed));
          } catch {
            return prev;
          }
        });

        const okMsg = `Foto "${item.filename}" berhasil dihapus dari database.`;
        setPesan({ text: okMsg, tipe: "success" });
        void toastSuccess("Foto dihapus", okMsg);
      } catch (error) {
        const errText = `Terjadi kesalahan saat menghapus foto: ${String(error)}`;
        setPesan({ text: errText, tipe: "error" });
        void toastError("Gagal menghapus foto", String(error));
      } finally {
        setDeletingMediaId(null);
      }
    },
    [deletingMediaId, editing, slug]
  );

  const uploadMusik = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file || !editing) return;
      setUploading("musik");
      const formData = new FormData();
      formData.append("file", file);
      formData.append("slug", slug);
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
          const okMsg = "Musik berhasil diunggah. Klik Simpan Perubahan agar aktif.";
          setPesan({ text: okMsg, tipe: "success" });
          void toastSuccess("Musik diunggah", okMsg);
        } else {
          const errMsg = data.error || "Gagal mengunggah musik.";
          setPesan({ text: errMsg, tipe: "error" });
          void toastError("Gagal mengunggah musik", errMsg);
        }
      } catch {
        const errMsg = "Terjadi kesalahan saat mengunggah musik.";
        setPesan({ text: errMsg, tipe: "error" });
        void toastError("Gagal mengunggah musik", errMsg);
      } finally {
        setUploading(null);
        event.target.value = "";
      }
    },
    [editing, slug, updateEditing]
  );

  const generateToken = useCallback(() => {
    if (!editing) return;
    const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
    const bytes = new Uint32Array(10);
    crypto.getRandomValues(bytes);
    const token = Array.from(bytes, (value) => alphabet[value % alphabet.length]).join("");
    updateEditing({ akses_token: token });
    const tokenMsg = "Token baru dibuat. Klik Simpan Perubahan untuk menerapkannya.";
    setPesan({ text: tokenMsg, tipe: "success" });
    void toastInfo("Token baru dibuat", tokenMsg);
  }, [editing, updateEditing]);

  const copyHostLink = useCallback(() => {
    if (!editing) return;
    const token = editing.akses_token?.trim();
    if (!token) {
      setPesan({ tipe: "error", text: "Isi atau buat token terlebih dahulu." });
      void toastError("Token belum diisi", "Isi atau buat token terlebih dahulu.");
      return;
    }
    const hostUrl = `${window.location.origin}/kelola/${editing.slug}/masuk#token=${token}`;
    void navigator.clipboard.writeText(hostUrl);
    setCopiedHostLink(true);
    setTimeout(() => setCopiedHostLink(false), 2000);
    setPesan({ tipe: "success", text: `Tautan Tuan Rumah disalin: ${hostUrl}` });
    void toastSuccess("Tautan Tuan Rumah disalin");
  }, [editing]);

  const hostAccessPath = editing?.akses_token
    ? `/kelola/${editing.slug}/masuk#token=${editing.akses_token}`
    : `/kelola/${editing?.slug || slug}/akses`;
  const tokenUnsaved = Boolean(editing && (editing.akses_token || "") !== savedToken);
  const currentSummary = useMemo(
    () => invitations.find((inv) => inv.slug === (editing?.slug || slug)),
    [editing?.slug, invitations, slug]
  );

  const value: EditorContextValue = {
    slug,
    adminEmail,
    editing,
    invitations,
    invitationsLoaded,
    listFilter,
    pendingOrdersCount,
    isDirty,
    loading,
    pesan,
    statusNotice,
    uploading,
    deletingMediaId,
    uploadedImages,
    localPreviews,
    galleryPreviews,
    slugUnlocked,
    setSlugUnlocked,
    copiedHostLink,
    tokenUnsaved,
    currentSummary,
    loggingOut,
    archiving,
    deleting,
    hostAccessPath,
    updateEditing,
    setPesan,
    setStatusNotice,
    setListFilter,
    save,
    toggleArchive,
    deleteInvitation,
    logout,
    uploadImageFile,
    uploadGalleryImage,
    deleteUploadedImage,
    uploadMusik,
    generateToken,
    copyHostLink,
    navigateToSection,
  };

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}
