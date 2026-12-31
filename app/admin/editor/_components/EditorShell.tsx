"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import {
  IconExternalLink,
  IconLink,
  IconSave,
  IconSectionAcara,
  IconSectionAmplop,
  IconSectionIdentitas,
  IconSectionKeluarga,
  IconSectionMedia,
  IconSectionMusik,
  IconSectionStatus,
  IconUsers,
} from "@/components/icons";
import { getCategoryLayoutLabel } from "@/lib/orderPresets";
import AdminLoading from "../../_components/AdminLoading";
import AdminShell, { AdminSidebar } from "../../_components/AdminShell";
import shellStyles from "../../_components/AdminShell.module.css";
import { NAV_SECTIONS } from "../../_components/types";
import styles from "../../admin.module.css";
import { useEditor } from "./EditorProvider";

const SECTION_ICONS: Record<string, React.ReactNode> = {
  identitas: <IconSectionIdentitas size={14} />,
  media: <IconSectionMedia size={14} />,
  acara: <IconSectionAcara size={14} />,
  keluarga: <IconSectionKeluarga size={14} />,
  amplop: <IconSectionAmplop size={14} />,
  musik: <IconSectionMusik size={14} />,
  status: <IconSectionStatus size={14} />,
};

function editorPath(slug: string, section: string) {
  return `/admin/editor/${encodeURIComponent(slug)}/${section}`;
}

