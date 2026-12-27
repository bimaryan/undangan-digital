"use client";

import React, { useRef, useState } from "react";
import type { YouTubeMusicResult } from "@/app/api/admin/youtube-search/route";
import { toastError, toastSuccess } from "@/lib/swal";
import { MusicPlayer } from "@/themes/shared/MusicPlayer";
import styles from "./harga.module.css";

export type PreviewMusicValue = {
  preview_musik_url: string;
  preview_musik_judul: string;
  preview_musik_start: string;
  preview_musik_end: string;
};

type Props = {
  scopeId: string;
  value: PreviewMusicValue;
  onChange: (patch: Partial<PreviewMusicValue>) => void;
  defaultQueryHint?: string;
  activePreviewKey: string | null;
  onTogglePreview: (key: string | null) => void;
  footerActions?: React.ReactNode;
};

function cleanFilenameToTitle(name: string): string {
  return name
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

export default function PreviewMusicPicker({
  scopeId,
  value,
  onChange,
  defaultQueryHint = "instrumental romantis undangan",
  activePreviewKey,
  onTogglePreview,
  footerActions,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [ytQuery, setYtQuery] = useState("");
  const [ytSearching, setYtSearching] = useState(false);
  const [ytError, setYtError] = useState<string | null>(null);
  const [ytResults, setYtResults] = useState<YouTubeMusicResult[]>([]);
  const [uploading, setUploading] = useState(false);

  const currentTrackKey = `${scopeId}:current`;
  const isPlayingCurrent = activePreviewKey === currentTrackKey && Boolean(value.preview_musik_url.trim());

  const handleSearchYouTube = async () => {
    const q = ytQuery.trim();
    if (!q) return;
    setYtSearching(true);
    setYtError(null);
    try {
      const res = await fetch(
        `/api/admin/youtube-search?q=${encodeURIComponent(q)}&maxResults=6`,
        { cache: "no-store" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.results)) {
        setYtError(data.error || "Gagal mencari musik di YouTube.");
        setYtResults([]);
        return;
      }
      setYtResults(data.results as YouTubeMusicResult[]);
      if (data.results.length === 0) {
        setYtError("Tidak ada hasil yang cocok. Coba kata kunci lain.");
      }
    } catch {
      setYtError("Koneksi terputus saat mencari musik YouTube.");
      setYtResults([]);
    } finally {
      setYtSearching(false);
    }
  };

  const handleUploadAudio = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("field", "preview_musik");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.url !== "string") {
        void toastError("Gagal mengunggah audio", data.error || "File audio tidak dapat diproses.");
        return;
      }
      const nextTitle = value.preview_musik_judul.trim() || cleanFilenameToTitle(file.name);
      onChange({
        preview_musik_url: data.url,
        preview_musik_judul: nextTitle,
      });
      if (activePreviewKey?.startsWith(`${scopeId}:`)) {
        onTogglePreview(null);
      }
      void toastSuccess(
        "Audio pratinjau diunggah",
        `"${nextTitle}" siap digunakan. Klik Simpan Perubahan agar aktif di pratinjau.`
      );
    } catch {
      void toastError("Koneksi terputus", "Tidak dapat mengunggah file audio. Coba lagi.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSelectYouTube = (r: YouTubeMusicResult) => {
    onChange({
      preview_musik_url: r.url,
      preview_musik_judul: r.title.slice(0, 160),
    });
    if (activePreviewKey?.startsWith(`${scopeId}:`)) {
      onTogglePreview(null);
    }
  };

  const handleClear = () => {
    onChange({
      preview_musik_url: "",
      preview_musik_judul: "",
      preview_musik_start: "",
      preview_musik_end: "",
    });
    if (activePreviewKey?.startsWith(`${scopeId}:`)) {
      onTogglePreview(null);
    }
  };

  const hasTrack = Boolean(value.preview_musik_url.trim());

  return (
    <div className={styles.musicPickerWrap}>
      <div className={styles.musicInputsGrid}>
        <div className={styles.fieldCol} style={{ flex: "1.5 1 250px" }}>
          <label htmlFor={`music-url-${scopeId}`} className={styles.fieldLabel}>
            URL Musik (YouTube atau Audio MP3/M4A)
          </label>
          <input
            id={`music-url-${scopeId}`}
            type="text"
            maxLength={500}
            value={value.preview_musik_url}
            onChange={(e) => onChange({ preview_musik_url: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=... atau /api/media/..."
            className={styles.customReasonInput}
          />
        </div>

        <div className={styles.fieldCol} style={{ flex: "1.1 1 200px" }}>
          <label htmlFor={`music-title-${scopeId}`} className={styles.fieldLabel}>
            Judul Lagu (Catatan Admin)
          </label>
          <input
            id={`music-title-${scopeId}`}
            type="text"
            maxLength={160}
            value={value.preview_musik_judul}
            onChange={(e) => onChange({ preview_musik_judul: e.target.value })}
            placeholder="Contoh: Piano Romantis — Instrumental"
            className={styles.customReasonInput}
          />
        </div>

        <div className={styles.fieldCol} style={{ width: 96 }}>
          <label htmlFor={`music-start-${scopeId}`} className={styles.fieldLabel}>
            Mulai
          </label>
          <input
            id={`music-start-${scopeId}`}
            type="text"
            maxLength={20}
            value={value.preview_musik_start}
            onChange={(e) => onChange({ preview_musik_start: e.target.value })}
            placeholder="0:00"
            className={styles.customReasonInput}
          />
        </div>

        <div className={styles.fieldCol} style={{ width: 96 }}>
          <label htmlFor={`music-end-${scopeId}`} className={styles.fieldLabel}>
            Selesai
          </label>
          <input
            id={`music-end-${scopeId}`}
            type="text"
            maxLength={20}
            value={value.preview_musik_end}
            onChange={(e) => onChange({ preview_musik_end: e.target.value })}
            placeholder="Opsional"
            className={styles.customReasonInput}
          />
        </div>
      </div>

      <div className={styles.musicActionRow}>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.m4a,.ogg,.wav,.aac,.flac"
          style={{ display: "none" }}
          onChange={(e) => void handleUploadAudio(e.target.files?.[0] ?? null)}
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className={styles.btnGhost}
          style={{ height: 34, padding: "0 12px" }}
        >
          {uploading ? "Mengunggah..." : "⬆ Unggah MP3 / M4A"}
        </button>

        {hasTrack ? (
          <button
            type="button"
            onClick={() => onTogglePreview(isPlayingCurrent ? null : currentTrackKey)}
            className={`${styles.musicPlayBtn} ${
              isPlayingCurrent ? styles.musicPlayBtnActive : ""
            }`}
          >
            {isPlayingCurrent ? "■ Hentikan Tes" : "▶ Tes Putar"}
          </button>
        ) : null}

        {hasTrack ? (
          <button
            type="button"
            onClick={handleClear}
            className={styles.btnGhost}
            style={{ height: 34, padding: "0 12px", color: "#991b1b" }}
          >
            Hapus Musik
          </button>
        ) : null}

        {footerActions ? <div className={styles.musicFooterExtra}>{footerActions}</div> : null}
      </div>

      {isPlayingCurrent ? (
        <MusicPlayer
          key={`${currentTrackKey}:${value.preview_musik_url}`}
          src={value.preview_musik_url}
          startTime={value.preview_musik_start || undefined}
          endTime={value.preview_musik_end || undefined}
        />
      ) : null}

      <div className={styles.ytMiniBox}>
        <div className={styles.ytMiniSearchRow}>
          <input
            type="search"
            value={ytQuery}
            onChange={(e) => setYtQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void handleSearchYouTube();
              }
            }}
            placeholder={`Cari musik YouTube... (mis. ${defaultQueryHint})`}
            className={styles.customReasonInput}
            style={{ flex: "1 1 220px", height: 34 }}
            aria-label="Cari musik YouTube untuk pratinjau"
          />
          <button
            type="button"
            disabled={ytSearching || !ytQuery.trim()}
            onClick={() => void handleSearchYouTube()}
            className={styles.btnSecondary}
            style={{ height: 34, padding: "0 13px", fontSize: 12 }}
          >
            {ytSearching ? "Mencari..." : "Cari YouTube"}
          </button>
          {ytResults.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setYtResults([]);
                setYtError(null);
                if (activePreviewKey?.startsWith(`${scopeId}:yt:`)) {
                  onTogglePreview(null);
                }
              }}
              className={styles.btnGhost}
              style={{ height: 34 }}
            >
              Tutup Hasil
            </button>
          ) : null}
        </div>

        {ytError ? <p className={styles.ytMiniError}>{ytError}</p> : null}

        {ytResults.length > 0 ? (
          <ul className={styles.ytMiniList}>
            {ytResults.map((r) => {
              const ytKey = `${scopeId}:yt:${r.videoId}`;
              const isPlayingYt = activePreviewKey === ytKey;
              const isSelected = value.preview_musik_url.includes(r.videoId);
              return (
                <li
                  key={r.videoId}
                  className={`${styles.ytMiniItem} ${
                    isSelected ? styles.ytMiniItemSelected : ""
                  }`}
                >
                  {r.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.thumbnail} alt="" className={styles.ytMiniThumb} />
                  ) : (
                    <span className={styles.ytMiniThumbFallback} aria-hidden="true">
                      ♪
                    </span>
                  )}
                  <div className={styles.ytMiniMeta}>
                    <strong className={styles.ytMiniTitle}>{r.title}</strong>
                    {r.channelTitle ? (
                      <span className={styles.ytMiniChannel}>{r.channelTitle}</span>
                    ) : null}
                  </div>
                  <div className={styles.ytMiniActions}>
                    <button
                      type="button"
                      onClick={() => onTogglePreview(isPlayingYt ? null : ytKey)}
                      className={`${styles.musicPlayBtn} ${
                        isPlayingYt ? styles.musicPlayBtnActive : ""
                      }`}
                    >
                      {isPlayingYt ? "■ Stop" : "▶ Dengar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectYouTube(r)}
                      className={isSelected ? styles.ytMiniUseSelected : styles.ytMiniUseBtn}
                    >
                      {isSelected ? "✓ Dipakai" : "Pakai"}
                    </button>
                  </div>
                  {isPlayingYt ? (
                    <MusicPlayer
                      key={ytKey}
                      src={r.url}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
