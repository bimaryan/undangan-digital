"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import {
  IconExternalLink,
  IconInvitations,
  IconSave,
  IconSectionAcara,
  IconSectionAmplop,
  IconSectionIdentitas,
  IconSectionKeluarga,
  IconSectionMedia,
  IconSectionMusik,
  IconSectionStatus,
  IconSparkles,
  IconUsers,
} from "@/components/icons";
import AdminLoading from "../../_components/AdminLoading";
import AdminShell from "../../_components/AdminShell";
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

  const currentLabel = NAV_SECTIONS.find((item) => item.id === section)?.label || "Editor";

  const sidebar = (
    <>
      <p className={shellStyles.groupLabel} style={{ marginTop: 4 }}>
        Menu Utama
      </p>
      <ul className={shellStyles.navList}>
        <li>
          <Link href="/admin/undangan" prefetch={false} className={shellStyles.navItem}>
            <span className={shellStyles.navIcon}>
              <IconInvitations size={14} />
            </span>
            <span className={shellStyles.navLabel}>Daftar Undangan</span>
            {invitations.length > 0 ? (
              <span className={shellStyles.navBadge}>{invitations.length}</span>
            ) : null}
          </Link>
        </li>
        <li>
          <Link href="/admin/pesanan" prefetch={false} className={shellStyles.navItem}>
            <span className={shellStyles.navIcon}>
              <IconSparkles size={14} />
            </span>
            <span className={shellStyles.navLabel}>Pesanan Masuk</span>
            {pendingOrdersCount > 0 ? (
              <span className={shellStyles.navBadge}>{pendingOrdersCount}</span>
            ) : null}
          </Link>
        </li>
      </ul>

      <p className={shellStyles.groupLabel}>Bagian Form</p>
      <nav aria-label="Bagian editor undangan">
        <ul className={shellStyles.navList}>
          {NAV_SECTIONS.map((item) => (
            <li key={item.id}>
              <Link
                href={editorPath(slug, item.id)}
                prefetch={false}
                aria-current={section === item.id ? "page" : undefined}
                className={`${shellStyles.navItem} ${
                  section === item.id ? shellStyles.navItemActive : ""
                }`}
              >
                <span className={shellStyles.navIcon}>
                  {SECTION_ICONS[item.id] ?? <span className={shellStyles.navBadge}>{item.num}</span>}
                </span>
                <span className={shellStyles.navLabel}>{item.label}</span>
                <span className={shellStyles.navBadge}>{item.num}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );

  return (
    <div className={styles.page}>
      <AdminShell
        eyebrow={`Editor Undangan · ${currentLabel}`}
        title={editing.nama_anak || "Editor Undangan Digital"}
        subtitle={`/u/${editing.slug}`}
        status={
          <>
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
              onClick={() => router.push(`/admin/u/${slug}`)}
              className={shellStyles.btn}
            >
              <IconUsers size={14} />
              <span>Kelola Tamu</span>
            </button>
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
