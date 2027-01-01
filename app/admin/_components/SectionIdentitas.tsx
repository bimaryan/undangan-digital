"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconLock,
  IconRefresh,
  IconSparkles,
} from "@/components/icons";
import { getCategoryById, THEMES, type CategoryId } from "@/lib/catalog";
import {
  EVENT_SUB_PRESETS,
  getCategoryEditorMeta,
  isDefaultOrEmptyCategoryText,
  SYUKURAN_SUB_PRESETS,
  type EventSubPreset,
  type SyukuranSubPreset,
} from "@/lib/editorCategoryMeta";
import {
  FEATURE_CATALOG,
  getCategoryGridSpec,
  getCategoryOrderPreset,
  getDefaultFeaturesForCategory,
  getRecommendedLayout,
  getRequiredFeaturesForCategory,
  type FeatureId,
  type LayoutId,
} from "@/lib/orderPresets";
import { toastInfo } from "@/lib/swal";
import type { AdminUndangan } from "./types";
import styles from "../admin.module.css";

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
  const activeCategory = (editing.kategori || "khitanan") as CategoryId;
  const catMeta = getCategoryEditorMeta(activeCategory);

  const [themeMetaMap, setThemeMetaMap] = useState<
    Record<string, { name: string; is_custom_request: boolean; request_client: string }>
  >({});

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/theme-prices", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.items)) return;
        const next: Record<
          string,
          { name: string; is_custom_request: boolean; request_client: string }
        > = {};
        for (const it of data.items) {
          if (!it || typeof it.tema_id !== "string") continue;
          next[it.tema_id] = {
            name: typeof it.name === "string" ? it.name : "",
            is_custom_request: it.is_custom_request === true,
            request_client: typeof it.request_client === "string" ? it.request_client : "",
          };
        }
        setThemeMetaMap(next);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const { publicThemes, requestThemes } = useMemo(() => {
    const pub: typeof THEMES = [];
    const req: typeof THEMES = [];
    for (const theme of THEMES) {
      const meta = themeMetaMap[theme.id];
      const isReq = meta ? meta.is_custom_request : Boolean(theme.isCustomRequest);
      if (isReq) req.push(theme);
      else pub.push(theme);
    }
    return { publicThemes: pub, requestThemes: req };
  }, [themeMetaMap]);

  const handleThemeChange = (nextThemeId: string) => {
    const chosenBuiltIn = THEMES.find((t) => t.id === nextThemeId);
    const nextCategory = (
      chosenBuiltIn ? chosenBuiltIn.category : activeCategory
    ) as CategoryId;

    const patch: Partial<AdminUndangan> = {
      tema_id: nextThemeId,
      kategori: nextCategory,
    };

    if (nextCategory !== activeCategory) {
      const nextFeatures = getDefaultFeaturesForCategory(nextCategory);
      const nextLayout = getRecommendedLayout(nextCategory, nextFeatures);
      const nextMeta = getCategoryEditorMeta(nextCategory);
      const nextGridSpec = getCategoryGridSpec(nextCategory, nextLayout);

      patch.fitur = nextFeatures;
      patch.layout_id = nextLayout;

      if (isDefaultOrEmptyCategoryText("judul_sampul", editing.judul_sampul)) {
        patch.judul_sampul = nextMeta.judulSampulDefault;
      }
      if (isDefaultOrEmptyCategoryText("label_acara", editing.label_acara)) {
        patch.label_acara = nextMeta.labelAcaraDefault;
      }
      if (isDefaultOrEmptyCategoryText("sekeluarga", editing.sekeluarga)) {
        patch.sekeluarga = nextMeta.sekeluargaDefault;
      }
      if (isDefaultOrEmptyCategoryText("footer_text", editing.footer_text)) {
        patch.footer_text = nextMeta.footerDefault;
      }

      const nextCatLabel = getCategoryById(nextCategory).label;
      void toastInfo(
        `Kategori berpindah ke ${nextCatLabel}`,
        `Fitur aktif & grid otomatis disinkronkan ke preset ${nextGridSpec.label} (${nextGridSpec.photoHint}).`
      );
    }

    onUpdate(patch);
  };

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

        {/* Preset Cepat 1-Klik Khusus Kategori Syukuran (Opsional, 100% Bebas Diedit Manual) */}
        {activeCategory === "syukuran" ? (
          <div className={styles.softBox} style={{ marginBottom: 14 }}>
            <div className={styles.subGroupHead} style={{ marginBottom: 6 }}>
              <h4 className={styles.subGroupTitle} style={{ fontSize: 13 }}>
                <span>Preset Cepat Jenis Syukuran</span>
                <span className={styles.subGroupBadge}>Opsional · 1-Klik</span>
              </h4>
            </div>
            <p className={styles.fieldHint} style={{ marginBottom: 10 }}>
              Pilih jenis syukuran untuk mengisi otomatis contoh kalimat pembuka, catatan khusus,
              ayat/doa, dan susunan acara. Semua kolom tetap bebas diubah sesuai kebutuhan pembeli.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {SYUKURAN_SUB_PRESETS.map((sp: SyukuranSubPreset) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => {
                    onUpdate({
                      judul_sampul: sp.judul_sampul,
                      label_acara: sp.label_acara,
                      kata_pembuka: sp.kata_pembuka,
                      catatan_syukuran: sp.catatan_syukuran,
                      hiburan: sp.hiburan,
                      ayat: sp.ayat,
                      footer_text: sp.footer_text,
                      timeline: sp.timeline,
                    });
                    void toastInfo(
                      `Preset ${sp.label} diterapkan`,
                      "Teks pembuka, catatan, doa, dan rundown otomatis diisi. Silakan sesuaikan seperlunya."
                    );
                  }}
                  className={`${styles.btnSecondary} ${styles.btnSmall}`}
                >
                  <IconSparkles size={12} />
                  <span>{sp.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {/* Preset Cepat 1-Klik Khusus Kategori Event (Opsional, 100% Bebas Diedit Manual) */}
        {activeCategory === "event" ? (
          <div className={styles.softBox} style={{ marginBottom: 14 }}>
            <div className={styles.subGroupHead} style={{ marginBottom: 6 }}>
              <h4 className={styles.subGroupTitle} style={{ fontSize: 13 }}>
                <span>Preset Cepat Sub-Jenis Event</span>
                <span className={styles.subGroupBadge}>Opsional · 1-Klik</span>
              </h4>
            </div>
            <p className={styles.fieldHint} style={{ marginBottom: 10 }}>
              Pilih karakter acara untuk mengisi otomatis contoh judul, info akses/HTM, sambutan,
              line-up/pembicara, dress code, dan susunan sesi. Semua kolom tetap 100% bebas diedit
              atau dikosongkan sesuai kebutuhan pembeli.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {EVENT_SUB_PRESETS.map((ep: EventSubPreset) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => {
                    onUpdate({
                      judul_sampul: ep.judul_sampul,
                      label_acara: ep.label_acara,
                      event_access: ep.event_access,
                      event_cta_label: ep.event_cta_label,
                      kata_pembuka: ep.kata_pembuka,
                      hiburan: ep.hiburan,
                      event_lineup: ep.event_lineup,
                      dresscode_note: ep.dresscode_note,
                      ayat: ep.ayat,
                      footer_text: ep.footer_text,
                      timeline: ep.timeline,
                    });
                    void toastInfo(
                      `Preset ${ep.label} diterapkan`,
                      "Info akses, line-up, rundown, dress code, dan teks sambutan otomatis diisi. Silakan sesuaikan seperlunya."
                    );
                  }}
                  className={`${styles.btnSecondary} ${styles.btnSmall}`}
                >
                  <IconSparkles size={12} />
                  <span>{ep.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <p className={styles.subGroupNote}>
          Seluruh teks di bawah ini tampil di bagian sampul pembuka saat tamu pertama kali membuka tautan undangan.
        </p>

        <div className={styles.grid2}>
          <div className={`${styles.field} ${styles.colSpan2}`}>
            <label htmlFor="field-nama-anak" className={styles.fieldLabel}>
              {catMeta.mainNameLabel}
            </label>
            <input
              id="field-nama-anak"
              type="text"
              value={editing.nama_anak}
              onChange={(e) => onUpdate({ nama_anak: e.target.value })}
              placeholder={catMeta.mainNamePlaceholder}
              className={`${styles.input} ${styles.inputStrong}`}
            />
            <p className={styles.fieldHint}>{catMeta.mainNameHint}</p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-tema" className={styles.fieldLabel}>
              Tema &amp; Kategori Undangan
            </label>
            <select
              id="field-tema"
              value={editing.tema_id || "biru-lavender"}
              onChange={(e) => handleThemeChange(e.target.value)}
              className={styles.select}
            >
              <optgroup label="Katalog Publik">
                {publicThemes.map((theme) => {
                  const cat = getCategoryById(theme.category);
                  const displayName = themeMetaMap[theme.id]?.name || theme.name;
                  return (
                    <option key={theme.id} value={theme.id}>
                      {displayName} — {cat.label}
                      {theme.hasLiveDemo ? " (Aktif)" : " (Segera hadir)"}
                    </option>
                  );
                })}
              </optgroup>
              {requestThemes.length > 0 ? (
                <optgroup label="✦ Tema Request / Eksklusif">
                  {requestThemes.map((theme) => {
                    const cat = getCategoryById(theme.category);
                    const meta = themeMetaMap[theme.id];
                    const displayName = meta?.name || theme.name;
                    const clientNote = meta?.request_client ? ` · Klien: ${meta.request_client}` : "";
                    return (
                      <option key={theme.id} value={theme.id}>
                        ✦ {displayName} — {cat.label}
                        {clientNote}
                      </option>
                    );
                  })}
                </optgroup>
              ) : null}
            </select>
            <p className={styles.fieldHint}>
              Berpindah ke tema kategori lain otomatis menyinkronkan fitur aktif, preset grid, dan teks default kategori.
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
              placeholder={catMeta.labelAcaraPlaceholder}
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
              placeholder={catMeta.judulSampulPlaceholder}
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
              placeholder={catMeta.tanggalSampulPlaceholder}
              className={styles.input}
            />
            <p className={styles.fieldHint}>Khusus teks tanggal ringkas pada halaman sampul.</p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-nama-ortu" className={styles.fieldLabel}>
              {catMeta.parentLabel}
            </label>
            <input
              id="field-nama-ortu"
              type="text"
              value={editing.nama_orang_tua}
              onChange={(e) => onUpdate({ nama_orang_tua: e.target.value })}
              placeholder={catMeta.parentPlaceholder}
              className={styles.input}
            />
            <p className={styles.fieldHint}>{catMeta.parentHint}</p>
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
              placeholder={catMeta.sekeluargaPlaceholder}
              className={styles.input}
            />
            <p className={styles.fieldHint}>Muncul tepat di bawah nama orang tua / penyelenggara.</p>
          </div>

          {activeCategory === "event" ? (
            <div className={`${styles.field} ${styles.colSpan2}`}>
              <label htmlFor="field-event-access-cover" className={styles.fieldLabel}>
                Info Akses / HTM / Kuota Event (Opsional)
              </label>
              <input
                id="field-event-access-cover"
                type="text"
                value={editing.event_access || ""}
                onChange={(e) => onUpdate({ event_access: e.target.value })}
                placeholder="Contoh: Free Entry · Kuota 150 Tamu | Open Gate 18.45 WIB | HTM Rp 75.000"
                className={styles.input}
              />
              <p className={styles.fieldHint}>
                Tampil sebagai lencana ringkas di sampul dan pembuka acara (cocok untuk info HTM,
                syarat undangan VIP, jam open gate, atau kuota kursi). Kosongkan bila tidak perlu.
              </p>
            </div>
          ) : (
            <div className={`${styles.field} ${styles.colSpan2}`}>
              <label htmlFor="field-catatan-syukuran" className={styles.fieldLabel}>
                {activeCategory === "syukuran"
                  ? "Catatan Khusus / Keterangan Acara (Opsional)"
                  : "Catatan Tambahan di Bawah Judul (Opsional)"}
              </label>
              <input
                id="field-catatan-syukuran"
                type="text"
                value={editing.catatan_syukuran || ""}
                onChange={(e) => onUpdate({ catatan_syukuran: e.target.value })}
                placeholder={
                  activeCategory === "syukuran"
                    ? "Contoh Aqiqah: Putri pertama · Lahir 12 Des 2026 · Arti nama: ... | Haji: Berangkat Jan 2027"
                    : "Opsional: sub-keterangan tambahan bila diperlukan"
                }
                className={styles.input}
              />
              <p className={styles.fieldHint}>
                Fleksibel untuk arti nama bayi (Aqiqah), jadwal keberangkatan (Haji/Umrah), usia
                kehamilan (7 Bulanan), atau pesan singkat. Kosongkan jika tidak diperlukan.
              </p>
            </div>
          )}

          <div className={`${styles.field} ${styles.colSpan2}`}>
            <label htmlFor="field-kata-pembuka" className={styles.fieldLabel}>
              {activeCategory === "event"
                ? "Sambutan / Pengantar Singkat Event (Opsional)"
                : "Kalimat Pembuka Undangan (Opsional)"}
            </label>
            <textarea
              id="field-kata-pembuka"
              rows={2}
              value={editing.kata_pembuka || ""}
              onChange={(e) => onUpdate({ kata_pembuka: e.target.value })}
              placeholder={
                activeCategory === "event"
                  ? "Kosongkan untuk memakai pengantar bawaan tema, atau tulis ringkasan tujuan/konsep event Anda..."
                  : "Kosongkan untuk memakai kalimat pembuka bawaan tema, atau tulis redaksi pembuka khusus sesuai jenis acara..."
              }
              className={styles.textarea}
            />
            <p className={styles.fieldHint}>
              {activeCategory === "event"
                ? "Tampil di bagian pembuka halaman detail event (fleksibel untuk konser, seminar, lomba, festival, meeting, atau jamuan)."
                : "Tampil di halaman isi setelah salam pembuka. Berguna bila acara membutuhkan redaksi khusus (Aqiqah, Walimatul Safar, 7 Bulanan, Wisuda, dll.)."}
            </p>
          </div>
        </div>
      </div>

      {/* SUBGROUP C: FITUR AKTIF & TAMPILAN GRID */}
      {(() => {
        const preset = getCategoryOrderPreset(activeCategory);
        const currentFeatures = (
          Array.isArray(editing.fitur) && editing.fitur.length > 0
            ? editing.fitur
            : getDefaultFeaturesForCategory(activeCategory)
        ) as FeatureId[];
        const selectedSet = new Set<FeatureId>(currentFeatures);
        const currentLayout = (editing.layout_id ||
          getRecommendedLayout(activeCategory, currentFeatures)) as LayoutId;
        const recommendedLayout = getRecommendedLayout(activeCategory, currentFeatures);
        const requiredFeatures = getRequiredFeaturesForCategory(activeCategory);
        const requiredSet = new Set<FeatureId>(requiredFeatures);
        const configurableIds = [...preset.recommended, ...preset.optional];

        const toggleFeature = (fid: FeatureId) => {
          if (requiredSet.has(fid)) return;
          const next = selectedSet.has(fid)
            ? currentFeatures.filter((id) => id !== fid)
            : [...currentFeatures, fid];
          onUpdate({ fitur: next });
        };

        const resetToPreset = () => {
          const defaults = getDefaultFeaturesForCategory(activeCategory);
          onUpdate({
            fitur: defaults,
            layout_id: getRecommendedLayout(activeCategory, defaults),
          });
        };

        return (
          <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
            <div className={styles.subGroupHead}>
              <h3 className={styles.subGroupTitle}>
                <span>Fitur Aktif &amp; Tampilan Grid</span>
                <span className={styles.subGroupBadge}>{currentFeatures.length} fitur aktif</span>
              </h3>
              <button
                type="button"
                onClick={resetToPreset}
                className={`${styles.btnSecondary} ${styles.btnSmall}`}
              >
                <IconRefresh size={13} />
                <span>Reset ke Rekomendasi</span>
              </button>
            </div>
            {/* Preset Cepat 1-Klik Khusus Kategori Event (Opsional, 100% Bebas Diedit Manual) */}
        {activeCategory === "event" ? (
          <div className={styles.softBox} style={{ marginBottom: 14 }}>
            <div className={styles.subGroupHead} style={{ marginBottom: 6 }}>
              <h4 className={styles.subGroupTitle} style={{ fontSize: 13 }}>
                <span>Preset Cepat Sub-Jenis Event</span>
                <span className={styles.subGroupBadge}>Opsional · 1-Klik</span>
              </h4>
            </div>
            <p className={styles.fieldHint} style={{ marginBottom: 10 }}>
              Pilih karakter acara untuk mengisi otomatis contoh judul, info akses/HTM, sambutan,
              line-up/pembicara, dress code, dan susunan sesi. Semua kolom tetap 100% bebas diedit
              atau dikosongkan sesuai kebutuhan pembeli.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {EVENT_SUB_PRESETS.map((ep: EventSubPreset) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => {
                    onUpdate({
                      judul_sampul: ep.judul_sampul,
                      label_acara: ep.label_acara,
                      event_access: ep.event_access,
                      event_cta_label: ep.event_cta_label,
                      kata_pembuka: ep.kata_pembuka,
                      hiburan: ep.hiburan,
                      event_lineup: ep.event_lineup,
                      dresscode_note: ep.dresscode_note,
                      ayat: ep.ayat,
                      footer_text: ep.footer_text,
                      timeline: ep.timeline,
                    });
                    void toastInfo(
                      `Preset ${ep.label} diterapkan`,
                      "Info akses, line-up, rundown, dress code, dan teks sambutan otomatis diisi. Silakan sesuaikan seperlunya."
                    );
                  }}
                  className={`${styles.btnSecondary} ${styles.btnSmall}`}
                >
                  <IconSparkles size={12} />
                  <span>{ep.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <p className={styles.subGroupNote}>
              Otomatis disalin dari pilihan pembeli saat memesan. Admin tetap bebas menambah,
              mematikan fitur, atau mengganti preset tampilan grid kapan saja.
            </p>

            <div className={styles.grid2}>
              <div className={styles.field}>
                <label htmlFor="field-layout-id" className={styles.fieldLabel}>
                  Preset Tampilan Grid
                </label>
                <select
                  id="field-layout-id"
                  value={currentLayout}
                  onChange={(e) => onUpdate({ layout_id: e.target.value })}
                  className={styles.select}
                >
                  {preset.availableLayouts.map((lid) => {
                    const spec = getCategoryGridSpec(activeCategory, lid);
                    return (
                      <option key={lid} value={lid}>
                        {spec.label} ({spec.photoHint})
                        {lid === recommendedLayout ? " — Rekomendasi" : ""}
                      </option>
                    );
                  })}
                </select>
                <p className={styles.fieldHint}>
                  {getCategoryGridSpec(activeCategory, currentLayout).desc}
                </p>
              </div>

              <div className={styles.field}>
                <span className={styles.fieldLabel}>Fitur Wajib (Selalu Aktif)</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                  {requiredFeatures.map((fid) => (
                    <span
                      key={fid}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "5px 10px",
                        borderRadius: 999,
                        background: "#eef7f2",
                        border: "1px solid #c5e2d3",
                        color: "#246348",
                        fontSize: 11.5,
                        fontWeight: 600,
                      }}
                    >
                      ✓ {FEATURE_CATALOG[fid].label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
                gap: 10,
                marginTop: 4,
              }}
            >
              {configurableIds.map((fid) => {
                const meta = FEATURE_CATALOG[fid];
                const isOn = selectedSet.has(fid);
                return (
                  <label
                    key={fid}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 9,
                      padding: "10px 12px",
                      borderRadius: 12,
                      border: isOn ? "1px solid #131b2e" : "1px solid #e3ddd0",
                      background: isOn ? "#faf8f2" : "#ffffff",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isOn}
                      onChange={() => toggleFeature(fid)}
                      style={{
                        width: 15,
                        height: 15,
                        marginTop: 2,
                        accentColor: "#131b2e",
                        cursor: "pointer",
                      }}
                    />
                    <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <strong style={{ fontSize: 12.5, color: "#131b2e" }}>{meta.label}</strong>
                      <small style={{ fontSize: 11, color: "#767e92", lineHeight: 1.35 }}>
                        {meta.shortDesc}
                      </small>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })()}
    </article>
  );
}
