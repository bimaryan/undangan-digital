"use client";

import React from "react";
import { IconCheckCircle, IconClock, IconXCircle } from "@/components/icons";
import styles from "../kelola.module.css";

type EditGuestModalProps = {
  editNama: string;
  editHadir: boolean | null;
  editUcapan: string;
  onChangeNama: (val: string) => void;
  onChangeHadir: (val: boolean | null) => void;
  onChangeUcapan: (val: string) => void;
  onClose: () => void;
  onSave: () => void;
};

export function EditGuestModal({
  editNama,
  editHadir,
  editUcapan,
  onChangeNama,
  onChangeHadir,
  onChangeUcapan,
  onClose,
  onSave,
}: EditGuestModalProps) {
  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-edit-tamu-title"
    >
      <div className={styles.modalCard}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/flora-tr.png" alt="" aria-hidden="true" className={styles.modalFloraTr} />

        <div className={styles.modalBody}>
          <div className={styles.modalHeader}>
            <h3 id="modal-edit-tamu-title" className={styles.modalTitle}>
              Edit Tamu &amp; Kehadiran
            </h3>
            <button type="button" onClick={onClose} className={styles.modalClose} aria-label="Tutup modal">
              ✕
            </button>
          </div>

          <p className={styles.modalLead}>
            Perbarui ejaan nama tamu atau catat konfirmasi kehadiran bila tamu mengabari secara langsung.
          </p>

          <div className={styles.modalFields}>
            <div>
              <label htmlFor="edit-tamu-nama" className={styles.fieldLabel}>
                Nama Tamu
              </label>
              <input
                id="edit-tamu-nama"
                type="text"
                value={editNama}
                onChange={(e) => onChangeNama(e.target.value)}
                placeholder="Nama Lengkap Tamu"
                autoFocus
                className={styles.input}
              />
            </div>

            <div>
              <span className={styles.fieldLabel}>Status Kehadiran</span>
              <div className={styles.statusChoiceGrid}>
                <button
                  type="button"
                  onClick={() => onChangeHadir(true)}
                  className={`${styles.statusChoiceBtn} ${
                    editHadir === true ? styles.statusChoiceHadir : ""
                  }`}
                >
                  <IconCheckCircle size={13} />
                  <span>Hadir</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeHadir(false)}
                  className={`${styles.statusChoiceBtn} ${
                    editHadir === false ? styles.statusChoiceAbsen : ""
                  }`}
                >
                  <IconXCircle size={13} />
                  <span>Berhalangan</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeHadir(null)}
                  className={`${styles.statusChoiceBtn} ${
                    editHadir === null ? styles.statusChoiceNeutral : ""
                  }`}
                >
                  <IconClock size={13} />
                  <span>Belum Tahu</span>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="edit-tamu-ucapan" className={styles.fieldLabel}>
                Catatan / Ucapan Do&apos;a
              </label>
              <textarea
                id="edit-tamu-ucapan"
                rows={3}
                value={editUcapan}
                onChange={(e) => onChangeUcapan(e.target.value)}
                placeholder="Ucapan dan do'a restu dari tamu..."
                className={`${styles.textarea} ${styles.textareaSerif}`}
                style={{ minHeight: 96 }}
              />
            </div>
          </div>

          <div className={styles.modalActions}>
            <button type="button" onClick={onClose} className={styles.btnSecondary}>
              Batal
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={!editNama.trim()}
              className={styles.btnPrimary}
            >
              Simpan Perubahan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
