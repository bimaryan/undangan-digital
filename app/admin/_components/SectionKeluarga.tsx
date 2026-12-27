"use client";

import React from "react";
import { IconPlus, IconTrash } from "@/components/icons";
import { getCategoryEditorMeta } from "@/lib/editorCategoryMeta";
import type { AdminUndangan } from "./types";
import styles from "../admin.module.css";

type SectionKeluargaProps = {
  editing: AdminUndangan;
  onUpdate: (patch: Partial<AdminUndangan>) => void;
};

export function SectionKeluarga({ editing, onUpdate }: SectionKeluargaProps) {
  const catMeta = getCategoryEditorMeta(editing.kategori);
  const isEvent = editing.kategori === "event";
  const isReuni = editing.kategori === "reuni" || isEvent;
  const hasCommitteeFeature =
    !Array.isArray(editing.fitur) ||
    editing.fitur.length === 0 ||
    editing.fitur.includes("susunan_kepanitiaan");
  const hasTurutFeature =
    !Array.isArray(editing.fitur) ||
    editing.fitur.length === 0 ||
    editing.fitur.includes("turut_mengundang");
  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <span className={styles.sectionBadge}>04</span>
          <div>
            <h2 className={styles.cardTitle}>
              {isEvent
                ? "Panitia, Kontak PIC & Partner Event"
                : isReuni
                  ? "Kepanitiaan, Sambutan & Turut Mengundang"
                  : "Keluarga, Do'a & Turut Mengundang"}
            </h2>
            <p className={styles.cardDesc}>
              {isEvent
                ? "Daftar susunan kepanitiaan/penyelenggara, kontak narahubung (WhatsApp PIC), deskripsi event, serta partner/sponsor pendukung."
                : isReuni
                  ? "Daftar susunan kepanitiaan/penyelenggara acara, sekretariat, sambutan panitia, serta pihak yang turut mengundang."
                  : "Daftar tuan rumah yang berbahagia, alamat kediaman, kutipan doa, serta kerabat yang turut mengundang."}
            </p>
          </div>
        </div>
      </div>

      {/* SUBGROUP A: KAMI YANG BERBAHAGIA / SUSUNAN KEPANITIAAN */}
      <div className={styles.subGroup}>
        <div className={styles.subGroupHead}>
          <h3 className={styles.subGroupTitle}>
            <span>
              {isReuni ? "A. Susunan Kepanitiaan (Penyelenggara)" : "A. Kami yang Berbahagia (Tuan Rumah)"}
            </span>
            <span className={styles.subGroupBadge}>
              {isReuni
                ? `${editing.orang_berbahagia.length} Panitia · ${hasCommitteeFeature ? "Aktif" : "Nonaktif"}`
                : `${editing.orang_berbahagia.length} Orang`}
            </span>
          </h3>
          <button
            type="button"
            onClick={() =>
              onUpdate({
                orang_berbahagia: [...editing.orang_berbahagia, { nama: "", keterangan: "" }],
              })
            }
            className={`${styles.btnSecondary} ${styles.btnSmall}`}
          >
            <IconPlus />
            <span>{isReuni ? "Tambah Panitia" : "Tambah Tuan Rumah"}</span>
          </button>
        </div>
        <p className={styles.subGroupNote}>
          Nama di bawah juga otomatis digunakan pada template pesan WhatsApp undangan.
        </p>

        {editing.orang_berbahagia.length === 0 ? (
          <div className={styles.emptyState}>
            Belum ada data tuan rumah. Klik <strong>Tambah Tuan Rumah</strong> untuk menambahkan.
          </div>
        ) : (
          <div className={styles.repeaterList}>
            {editing.orang_berbahagia.map((item, i) => (
              <div key={i} className={styles.repeaterItem}>
                <div className={styles.repeaterItemHead}>
                  <span className={styles.repeaterIndex}>
                    <span className={styles.repeaterPill}>#{i + 1}</span>
                    <span>{item.nama.trim() || "Tuan Rumah Baru"}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        orang_berbahagia: editing.orang_berbahagia.filter((_, idx) => idx !== i),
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
                    <label htmlFor={`host-name-${i}`} className={styles.fieldLabel}>
                      Nama Lengkap
                    </label>
                    <input
                      id={`host-name-${i}`}
                      type="text"
                      value={item.nama}
                      onChange={(e) => {
                        const arr = [...editing.orang_berbahagia];
                        arr[i] = { ...arr[i], nama: e.target.value };
                        onUpdate({ orang_berbahagia: arr });
                      }}
                      placeholder={catMeta.hostNamePlaceholder}
                      className={`${styles.input} ${styles.inputStrong}`}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor={`host-desc-${i}`} className={styles.fieldLabel}>
                      {catMeta.hostDescLabel}
                    </label>
                    <textarea
                      id={`host-desc-${i}`}
                      rows={2}
                      value={item.keterangan}
                      onChange={(e) => {
                        const arr = [...editing.orang_berbahagia];
                        arr[i] = { ...arr[i], keterangan: e.target.value };
                        onUpdate({ orang_berbahagia: arr });
                      }}
                      placeholder={catMeta.hostDescPlaceholder}
                      className={styles.textarea}
                      style={{ minHeight: 72 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SUBGROUP B: ALAMAT & AYAT / SEKRETARIAT, KONTAK PIC & DESKRIPSI EVENT */}
      <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
        <h3 className={styles.subGroupTitle}>
          {isEvent
            ? "B. Sekretariat / Venue Desk, Kontak PIC & Deskripsi Event"
            : "B. Alamat Kediaman & Kutipan Do'a"}
        </h3>

        {isEvent ? (
          <div className={styles.grid2} style={{ marginBottom: 14 }}>
            <div className={styles.field}>
              <label htmlFor="field-event-contact-name" className={styles.fieldLabel}>
                Nama Narahubung / PIC Panitia (Opsional)
              </label>
              <input
                id="field-event-contact-name"
                type="text"
                value={editing.event_contact_name || ""}
                onChange={(e) => onUpdate({ event_contact_name: e.target.value })}
                placeholder="Contoh: Sinta (Desk Registrasi & Informasi)"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="field-event-contact-wa" className={styles.fieldLabel}>
                Nomor WhatsApp PIC Panitia (Opsional)
              </label>
              <input
                id="field-event-contact-wa"
                type="text"
                value={editing.event_contact_wa || ""}
                onChange={(e) => onUpdate({ event_contact_wa: e.target.value })}
                placeholder="Contoh: 081234567890 atau 6281234567890"
                className={`${styles.input} ${styles.inputMono}`}
              />
              <p className={styles.fieldHint}>
                Menampilkan tombol cepat &ldquo;Hubungi Panitia via WhatsApp&rdquo; di undangan.
              </p>
            </div>
          </div>
        ) : null}

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label htmlFor="field-alamat-keluarga" className={styles.fieldLabel}>
              {isEvent ? "Alamat Sekretariat / Venue Desk" : "Alamat Keluarga Tuan Rumah"}
            </label>
            <textarea
              id="field-alamat-keluarga"
              rows={4}
              value={editing.alamat_keluarga || ""}
              onChange={(e) => onUpdate({ alamat_keluarga: e.target.value })}
              placeholder={catMeta.alamatKeluargaPlaceholder}
              className={styles.textarea}
            />
            <p className={styles.fieldHint}>
              {isEvent
                ? "Ditampilkan di bawah kartu Susunan Kepanitiaan. Tekan Enter untuk baris baru."
                : "Ditampilkan di bagian bawah kartu Kami yang Berbahagia. Tekan Enter untuk baris baru."}
            </p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-ayat" className={styles.fieldLabel}>
              {catMeta.ayatLabel}
            </label>
            <textarea
              id="field-ayat"
              rows={4}
              value={editing.ayat || ""}
              onChange={(e) => onUpdate({ ayat: e.target.value })}
              placeholder={catMeta.ayatPlaceholder}
              className={`${styles.textarea} ${styles.textareaSerif}`}
            />
            <p className={styles.fieldHint}>
              {isEvent
                ? "Ditampilkan sebagai sambutan atau deskripsi utama di halaman acara."
                : "Ditampilkan dengan gaya miring (italic) sebagai pemanis di halaman keluarga."}
            </p>
          </div>
        </div>
      </div>

      {/* SUBGROUP C: TURUT MENGUNDANG / PARTNER & KOMUNITAS PENDUKUNG */}
      <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
        <div className={styles.subGroupHead}>
          <h3 className={styles.subGroupTitle}>
            <span>
              {isEvent
                ? "C. Partner, Sponsor & Komunitas Pendukung"
                : "C. Turut Mengundang"}
            </span>
            <span className={styles.subGroupBadge}>
              {editing.turut_mengundang.length} Baris · {hasTurutFeature ? "Aktif" : "Nonaktif"}
            </span>
          </h3>
          <button
            type="button"
            onClick={() =>
              onUpdate({
                turut_mengundang: [...editing.turut_mengundang, ""],
              })
            }
            className={`${styles.btnSecondary} ${styles.btnSmall}`}
          >
            <IconPlus />
            <span>{isEvent ? "Tambah Partner / Pendukung" : "Tambah Kerabat"}</span>
          </button>
        </div>

        {editing.turut_mengundang.length === 0 ? (
          <div className={styles.emptyState}>
            {isEvent ? (
              <>
                Belum ada daftar partner atau pendukung. Klik{" "}
                <strong>Tambah Partner / Pendukung</strong> bila diperlukan.
              </>
            ) : (
              <>
                Belum ada daftar turut mengundang. Klik <strong>Tambah Kerabat</strong> bila
                diperlukan.
              </>
            )}
          </div>
        ) : (
          <div className={styles.repeaterList}>
            {editing.turut_mengundang.map((item, i) => (
              <div key={i} className={styles.simpleRow}>
                <span className={styles.rowNumber}>{i + 1}</span>
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const arr = [...editing.turut_mengundang];
                    arr[i] = e.target.value;
                    onUpdate({ turut_mengundang: arr });
                  }}
                  placeholder={
                    isEvent
                      ? "Nama partner, sponsor, media partner, atau komunitas pendukung"
                      : "Nama kerabat yang turut mengundang"
                  }
                  aria-label={
                    isEvent
                      ? `Partner atau pendukung ke-${i + 1}`
                      : `Kerabat turut mengundang ke-${i + 1}`
                  }
                  className={styles.input}
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      turut_mengundang: editing.turut_mengundang.filter((_, idx) => idx !== i),
                    })
                  }
                  className={styles.iconTrashBtn}
                  title="Hapus baris"
                  aria-label={`Hapus baris ke-${i + 1}`}
                >
                  <IconTrash />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
