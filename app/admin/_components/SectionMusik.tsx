"use client";

import React, { useMemo, useRef, useState } from "react";
import { IconPlay, IconSearch, IconTrash, IconUpload } from "@/components/icons";
import { MusicPlayer, parseYouTubeId } from "@/themes/shared/MusicPlayer";
import type { YouTubeMusicResult } from "@/app/api/admin/youtube-search/route";
import type { AdminUndangan } from "./types";
import styles from "../admin.module.css";

type SectionMusikProps = {
  editing: AdminUndangan;
  uploading: boolean;
  disabled: boolean;
  onUpdate: (patch: Partial<AdminUndangan>) => void;
  onUploadMusik: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

function parseSec(val?: string): number {
  if (!val) return 0;
  const trimmed = val.trim();
  if (!trimmed) return 0;
  if (trimmed.includes(":")) {
    const parts = trimmed.split(":");
    if (parts.length === 2) {
      return Math.max(0, (parseFloat(parts[0]) || 0) * 60 + (parseFloat(parts[1]) || 0));
    }
    if (parts.length === 3) {
      return Math.max(
        0,
        (parseFloat(parts[0]) || 0) * 3600 +
          (parseFloat(parts[1]) || 0) * 60 +
          (parseFloat(parts[2]) || 0)
      );
    }
  }
  const num = parseFloat(trimmed);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function diagnoseAudioUrl(url: string): string | null {
  const clean = url.trim();
  if (!clean) return null;
  if (/spotify\.com|soundcloud\.com/i.test(clean)) {
    return "Tautan Spotify/SoundCloud tidak dapat diputar langsung oleh browser. Gunakan tautan YouTube, unduh lagunya dalam format MP3/M4A lalu unggah melalui tombol Pilih File Musik.";
  }
  if (/^\/uploads\//i.test(clean)) {
    return "File audio lama (/uploads/...) tidak lagi tersedia di server. Silakan unggah ulang file musik agar tersimpan permanen di database.";
  }
  return null;
}

export function SectionMusik({
  editing,
  uploading,
  disabled,
  onUpdate,
  onUploadMusik,
}: SectionMusikProps) {
  const previewAudioRef = useRef<HTMLAudioElement>(null);
  const [audioFeedback, setAudioFeedback] = useState<{
    url: string;
    error: string | null;
    duration: number | null;
  }>({ url: "", error: null, duration: null });
  const [testingLoop, setTestingLoop] = useState(false);
  const [ytQuery, setYtQuery] = useState("");
  const [ytResults, setYtResults] = useState<YouTubeMusicResult[]>([]);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [ytSearching, setYtSearching] = useState(false);
  const [ytError, setYtError] = useState<string | null>(null);

  const audioUrl = (editing.musik_url || "").trim();
  const youtubeId = useMemo(() => parseYouTubeId(audioUrl), [audioUrl]);
  const urlWarning = useMemo(() => diagnoseAudioUrl(audioUrl), [audioUrl]);
  const activeError =
    audioFeedback.url === audioUrl ? audioFeedback.error : null;
  const activeDuration =
    audioFeedback.url === audioUrl ? audioFeedback.duration : null;

  const setTimeFromCurrent = (field: "musik_start" | "musik_end") => {
    const audio = previewAudioRef.current;
    if (!audio) return;
    const cur = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    const m = Math.floor(cur / 60);
    const s = Math.floor(cur % 60);
    onUpdate({ [field]: `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` });
  };

  const handleAudioError = () => {
    const detail =
      urlWarning ||
      "File audio gagal dimuat atau formatnya tidak didukung browser. Pastikan file MP3/M4A/OGG/WAV valid atau unggah ulang file musik Anda.";
    setTestingLoop(false);
    setAudioFeedback({ url: audioUrl, error: detail, duration: null });
  };

  const handleLoadedMetadata = () => {
    const audio = previewAudioRef.current;
    const dur = audio && Number.isFinite(audio.duration) ? audio.duration : null;
    setAudioFeedback({ url: audioUrl, error: null, duration: dur });
  };

  const handleTimeUpdate = () => {
    const audio = previewAudioRef.current;
    if (!audio || !testingLoop) return;
    const start = parseSec(editing.musik_start);
    const end = parseSec(editing.musik_end);
    if (end > start && audio.currentTime >= end) {
      audio.currentTime = start;
      audio.play().catch(() => {});
    }
  };

  const testTrimmedPlay = async () => {
    const audio = previewAudioRef.current;
    if (!audio || !audioUrl) return;

    if (urlWarning) {
      setAudioFeedback({ url: audioUrl, error: urlWarning, duration: null });
      return;
    }

    if (audio.error) {
      handleAudioError();
      return;
    }

    try {
      // Jika metadata belum termuat, muat dulu sebelum mengatur posisi detik.
      if (audio.readyState < 1) {
        await new Promise<void>((resolve, reject) => {
          const onReady = () => {
            cleanup();
            resolve();
          };
          const onFail = () => {
            cleanup();
            reject(new Error("LOAD_FAILED"));
          };
          const cleanup = () => {
            audio.removeEventListener("loadedmetadata", onReady);
            audio.removeEventListener("canplay", onReady);
            audio.removeEventListener("error", onFail);
          };
          audio.addEventListener("loadedmetadata", onReady, { once: true });
          audio.addEventListener("canplay", onReady, { once: true });
          audio.addEventListener("error", onFail, { once: true });
          audio.load();
        });
      }

      const rawStart = parseSec(editing.musik_start);
      const maxStart =
        Number.isFinite(audio.duration) && audio.duration > 1
          ? Math.max(0, audio.duration - 0.5)
          : rawStart;
      audio.currentTime = Math.min(rawStart, maxStart);
      setTestingLoop(true);

      await audio.play();
      setAudioFeedback({
        url: audioUrl,
        error: null,
        duration: Number.isFinite(audio.duration) ? audio.duration : activeDuration,
      });
    } catch (err: unknown) {
      setTestingLoop(false);
      const errName = err instanceof Error ? err.name : "";
      const errMsg = err instanceof Error ? err.message : "";
      if (errName === "AbortError") return;

      if (errName === "NotSupportedError" || errMsg === "LOAD_FAILED") {
        setAudioFeedback({
          url: audioUrl,
          error:
            "Sumber audio tidak valid atau formatnya tidak didukung browser. Silakan unggah ulang file MP3/M4A melalui tombol Pilih File Musik.",
          duration: null,
        });
      } else if (errName === "NotAllowedError") {
        setAudioFeedback({
          url: audioUrl,
          error: "Browser memblokir pemutaran otomatis. Tekan tombol Play pada pemutar audio di bawah.",
          duration: activeDuration,
        });
      } else {
        setAudioFeedback({
          url: audioUrl,
          error: "Audio tidak dapat diputar saat ini. Coba unggah ulang file audio atau periksa URL-nya.",
          duration: null,
        });
      }
    }
  };

  const searchYouTube = async () => {
    const q = ytQuery.trim();
    if (!q) return;
    setYtSearching(true);
    setYtError(null);
    try {
      const res = await fetch(`/api/admin/youtube-search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) {
        setYtResults([]);
        setYtError(data.error || "Gagal mencari musik di YouTube.");
        return;
      }
      setYtResults(Array.isArray(data.results) ? data.results : []);
    } catch {
      setYtResults([]);
      setYtError("Tidak dapat terhubung ke server pencarian YouTube.");
    } finally {
      setYtSearching(false);
    }
  };

  const pilihMusikYouTube = (r: YouTubeMusicResult) => {
    setTestingLoop(false);
    onUpdate({
      musik_url: r.url,
      musik_judul: r.title,
      musik_start: "",
      musik_end: "",
      musik_disabled: false,
    });
  };

  const formatDuration = (sec: number | null) => {
    if (!sec || !Number.isFinite(sec)) return null;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <span className={styles.sectionBadge}>06</span>
          <div>
            <h2 className={styles.cardTitle}>Musik Latar &amp; Pengaturan Loop</h2>
            <p className={styles.cardDesc}>
              Putar lagu otomatis saat tamu membuka undangan, lengkap dengan pemotong bagian reff.
            </p>
          </div>
        </div>
      </div>

      {/* Upload & Metadata */}
      <div className={styles.softBox}>
        <div className={styles.fileRow}>
          <div>
            <span className={styles.fieldLabel}>Unggah File Audio</span>
            <p className={styles.fieldHint} style={{ marginTop: 3 }}>
              Format MP3, M4A, OGG, WAV, atau AAC (maksimal 20 MB).
            </p>
          </div>
          <label className={styles.uploadBtn}>
            <IconUpload />
            <span>{uploading ? "Mengunggah audio..." : "Pilih File Musik"}</span>
            <input
              type="file"
              accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/aac,.mp3,.m4a,.ogg,.wav,.aac"
              onChange={onUploadMusik}
              disabled={disabled}
              className={styles.hiddenFile}
            />
          </label>
        </div>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label htmlFor="field-musik-judul" className={styles.fieldLabel}>
              Judul Lagu
            </label>
            <input
              id="field-musik-judul"
              type="text"
              value={editing.musik_judul || ""}
              onChange={(e) => onUpdate({ musik_judul: e.target.value })}
              placeholder="Contoh: Raim Laode - Bersenja Gurau"
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="field-musik-url" className={styles.fieldLabel}>
              URL Audio Langsung / YouTube
            </label>
            <input
              id="field-musik-url"
              type="text"
              value={editing.musik_url || ""}
              onChange={(e) => {
                setTestingLoop(false);
                onUpdate({ musik_url: e.target.value, musik_disabled: false });
              }}
              placeholder="/api/media/... , https://.../lagu.mp3 , atau https://youtube.com/watch?v=..."
              className={`${styles.input} ${styles.inputMono}`}
            />
          </div>
        </div>
      </div>

      {/* Cari Musik YouTube */}
      <div className={styles.softBox}>
        <h3 className={styles.subGroupTitle}>Cari Musik YouTube</h3>
        <p className={styles.subGroupNote}>
          Ketik judul lagu atau nama artis, lalu pilih hasil untuk memakainya sebagai musik latar.
        </p>
        <div className={styles.inputWithBtn}>
          <span className={styles.searchIcon}>
            <IconSearch size={14} />
          </span>
          <input
            type="text"
            value={ytQuery}
            onChange={(e) => setYtQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void searchYouTube();
              }
            }}
            placeholder="Contoh: nasyid, piano instrumental, lagu pernikahan..."
            className={styles.input}
            aria-label="Cari musik YouTube"
          />
          <button
            type="button"
            onClick={() => void searchYouTube()}
            disabled={ytSearching || !ytQuery.trim()}
            className={styles.btnSecondary}
          >
            {ytSearching ? "Mencari..." : "Cari"}
          </button>
        </div>

        {ytError ? (
          <div role="alert" className={styles.warningBox}>
            {ytError}
          </div>
        ) : null}

        {ytResults.length > 0 ? (
          <ul
            style={{
              listStyle: "none",
              margin: "10px 0 0",
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {ytResults.map((r) => (
              <li
                key={r.videoId}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  padding: 8,
                  background: "var(--surface)",
                }}
              >
                {r.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.thumbnail}
                    alt=""
                    width={64}
                    height={48}
                    style={{ borderRadius: 8, objectFit: "cover", flexShrink: 0 }}
                  />
                ) : null}
                <div style={{ minWidth: 0, flex: 1 }}>
                  <strong style={{ display: "block", fontSize: 13, color: "var(--navy)" }}>
                    {r.title}
                  </strong>
                  <small style={{ color: "var(--ink-muted)" }}>{r.channelTitle}</small>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPlayingVideoId((cur) => (cur === r.videoId ? null : r.videoId))
                  }
                  className={styles.btnSecondary}
                  aria-label={`Putar pratinjau ${r.title}`}
                >
                  <IconPlay size={13} />
                  <span>{playingVideoId === r.videoId ? "Stop" : "Putar"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => pilihMusikYouTube(r)}
                  className={styles.btnPrimary}
                >
                  <span>Pakai</span>
                </button>
                {playingVideoId === r.videoId ? (
                  <MusicPlayer
                    key={r.videoId}
                    src={r.url}
                    startTime={editing.musik_start}
                    endTime={editing.musik_end}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* Preview Audio */}
      {audioUrl ? (
        <div className={styles.softBox}>
          <div className={styles.subGroupHead}>
            <h3 className={styles.subGroupTitle}>
              <span>Pratinjau Pemutar Musik</span>
              {editing.musik_start || editing.musik_end ? (
                <span className={styles.subGroupBadge}>
                  Loop: {editing.musik_start || "00:00"} → {editing.musik_end || "Akhir"}
                </span>
              ) : null}
              {formatDuration(activeDuration) ? (
                <span className={styles.subGroupBadge}>
                  Durasi: {formatDuration(activeDuration)}
                </span>
              ) : null}
            </h3>
            <div className={styles.actionRow}>
              {!youtubeId && (editing.musik_start || editing.musik_end) ? (
                <button
                  type="button"
                  onClick={testTrimmedPlay}
                  className={`${styles.btnPrimary} ${styles.btnSmall}`}
                >
                  <IconPlay />
                  <span>Uji Potongan</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setTestingLoop(false);
                  setAudioFeedback({ url: "", error: null, duration: null });
                  onUpdate({
                    musik_url: "",
                    musik_judul: "",
                    musik_start: "",
                    musik_end: "",
                    musik_disabled: true,
                  });
                }}
                className={styles.btnDangerGhost}
              >
                <IconTrash />
                <span>Hapus Musik</span>
              </button>
            </div>
          </div>

          {youtubeId ? (
            <iframe
              key={audioUrl}
              title="Pratinjau musik YouTube"
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}${editing.musik_start ? `?start=${Math.floor(parseSec(editing.musik_start))}` : ""}`}
              className={styles.audioPlayer}
              style={{ width: "100%", height: 180, border: 0, borderRadius: 12 }}
              allow="autoplay; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <audio
              key={audioUrl}
              ref={previewAudioRef}
              controls
              preload="metadata"
              src={audioUrl}
              onLoadedMetadata={handleLoadedMetadata}
              onError={handleAudioError}
              onTimeUpdate={handleTimeUpdate}
              onPause={() => setTestingLoop(false)}
              className={styles.audioPlayer}
            />
          )}

          {activeError || urlWarning ? (
            <div role="alert" className={styles.warningBox}>
              <strong>Audio tidak dapat diputar:</strong> {activeError || urlWarning}
            </div>
          ) : null}

          <div className={styles.audioMetaRow}>
            <span>
              Judul aktif:{" "}
              <strong style={{ color: "#131b2e" }}>{editing.musik_judul || "(belum diisi)"}</strong>
            </span>
            <span>
              {youtubeId
                ? "Musik dari YouTube. Isi menit mulai/selesai manual di bawah untuk memotong reff."
                : "Geser pemutar di atas lalu klik Ambil Waktu di bawah untuk memotong reff."}
            </span>
          </div>
        </div>
      ) : (
        <div className={styles.emptyState}>
          Belum ada file musik yang aktif. Unggah file audio atau tempel URL audio di atas.
        </div>
      )}

      {/* Trim Loop Controls */}
      <div className={styles.subGroup}>
        <h3 className={styles.subGroupTitle}>Pengaturan Potongan Menit (Reff / Loop)</h3>
        <p className={styles.subGroupNote}>
          Kosongkan jika ingin memutar lagu dari awal hingga selesai secara penuh.
        </p>

        <div className={styles.grid2}>
          <div className={styles.field}>
            <label htmlFor="field-musik-start" className={styles.fieldLabel}>
              Mulai Dari (Menit:Detik)
            </label>
            <div className={styles.inputWithBtn}>
              <input
                id="field-musik-start"
                type="text"
                value={editing.musik_start || ""}
                onChange={(e) => onUpdate({ musik_start: e.target.value })}
                placeholder="00:30"
                className={`${styles.input} ${styles.inputMono}`}
              />
              {audioUrl && !youtubeId ? (
                <button
                  type="button"
                  onClick={() => setTimeFromCurrent("musik_start")}
                  className={styles.btnSecondary}
                >
                  Ambil Waktu
                </button>
              ) : null}
            </div>
            <p className={styles.fieldHint}>Contoh: 00:45 agar langsung masuk bagian reff.</p>
          </div>

          <div className={styles.field}>
            <label htmlFor="field-musik-end" className={styles.fieldLabel}>
              Selesai Pada (Menit:Detik)
            </label>
            <div className={styles.inputWithBtn}>
              <input
                id="field-musik-end"
                type="text"
                value={editing.musik_end || ""}
                onChange={(e) => onUpdate({ musik_end: e.target.value })}
                placeholder="02:15"
                className={`${styles.input} ${styles.inputMono}`}
              />
              {audioUrl && !youtubeId ? (
                <button
                  type="button"
                  onClick={() => setTimeFromCurrent("musik_end")}
                  className={styles.btnSecondary}
                >
                  Ambil Waktu
                </button>
              ) : null}
            </div>
            <p className={styles.fieldHint}>Saat tercapai, lagu otomatis mengulang ke menit mulai.</p>
          </div>
        </div>
      </div>
    </article>
  );
}
