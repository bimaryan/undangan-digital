"use client";

import React from "react";
import { IconUserPlus } from "@/components/icons";
import styles from "../kelola.module.css";

type AddGuestCardProps = {
  modeTambah: "single" | "bulk";
  namaTamuBaru: string;
  inputBanyakTamu: string;
  prosesTambah: boolean;
  onChangeMode: (mode: "single" | "bulk") => void;
  onChangeNama: (val: string) => void;
  onChangeBanyak: (val: string) => void;
  onSubmitSingle: (e: React.FormEvent) => void;
  onSubmitBulk: () => void;
};

export function AddGuestCard({
  modeTambah,
  namaTamuBaru,
  inputBanyakTamu,
  prosesTambah,
  onChangeMode,
  onChangeNama,
  onChangeBanyak,
  onSubmitSingle,
  onSubmitBulk,
}: AddGuestCardProps) {
  const detectedBulkCount = inputBanyakTamu
    .split("\n")
    .filter((b) => b.trim().length > 0).length;

  return (
    <article className={styles.card}>
      <div className={styles.cardContent}>
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderLeft}>
            <span className={styles.cardIconBox}>
              <IconUserPlus size={16} />
            </span>
            <div className={styles.cardHeaderText}>
              <h2 className={styles.cardTitle}>Tambah Tamu Undangan</h2>
              <p className={styles.cardDesc}>
                Tambahkan nama perorangan atau rombongan keluarga untuk dibuatkan tautan undangan khusus.
              </p>
            </div>
          </div>

          <div className={styles.segmentWrap} role="tablist" aria-label="Mode tambah tamu">
            <button
              type="button"
              role="tab"
              aria-selected={modeTambah === "single"}
              onClick={() => onChangeMode("single")}
              className={`${styles.segmentBtn} ${
                modeTambah === "single" ? styles.segmentBtnActive : ""
              }`}
            >
              Satu Tamu
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={modeTambah === "bulk"}
              onClick={() => onChangeMode("bulk")}
              className={`${styles.segmentBtn} ${
                modeTambah === "bulk" ? styles.segmentBtnActive : ""
              }`}
            >
              Import Banyak
            </button>
          </div>
        </div>

        {modeTambah === "single" ? (
          <form onSubmit={onSubmitSingle} className={styles.singleFormRow}>
            <input
              type="text"
              value={namaTamuBaru}
              onChange={(e) => onChangeNama(e.target.value)}
              placeholder="Contoh: Bpk. H. Ahmad & Keluarga, dr. Rian, atau Sahabat Hendra"
              aria-label="Nama tamu undangan"
              disabled={prosesTambah}
              className={`${styles.input} ${styles.inputPill}`}
            />
            <button
              type="submit"
              disabled={prosesTambah || !namaTamuBaru.trim()}
              className={`${styles.btnPrimary} ${styles.btnSubmitSingle}`}
            >
              <IconUserPlus size={14} />
              <span>{prosesTambah ? "Menyimpan..." : "Simpan Tamu"}</span>
            </button>
          </form>
        ) : (
          <div className={styles.bulkWrap}>
            <div className={styles.bulkTip}>
              <strong>Tips:</strong> Salin daftar nama tamu dari WhatsApp atau Excel, lalu tempel di bawah dengan format{" "}
              <strong>1 nama per baris</strong>.
            </div>
            <textarea
              rows={5}
              value={inputBanyakTamu}
              onChange={(e) => onChangeBanyak(e.target.value)}
              placeholder={"Bpk. H. Supardi & Keluarga\nIbu Hj. Aminah\nBpk. Rusdi - Ibu Titin\ndr. Hendrawan & Istri\nKeluarga Besar Bani Kastam"}
              aria-label="Daftar banyak nama tamu"
              disabled={prosesTambah}
              className={styles.textarea}
            />
            <div className={styles.bulkFooter}>
              <span className={styles.bulkCount}>
                Terdeteksi: <strong>{detectedBulkCount}</strong> nama tamu
              </span>
              <button
                type="button"
                onClick={onSubmitBulk}
                disabled={prosesTambah || detectedBulkCount === 0}
                className={styles.btnPrimary}
              >
                <IconUserPlus size={14} />
                <span>{prosesTambah ? "Menyimpan Semua..." : "Import Semua Tamu"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
