"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconCheck,
  IconCheckCircle,
  IconClock,
  IconCopy,
  IconEdit,
  IconExternalLink,
  IconRefresh,
  IconReceipt,
  IconSearch,
  IconSparkles,
  IconTrash,
  IconWhatsApp,
  IconXCircle,
} from "@/components/icons";
import { getCategoryById } from "@/lib/catalog";
import { getCategoryLayoutLabel, getFeatureLabel } from "@/lib/orderPresets";
import {
  buildIntakePath,
  normalizeIntakeStatus,
  type IntakeStatus,
  type OrderIntakeData,
} from "@/lib/orderIntake";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";
import type { CategoryId } from "@/themes/types";
import type { PaymentStatus } from "@/lib/finance";
import AdminLoading from "../_components/AdminLoading";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import OrderIntakeViewerModal from "./OrderIntakeViewerModal";
import styles from "./pesanan.module.css";

type OrderItem = {
  id: number;
  kode_pesanan: string;
  kategori: CategoryId;
  tema_id: string;
  nama_tema: string;
  nama_pemesan: string;
  whatsapp: string;
  judul_acara: string | null;
  tanggal_acara: string | null;
  catatan: string | null;
  fitur?: string[];
  layout_id?: string | null;
  status: "pending" | "confirmed" | "cancelled";
  undangan_id: number | null;
  confirmed_at: string | null;
  created_at: string;
  undangan_slug?: string | null;
  undangan_akses_token?: string | null;
  undangan_nama_anak?: string | null;
  undangan_status?: "active" | "archived" | null;
  nominal?: number | null;
  harga_awal?: number | null;
  voucher_kode?: string | null;
  diskon_persen?: number | null;
  diskon_nominal?: number | null;
  metode_bayar?: string | null;
  status_bayar?: string | null;
  intake_token?: string | null;
  intake_status?: IntakeStatus;
  intake_data?: OrderIntakeData | null;
  intake_updated_at?: string | null;
  intake_seen_at?: string | null;
};

function hasUnreadIntakeUpdate(order: OrderItem): boolean {
  if (order.status === "cancelled") return false;
  if (order.intake_status !== "submitted" || !order.intake_updated_at) return false;
  if (!order.intake_seen_at) return true;
  return new Date(order.intake_updated_at).getTime() > new Date(order.intake_seen_at).getTime();
}

function slugifySuggestion(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
}

function generateClientToken(): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = new Uint32Array(10);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (v) => alphabet[v % alphabet.length]).join("");
}

