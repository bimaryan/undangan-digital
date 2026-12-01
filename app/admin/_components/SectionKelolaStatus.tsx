"use client";

import React, { useState } from "react";
import { IconRefresh, IconTrash } from "@/components/icons";
import { confirmDialog } from "@/lib/swal";
import type { AdminUndangan, FeedbackMessage, InvitationSummary } from "./types";
import styles from "../admin.module.css";

type SectionKelolaStatusProps = {
  editing: AdminUndangan;
  summary?: InvitationSummary;
  archiving: boolean;
  deleting: boolean;
  statusNotice?: FeedbackMessage | null;
  onToggleArchive: (nextStatus: "active" | "archived") => Promise<void>;
  onDeletePermanent: (confirmSlug: string) => Promise<void>;
};

function isDatePast(dateStr?: string): boolean {
  if (!dateStr) return false;
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return false;
  const eventEnd = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 23, 59, 59);
  return eventEnd.getTime() < Date.now();
}

export function SectionKelolaStatus({
  editing,
  summary,
  archiving,
  deleting,
  statusNotice,
  onToggleArchive,
  onDeletePermanent,
}: SectionKelolaStatusProps) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");
  const [modalError, setModalError] = useState("");

  const isArchived = editing.status === "archived";
  const eventPassed = isDatePast(editing.tanggal);
  const totalTamu = summary?.total_tamu ?? 0;
  const totalRsvp = summary?.total_rsvp ?? 0;

  const slugMatches = confirmInput.trim().toLowerCase() === editing.slug.trim().toLowerCase();

  const openDeleteModal = () => {
    setConfirmInput("");
    setModalError("");
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!slugMatches) {
      setModalError(`Ketik "${editing.slug}" dengan tepat untuk mengonfirmasi penghapusan.`);
      return;
    }
    setModalError("");
    try {
      await onDeletePermanent(confirmInput.trim());
      setShowDeleteModal(false);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Gagal menghapus undangan.");
    }
  };

  return (
    <>
      <article className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderLeft}>
            <span className={styles.sectionBadge}>07</span>
            <div>
              <h2 className={styles.cardTitle}>Arsip &amp; Penghapusan Undangan</h2>
              <p className={styles.cardDesc}>
                Kelola masa aktif undangan setelah acara berakhir agar daftar editor tetap rapi dan
                ruang database tetap hemat.
              </p>
            </div>
          </div>
        </div>

        {/* SUBGROUP A: ARSIPKAN / AKTIFKAN */}
        <div className={styles.softBox}>
          <div className={styles.subGroupHead}>
            <h3 className={styles.subGroupTitle}>
              Status Tampilan Publik
              <span
                className={
                  isArchived ? styles.statusPillArchived : styles.subGroupBadge
                }
              >
                {isArchived ? "Diarsipkan" : "Aktif"}
              </span>
              {!isArchived && eventPassed ? (
                <span className={styles.statusPillArchived}>Tanggal Acara Sudah Lewat</span>
              ) : null}
            </h3>

            <button
              type="button"
              disabled={archiving || deleting}
              onClick={async () => {
                const nextStatus = isArchived ? "active" : "archived";
                const ok = await confirmDialog({
                  title: isArchived ? "Aktifkan kembali undangan?" : "Arsipkan undangan ini?",
                  text: isArchived
                    ? `Undangan "${editing.nama_anak}" akan kembali dapat diakses oleh tamu.`
                    : `Halaman publik /u/${editing.slug} akan menampilkan pemberitahuan acara telah berlangsung dan formulir RSVP ditutup.`,
                  confirmText: isArchived ? "Ya, Aktifkan" : "Ya, Arsipkan",
                  icon: isArchived ? "question" : "warning",
                });
                if (ok) void onToggleArchive(nextStatus);
              }}
              className={isArchived ? styles.btnPrimary : styles.btnAmber}
            >
              <IconRefresh size={14} />
              <span>
                {archiving
                  ? "Memproses..."
                  : isArchived
                    ? "Aktifkan Kembali"
                    : "Arsipkan Undangan"}
              </span>
            </button>
          </div>

          <p className={styles.subGroupNote}>
            {isArchived ? (
              <>
                Undangan ini sedang berada di tab <strong>Arsip</strong>. Tautan publik{" "}
                <code>/u/{editing.slug}</code> saat ini menampilkan halaman pemberitahuan sopan{" "}
                <em>&ldquo;Acara Telah Berlangsung&rdquo;</em> dan formulir RSVP otomatis ditutup.
              </>
            ) : (
              <>
                Gunakan <strong>Arsipkan</strong> saat acara sudah selesai namun Anda masih ingin
                menyimpan daftar tamu ({totalTamu} tamu) dan buku RSVP ({totalRsvp} ucapan) untuk
                sementara waktu. Undangan arsip pindah ke tab <strong>Arsip</strong> di sidebar.
              </>
            )}
          </p>

          {statusNotice ? (
            <div
              role="status"
              className={`${styles.alert} ${
                statusNotice.tipe === "success" ? styles.alertSuccess : styles.alertError
              }`}
              style={{ marginTop: 4 }}
            >
              <div className={styles.alertBody}>
                <span>{statusNotice.tipe === "success" ? "✓" : "⚠"}</span>
                <span>{statusNotice.text}</span>
              </div>
            </div>
          ) : null}
        </div>

        {/* SUBGROUP B: ZONA BERBAHAYA - HAPUS PERMANEN */}
        <div className={styles.dangerBox}>
          <div className={styles.subGroupHead}>
            <div>
              <h3 className={styles.dangerTitle}>Zona Berbahaya · Hapus Permanen</h3>
              <p className={styles.dangerDesc}>
                Menghapus undangan <strong>{editing.nama_anak}</strong> (<code>{editing.slug}</code>)
                akan menghapus permanen seluruh <strong>{totalTamu} data tamu</strong>,{" "}
                <strong>{totalRsvp} ucapan RSVP</strong>, serta <strong>foto &amp; audio</strong>{" "}
                yang terunggah. Riwayat pesanan di halaman <em>Pesanan Masuk</em> tetap tersimpan.
              </p>
            </div>

            <button
              type="button"
              disabled={archiving || deleting}
              onClick={openDeleteModal}
              className={styles.btnDanger}
            >
              <IconTrash size={14} />
              <span>Hapus Undangan Permanen</span>
            </button>
          </div>
        </div>
      </article>

      {/* MODAL KONFIRMASI HAPUS PERMANEN */}
      {showDeleteModal ? (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) setShowDeleteModal(false);
          }}
        >
          <div className={styles.modalBox}>
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.modalEyebrow}>Konfirmasi Penghapusan</p>
                <h3 id="delete-modal-title" className={styles.modalTitle}>
                  Hapus Undangan Permanen?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => !deleting && setShowDeleteModal(false)}
                className={styles.alertClose}
                aria-label="Tutup modal"
              >
                ✕
              </button>
            </div>

            <div className={styles.modalBody}>
              <p className={styles.modalLead}>
                Tindakan ini <strong>tidak dapat dibatalkan</strong>. Seluruh data undangan, daftar
                tamu ({totalTamu}), ucapan RSVP ({totalRsvp}), serta file foto dan musik akan
                dihapus permanen dari database.
              </p>

              <div className={styles.field}>
                <label htmlFor="confirm-delete-slug" className={styles.fieldLabel}>
                  Ketik slug undangan untuk konfirmasi
                </label>
                <p className={styles.fieldHint}>
                  Salin atau ketik tepat: <code className={styles.slugBadge}>{editing.slug}</code>
                </p>
                <input
                  id="confirm-delete-slug"
                  type="text"
                  autoFocus
                  value={confirmInput}
                  onChange={(e) => {
                    setConfirmInput(e.target.value);
                    setModalError("");
                  }}
                  placeholder={editing.slug}
                  className={`${styles.input} ${styles.inputMono}`}
                />
              </div>

              {modalError ? <div className={styles.warningBox}>{modalError}</div> : null}
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className={styles.btnSecondary}
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!slugMatches || deleting}
                onClick={handleConfirmDelete}
                className={styles.btnDanger}
              >
                <IconTrash size={14} />
                <span>{deleting ? "Menghapus..." : "Ya, Hapus Permanen"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