export default function EditorShell({
  section: sectionProp,
  children,
}: {
  section?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const segment = useSelectedLayoutSegment();
  const section = sectionProp || segment || "identitas";
  const editor = useEditor();
  const {
    slug,
    adminEmail,
    editing,
    invitations,
    invitationsLoaded,
    pendingOrdersCount,
    isDirty,
    loading,
    pesan,
    archiving,
    loggingOut,
    save,
    toggleArchive,
    logout,
  } = editor;

  if (!editing) {
    if (invitationsLoaded && invitations.length === 0) {
      return (
        <main className={styles.loadingPage}>
          <div className={styles.emptyStateCard}>
            <p className={styles.eyebrow}>Editor Undangan</p>
            <h1 className={styles.emptyStateTitle}>Belum Ada Undangan</h1>
            <p className={styles.emptyStateDesc}>
              {pesan?.text ||
                "Konfirmasi pesanan masuk untuk membuat undangan baru secara otomatis."}
            </p>
            <div className={styles.emptyStateActions}>
              <button
                type="button"
                onClick={() => router.push("/admin/pesanan")}
                className={styles.btnPrimary}
              >
                <span>Buka Pesanan Masuk</span>
              </button>
            </div>
          </div>
        </main>
      );
    }

    return (
      <AdminLoading
        eyebrow="Editor Undangan"
        title={pesan ? pesan.text : "Memuat Editor Undangan..."}
        subtitle="Menghubungkan ke basis data PostgreSQL."
      />
    );
  }

  const isEventCategory = editing.kategori === "event";
  const getSectionLabel = (itemId: string, fallback: string) => {
    if (isEventCategory) {
      if (itemId === "keluarga") return "Panitia & Partner";
      if (itemId === "amplop") return "Tiket & Penutup";
    }
    return fallback;
  };
  const currentNav = NAV_SECTIONS.find((item) => item.id === section);
  const currentLabel = currentNav ? getSectionLabel(currentNav.id, currentNav.label) : "Editor";
  const activeFeatureSet = new Set(editing.fitur || []);
  const hasFeatureConfig = Array.isArray(editing.fitur) && editing.fitur.length > 0;
  const isSectionInactive = (sectionId: string) => {
    if (!hasFeatureConfig) return false;
    if (sectionId === "amplop") return !activeFeatureSet.has("amplop");
    if (sectionId === "musik") return !activeFeatureSet.has("musik");
    if (sectionId === "keluarga") {
      if (editing.kategori === "event" || editing.kategori === "reuni") {
        return (
          !activeFeatureSet.has("susunan_kepanitiaan") && !activeFeatureSet.has("turut_mengundang")
        );
      }
      return !activeFeatureSet.has("turut_mengundang");
    }
    return false;
  };
  const layoutLabel = getCategoryLayoutLabel(editing.kategori, editing.layout_id);

  const sidebar = (
    <>
      <AdminSidebar
        pendingOrdersCount={pendingOrdersCount}
        totalUndangan={invitations.length || undefined}
      />

      <p className={shellStyles.groupLabel}>Bagian Form</p>
      <nav aria-label="Bagian editor undangan">
        <ul className={shellStyles.navList}>
          {NAV_SECTIONS.map((item) => {
            const inactive = isSectionInactive(item.id);
            const resolvedLabel = getSectionLabel(item.id, item.label);
            return (
              <li key={item.id}>
                <Link
                  href={editorPath(slug, item.id)}
                  prefetch={false}
                  aria-current={section === item.id ? "page" : undefined}
                  className={`${shellStyles.navItem} ${
                    section === item.id ? shellStyles.navItemActive : ""
                  }`}
                  style={inactive ? { opacity: 0.6 } : undefined}
                  title={
                    inactive
                      ? "Fitur ini sedang nonaktif pada tampilan undangan (bisa diaktifkan di Sampul & Akses)"
                      : undefined
                  }
                >
                  <span className={shellStyles.navIcon}>
                    {SECTION_ICONS[item.id] ?? <span className={shellStyles.navBadge}>{item.num}</span>}
                  </span>
                  <span className={shellStyles.navLabel}>{resolvedLabel}</span>
                  <span className={shellStyles.navBadge}>{inactive ? "Off" : item.num}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );

  return (
    <div className={styles.page}>
      <AdminShell
        eyebrow={`Editor Undangan · ${currentLabel}`}
        title={editing.nama_anak || "Editor Undangan Digital"}
        subtitle={
          <span className={shellStyles.slugChip}>
            <IconLink size={11} />
            <span>/u/{editing.slug}</span>
          </span>
        }
        status={
          <>
            <span className={shellStyles.pill}>Grid: {layoutLabel}</span>
            {editing.status === "archived" ? (
              <span className={`${shellStyles.pill} ${shellStyles.pillWarning}`}>Diarsipkan</span>
            ) : null}
            <span
              className={`${shellStyles.pill} ${
                isDirty ? shellStyles.pillWarning : shellStyles.pillSuccess
              }`}
            >
              {isDirty ? "Belum disimpan" : "Tersimpan"}
            </span>
          </>
        }
        actions={
          <>
            <a
              href={`/u/${editing.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={shellStyles.btn}
            >
              <IconExternalLink size={14} />
              <span>Lihat Undangan</span>
            </a>
            <button
              type="button"
              onClick={() => router.push(`/kelola/${slug}`)}
              className={shellStyles.btn}
            >
              <IconUsers size={14} />
              <span>Kelola Tamu</span>
            </button>
            <span className={shellStyles.actionDivider} aria-hidden="true" />
            <button
              type="button"
              onClick={save}
              disabled={loading}
              className={`${shellStyles.btn} ${shellStyles.btnPrimary}`}
            >
              <IconSave size={14} />
              <span>{loading ? "Menyimpan..." : "Simpan Perubahan"}</span>
            </button>
          </>
        }
        sidebar={sidebar}
        email={adminEmail}
        pendingOrdersCount={pendingOrdersCount}
        onLogout={logout}
        loggingOut={loggingOut}
      >
        {/* Mobile/Tablet Quick Section Switcher Strip (<= 1023px) */}
        <nav aria-label="Pindah bagian form" className={styles.editorMobileNav}>
          {NAV_SECTIONS.map((item) => {
            const inactive = isSectionInactive(item.id);
            const resolvedLabel = getSectionLabel(item.id, item.label);
            const isActive = section === item.id;
            return (
              <Link
                key={item.id}
                href={editorPath(slug, item.id)}
                prefetch={false}
                aria-current={isActive ? "page" : undefined}
                className={`${styles.editorMobileTab} ${
                  isActive ? styles.editorMobileTabActive : ""
                }`}
                style={inactive && !isActive ? { opacity: 0.65 } : undefined}
              >
                <span className={styles.editorMobileTabIcon}>
                  {SECTION_ICONS[item.id] ?? item.num}
                </span>
                <span>{resolvedLabel}</span>
                {inactive ? <span className={styles.editorMobileTabOff}>Off</span> : null}
              </Link>
            );
          })}
        </nav>

        {editing.status === "archived" ? (
          <div className={styles.archivedBanner} role="status">
            <div className={styles.archivedBannerText}>
              <strong>Undangan ini sedang diarsipkan.</strong>
              <span>
                Halaman publik <code>/u/{editing.slug}</code> menampilkan pemberitahuan acara telah
                berlangsung. Kelola arsip atau hapus permanen di halaman{" "}
                <Link href={editorPath(slug, "status")} prefetch={false}>
                  Arsip &amp; Hapus
                </Link>
                .
              </span>
            </div>
            <button
              type="button"
              disabled={archiving}
              onClick={() => toggleArchive("active")}
              className={styles.btnPrimary}
            >
              {archiving ? "Memproses..." : "Aktifkan Kembali"}
            </button>
          </div>
        ) : null}

        {children}
      </AdminShell>
    </div>
  );
}