function normalizeWaPhone(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function payStatusLabel(status?: string | null): string {
  if (status === "partial") return "DP / Sebagian";
  if (status === "unpaid") return "Belum Lunas";
  return "Lunas";
}

function formatRupiahCompact(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export default function PesananClient({ adminEmail }: { adminEmail?: string }) {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<
    "all" | "pending" | "confirmed" | "cancelled"
  >("all");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Confirm modal state
  const [confirmingOrder, setConfirmingOrder] = useState<OrderItem | null>(
    null,
  );
  const [customSlug, setCustomSlug] = useState("");
  const [customToken, setCustomToken] = useState("");
  const [submittingConfirm, setSubmittingConfirm] = useState(false);

  // Payment verification modal state
  const [payingOrder, setPayingOrder] = useState<OrderItem | null>(null);
  const [payNominal, setPayNominal] = useState("");
  const [payMetode, setPayMetode] = useState("QRIS");
  const [payStatus, setPayStatus] = useState<PaymentStatus>("paid");
  const [submittingPay, setSubmittingPay] = useState(false);

  // Order intake reference viewer modal state
  const [viewingIntakeOrder, setViewingIntakeOrder] = useState<OrderItem | null>(null);
  const [copiedIntakeId, setCopiedIntakeId] = useState<number | null>(null);
  const [justVerifiedOrder, setJustVerifiedOrder] = useState<OrderItem | null>(null);

  const markIntakeSeenInBg = (order: OrderItem) => {
    if (!hasUnreadIntakeUpdate(order)) return;
    const nowIso = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, intake_seen_at: nowIso } : o))
    );
    void fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "mark_intake_seen",
        orderId: order.id,
        kodePesanan: order.kode_pesanan,
      }),
    }).then(() => {
      window.dispatchEvent(new Event("inovainvite:notifications-refresh"));
    });
  };

  const openIntakeViewer = (order: OrderItem) => {
    setViewingIntakeOrder(order);
    markIntakeSeenInBg(order);
  };

  const loadOrders = async () => {
    try {
      const res = await fetch("/api/admin/orders");
      if (res.status === 401) {
        router.replace("/login?next=/admin/pesanan");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal memuat daftar pesanan.",
        });
        return;
      }
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch {
      setNotice({ type: "error", text: "Tidak dapat terhubung ke server." });
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
    router.refresh();
  };

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/orders")
      .then(async (res) => {
        if (!mounted) return;
        if (res.status === 401) {
          router.replace("/login?next=/admin/pesanan");
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          const loaded = Array.isArray(data.orders) ? (data.orders as OrderItem[]) : [];
          setOrders(loaded);

          // Deep-link dari lonceng notifikasi (?intake=INV-... atau ?kode=INV-...)
          if (typeof window !== "undefined") {
            const sp = new URLSearchParams(window.location.search);
            const intakeKode = sp.get("intake")?.trim();
            const searchKode = sp.get("kode")?.trim();
            if (intakeKode) {
              const target = loaded.find((o) => o.kode_pesanan === intakeKode);
              if (target) {
                setViewingIntakeOrder(target);
                if (hasUnreadIntakeUpdate(target)) {
                  const nowIso = new Date().toISOString();
                  setOrders((prev) =>
                    prev.map((o) => (o.id === target.id ? { ...o, intake_seen_at: nowIso } : o))
                  );
                  void fetch("/api/admin/notifications", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      action: "mark_intake_seen",
                      orderId: target.id,
                      kodePesanan: target.kode_pesanan,
                    }),
                  }).then(() => {
                    window.dispatchEvent(new Event("inovainvite:notifications-refresh"));
                  });
                }
              }
            } else if (searchKode) {
              setSearch(searchKode);
            }
          }
        } else {
          setNotice({
            type: "error",
            text: data.error || "Gagal memuat pesanan.",
          });
        }
      })
      .catch(() => {
        if (mounted)
          setNotice({ type: "error", text: "Gagal terhubung ke server." });
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  const counts = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      confirmed: orders.filter((o) => o.status === "confirmed").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
    }),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false;
      if (!q) return true;
      return (
        order.kode_pesanan.toLowerCase().includes(q) ||
        order.nama_pemesan.toLowerCase().includes(q) ||
        order.nama_tema.toLowerCase().includes(q) ||
        order.whatsapp.toLowerCase().includes(q) ||
        (order.judul_acara || "").toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

  const openConfirmModal = (order: OrderItem) => {
    setConfirmingOrder(order);
    const suggestedSlug = slugifySuggestion(
      `${order.kategori}-${order.judul_acara || order.nama_pemesan}`,
    );
    setCustomSlug(suggestedSlug || `${order.kategori}-${order.id}`);
    setCustomToken(generateClientToken());
  };

  const openPayModal = (order: OrderItem) => {
    setPayingOrder(order);
    setPayNominal(order.nominal ? String(order.nominal) : "");
    setPayMetode(order.metode_bayar || "QRIS");
    setPayStatus(
      order.status_bayar === "partial" || order.status_bayar === "unpaid"
        ? order.status_bayar
        : "paid",
    );
  };

  const handleSavePayment = async () => {
    if (!payingOrder) return;
    const parsed = Number(payNominal.replace(/[^0-9]/g, ""));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      void toastError("Nominal tidak valid", "Masukkan nominal pembayaran yang benar.");
      return;
    }
    setSubmittingPay(true);
    try {
      const res = await fetch("/api/admin/finance/order-nominal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: payingOrder.id,
          nominal: parsed,
          metode_bayar: payMetode,
          status_bayar: payStatus,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        void toastError("Gagal menyimpan", data.error || "Terjadi kesalahan.");
        return;
      }
      const verifiedSnapshot: OrderItem = {
        ...payingOrder,
        nominal: parsed,
        metode_bayar: payMetode,
        status_bayar: payStatus,
      };
      setPayingOrder(null);
      if (payStatus === "paid" || payStatus === "partial") {
        setJustVerifiedOrder(verifiedSnapshot);
      }
      void toastSuccess(
        "Pembayaran diverifikasi",
        `Pesanan ${payingOrder.kode_pesanan} diperbarui. Anda bisa langsung kirim link form data ke WA pembeli.`
      );
      await loadOrders();
    } catch {
      void toastError("Gagal menyimpan", "Koneksi ke server bermasalah.");
    } finally {
      setSubmittingPay(false);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!confirmingOrder) return;
    setSubmittingConfirm(true);
    setNotice(null);

    try {
      const res = await fetch(
        `/api/admin/orders/${confirmingOrder.id}/confirm`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: customSlug.trim() || undefined,
            akses_token: customToken.trim() || undefined,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || "Gagal mengonfirmasi pesanan.";
        setNotice({ type: "error", text: msg });
        void toastError("Gagal mengonfirmasi", msg);
        return;
      }

      setConfirmingOrder(null);
      const waMsg =
        typeof data.wa?.message === "string" && data.wa?.queued ? ` ${data.wa.message}` : "";
      const okMsg = `Pesanan ${confirmingOrder.kode_pesanan} dikonfirmasi! Undangan /u/${data.undangan.slug} dan token tuan rumah berhasil dibuat.${waMsg}`;
      setNotice({ type: "success", text: okMsg });
      void toastSuccess("Pesanan dikonfirmasi", okMsg);
      await loadOrders();
    } catch {
      const msg = "Terjadi kesalahan saat mengonfirmasi pesanan.";
      setNotice({ type: "error", text: msg });
      void toastError("Gagal mengonfirmasi", msg);
    } finally {
      setSubmittingConfirm(false);
    }
  };

  const handleStatusChange = async (
    order: OrderItem,
    nextStatus: "pending" | "cancelled",
  ) => {
    if (nextStatus === "cancelled") {
      const ok = await confirmDialog({
        title: `Batalkan pesanan ${order.kode_pesanan}?`,
        text: `Pesanan atas nama ${order.nama_pemesan} akan ditandai dibatalkan.`,
        confirmText: "Ya, Batalkan",
        danger: true,
      });
      if (!ok) return;
    }

    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadOrders();
      const msg =
        nextStatus === "cancelled"
          ? `Pesanan ${order.kode_pesanan} ditandai dibatalkan.`
          : `Pesanan ${order.kode_pesanan} dikembalikan ke status menunggu.`;
      setNotice({ type: "success", text: msg });
      void toastSuccess(
        nextStatus === "cancelled"
          ? "Pesanan dibatalkan"
          : "Pesanan dipulihkan",
        msg,
      );
    } else {
      void toastError("Gagal mengubah status pesanan");
    }
  };

  const handleDeleteOrder = async (order: OrderItem) => {
    const ok = await confirmDialog({
      title: `Hapus pesanan ${order.kode_pesanan}?`,
      text: "Data pesanan ini akan dihapus permanen dari database.",
      confirmText: "Ya, Hapus",
      danger: true,
    });
    if (!ok) return;
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadOrders();
      const msg = `Pesanan ${order.kode_pesanan} telah dihapus.`;
      setNotice({ type: "success", text: msg });
      void toastSuccess("Pesanan dihapus", msg);
    } else {
      void toastError("Gagal menghapus pesanan");
    }
  };

  const copyHostLink = (order: OrderItem) => {
    if (!order.undangan_slug || !order.undangan_akses_token) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/kelola/${order.undangan_slug}/masuk#token=${order.undangan_akses_token}`;
    navigator.clipboard.writeText(url);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2200);
    setNotice({
      type: "success",
      text: `Tautan Panel Tuan Rumah disalin: ${url}`,
    });
    void toastSuccess("Tautan Panel Tuan Rumah disalin");
  };

  const copyIntakeFormLink = (order: OrderItem) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}${buildIntakePath(order.kode_pesanan, order.intake_token)}`;
    navigator.clipboard.writeText(url);
    setCopiedIntakeId(order.id);
    setTimeout(() => setCopiedIntakeId(null), 2200);
    setNotice({
      type: "success",
      text: `Tautan Formulir Data Pembeli disalin: ${url}`,
    });
    void toastSuccess("Link Formulir Data disalin");
  };

  const sendIntakeFormLinkWa = (order: OrderItem) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}${buildIntakePath(order.kode_pesanan, order.intake_token)}`;
    const phone = normalizeWaPhone(order.whatsapp);
    const hasVerifiedPayment =
      Boolean(order.metode_bayar?.trim()) &&
      (order.status_bayar === "paid" || order.status_bayar === "partial");
    const payLine = hasVerifiedPayment
      ? `Pembayaran pesanan *${order.kode_pesanan}*${
          order.nominal ? ` (${formatRupiahCompact(order.nominal)})` : ""
        } telah kami terima dan verifikasi (${payStatusLabel(order.status_bayar)}). ✓\n\n`
      : `Terima kasih telah memesan undangan digital *${order.nama_tema}* (${order.kode_pesanan}).\n\n`;
    const msg =
      `Halo Bapak/Ibu *${order.nama_pemesan}*,\n\n` +
      payLine +
      `Sebagai langkah selanjutnya untuk pengerjaan tema *${order.nama_tema}*, silakan lengkapi data acara, foto, dan bahan undangan melalui formulir khusus pesanan Anda di tautan berikut:\n\n` +
      `📝 ${url}\n\n` +
      `Formulir sudah otomatis disesuaikan dengan fitur yang Anda pilih dan bisa disimpan sebagai draf kapan saja. Setelah data dikirim, tim kami akan mengecek ejaan & kelengkapannya terlebih dahulu sebelum menerbitkan undangan Anda. Terima kasih!`;

    window.open(
      `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const sendLinksToCustomerWa = (order: OrderItem) => {
    if (!order.undangan_slug || !order.undangan_akses_token) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const publicUrl = `${origin}/u/${order.undangan_slug}`;
    const hostUrl = `${origin}/kelola/${order.undangan_slug}/masuk#token=${order.undangan_akses_token}`;
    const phone = normalizeWaPhone(order.whatsapp);
    const msg =
      `Halo Bapak/Ibu *${order.nama_pemesan}*,\n\n` +
      `Pesanan undangan digital Anda (*${order.kode_pesanan}* — Tema *${order.nama_tema}*) telah kami konfirmasi dan aktif.\n\n` +
      `🔗 *Tautan Undangan Publik:*\n${publicUrl}\n\n` +
      `🔐 *Tautan Panel Khusus Tuan Rumah (Kelola Tamu & RSVP):*\n${hostUrl}\n\n` +
      `Silakan buka tautan Panel Tuan Rumah di atas untuk menambahkan daftar tamu, menyalin pesan WhatsApp otomatis, dan memantau konfirmasi kehadiran. Terima kasih telah mempercayakan momen bahagia Anda kepada InovaInvite.`;

    window.open(
      `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const resendTokenViaBot = async (order: OrderItem) => {
    if (!order.undangan_slug || !order.undangan_akses_token) return;
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resendToken: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal mengirim token via bot.");
      const msg = data.wa?.message || "Token dimasukkan ke antrean bot WhatsApp.";
      setNotice({ type: "success", text: msg });
      void toastSuccess("Token via bot", msg);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal mengirim token via bot.";
      setNotice({ type: "error", text: msg });
      void toastError("Gagal mengirim token", msg);
    }
  };

  return (
    <main className={styles.page}>
      <AdminShell
        eyebrow="Manajemen Pesanan"
        title="Pesanan Masuk & Konfirmasi"
        subtitle="Tinjau pesanan baru, aktifkan undangan, lalu kirim tautan ke pemesan"
        status={
          <span className={`${shellStyles.pill} ${shellStyles.pillWarning}`}>
            {counts.pending} menunggu konfirmasi
          </span>
        }
        actions={
          <button
            type="button"
            onClick={loadOrders}
            className={shellStyles.btn}
          >
            <IconRefresh size={14} />
            <span>Segarkan</span>
          </button>
        }
        email={adminEmail}
        pendingOrdersCount={counts.pending}
        onLogout={logout}
      >
        <div className={styles.container}>
          {/* STATS */}
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarAmber}`} />
              <span className={styles.statLabel}>Menunggu Konfirmasi</span>
              <div className={`${styles.statVal} ${styles.statValAmber}`}>
                {counts.pending}
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarSage}`} />
              <span className={styles.statLabel}>Terkonfirmasi</span>
              <div className={`${styles.statVal} ${styles.statValSage}`}>
                {counts.confirmed}
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarRose}`} />
              <span className={styles.statLabel}>Dibatalkan</span>
              <div className={`${styles.statVal} ${styles.statValRose}`}>
                {counts.cancelled}
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarNavy}`} />
              <span className={styles.statLabel}>Total Pesanan</span>
              <div className={styles.statVal}>{counts.total}</div>
            </div>
          </div>

          {justVerifiedOrder ? (
            <div role="status" className={`${styles.alert} ${styles.alertSuccess}`}>
              <span>
                ✓ Pembayaran <strong>{justVerifiedOrder.kode_pesanan}</strong> (
                {justVerifiedOrder.nama_pemesan}) berhasil diverifikasi. Lanjutkan kirim tautan
                formulir kelengkapan data ke WhatsApp pembeli:
              </span>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => sendIntakeFormLinkWa(justVerifiedOrder)}
                  className={styles.btnSage}
                  style={{ height: 32, padding: "0 12px" }}
                >
                  <IconWhatsApp size={14} />
                  <span>Kirim Link Form ke WA Pembeli →</span>
                </button>
                <button
                  type="button"
                  onClick={() => setJustVerifiedOrder(null)}
                  className={styles.alertClose}
                  aria-label="Tutup shortcut"
                >
                  ✕
                </button>
              </div>
            </div>
          ) : null}

          {notice ? (
            <div
              role="status"
              className={`${styles.alert} ${
                notice.type === "success"
                  ? styles.alertSuccess
                  : styles.alertError
              }`}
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

          <div className={styles.mainCard}>
            <div className={styles.toolbar}>
              <div className={styles.filterGroup}>
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={`${styles.filterPill} ${filter === "all" ? styles.filterPillActive : ""}`}
                >
                  Semua ({counts.total})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("pending")}
                  className={`${styles.filterPill} ${
                    filter === "pending" ? styles.filterPillActive : ""
                  }`}
                >
                  Menunggu ({counts.pending})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("confirmed")}
                  className={`${styles.filterPill} ${
                    filter === "confirmed" ? styles.filterPillActive : ""
                  }`}
                >
                  Terkonfirmasi ({counts.confirmed})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("cancelled")}
                  className={`${styles.filterPill} ${
                    filter === "cancelled" ? styles.filterPillActive : ""
                  }`}
                >
                  Dibatalkan ({counts.cancelled})
                </button>
              </div>

              <div className={styles.searchWrap}>
                <span className={styles.searchIcon}>
                  <IconSearch size={15} />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari kode, nama, WA, tema..."
                  aria-label="Cari pesanan"
                  className={`${styles.input} ${styles.searchInput}`}
                />
              </div>
            </div>

            {loading ? (
              <AdminLoading
                variant="inline"
                title="Memuat Daftar Pesanan..."
                subtitle="Mengambil pesanan terbaru dari basis data PostgreSQL."
              />
            ) : filteredOrders.length === 0 ? (
              <div className={styles.emptyState}>
                <p className={styles.emptyTitle}>
                  {search
                    ? "Tidak ada pesanan yang cocok."
                    : "Belum ada pesanan pada kategori ini."}
                </p>
                <p className={styles.emptyDesc}>
                  Pesanan yang dikirim calon pembeli melalui halaman depan
                  otomatis muncul di sini.
                </p>
              </div>
            ) : (
              <div className={styles.orderList}>
                {filteredOrders.map((order) => {
                  const cat = getCategoryById(order.kategori);
                  const cardClass =
                    order.status === "pending"
                      ? styles.orderCardPending
                      : order.status === "confirmed"
                        ? styles.orderCardConfirmed
                        : "";

                  return (
                    <article
                      key={order.id}
                      className={`${styles.orderCard} ${cardClass}`}
                    >
                      <div className={styles.orderHead}>
                        <div className={styles.orderMetaLine}>
                          <span className={styles.orderCode}>
                            {order.kode_pesanan}
                          </span>
                          {order.status === "pending" ? (
                            <span
                              className={`${styles.badge} ${styles.badgePending}`}
                            >
                              <IconClock size={12} />
                              <span>Menunggu Konfirmasi</span>
                            </span>
                          ) : order.status === "confirmed" ? (
                            <span
                              className={`${styles.badge} ${styles.badgeConfirmed}`}
                            >
                              <IconCheckCircle size={12} />
                              <span>Terkonfirmasi</span>
                            </span>
                          ) : (
                            <span
                              className={`${styles.badge} ${styles.badgeCancelled}`}
                            >
                              <IconXCircle size={12} />
                              <span>Dibatalkan</span>
                            </span>
                          )}
                          <span
                            className={`${styles.badge} ${styles.badgeTheme}`}
                          >
                            {order.nama_tema} · {cat.label}
                          </span>
                          {order.layout_id ? (
                            <span
                              className={`${styles.badge} ${styles.badgeTheme}`}
                            >
                              Grid: {getCategoryLayoutLabel(order.kategori, order.layout_id)}
                            </span>
                          ) : null}
                          {order.voucher_kode ? (
                            <span className={`${styles.badge} ${styles.badgeIntakeDone}`}>
                              🎟 {order.voucher_kode} (-{order.diskon_persen || 0}%)
                            </span>
                          ) : null}
                          {order.status !== "cancelled" ? (() => {
                            const intakeState = normalizeIntakeStatus(order.intake_status);
                            const isUnread = hasUnreadIntakeUpdate(order);
                            return (
                              <span
                                className={`${styles.badge} ${
                                  intakeState === "submitted"
                                    ? styles.badgeIntakeDone
                                    : intakeState === "draft"
                                      ? styles.badgeIntakeDraft
                                      : styles.badgeIntakeEmpty
                                }`}
                              >
                                {intakeState === "submitted"
                                  ? isUnread
                                    ? "● Data Pembeli Baru"
                                    : "✓ Data Pembeli Masuk"
                                  : intakeState === "draft"
                                    ? "✎ Draf Data Pembeli"
                                    : "Belum Isi Data"}
                              </span>
                            );
                          })() : null}
                          {order.status === "confirmed" &&
                          order.undangan_status === "archived" ? (
                            <span
                              className={`${styles.badge} ${styles.badgePending}`}
                            >
                              Undangan Diarsipkan
                            </span>
                          ) : null}
                          {order.status === "confirmed" &&
                          !order.undangan_slug ? (
                            <span
                              className={`${styles.badge} ${styles.badgeCancelled}`}
                            >
                              Undangan Dihapus
                            </span>
                          ) : null}
                        </div>
                        <span className={styles.orderDate}>
                          {new Date(order.created_at).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )}
                        </span>
                      </div>

                      <div className={styles.orderGrid}>
                        <div>
                          <span className={styles.infoLabel}>
                            Pemesan / Tuan Rumah
                          </span>
                          <div className={styles.infoVal}>
                            {order.nama_pemesan}
                          </div>
                        </div>
                        <div>
                          <span className={styles.infoLabel}>
                            Nomor WhatsApp
                          </span>
                          <div className={styles.infoVal}>{order.whatsapp}</div>
                        </div>
                        <div>
                          <span className={styles.infoLabel}>
                            Acara &amp; Rencana Tanggal
                          </span>
                          <div className={styles.infoVal}>
                            {order.judul_acara || "—"}
                            {order.tanggal_acara
                              ? ` · ${order.tanggal_acara}`
                              : ""}
                          </div>
                        </div>
                        <div>
                          <span className={styles.infoLabel}>
                            Pembayaran
                          </span>
                          <div className={styles.infoVal}>
                            {payStatusLabel(order.status_bayar)}
                            {typeof order.nominal === "number"
                              ? ` · ${formatRupiahCompact(order.nominal)}`
                              : ""}
                            {order.voucher_kode && order.harga_awal ? (
                              <span
                                style={{
                                  display: "block",
                                  fontSize: 11,
                                  color: "#166534",
                                  fontWeight: 600,
                                  marginTop: 2,
                                }}
                              >
                                Awal {formatRupiahCompact(order.harga_awal)} · Hemat{" "}
                                {formatRupiahCompact(order.diskon_nominal || 0)}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {Array.isArray(order.fitur) && order.fitur.length > 0 ? (
                        <div className={styles.orderNotes}>
                          <strong>Fitur Dipilih ({order.fitur.length}):</strong>{" "}
                          {order.fitur.map((fid) => getFeatureLabel(fid)).join(" · ")}
                        </div>
                      ) : null}

                      {order.catatan ? (
                        <div className={styles.orderNotes}>
                          <strong>Catatan:</strong> {order.catatan}
                        </div>
                      ) : null}

                      {order.status === "confirmed" && order.undangan_slug ? (
                        <div className={styles.confirmedLinksBox}>
                          <div className={styles.linkRow}>
                            <span className={styles.infoLabel}>
                              URL Undangan Publik
                            </span>
                            <span className={styles.linkCode}>
                              /u/{order.undangan_slug}
                            </span>
                          </div>
                          {order.undangan_akses_token ? (
                            <div className={styles.linkRow}>
                              <span className={styles.infoLabel}>
                                Tautan Panel Tuan Rumah
                              </span>
                              <span className={styles.linkCode}>
                                /kelola/{order.undangan_slug}/masuk#token=
                                {order.undangan_akses_token}
                              </span>
                            </div>
                          ) : null}
                        </div>
                      ) : null}

                      <div className={styles.orderActions}>
                        {order.status !== "cancelled" ? (() => {
                          const intakeState = normalizeIntakeStatus(order.intake_status);
                          const hasIntake = intakeState === "submitted" || intakeState === "draft";
                          const isPayVerified =
                            Boolean(order.metode_bayar?.trim()) &&
                            (order.status_bayar === "paid" || order.status_bayar === "partial");
                          return (
                            <>
                              <button
                                type="button"
                                onClick={() => sendIntakeFormLinkWa(order)}
                                className={
                                  isPayVerified && intakeState !== "submitted"
                                    ? styles.btnSage
                                    : styles.btnSecondary
                                }
                                title="Buka WhatsApp pembeli dengan pesan template & link formulir data undangan"
                              >
                                <IconWhatsApp size={14} />
                                <span>Kirim Form ke WA</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openIntakeViewer(order)}
                                className={
                                  hasIntake ? styles.btnIntakeHighlight : styles.btnSecondary
                                }
                                title="Lihat data isian pembeli sebagai acuan pengisian undangan"
                              >
                                <IconReceipt size={14} />
                                <span>
                                  {intakeState === "submitted"
                                    ? hasUnreadIntakeUpdate(order)
                                      ? "Lihat Data Baru ●"
                                      : "Lihat Data Pembeli ✓"
                                    : intakeState === "draft"
                                      ? "Lihat Draf Data"
                                      : "Data Pembeli (Kosong)"}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => copyIntakeFormLink(order)}
                                className={styles.btnSecondary}
                                title="Salin link formulir lanjutan untuk dikirim ke pembeli"
                              >
                                {copiedIntakeId === order.id ? (
                                  <IconCheck size={14} />
                                ) : (
                                  <IconCopy size={14} />
                                )}
                                <span>
                                  {copiedIntakeId === order.id
                                    ? "Link Form Tersalin"
                                    : "Salin Link Form"}
                                </span>
                              </button>
                            </>
                          );
                        })() : null}

                        {order.status === "pending" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => openPayModal(order)}
                              className={styles.btnSage}
                            >
                              <IconReceipt size={14} />
                              <span>Verifikasi Pembayaran</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openConfirmModal(order)}
                              className={styles.btnPrimary}
                            >
                              <IconCheckCircle size={14} />
                              <span>Konfirmasi &amp; Buat Undangan</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(order, "cancelled")
                              }
                              className={styles.btnDangerGhost}
                            >
                              <IconXCircle size={14} />
                              <span>Batalkan</span>
                            </button>
                          </>
                        ) : null}

                        {order.status === "confirmed" && order.undangan_slug ? (
                          <>
                            <button
                              type="button"
                              onClick={() => sendLinksToCustomerWa(order)}
                              className={styles.btnSage}
                            >
                              <IconWhatsApp size={15} />
                              <span>Kirim Link ke WA Pemesan</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void resendTokenViaBot(order)}
                              className={styles.btnSecondary}
                            >
                              <IconWhatsApp size={15} />
                              <span>Kirim Token via Bot</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => copyHostLink(order)}
                              className={styles.btnSecondary}
                            >
                              {copiedId === order.id ? (
                                <IconCheck size={14} />
                              ) : (
                                <IconCopy size={14} />
                              )}
                              <span>
                                {copiedId === order.id
                                  ? "Tersalin"
                                  : "Salin Link Tuan Rumah"}
                              </span>
                            </button>
                            <Link
                              href={`/admin/editor/${encodeURIComponent(order.undangan_slug)}/identitas`}
                              prefetch={false}
                              className={styles.btnSecondary}
                            >
                              <IconEdit size={14} />
                              <span>Edit Undangan</span>
                            </Link>
                            <a
                              href={`/u/${order.undangan_slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.btnSecondary}
                            >
                              <span>Lihat</span>
                              <IconExternalLink size={13} />
                            </a>
                          </>
                        ) : null}

                        {order.status === "cancelled" ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(order, "pending")
                              }
                              className={styles.btnSecondary}
                            >
                              <IconRefresh size={14} />
                              <span>Pulihkan ke Menunggu</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(order)}
                              className={styles.btnDangerGhost}
                            >
                              <IconTrash size={14} />
                              <span>Hapus</span>
                            </button>
                          </>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* MODAL KONFIRMASI PESANAN */}
        {confirmingOrder ? (
          <div
            className={styles.modalBackdrop}
            onClick={() => !submittingConfirm && setConfirmingOrder(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-order-title"
          >
            <div
              className={styles.modalCard}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h2 id="confirm-order-title" className={styles.modalTitle}>
                  Konfirmasi &amp; Buat Undangan
                </h2>
                <button
                  type="button"
                  onClick={() => setConfirmingOrder(null)}
                  disabled={submittingConfirm}
                  className={styles.modalClose}
                  aria-label="Tutup modal"
                >
                  ✕
                </button>
              </div>

              <p
                className={styles.fieldHint}
                style={{ marginTop: 10, fontSize: 12.5 }}
              >
                Pesanan <strong>{confirmingOrder.kode_pesanan}</strong> (
                {confirmingOrder.nama_tema}) atas nama{" "}
                <strong>{confirmingOrder.nama_pemesan}</strong> akan otomatis
                dibuatkan halaman undangan baru beserta token akses panel tuan
                rumah.
              </p>

              <div className={styles.modalFields}>
                <div>
                  <label htmlFor="confirm-slug" className={styles.fieldLabel}>
                    Slug URL Undangan (/u/...)
                  </label>
                  <input
                    id="confirm-slug"
                    type="text"
                    value={customSlug}
                    onChange={(e) =>
                      setCustomSlug(
                        e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      )
                    }
                    placeholder="khitanan-nama-acara"
                    className={`${styles.input} ${styles.inputMono}`}
                  />
                  <p className={styles.fieldHint}>
                    Alamat undangan publik:{" "}
                    <strong>/u/{customSlug || "..."}</strong>
                  </p>
                </div>

                <div>
                  <label htmlFor="confirm-token" className={styles.fieldLabel}>
                    Token Akses Tuan Rumah (6–32 karakter)
                  </label>
                  <div className={styles.inputRow}>
                    <input
                      id="confirm-token"
                      type="text"
                      value={customToken}
                      onChange={(e) =>
                        setCustomToken(
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9_-]/g, ""),
                        )
                      }
                      maxLength={32}
                      className={`${styles.input} ${styles.inputMono}`}
                    />
                    <button
                      type="button"
                      onClick={() => setCustomToken(generateClientToken())}
                      className={styles.btnSecondary}
                    >
                      <IconSparkles size={13} />
                      <span>Acak</span>
                    </button>
                  </div>
                  <p className={styles.fieldHint}>
                    Dipakai untuk membuka tautan panel kelola tamu tanpa
                    password.
                  </p>
                </div>
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setConfirmingOrder(null)}
                  disabled={submittingConfirm}
                  className={styles.btnSecondary}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  disabled={
                    submittingConfirm ||
                    customSlug.trim().length < 3 ||
                    customToken.trim().length < 6
                  }
                  className={styles.btnPrimary}
                >
                  <IconCheckCircle size={14} />
                  <span>
                    {submittingConfirm
                      ? "Membuat Undangan..."
                      : "Konfirmasi & Aktifkan"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* MODAL VERIFIKASI PEMBAYARAN QRIS */}
        {payingOrder ? (
          <div
            className={styles.modalBackdrop}
            onClick={() => !submittingPay && setPayingOrder(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pay-order-title"
          >
            <div
              className={styles.modalCard}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <div>
                  <p className={styles.modalEyebrow}>{payingOrder.kode_pesanan}</p>
                  <h2 id="pay-order-title" className={styles.modalTitle}>
                    Verifikasi Pembayaran
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPayingOrder(null)}
                  disabled={submittingPay}
                  className={styles.modalClose}
                  aria-label="Tutup modal"
                >
                  ✕
                </button>
              </div>

              <div className={styles.payMeta}>
                <div>
                  <span className={styles.infoLabel}>Pemesan</span>
                  <div className={styles.infoVal}>{payingOrder.nama_pemesan}</div>
                </div>
                <div>
                  <span className={styles.infoLabel}>Tema</span>
                  <div className={styles.infoVal}>{payingOrder.nama_tema}</div>
                </div>
              </div>

              <div className={styles.modalFields}>
                <div>
                  <label htmlFor="pay-nominal" className={styles.fieldLabel}>
                    Nominal Diterima (Rp)
                  </label>
                  <input
                    id="pay-nominal"
                    type="text"
                    inputMode="numeric"
                    value={payNominal}
                    onChange={(e) =>
                      setPayNominal(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    placeholder="Contoh: 150000"
                    className={`${styles.input} ${styles.inputMono}`}
                  />
                  <p className={styles.fieldHint}>
                    Pratinjau:{" "}
                    <strong>
                      {formatRupiahCompact(
                        Number(payNominal.replace(/[^0-9]/g, "")) || 0,
                      )}
                    </strong>
                  </p>
                </div>

                <div>
                  <label htmlFor="pay-metode" className={styles.fieldLabel}>
                    Metode Pembayaran
                  </label>
                  <select
                    id="pay-metode"
                    value={payMetode}
                    onChange={(e) => setPayMetode(e.target.value)}
                    className={styles.select}
                  >
                    {["QRIS", "Transfer Bank", "E-Wallet", "Tunai", "Lainnya"].map(
                      (m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label htmlFor="pay-status" className={styles.fieldLabel}>
                    Status Pembayaran
                  </label>
                  <select
                    id="pay-status"
                    value={payStatus}
                    onChange={(e) =>
                      setPayStatus(e.target.value as PaymentStatus)
                    }
                    className={styles.select}
                  >
                    <option value="paid">Lunas</option>
                    <option value="partial">DP / Sebagian</option>
                    <option value="unpaid">Belum Lunas</option>
                  </select>
                </div>
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setPayingOrder(null)}
                  disabled={submittingPay}
                  className={styles.btnSecondary}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSavePayment}
                  disabled={
                    submittingPay || payNominal.replace(/[^0-9]/g, "").length === 0
                  }
                  className={styles.btnPrimary}
                >
                  <IconCheckCircle size={14} />
                  <span>
                    {submittingPay ? "Menyimpan..." : "Simpan Pembayaran"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {viewingIntakeOrder ? (
          <OrderIntakeViewerModal
            order={viewingIntakeOrder}
            onClose={() => setViewingIntakeOrder(null)}
            onCopyFormLink={() => copyIntakeFormLink(viewingIntakeOrder)}
            onSendFormLinkWa={() => sendIntakeFormLinkWa(viewingIntakeOrder)}
          />
        ) : null}
      </AdminShell>
    </main>
  );
}
