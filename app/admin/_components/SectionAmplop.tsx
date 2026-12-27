"use client";

import React from "react";
import { IconPlus, IconTrash } from "@/components/icons";
import { getCategoryEditorMeta } from "@/lib/editorCategoryMeta";
import type { AdminUndangan } from "./types";
import styles from "../admin.module.css";

type SectionAmplopProps = {
  editing: AdminUndangan;
  onUpdate: (patch: Partial<AdminUndangan>) => void;
};

export function SectionAmplop({ editing, onUpdate }: SectionAmplopProps) {
  const catMeta = getCategoryEditorMeta(editing.kategori);
  const isEvent = editing.kategori === "event";
  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <span className={styles.sectionBadge}>05</span>
          <div>
            <h2 className={styles.cardTitle}>
              {isEvent
                ? "Pembayaran Tiket / Kontribusi Event & Penutup"
                : "Amplop Digital & Penutup Halaman"}
            </h2>
            <p className={styles.cardDesc}>
              {isEvent
                ? "Opsional untuk rekening pembayaran tiket/HTM, biaya registrasi, donasi acara, atau dukungan sponsor, serta ucapan penutup halaman."
                : "Daftar rekening bank atau e-wallet tanda kasih serta ucapan footer paling bawah."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onUpdate({
              rekening: [...editing.rekening, { type: "bank", label: "", no: "", name: "" }],
            })
          }
          className={`${styles.btnSecondary} ${styles.btnSmall}`}
        >
          <IconPlus />
          <span>Tambah Rekening</span>
        </button>
      </div>

      {editing.rekening.length === 0 ? (
        <div className={styles.emptyState}>
          Belum ada rekening atau e-wallet. Klik <strong>Tambah Rekening</strong> untuk menambahkan opsi amplop digital.
        </div>
      ) : (
        <div className={styles.repeaterList}>
          {editing.rekening.map((item, i) => (
            <div key={i} className={styles.repeaterItem}>
              <div className={styles.repeaterItemHead}>
                <span className={styles.repeaterIndex}>
                  <span className={styles.repeaterPill}>
                    {item.type === "wallet" ? "E-Wallet" : "Bank"} #{i + 1}
                  </span>
                  <span>{item.label.trim() || "Rekening Baru"}</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      rekening: editing.rekening.filter((_, idx) => idx !== i),
                    })
                  }
                  className={styles.btnDangerGhost}
                >
                  <IconTrash />
                  <span>Hapus</span>
                </button>
              </div>

              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label htmlFor={`rek-type-${i}`} className={styles.fieldLabel}>
                    Tipe Tujuan
                  </label>
                  <select
                    id={`rek-type-${i}`}
                    value={item.type}
                    onChange={(e) => {
                      const arr = [...editing.rekening];
                      arr[i] = { ...arr[i], type: e.target.value as "bank" | "wallet" };
                      onUpdate({ rekening: arr });
                    }}
                    className={styles.select}
                  >
                    <option value="bank">Transfer Bank</option>
                    <option value="wallet">E-Wallet</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor={`rek-label-${i}`} className={styles.fieldLabel}>
                    Nama Bank / E-Wallet
                  </label>
                  <input
                    id={`rek-label-${i}`}
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const arr = [...editing.rekening];
                      arr[i] = { ...arr[i], label: e.target.value };
                      onUpdate({ rekening: arr });
                    }}
                    placeholder="BCA / BRI / DANA / OVO"
                    className={`${styles.input} ${styles.inputStrong}`}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor={`rek-no-${i}`} className={styles.fieldLabel}>
                    Nomor Rekening / Nomor HP
                  </label>
                  <input
                    id={`rek-no-${i}`}
                    type="text"
                    value={item.no}
                    onChange={(e) => {
                      const arr = [...editing.rekening];
                      arr[i] = { ...arr[i], no: e.target.value };
                      onUpdate({ rekening: arr });
                    }}
                    placeholder="1234567890"
                    className={`${styles.input} ${styles.inputMono}`}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor={`rek-name-${i}`} className={styles.fieldLabel}>
                    Atas Nama Pemilik
                  </label>
                  <input
                    id={`rek-name-${i}`}
                    type="text"
                    value={item.name}
                    onChange={(e) => {
                      const arr = [...editing.rekening];
                      arr[i] = { ...arr[i], name: e.target.value };
                      onUpdate({ rekening: arr });
                    }}
                    placeholder="Nama sesuai rekening"
                    className={styles.input}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
        <div className={styles.field}>
          <label htmlFor="field-footer-text" className={styles.fieldLabel}>
            Ucapan Footer Penutup Halaman
          </label>
          <input
            id="field-footer-text"
            type="text"
            value={editing.footer_text || ""}
            onChange={(e) => onUpdate({ footer_text: e.target.value })}
            placeholder={catMeta.footerDefault}
            className={styles.input}
          />
          <p className={styles.fieldHint}>
            Kalimat penutup yang tampil di bagian paling bawah halaman undangan.
          </p>
        </div>
      </div>
    </article>
  );
}
