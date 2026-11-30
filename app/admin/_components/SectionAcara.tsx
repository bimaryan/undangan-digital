"use client";

import React from "react";
import { IconExternalLink } from "@/components/icons";
import type { AdminUndangan } from "./types";
import styles from "../admin.module.css";

type SectionAcaraProps = {
  editing: AdminUndangan;
  onUpdate: (patch: Partial<AdminUndangan>) => void;
};

export function SectionAcara({ editing, onUpdate }: SectionAcaraProps) {
  return (
    <article id="acara" className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <span className={styles.sectionBadge}>03</span>
          <div>
            <h2 className={styles.cardTitle}>Waktu, Jadwal &amp; Lokasi Acara</h2>
            <p className={styles.cardDesc}>
              Dipisahkan antara target timer hitung mundur, teks tampilan jadwal, dan alamat peta agar tidak tertukar.
            </p>
          </div>
        </div>
      </div>

      {/* SUBGROUP A: TARGET COUNTDOWN */}
      <div className={styles.softBox}>
        <div className={styles.subGroupHead}>
          <h3 className={styles.subGroupTitle}>
            <span>A. Target Hitung Mundur (Countdown)</span>
            <span className={styles.subGroupBadge}>Khusus Timer Otomatis</span>
          </h3>
        </div>
        <p className={styles.subGroupNote}>
          Dipakai sistem untuk menghitung sisa hari, jam, menit, dan detik menuju acara.
        </p>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label htmlFor="field-countdown-date" className={styles.fieldLabel}>
              Tanggal Target Countdown
            </label>
            <input
              id="field-countdown-date"
              type="date"
              value={
                editing.tanggal
                  ? typeof editing.tanggal === "string"
                    ? editing.tanggal.slice(0, 10)
                    : new Date(editing.tanggal).toISOString().slice(0, 10)
                  : ""
              }
              onChange={(e) => onUpdate({ tanggal: e.target.value })}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="field-countdown-time" className={styles.fieldLabel}>
              Jam Target Countdown (WIB)
            </label>
            <input
              id="field-countdown-time"
              type="time"
              value={editing.jam ? String(editing.jam).slice(0, 5) : ""}
              onChange={(e) => onUpdate({ jam: e.target.value })}
              className={styles.input}
            />
          </div>
        </div>
      </div>

      {/* SUBGROUP B: TEKS JADWAL */}
      <div className={styles.subGroup}>
        <h3 className={styles.subGroupTitle}>B. Teks Jadwal yang Ditampilkan ke Tamu</h3>
        <div className={styles.grid2}>
          <div className={styles.field}>
            <label htmlFor="field-hari" className={styles.fieldLabel}>
              Teks Hari Acara
            </label>
            <input
              id="field-hari"
              type="text"
              value={editing.hari_acara || ""}
              onChange={(e) => onUpdate({ hari_acara: e.target.value })}
              placeholder="Rabu malam Kamis"
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="field-tanggal-acara" className={styles.fieldLabel}>
              Teks Tanggal Acara
            </label>
            <input
              id="field-tanggal-acara"
              type="text"
              value={editing.tanggal_acara || ""}
              onChange={(e) => onUpdate({ tanggal_acara: e.target.value })}
              placeholder="18 – 19 November 2026"
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="field-jam-acara" className={styles.fieldLabel}>
              Teks Waktu / Jam Acara
            </label>
            <input
              id="field-jam-acara"
              type="text"
              value={editing.jam_acara || ""}
              onChange={(e) => onUpdate({ jam_acara: e.target.value })}
              placeholder="Pkl. 08.00 Wib s/d Selesai"
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="field-hiburan" className={styles.fieldLabel}>
              Hiburan Acara (Opsional)
            </label>
            <input
              id="field-hiburan"
              type="text"
              value={editing.hiburan || ""}
              onChange={(e) => onUpdate({ hiburan: e.target.value })}
              placeholder="Seni Reog Vikar Group"
              className={styles.input}
            />
          </div>

          <div className={`${styles.field} ${styles.colSpan2}`}>
            <label htmlFor="field-tempat-singkat" className={styles.fieldLabel}>
              Tempat &amp; Bulan Singkat (Header Undangan)
            </label>
            <input
              id="field-tempat-singkat"
              type="text"
              value={editing.tempat_singkat || ""}
              onChange={(e) => onUpdate({ tempat_singkat: e.target.value })}
              placeholder="Rambatan Kulon, November 2026"
              className={styles.input}
            />
            <p className={styles.fieldHint}>
              Ditampilkan sebagai penanda kota &amp; bulan di bagian atas halaman isi acara.
            </p>
          </div>
        </div>
      </div>

      {/* SUBGROUP C: LOKASI & MAPS */}
      <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
        <h3 className={styles.subGroupTitle}>C. Lokasi &amp; Tautan Peta</h3>
        <div className={styles.grid2}>
          <div className={`${styles.field} ${styles.colSpan2}`}>
            <label htmlFor="field-lokasi" className={styles.fieldLabel}>
              Alamat Lengkap Tempat Acara
            </label>
            <textarea
              id="field-lokasi"
              rows={3}
              value={editing.lokasi}
              onChange={(e) => onUpdate({ lokasi: e.target.value })}
              placeholder="Desa Rambatan Kulon (Bangkir) Rt. 07 Rw. 01 blok Kangkung Kec. Lohbener Kab. Indramayu"
              className={styles.textarea}
            />
            <p className={styles.fieldHint}>
              Alamat ini ditampilkan di kartu detail acara dan tombol petunjuk arah.
            </p>
          </div>

          <div className={`${styles.field} ${styles.colSpan2}`}>
            <label htmlFor="field-maps" className={styles.fieldLabel}>
              Tautan Google Maps
            </label>
            <div className={styles.inputWithBtn}>
              <input
                id="field-maps"
                type="text"
                value={editing.maps_url || ""}
                onChange={(e) => onUpdate({ maps_url: e.target.value })}
                placeholder="https://maps.app.goo.gl/..."
                className={`${styles.input} ${styles.inputMono}`}
              />
              {editing.maps_url ? (
                <a
                  href={editing.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnSecondary}
                >
                  <span>Uji Peta</span>
                  <IconExternalLink />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
