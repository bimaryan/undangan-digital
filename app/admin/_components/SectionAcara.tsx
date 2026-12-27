"use client";

import React from "react";
import { IconExternalLink, IconPlus, IconRefresh, IconTrash } from "@/components/icons";
import {
  DEFAULT_DRESSCODE_COLORS,
  parseDresscodeColorsFromText,
  resolveDresscodeColors,
} from "@/lib/dresscodeColors";
import { getCategoryEditorMeta } from "@/lib/editorCategoryMeta";
import type { AdminUndangan, EventLineupItem, TimelineItem } from "./types";
import styles from "../admin.module.css";

type SectionAcaraProps = {
  editing: AdminUndangan;
  onUpdate: (patch: Partial<AdminUndangan>) => void;
};

const DEFAULT_LOVE_STORY: TimelineItem[] = [
  { time: "2022", title: "Awal Pertemuan", desc: "Pertemuan pertama yang penuh makna." },
  { time: "2025", title: "Lamaran", desc: "Mengikat janji bersama kedua keluarga." },
  { time: "2026", title: "Hari Bahagia", desc: "Melangkah menuju lembaran baru." },
];

export function SectionAcara({ editing, onUpdate }: SectionAcaraProps) {
  const catMeta = getCategoryEditorMeta(editing.kategori);
  const activeFeatures = new Set(editing.fitur || []);
  const hasFiturList = Array.isArray(editing.fitur) && editing.fitur.length > 0;
  const isOn = (id: string, defaultOn = true) => (hasFiturList ? activeFeatures.has(id) : defaultOn);

  const showCountdown = isOn("countdown", true);
  const showAkadResepsi = isOn("akad_resepsi", false);
  const showHiburan = isOn("hiburan", true);
  const showLoveStory = isOn("love_story", false);
  const showRundown = isOn("rundown", false);
  const showTimeline = showLoveStory || showRundown;
  const showDresscode = isOn("dresscode", false);
  const isEventCategory = editing.kategori === "event";
  const lineupItems: EventLineupItem[] = Array.isArray(editing.event_lineup)
    ? editing.event_lineup
    : [];

  const updateLineupItem = (idx: number, patch: Partial<EventLineupItem>) => {
    const next = lineupItems.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onUpdate({ event_lineup: next });
  };

  const addLineupItem = () => {
    onUpdate({
      event_lineup: [...lineupItems, { nama: "", peran: "", sesi: "" }],
    });
  };

  const removeLineupItem = (idx: number) => {
    onUpdate({
      event_lineup: lineupItems.filter((_, i) => i !== idx),
    });
  };

  const timelineItems: TimelineItem[] =
    Array.isArray(editing.timeline) && editing.timeline.length > 0
      ? editing.timeline
      : showLoveStory
        ? DEFAULT_LOVE_STORY
        : catMeta.defaultRundown;

  const updateTimelineItem = (idx: number, patch: Partial<TimelineItem>) => {
    const next = timelineItems.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onUpdate({ timeline: next });
  };

  const addTimelineItem = () => {
    onUpdate({
      timeline: [...timelineItems, { time: "", title: "", desc: "" }],
    });
  };

  const removeTimelineItem = (idx: number) => {
    const next = timelineItems.filter((_, i) => i !== idx);
    onUpdate({ timeline: next });
  };

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <span className={styles.sectionBadge}>03</span>
          <div>
            <h2 className={styles.cardTitle}>Waktu, Jadwal &amp; Lokasi Acara</h2>
            <p className={styles.cardDesc}>
              Bagian formulir di bawah ini otomatis menyesuaikan fitur yang aktif pada undangan.
            </p>
          </div>
        </div>
      </div>

      {/* SUBGROUP A: TARGET COUNTDOWN */}
      <div className={styles.softBox}>
        <div className={styles.subGroupHead}>
          <h3 className={styles.subGroupTitle}>
            <span>A. Target Hitung Mundur (Countdown)</span>
            <span className={styles.subGroupBadge}>
              {showCountdown ? "Aktif di Undangan" : "Nonaktif (Disembunyikan)"}
            </span>
          </h3>
        </div>
        <p className={styles.subGroupNote}>
          {showCountdown
            ? "Dipakai sistem untuk menghitung sisa hari, jam, dan menit menuju acara."
            : "Fitur Countdown sedang dimatikan di Sampul & Akses, namun tanggal tetap digunakan untuk Kalender."}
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
              placeholder={catMeta.hariPlaceholder}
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
              placeholder={catMeta.tanggalAcaraPlaceholder}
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
              placeholder={catMeta.jamAcaraPlaceholder}
              className={styles.input}
            />
          </div>

          {showHiburan ? (
            <div className={styles.field}>
              <label htmlFor="field-hiburan" className={styles.fieldLabel}>
                {catMeta.hiburanLabel || "Hiburan Acara"}
              </label>
              <input
                id="field-hiburan"
                type="text"
                value={editing.hiburan || ""}
                onChange={(e) => onUpdate({ hiburan: e.target.value })}
                placeholder={catMeta.hiburanPlaceholder}
                className={styles.input}
              />
            </div>
          ) : null}

          <div className={`${styles.field} ${styles.colSpan2}`}>
            <label htmlFor="field-tempat-singkat" className={styles.fieldLabel}>
              Tempat &amp; Bulan Singkat (Header Undangan)
            </label>
            <input
              id="field-tempat-singkat"
              type="text"
              value={editing.tempat_singkat || ""}
              onChange={(e) => onUpdate({ tempat_singkat: e.target.value })}
              placeholder={catMeta.tempatSingkatPlaceholder}
              className={styles.input}
            />
            <p className={styles.fieldHint}>
              Ditampilkan sebagai penanda kota &amp; bulan di bagian atas halaman isi acara.
            </p>
          </div>
        </div>
      </div>

      {/* SUBGROUP DINAMIS: AKAD & RESEPSI TERPISAH */}
      {showAkadResepsi ? (
        <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
          <div className={styles.subGroupHead}>
            <h3 className={styles.subGroupTitle}>
              <span>Jadwal Akad &amp; Resepsi (2 Kartu Terpisah)</span>
              <span className={styles.subGroupBadge}>Fitur Aktif</span>
            </h3>
          </div>
          <p className={styles.subGroupNote}>
            Jika dikosongkan, sistem akan memakai alamat utama dan jam default (Akad 08.00–10.00,
            Resepsi 11.00–Selesai).
          </p>
          <div className={styles.grid2}>
            <div className={styles.field}>
              <label htmlFor="field-akad-jam" className={styles.fieldLabel}>
                Jam Akad Nikah
              </label>
              <input
                id="field-akad-jam"
                type="text"
                value={editing.akad_jam || ""}
                onChange={(e) => onUpdate({ akad_jam: e.target.value })}
                placeholder="Pkl. 08.00 – 10.00 WIB"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="field-resepsi-jam" className={styles.fieldLabel}>
                Jam Resepsi
              </label>
              <input
                id="field-resepsi-jam"
                type="text"
                value={editing.resepsi_jam || ""}
                onChange={(e) => onUpdate({ resepsi_jam: e.target.value })}
                placeholder="Pkl. 11.00 WIB s/d Selesai"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="field-akad-lokasi" className={styles.fieldLabel}>
                Lokasi Akad Nikah (Opsional)
              </label>
              <input
                id="field-akad-lokasi"
                type="text"
                value={editing.akad_lokasi || ""}
                onChange={(e) => onUpdate({ akad_lokasi: e.target.value })}
                placeholder="Masjid Agung / Kediaman Mempelai Wanita"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="field-resepsi-lokasi" className={styles.fieldLabel}>
                Lokasi Resepsi (Opsional)
              </label>
              <input
                id="field-resepsi-lokasi"
                type="text"
                value={editing.resepsi_lokasi || ""}
                onChange={(e) => onUpdate({ resepsi_lokasi: e.target.value })}
                placeholder="Gedung Ballroom / Hotel"
                className={styles.input}
              />
            </div>
          </div>
        </div>
      ) : null}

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
              placeholder={catMeta.lokasiPlaceholder}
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

      {/* SUBGROUP DINAMIS KHUSUS EVENT: TAUTAN EKSTERNAL & LINE-UP / PEMBICARA TERSTRUKTUR */}
      {isEventCategory ? (
        <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
          <div className={styles.subGroupHead}>
            <h3 className={styles.subGroupTitle}>
              <span>Tautan Aksi Event &amp; Daftar Pengisi Acara / Pembicara</span>
              <span className={styles.subGroupBadge}>Opsional · Fleksibel</span>
            </h3>
          </div>
          <p className={styles.subGroupNote}>
            Tambahkan tombol aksi eksternal (pendaftaran lomba, beli tiket, link Zoom/streaming,
            atau guidebook PDF) serta daftar pembicara / guest star / dewan juri terstruktur.
            Kosongkan jika tidak diperlukan — sistem akan tetap memakai kolom ringkas secara otomatis.
          </p>

          <div className={styles.grid2}>
            <div className={styles.field}>
              <label htmlFor="field-event-cta-label" className={styles.fieldLabel}>
                Label Tombol Aksi Eksternal (Opsional)
              </label>
              <input
                id="field-event-cta-label"
                type="text"
                value={editing.event_cta_label || ""}
                onChange={(e) => onUpdate({ event_cta_label: e.target.value })}
                placeholder="Contoh: Daftar Lomba / Beli Tiket / Link Zoom / Unduh Guidebook"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="field-event-cta-url" className={styles.fieldLabel}>
                URL Tautan Aksi Eksternal (Opsional)
              </label>
              <div className={styles.inputWithBtn}>
                <input
                  id="field-event-cta-url"
                  type="url"
                  value={editing.event_cta_url || ""}
                  onChange={(e) => onUpdate({ event_cta_url: e.target.value })}
                  placeholder="https://..."
                  className={`${styles.input} ${styles.inputMono}`}
                />
                {editing.event_cta_url ? (
                  <a
                    href={editing.event_cta_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.btnSecondary}
                  >
                    <span>Uji Link</span>
                    <IconExternalLink />
                  </a>
                ) : null}
              </div>
              <p className={styles.fieldHint}>
                Tombol hanya tampil di undangan jika URL ini diisi.
              </p>
            </div>
          </div>

          {showHiburan ? (
            <div style={{ marginTop: 14 }}>
              <div className={styles.subGroupHead} style={{ marginBottom: 8 }}>
                <h4 className={styles.subGroupTitle} style={{ fontSize: 13 }}>
                  <span>Line-Up / Pembicara / Dewan Juri Terstruktur</span>
                  <span className={styles.subGroupBadge}>{lineupItems.length} item</span>
                </h4>
                <button
                  type="button"
                  onClick={addLineupItem}
                  className={`${styles.btnSecondary} ${styles.btnSmall}`}
                >
                  <IconPlus size={13} />
                  <span>Tambah Pengisi Acara</span>
                </button>
              </div>

              {lineupItems.length === 0 ? (
                <div className={styles.emptyState}>
                  Belum ada daftar terstruktur (undangan akan otomatis memakai kolom{" "}
                  <strong>{catMeta.hiburanLabel || "Pembicara / Guest Star"}</strong> di atas).
                  Klik <strong>Tambah Pengisi Acara</strong> bila ingin menampilkan kartu nama +
                  peran/topik + jam sesi.
                </div>
              ) : (
                <div className={styles.repeaterList}>
                  {lineupItems.map((item, idx) => (
                    <div key={idx} className={styles.repeaterItem}>
                      <div className={styles.repeaterItemHead}>
                        <span className={styles.repeaterIndex}>
                          <span className={styles.repeaterPill}>#{idx + 1}</span>
                          <span>{item.nama || "Pengisi Acara / Pembicara"}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => removeLineupItem(idx)}
                          className={styles.btnDangerGhost}
                        >
                          <IconTrash />
                          <span>Hapus</span>
                        </button>
                      </div>
                      <div className={styles.grid2}>
                        <div className={styles.field}>
                          <label className={styles.fieldLabel}>Nama / Band / Narasumber</label>
                          <input
                            type="text"
                            value={item.nama}
                            onChange={(e) => updateLineupItem(idx, { nama: e.target.value })}
                            placeholder="Contoh: Dr. Aditya / Acoustic Quartet / Dewan Juri"
                            className={styles.input}
                          />
                        </div>
                        <div className={styles.field}>
                          <label className={styles.fieldLabel}>Sesi / Jam (Opsional)</label>
                          <input
                            type="text"
                            value={item.sesi || ""}
                            onChange={(e) => updateLineupItem(idx, { sesi: e.target.value })}
                            placeholder="Contoh: 19.30 WIB / Sesi 1"
                            className={styles.input}
                          />
                        </div>
                        <div className={`${styles.field} ${styles.colSpan2}`}>
                          <label className={styles.fieldLabel}>Peran / Topik / Keterangan</label>
                          <input
                            type="text"
                            value={item.peran}
                            onChange={(e) => updateLineupItem(idx, { peran: e.target.value })}
                            placeholder="Contoh: Keynote Speaker — Strategi Inovasi / Main Acoustic Set"
                            className={styles.input}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* SUBGROUP DINAMIS: KISAH CINTA / RUNDOWN ACARA */}
      {showTimeline ? (
        <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
          <div className={styles.subGroupHead}>
            <h3 className={styles.subGroupTitle}>
              <span>
                {showLoveStory && showRundown
                  ? "Kisah Cinta & Rundown Acara"
                  : showLoveStory
                    ? "Kisah Cinta (Love Story)"
                    : "Susunan / Rundown Acara"}
              </span>
              <span className={styles.subGroupBadge}>{timelineItems.length} item</span>
            </h3>
            <button
              type="button"
              onClick={addTimelineItem}
              className={`${styles.btnSecondary} ${styles.btnSmall}`}
            >
              <IconPlus size={13} />
              <span>Tambah Momen</span>
            </button>
          </div>
          <p className={styles.subGroupNote}>
            Isi urutan tahun/jam, judul momen, dan keterangan singkat yang akan tampil sebagai
            timeline vertikal di undangan.
          </p>

          <div className={styles.repeaterList}>
            {timelineItems.map((item, idx) => (
              <div key={idx} className={styles.repeaterItem}>
                <div className={styles.repeaterItemHead}>
                  <span className={styles.repeaterIndex}>
                    <span className={styles.repeaterPill}>#{idx + 1}</span>
                    <span>{item.title || (showLoveStory ? "Tahap Kisah" : "Sesi Acara")}</span>
                  </span>
                  {timelineItems.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeTimelineItem(idx)}
                      className={styles.btnDangerGhost}
                    >
                      <IconTrash />
                      <span>Hapus</span>
                    </button>
                  ) : null}
                </div>

                <div className={styles.grid2}>
                  <div className={styles.field}>
                    <label className={styles.fieldLabel}>
                      {showLoveStory ? "Tahun / Waktu" : "Jam / Sesi"}
                    </label>
                    <input
                      type="text"
                      value={item.time}
                      onChange={(e) => updateTimelineItem(idx, { time: e.target.value })}
                      placeholder={
                        showLoveStory ? "2022" : `${catMeta.defaultRundown[0]?.time || "08.30"} WIB`
                      }
                      className={styles.input}
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.fieldLabel}>Judul Momen</label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateTimelineItem(idx, { title: e.target.value })}
                      placeholder={
                        showLoveStory
                          ? "Awal Pertemuan"
                          : catMeta.defaultRundown[0]?.title || "Pembukaan & Doa"
                      }
                      className={styles.input}
                    />
                  </div>
                  <div className={`${styles.field} ${styles.colSpan2}`}>
                    <label className={styles.fieldLabel}>Deskripsi Singkat</label>
                    <input
                      type="text"
                      value={item.desc}
                      onChange={(e) => updateTimelineItem(idx, { desc: e.target.value })}
                      placeholder="Tulis ringkasan singkat..."
                      className={styles.input}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* SUBGROUP DINAMIS: DRESSCODE */}
      {showDresscode
        ? (() => {
            const parsedFromText = parseDresscodeColorsFromText(editing.dresscode_note);
            const savedColors = Array.isArray(editing.dresscode_colors)
              ? editing.dresscode_colors
              : [];
            const isSyncedWithText =
              savedColors.length === 0 ||
              (savedColors.length === parsedFromText.length &&
                savedColors.every(
                  (c, i) => c.toLowerCase() === parsedFromText[i]?.toLowerCase()
                ));
            const hasCustomColors = savedColors.length > 0 && !isSyncedWithText;
            const displayedColors = resolveDresscodeColors(
              editing.dresscode_colors,
              editing.dresscode_note,
              DEFAULT_DRESSCODE_COLORS
            );

            const updateColorAt = (idx: number, nextHex: string) => {
              const base = [...displayedColors];
              base[idx] = nextHex.toLowerCase();
              onUpdate({ dresscode_colors: base });
            };

            const addColor = () => {
              if (displayedColors.length >= 6) return;
              onUpdate({ dresscode_colors: [...displayedColors, "#3b82f6"] });
            };

            const removeColorAt = (idx: number) => {
              if (displayedColors.length <= 1) return;
              onUpdate({ dresscode_colors: displayedColors.filter((_, i) => i !== idx) });
            };

            const syncFromText = () => {
              const detected = parseDresscodeColorsFromText(editing.dresscode_note);
              onUpdate({ dresscode_colors: detected });
            };

            return (
              <div className={`${styles.subGroup} ${styles.subGroupDivider}`}>
                <div className={styles.subGroupHead}>
                  <h3 className={styles.subGroupTitle}>
                    <span>Panduan Dresscode Tamu</span>
                    <span className={styles.subGroupBadge}>
                      {hasCustomColors
                        ? `${displayedColors.length} Warna Kustom`
                        : parsedFromText.length > 0
                          ? `Otomatis dari Teks (${parsedFromText.length})`
                          : "Default Tema"}
                    </span>
                  </h3>
                  <button
                    type="button"
                    onClick={syncFromText}
                    className={`${styles.btnSecondary} ${styles.btnSmall}`}
                    title="Deteksi ulang bulatan warna berdasarkan teks yang ditulis"
                  >
                    <IconRefresh size={13} />
                    <span>Cocokkan dari Teks</span>
                  </button>
                </div>

                <div className={styles.field}>
                  <label htmlFor="field-dresscode-note" className={styles.fieldLabel}>
                    Catatan Warna / Pakaian Tamu
                  </label>
                  <input
                    id="field-dresscode-note"
                    type="text"
                    value={editing.dresscode_note || ""}
                    onChange={(e) => {
                      const nextNote = e.target.value;
                      const autoColors = parseDresscodeColorsFromText(nextNote);
                      onUpdate({
                        dresscode_note: nextNote,
                        ...(isSyncedWithText ? { dresscode_colors: autoColors } : {}),
                      });
                    }}
                    placeholder={`Contoh: ${catMeta.dresscodePlaceholder}`}
                    className={styles.input}
                  />
                  <p className={styles.fieldHint}>
                    Bulatan warna otomatis mendeteksi nama warna dari teks (mis. Biru, Tosca,
                    Orange, Sage, Maroon, Ivory) dan bisa Anda ubah manual di bawah ini.
                  </p>
                </div>

                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Bulatan Palet Warna di Undangan</span>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: 10,
                      marginTop: 6,
                    }}
                  >
                    {displayedColors.map((hex, idx) => (
                      <div
                        key={`${idx}-${hex}`}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "5px 8px 5px 6px",
                          borderRadius: 999,
                          background: "#ffffff",
                          border: "1px solid #e3ddd0",
                        }}
                      >
                        <label
                          style={{
                            position: "relative",
                            width: 26,
                            height: 26,
                            borderRadius: "50%",
                            background: hex,
                            border: "2px solid #ffffff",
                            boxShadow: "0 0 0 1px rgba(19, 27, 46, 0.2)",
                            cursor: "pointer",
                            display: "inline-block",
                            overflow: "hidden",
                            flexShrink: 0,
                          }}
                          title="Klik untuk ganti warna"
                        >
                          <input
                            type="color"
                            value={hex.length === 7 ? hex : "#3b82f6"}
                            onChange={(e) => updateColorAt(idx, e.target.value)}
                            aria-label={`Pilih warna dresscode ${idx + 1}`}
                            style={{
                              position: "absolute",
                              inset: 0,
                              opacity: 0,
                              width: "100%",
                              height: "100%",
                              cursor: "pointer",
                            }}
                          />
                        </label>
                        <code
                          style={{
                            fontSize: 11,
                            color: "#4e566a",
                            textTransform: "uppercase",
                          }}
                        >
                          {hex}
                        </code>
                        {displayedColors.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => removeColorAt(idx)}
                            aria-label={`Hapus warna ${idx + 1}`}
                            style={{
                              border: 0,
                              background: "transparent",
                              color: "#8c93a5",
                              fontSize: 13,
                              lineHeight: 1,
                              cursor: "pointer",
                              padding: "0 2px",
                            }}
                          >
                            ×
                          </button>
                        ) : null}
                      </div>
                    ))}

                    {displayedColors.length < 6 ? (
                      <button
                        type="button"
                        onClick={addColor}
                        className={`${styles.btnSecondary} ${styles.btnMini}`}
                      >
                        <IconPlus size={12} />
                        <span>Tambah Warna</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })()
        : null}
    </article>
  );
}
