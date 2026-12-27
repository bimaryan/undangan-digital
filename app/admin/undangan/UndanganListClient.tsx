"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconEdit,
  IconExternalLink,
  IconRefresh,
  IconSearch,
  IconSparkles,
  IconUsers,
} from "@/components/icons";
import { getCategoryById, THEMES } from "@/lib/catalog";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";
import type { CategoryId } from "@/themes/types";
import AdminLoading from "../_components/AdminLoading";
import AdminShell from "../_components/AdminShell";
import shellStyles from "../_components/AdminShell.module.css";
import type { InvitationSummary } from "../_components/types";
import styles from "./undangan.module.css";

function isDatePast(dateStr?: string): boolean {
  if (!dateStr) return false;
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return false;
  const eventEnd = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 23, 59, 59);
  return eventEnd.getTime() < Date.now();
}

function formatEventDate(dateStr?: string): string {
  if (!dateStr) return "Belum dijadwalkan";
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return dateStr;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function UndanganListClient({ adminEmail }: { adminEmail?: string }) {
  const router = useRouter();
  const [invitations, setInvitations] = useState<InvitationSummary[]>([]);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "archived">("active");
  const [search, setSearch] = useState("");
  const [busySlug, setBusySlug] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch("/api/admin/undangan", {
        signal: controller.signal,
        cache: "no-store",
      });
      if (res.status === 401) {
        router.replace("/login?next=/admin/undangan");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        void toastError("Gagal memuat daftar undangan", data.error);
        return;
      }
      setInvitations(Array.isArray(data.undangan) ? data.undangan : []);
      if (typeof data.pendingOrdersCount === "number") {
        setPendingOrdersCount(data.pendingOrdersCount);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        void toastError(
          "Server tidak merespons",
          "Basis data terlalu lama menjawab. Periksa koneksi PostgreSQL lalu coba lagi."
        );
      } else {
        void toastError("Tidak dapat terhubung ke server");
      }
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat data dari API saat halaman dibuka
    void loadData();
  }, [loadData]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
    router.refresh();
  };

  const counts = useMemo(() => {
    const active = invitations.filter((i) => (i.status || "active") !== "archived").length;
    const archived = invitations.filter((i) => i.status === "archived").length;
    return { total: invitations.length, active, archived };
  }, [invitations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invitations.filter((inv) => {
      const status = inv.status === "archived" ? "archived" : "active";
      if (filter !== "all" && status !== filter) return false;
      if (!q) return true;
      return (
        inv.nama_anak.toLowerCase().includes(q) ||
        inv.nama_orang_tua.toLowerCase().includes(q) ||
        inv.slug.toLowerCase().includes(q) ||
        (inv.tema_id || "").toLowerCase().includes(q)
      );
    });
  }, [invitations, filter, search]);

  const handleToggleArchive = async (inv: InvitationSummary) => {
    const isArchived = inv.status === "archived";
    const nextStatus = isArchived ? "active" : "archived";
    const ok = await confirmDialog({
      title: isArchived ? "Aktifkan kembali undangan?" : "Arsipkan undangan ini?",
      text: isArchived
        ? `Undangan "${inv.nama_anak}" akan kembali dapat diakses oleh tamu.`
        : `Halaman publik /u/${inv.slug} akan menampilkan pemberitahuan acara telah berlangsung dan formulir RSVP ditutup.`,
      confirmText: isArchived ? "Ya, Aktifkan" : "Ya, Arsipkan",
      icon: isArchived ? "question" : "warning",
    });
    if (!ok) return;

    setBusySlug(inv.slug);
    try {
      const res = await fetch(`/api/admin/u/${encodeURIComponent(inv.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        void toastError("Gagal mengubah status", data.error);
        return;
      }
      setInvitations((prev) =>
        prev.map((item) =>
          item.slug === inv.slug
            ? { ...item, status: nextStatus, archived_at: data.undangan?.archived_at || null }
            : item
        )
      );
      void toastSuccess(
        nextStatus === "archived" ? "Undangan diarsipkan" : "Undangan diaktifkan",
        `Status "${inv.nama_anak}" berhasil diperbarui.`
      );
    } catch {
      void toastError("Gagal terhubung ke server");
    } finally {
      setBusySlug(null);
    }
  };

  return (
    <div className={styles.page}>
      <AdminShell
        eyebrow="Manajemen Undangan"
        title="Daftar Undangan"
        subtitle="Kelola undangan, tamu, dan halaman publik."
        actions={
          <>
            <button type="button" onClick={() => void loadData()} className={shellStyles.btn}>
              <IconRefresh size={14} />
              <span>Segarkan</span>
            </button>
            <Link
              href="/admin/pesanan"
              prefetch={false}
              className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
            >
              <IconSparkles size={14} />
              <span>Pesanan Masuk</span>
            </Link>
          </>
        }
        email={adminEmail}
        pendingOrdersCount={pendingOrdersCount}
        onLogout={logout}
      >
        <div className={styles.stack}>
          <div className={styles.panel}>
            <div className={styles.toolbar}>
              <div className={styles.tabs} role="tablist" aria-label="Filter status undangan">
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === "active"}
                  onClick={() => setFilter("active")}
                  className={`${styles.tab} ${filter === "active" ? styles.tabActive : ""}`}
                >
                  Aktif
                  <span className={styles.tabCount}>{counts.active}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === "archived"}
                  onClick={() => setFilter("archived")}
                  className={`${styles.tab} ${filter === "archived" ? styles.tabActive : ""}`}
                >
                  Arsip
                  <span className={styles.tabCount}>{counts.archived}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === "all"}
                  onClick={() => setFilter("all")}
                  className={`${styles.tab} ${filter === "all" ? styles.tabActive : ""}`}
                >
                  Semua
                  <span className={styles.tabCount}>{counts.total}</span>
                </button>
              </div>

              <div className={styles.searchWrap}>
                <span className={styles.searchIcon}>
                  <IconSearch size={14} />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, slug, orang tua..."
                  aria-label="Cari undangan"
                  className={styles.searchInput}
                />
              </div>
            </div>

            {loading ? (
              <AdminLoading
                variant="inline"
                title="Memuat Daftar Undangan..."
                subtitle="Mengambil data terbaru dari basis data PostgreSQL."
              />
            ) : filtered.length === 0 ? (
              <div className={styles.empty}>
                <p className={styles.emptyTitle}>
                  {search
                    ? "Tidak ada undangan yang cocok."
                    : filter === "archived"
                      ? "Belum ada undangan di arsip."
                      : "Belum ada undangan aktif."}
                </p>
                <p className={styles.emptyDesc}>
                  {invitations.length === 0
                    ? "Konfirmasi pesanan masuk untuk membuat halaman undangan baru secara otomatis."
                    : "Coba ubah tab filter atau kata kunci pencarian."}
                </p>
                {invitations.length === 0 ? (
                  <Link
                    href="/admin/pesanan"
                    prefetch={false}
                    className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
                  >
                    <IconSparkles size={13} />
                    <span>Buka Pesanan Masuk</span>
                  </Link>
                ) : null}
              </div>
            ) : (
              <>
                <div className={styles.tableHead}>
                  <span>Undangan</span>
                  <span>Acara</span>
                  <span>Tamu</span>
                  <span className={styles.headTheme}>Tema</span>
                  <span>Status</span>
                  <span className={styles.headActions}>Aksi</span>
                </div>
                <ul className={styles.rows}>
                  {filtered.map((inv) => {
                    const isArchived = inv.status === "archived";
                    const past = !isArchived && isDatePast(inv.tanggal);
                    const theme = THEMES.find((t) => t.id === inv.tema_id);
                    const cat = getCategoryById(
                      (theme?.category || inv.kategori || "khitanan") as CategoryId
                    );
                    const busy = busySlug === inv.slug;

                    return (
                      <li key={inv.id} className={styles.rowItem}>
                        <article
                          className={`${styles.row} ${isArchived ? styles.rowArchived : ""}`}
                        >
                          <div className={styles.cellMain}>
                            <h2 className={styles.invTitle}>{inv.nama_anak}</h2>
                            <p className={styles.invParents}>{inv.nama_orang_tua}</p>
                            <code className={styles.invSlug}>/u/{inv.slug}</code>
                          </div>

                          <div className={styles.cellDate}>
                            <span className={styles.dateMain}>
                              {formatEventDate(inv.tanggal)}
                            </span>
                            {past ? <span className={styles.dateNote}>Tanggal lewat</span> : null}
                          </div>

                          <div className={styles.cellGuests}>
                            <span className={styles.guestMain}>{inv.total_tamu ?? 0} tamu</span>
                            <span className={styles.guestSub}>{inv.total_rsvp ?? 0} RSVP</span>
                          </div>

                          <div className={styles.cellTheme}>
                            <span className={styles.themeName}>
                              {theme?.name || inv.tema_id || "Biru Lavender"}
                            </span>
                            <span className={styles.themeCat}>{cat.label}</span>
                          </div>

                          <div className={styles.cellStatus}>
                            <span className={`${styles.tag} ${isArchived ? styles.tagMuted : styles.tagOk}`}>
                              {isArchived ? "Arsip" : "Aktif"}
                            </span>
                          </div>

                          <div className={styles.cellActions}>
                            <Link
                              href={`/admin/editor/${encodeURIComponent(inv.slug)}/identitas`}
                              prefetch={false}
                              className={styles.iconBtn}
                              title="Edit undangan"
                              aria-label={`Edit undangan ${inv.nama_anak}`}
                            >
                              <IconEdit size={14} />
                            </Link>
                            <Link
                              href={`/kelola/${encodeURIComponent(inv.slug)}`}
                              prefetch={false}
                              className={styles.iconBtn}
                              title="Kelola tamu"
                              aria-label={`Kelola tamu undangan ${inv.nama_anak}`}
                            >
                              <IconUsers size={14} />
                            </Link>
                            <a
                              href={`/u/${inv.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.iconBtn}
                              title="Lihat halaman publik"
                              aria-label={`Lihat halaman publik ${inv.nama_anak}`}
                            >
                              <IconExternalLink size={14} />
                            </a>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleArchive(inv)}
                              className={`${styles.archiveBtn} ${
                                isArchived ? styles.archiveBtnRestore : ""
                              }`}
                            >
                              {busy ? "Memproses..." : isArchived ? "Aktifkan" : "Arsipkan"}
                            </button>
                          </div>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </div>
      </AdminShell>
    </div>
  );
}
