"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconCheckCircle,
  IconClock,
  IconEdit,
  IconExternalLink,
  IconInvitations,
  IconMessageSquare,
  IconRefresh,
  IconSearch,
  IconSectionAcara,
  IconSectionStatus,
  IconSparkles,
  IconUsers,
} from "@/components/icons";
import { getCategoryById, THEMES } from "@/lib/catalog";
import { confirmDialog, toastError, toastSuccess } from "@/lib/swal";
import type { CategoryId } from "@/themes/types";
import AdminLoading from "../_components/AdminLoading";
import AdminShell from "../_components/AdminShell";
import { AdminNavSidebar } from "../_components/AdminNavSidebar";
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
    try {
      const res = await fetch("/api/admin/undangan");
      if (res.status === 401) {
        router.replace("/admin/login?next=/admin/undangan");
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
    } catch {
      void toastError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/undangan")
      .then(async (res) => {
        if (!mounted) return;
        if (res.status === 401) {
          router.replace("/admin/login?next=/admin/undangan");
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
      })
      .catch(() => {
        if (mounted) void toastError("Tidak dapat terhubung ke server");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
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
        subtitle="Pilih undangan aktif atau arsip untuk diedit, dikelola tamunya, maupun dilihat publik"
        status={
          <span className={`${shellStyles.pill} ${shellStyles.pillSuccess}`}>
            {counts.active} aktif · {counts.archived} arsip
          </span>
        }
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
        sidebar={
          <AdminNavSidebar
            groupLabel="Manajemen"
            items={[
              {
                label: "Daftar Undangan",
                href: "/admin/undangan",
                active: true,
                icon: <IconInvitations size={15} />,
                badge: counts.total || undefined,
              },
              {
                label: "Pesanan Masuk",
                href: "/admin/pesanan",
                icon: <IconSparkles size={15} />,
                badge: pendingOrdersCount || undefined,
              },
              {
                label: "Editor Undangan",
                href: "/admin",
                icon: <IconEdit size={15} />,
              },
            ]}
          />
        }
        email={adminEmail}
        pendingOrdersCount={pendingOrdersCount}
        onLogout={logout}
      >
        <div className={styles.container}>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarNavy}`} />
              <span className={styles.statLabel}>Total Undangan</span>
              <div className={styles.statVal}>{counts.total}</div>
            </div>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarSage}`} />
              <span className={styles.statLabel}>Undangan Aktif</span>
              <div className={`${styles.statVal} ${styles.statValSage}`}>{counts.active}</div>
            </div>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarAmber}`} />
              <span className={styles.statLabel}>Diarsipkan</span>
              <div className={`${styles.statVal} ${styles.statValAmber}`}>{counts.archived}</div>
            </div>
            <div className={styles.statCard}>
              <div className={`${styles.statBar} ${styles.statBarRose}`} />
              <span className={styles.statLabel}>Pesanan Menunggu</span>
              <div className={`${styles.statVal} ${styles.statValRose}`}>{pendingOrdersCount}</div>
            </div>
          </div>

          <div className={styles.mainCard}>
            <div className={styles.toolbar}>
              <div className={styles.filterGroup} role="tablist" aria-label="Filter status undangan">
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === "active"}
                  onClick={() => setFilter("active")}
                  className={`${styles.filterPill} ${
                    filter === "active" ? styles.filterPillActive : ""
                  }`}
                >
                  Aktif ({counts.active})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === "archived"}
                  onClick={() => setFilter("archived")}
                  className={`${styles.filterPill} ${
                    filter === "archived" ? styles.filterPillActive : ""
                  }`}
                >
                  Arsip ({counts.archived})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === "all"}
                  onClick={() => setFilter("all")}
                  className={`${styles.filterPill} ${
                    filter === "all" ? styles.filterPillActive : ""
                  }`}
                >
                  Semua ({counts.total})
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
              <div className={styles.emptyState}>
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
                  <Link href="/admin/pesanan" prefetch={false} className={styles.btnPrimary}>
                    <IconSparkles size={13} />
                    <span>Buka Pesanan Masuk</span>
                  </Link>
                ) : null}
              </div>
            ) : (
              <div className={styles.cardGrid}>
                {filtered.map((inv) => {
                  const isArchived = inv.status === "archived";
                  const past = !isArchived && isDatePast(inv.tanggal);
                  const theme = THEMES.find((t) => t.id === inv.tema_id);
                  const cat = getCategoryById(
                    (theme?.category || inv.kategori || "khitanan") as CategoryId
                  );

                  return (
                    <article
                      key={inv.id}
                      className={`${styles.invCard} ${isArchived ? styles.invCardArchived : ""}`}
                    >
                      <div className={styles.invTop}>
                        <div className={styles.badgeRow}>
                          {isArchived ? (
                            <span className={`${styles.badge} ${styles.badgeArchived}`}>
                              <IconSectionStatus size={11} />
                              <span>Diarsipkan</span>
                            </span>
                          ) : (
                            <span className={`${styles.badge} ${styles.badgeActive}`}>
                              <IconCheckCircle size={11} />
                              <span>Aktif</span>
                            </span>
                          )}
                          <span className={`${styles.badge} ${styles.badgeTheme}`}>
                            {theme?.name || inv.tema_id || "Biru Lavender"} · {cat.label}
                          </span>
                          {past ? (
                            <span className={`${styles.badge} ${styles.badgePast}`}>
                              <IconClock size={11} />
                              <span>Tanggal Lewat</span>
                            </span>
                          ) : null}
                        </div>

                        <div>
                          <h2 className={styles.invTitle}>{inv.nama_anak}</h2>
                          <p className={styles.invParents}>{inv.nama_orang_tua}</p>
                        </div>

                        <code className={styles.invSlug}>/u/{inv.slug}</code>

                        <div className={styles.metaRow}>
                          <span className={styles.metaItem}>
                            <IconSectionAcara size={12} />
                            <span>{formatEventDate(inv.tanggal)}</span>
                          </span>
                          <span className={styles.metaItem}>
                            <IconUsers size={12} />
                            <strong>{inv.total_tamu ?? 0}</strong> tamu
                          </span>
                          <span className={styles.metaItem}>
                            <IconMessageSquare size={12} />
                            <strong>{inv.total_rsvp ?? 0}</strong> ucapan
                          </span>
                        </div>
                      </div>

                      <div className={styles.cardActions}>
                        <Link
                          href={`/admin/editor/${encodeURIComponent(inv.slug)}/identitas`}
                          prefetch={false}
                          className={styles.btnPrimary}
                        >
                          <IconEdit size={13} />
                          <span>Edit Undangan</span>
                        </Link>
                        <Link
                          href={`/admin/u/${encodeURIComponent(inv.slug)}`}
                          prefetch={false}
                          className={styles.btnSecondary}
                        >
                          <IconUsers size={13} />
                          <span>Kelola Tamu</span>
                        </Link>
                        <a
                          href={`/u/${inv.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.btnSecondary}
                        >
                          <span>Lihat</span>
                          <IconExternalLink size={12} />
                        </a>
                        <button
                          type="button"
                          disabled={busySlug === inv.slug}
                          onClick={() => void handleToggleArchive(inv)}
                          className={styles.btnAmber}
                        >
                          <IconSectionStatus size={12} />
                          <span>
                            {busySlug === inv.slug
                              ? "Memproses..."
                              : isArchived
                                ? "Aktifkan"
                                : "Arsipkan"}
                          </span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </AdminShell>
    </div>
  );
}
