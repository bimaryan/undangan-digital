"use client";

import React, { useEffect, useState } from "react";
import { IconCheck, IconCopy, IconExternalLink, IconLock, IconSparkles } from "@/components/icons";
import { getCategoryById, THEMES, type CategoryId } from "@/lib/catalog";
import type { AdminUndangan } from "./types";
import styles from "../admin.module.css";

type CustomThemeOption = {
  id: number;
  slug: string;
  name: string;
  category: CategoryId;
  status: "draft" | "published";
};

type SectionIdentitasProps = {
  editing: AdminUndangan;
  slugUnlocked: boolean;
  copiedHostLink: boolean;
  tokenUnsaved: boolean;
  hostAccessPath: string;
  onUpdate: (patch: Partial<AdminUndangan>) => void;
  onToggleSlugLock: () => void;
  onGenerateToken: () => void;
  onCopyHostLink: () => void;
};

export function SectionIdentitas({
  editing,
  slugUnlocked,
  copiedHostLink,
  tokenUnsaved,
  hostAccessPath,
  onUpdate,
  onToggleSlugLock,
  onGenerateToken,
  onCopyHostLink,
}: SectionIdentitasProps) {
  const [customThemes, setCustomThemes] = useState<CustomThemeOption[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/themes", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.themes)) return;
        setCustomThemes(
          data.themes.filter((t: CustomThemeOption) => t.status === "published")
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <span className={styles.sectionBadge}>01</span>
          <div className={styles.cardHeaderText}>
            <h2 className={styles.cardTitle}>Sampul Depan &amp; Akses Tuan Rumah</h2>
            <p className={styles.cardDesc}>
              Atur teks yang muncul di halaman sampul depan serta tautan panel khusus untuk tuan rumah.
            </p>
          </div>
        </div>
      </div>

      {/* SUBGROUP A: AKSES TUAN RUMAH */}
      <div className={styles.softBox}>
        <div className={styles.subGroupHead}>
          <h3 className={styles.subGroupTitle}>
            <span>Token Akses Tuan Rumah</span>
            <span className={styles.subGroupBadge}>Tanpa Password</span>
          </h3>
          <div className={styles.actionRow}>
            <button
              type="button"
              onClick={onGenerateToken}
              className={`${styles.btnSecondary} ${styles.btnSmall}`}
            >
              <IconSparkles size={13} />
              <span>Buat Token</span>
            </button>
            <button
              type="button"
              onClick={onCopyHostLink}
              className={`${styles.btnPrimary} ${styles.btnSmall}`}
            >
              {copiedHostLink ? <IconCheck size={13} /> : <IconCopy size={13} />}
              <span>{copiedHostLink ? "Tersalin" : "Salin Link"}</span>
            </button>
            <a
              href={hostAccessPath}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.btnSecondary} ${styles.btnSmall}`}
            >
              <span>Buka Panel</span>
              <IconExternalLink size={12} />
            </a>
          </div>
        </div>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <div className={styles.fieldLabelRow}>
              <label htmlFor="field-token" className={styles.fieldLabel}>
                Kode Token Tuan Rumah
              </label>
            </div>
            <div className={styles.prefixInputWrap}>
              <span className={styles.prefixTag}>#token=</span>
              <input
                id="field-token"
                type="text"
                value={editing.akses_token || ""}
                onChange={(e) =>
                  onUpdate({
                    akses_token: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""),
                  })
                }
                placeholder="keluarga-budi"
                maxLength={32}
                className={`${styles.input} ${styles.inputMono} ${styles.prefixInput}`}
              />
            </div>
            <p className={styles.fieldHint}>
              6–32 karakter (huruf kecil, angka, tanda minus/garis bawah). Mengubah token otomatis memutus sesi lama.
            </p>
          </div>

          <div className={styles.field}>
            <div className={styles.fieldLabelRow}>
              <label htmlFor="field-slug" className={styles.fieldLabel}>
                Slug URL Undangan
              </label>
              <button
                type="button"
                onClick={onToggleSlugLock}
                className={`${styles.btnSecondary} ${styles.btnMini}`}
              >
                <IconLock size={11} />
                <span>{slugUnlocked ? "Kunci Slug" : "Ubah Slug"}</span>
              </button>
            </div>
            <div className={styles.prefixInputWrap}>
              <span className={styles.prefixTag}>/u/</span>
              <input
                id="field-slug"
                type="text"
                disabled={!slugUnlocked}
                value={editing.slug}
                onChange={(e) => onUpdate({ slug: e.target.value })}
                placeholder="slug-url-undangan"
                className={`${styles.input} ${styles.inputMono} ${styles.prefixInput}`}
              />
            </div>
            <p className={styles.fieldHint}>
              {slugUnlocked
                ? "Hati-hati: mengganti slug akan mengubah alamat URL undangan dan membuat tautan lama tidak berlaku."
                : "Terkunci agar alamat tautan undangan tidak berubah secara tidak sengaja."}
            </p>
          </div>
        </div>

        <div className={styles.urlPreviewBar}>
          <span className={styles.urlPreviewLabel}>Tautan Panel Tuan Rumah</span>
          <code className={styles.urlPreviewCode}>{hostAccessPath}</code>
        </div>

        {tokenUnsaved ? (
          <div className={styles.warningBox}>
            <strong>Token baru belum tersimpan ke database.</strong> Klik tombol{" "}
            <strong>Simpan Perubahan</strong> terlebih dahulu agar token dan tautan di atas aktif.
          </div>
        ) : null}
      </div>

      {/* SUBGROUP B: TEKS SAMPUL */}
      <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
        <div className={styles.subGroupHead}>
          <h3 className={styles.subGroupTitle}>Teks Halaman Sampul (Cover)</h3>
        </div>
        <p className={styles.subGroupNote}>
          Seluruh teks di bawah ini tampil di bagian sampul pembuka saat tamu pertama kali membuka tautan undangan.
        </p>

        <div className={styles.grid2}>
          <div className={`${styles.field} ${styles.colSpan2}`}>
            <label htmlFor="field-nama-anak" className={styles.fieldLabel}>
              Nama Lengkap Anak / Mempelai
            </label>
            <input
              id="field-nama-anak"
              type="text"
              value={editing.nama_anak}
              onChange={(e) => onUpdate({ nama_anak: e.target.value })}
              placeholder="Contoh: Zayyan Arkana Alfarizqi"
              className={`${styles.input} ${styles.inputStrong}`}
            />
            <p className={styles.fieldHint}>
              Tampil paling menonjol dengan huruf kaligrafi di sampul depan dan bagian utama acara.
            </p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-tema" className={styles.fieldLabel}>
              Tema &amp; Kategori Undangan
            </label>
            <select
              id="field-tema"
              value={editing.tema_id || "biru-lavender"}
              onChange={(e) => {
                const val = e.target.value;
                const chosenBuiltIn = THEMES.find((t) => t.id === val);
                const chosenCustom = customThemes.find((t) => t.slug === val);
                onUpdate({
                  tema_id: val,
                  kategori: chosenBuiltIn
                    ? chosenBuiltIn.category
                    : chosenCustom
                    ? chosenCustom.category
                    : editing.kategori || "khitanan",
                });
              }}
              className={styles.select}
            >
              {customThemes.length > 0 ? (
                <optgroup label="Tema Buatan Studio (Custom)">
                  {customThemes.map((ct) => {
                    const cat = getCategoryById(ct.category);
                    return (
                      <option key={`custom-${ct.id}`} value={ct.slug}>
                        ★ {ct.name} — {cat.label} (Studio)
                      </option>
                    );
                  })}
                </optgroup>
              ) : null}
              <optgroup label="Tema Bawaan Katalog">
                {THEMES.map((theme) => {
                  const cat = getCategoryById(theme.category);
                  return (
                    <option key={theme.id} value={theme.id}>
                      {theme.name} — {cat.label}
                      {theme.hasLiveDemo ? " (Aktif)" : " (Segera hadir)"}
                    </option>
                  );
                })}
              </optgroup>
            </select>
            <p className={styles.fieldHint}>
              Menentukan tampilan tema saat tamu membuka tautan undangan.
            </p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-label-acara" className={styles.fieldLabel}>
              Label Jenis Acara
            </label>
            <input
              id="field-label-acara"
              type="text"
              value={editing.label_acara || ""}
              onChange={(e) => onUpdate({ label_acara: e.target.value })}
              placeholder="Khitanan :"
              className={styles.input}
            />
            <p className={styles.fieldHint}>Muncul tepat di atas nama utama.</p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-judul-sampul" className={styles.fieldLabel}>
              Judul Sampul Atas
            </label>
            <input
              id="field-judul-sampul"
              type="text"
              value={editing.judul_sampul || ""}
              onChange={(e) => onUpdate({ judul_sampul: e.target.value })}
              placeholder="UNDANGAN"
              className={styles.input}
            />
            <p className={styles.fieldHint}>Teks kecil paling atas di sampul depan.</p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-tanggal-sampul" className={styles.fieldLabel}>
              Teks Tanggal di Sampul Depan
            </label>
            <input
              id="field-tanggal-sampul"
              type="text"
              value={editing.tanggal_sampul || ""}
              onChange={(e) => onUpdate({ tanggal_sampul: e.target.value })}
              placeholder="Rabu, 18 November 2026"
              className={styles.input}
            />
            <p className={styles.fieldHint}>Khusus teks tanggal ringkas pada halaman sampul.</p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-nama-ortu" className={styles.fieldLabel}>
              Nama Orang Tua
            </label>
            <input
              id="field-nama-ortu"
              type="text"
              value={editing.nama_orang_tua}
              onChange={(e) => onUpdate({ nama_orang_tua: e.target.value })}
              placeholder="Bpk. Kastam - Ibu Sarinih"
              className={styles.input}
            />
            <p className={styles.fieldHint}>Tampil di bagian penutup salam undangan.</p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-sekeluarga" className={styles.fieldLabel}>
              Teks Penutup Keluarga
            </label>
            <input
              id="field-sekeluarga"
              type="text"
              value={editing.sekeluarga || ""}
              onChange={(e) => onUpdate({ sekeluarga: e.target.value })}
              placeholder="Sekeluarga"
              className={styles.input}
            />
            <p className={styles.fieldHint}>Muncul tepat di bawah nama orang tua.</p>
          </div>
        </div>
      </div>
    </article>
  );
}
