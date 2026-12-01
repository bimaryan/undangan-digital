"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  IconCheck,
  IconPlay,
  IconSearch,
  IconSectionMusik,
  IconTrash,
  IconUpload,
  IconXCircle,
} from "@/components/icons";
import { MusicPlayer, parseYouTubeId } from "@/themes/shared/MusicPlayer";
import { loadYouTubeIframeApi, YT_STATE, type YTPlayer } from "@/themes/shared/youtubeIframeApi";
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

function formatYouTubeError(code?: number): string {
  if (code === 101 || code === 150) {
    return "Pemilik video YouTube ini menonaktifkan pemutaran di luar YouTube (embed). Silakan pilih video/lagu YouTube lain.";
  }
  if (code === 100) {
    return "Video YouTube tidak ditemukan atau bersifat pribadi. Silakan pilih lagu lain.";
  }
  if (code === 2) {
    return "Tautan atau ID video YouTube tidak valid.";
  }
  return "Video YouTube tidak dapat diputar saat ini. Coba pilih hasil lain atau periksa koneksi Anda.";
}

export function SectionMusik({
  editing,
  uploading,
  disabled,
  onUpdate,
  onUploadMusik,
}: SectionMusikProps) {
  const previewAudioRef = useRef<HTMLAudioElement>(null);
  const ytPreviewHostRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const ytReadyRef = useRef(false);
  const [audioFeedback, setAudioFeedback] = useState<{
    url: string;
    error: string | null;
    duration: number | null;
  }>({ url: "", error: null, duration: null });
  const [testingLoop, setTestingLoop] = useState(false);
  const testingLoopRef = useRef(false);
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

  const trimRangeRef = useRef({
    start: parseSec(editing.musik_start),
    end: parseSec(editing.musik_end),
  });
  const hasAutoSeekedStartRef = useRef(false);

  useEffect(() => {
    const nextStart = parseSec(editing.musik_start);
    const nextEnd = parseSec(editing.musik_end);
    if (nextStart !== trimRangeRef.current.start) {
      hasAutoSeekedStartRef.current = false;
    }
    trimRangeRef.current = {
      start: nextStart,
      end: nextEnd,
    };
  }, [editing.musik_start, editing.musik_end]);

  useEffect(() => {
    testingLoopRef.current = testingLoop;
  }, [testingLoop]);

  useEffect(() => {
    if (!youtubeId) {
      ytReadyRef.current = false;
      ytPlayerRef.current = null;
      return;
    }

    const container = ytPreviewHostRef.current;
    if (!container) return;

    let cancelled = false;
    let pollId: number | null = null;
    ytReadyRef.current = false;
    hasAutoSeekedStartRef.current = false;

    const mountEl = document.createElement("div");
    container.innerHTML = "";
    container.appendChild(mountEl);

    const initialStart = Math.floor(trimRangeRef.current.start);

    const syncDuration = (target: YTPlayer) => {
      try {
        const dur = target.getDuration();
        if (Number.isFinite(dur) && dur > 0) {
          setAudioFeedback((prev) =>
            prev.url === audioUrl && prev.duration === dur && prev.error === null
              ? prev
              : { url: audioUrl, error: null, duration: dur }
          );
        }
      } catch {}
    };

    void loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;

        const player = new YT.Player(mountEl, {
          host: "https://www.youtube-nocookie.com",
          videoId: youtubeId,
          width: "100%",
          height: "200",
          playerVars: {
            controls: 1,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            enablejsapi: 1,
            origin: window.location.origin,
            ...(initialStart > 0 ? { start: initialStart } : {}),
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              ytReadyRef.current = true;
              syncDuration(event.target);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              syncDuration(event.target);
              if (event.data === YT_STATE.PLAYING) {
                const { start } = trimRangeRef.current;
                if (start > 0 && !hasAutoSeekedStartRef.current) {
                  try {
                    const cur = event.target.getCurrentTime();
                    hasAutoSeekedStartRef.current = true;
                    if (Number.isFinite(cur) && cur < 1.5 && start > 1.5) {
                      event.target.seekTo(start, true);
                    }
                  } catch {}
                }
              } else if (event.data === YT_STATE.PAUSED) {
                setTestingLoop(false);
              } else if (event.data === YT_STATE.ENDED) {
                const { start } = trimRangeRef.current;
                if (testingLoopRef.current || start > 0) {
                  try {
                    event.target.seekTo(start, true);
                    event.target.playVideo();
                  } catch {}
                }
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setTestingLoop(false);
              setAudioFeedback({
                url: audioUrl,
                error: formatYouTubeError(event.data),
                duration: null,
              });
            },
          },
        });

        ytPlayerRef.current = player;

        pollId = window.setInterval(() => {
          if (!ytReadyRef.current || !ytPlayerRef.current) return;
          try {
            if (ytPlayerRef.current.getPlayerState() !== YT_STATE.PLAYING) return;
            const { start, end } = trimRangeRef.current;
            if (end > start) {
              const cur = ytPlayerRef.current.getCurrentTime();
              const crossedNaturally = cur >= end && cur < end + 1.5;
              if (
                Number.isFinite(cur) &&
                (testingLoopRef.current ? cur >= end : crossedNaturally)
              ) {
                ytPlayerRef.current.seekTo(start, true);
                ytPlayerRef.current.playVideo();
              }
            }
          } catch {}
        }, 250);
      })
      .catch(() => {
        if (cancelled) return;
        setAudioFeedback({
          url: audioUrl,
          error: "Gagal memuat pemutar pratinjau YouTube. Periksa koneksi internet Anda.",
          duration: null,
        });
      });

    return () => {
      cancelled = true;
      ytReadyRef.current = false;
      if (pollId !== null) window.clearInterval(pollId);
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {}
        ytPlayerRef.current = null;
      }
      container.innerHTML = "";
    };
  }, [youtubeId, audioUrl]);

  const setTimeFromCurrent = (field: "musik_start" | "musik_end") => {
    let cur = 0;
    if (youtubeId) {
      const player = ytPlayerRef.current;
      if (!player || !ytReadyRef.current) return;
      try {
        const t = player.getCurrentTime();
        cur = Number.isFinite(t) && t >= 0 ? t : 0;
      } catch {
        return;
      }
    } else {
      const audio = previewAudioRef.current;
      if (!audio) return;
      cur = Number.isFinite(audio.currentTime) && audio.currentTime >= 0 ? audio.currentTime : 0;
    }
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
    if (!audioUrl) return;
    setPlayingVideoId(null);

    if (youtubeId) {
      const player = ytPlayerRef.current;
      if (!player || !ytReadyRef.current) {
        setAudioFeedback({
          url: audioUrl,
          error: "Pemutar YouTube masih dimuat. Tunggu sebentar lalu coba klik Uji Potongan lagi.",
          duration: activeDuration,
        });
        return;
      }
      try {
        const dur = player.getDuration();
        const rawStart = parseSec(editing.musik_start);
        const maxStart =
          Number.isFinite(dur) && dur > 1 ? Math.max(0, dur - 0.5) : rawStart;
        const targetStart = Math.min(rawStart, maxStart);
        testingLoopRef.current = true;
        setTestingLoop(true);
        player.seekTo(targetStart, true);
        player.playVideo();
        setAudioFeedback({
          url: audioUrl,
          error: null,
          duration: Number.isFinite(dur) && dur > 0 ? dur : activeDuration,
        });
      } catch {
        setTestingLoop(false);
        setAudioFeedback({
          url: audioUrl,
          error: "Gagal menguji potongan YouTube. Tekan tombol Play pada pemutar di bawah.",
          duration: activeDuration,
        });
      }
      return;
    }

    const audio = previewAudioRef.current;
    if (!audio) return;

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
    setPlayingVideoId(null);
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
      <div className={`${styles.softBox} ${styles.ytSearchCard}`}>
        <div className={styles.ytSearchHead}>
          <div className={styles.ytSearchTitleWrap}>
            <span className={styles.ytSearchIconBadge}>
              <IconSectionMusik size={15} />
            </span>
            <div className={styles.ytSearchTitleText}>
              <h3 className={styles.subGroupTitle}>Cari Musik YouTube</h3>
              <p className={styles.ytSearchDesc}>
                Ketik judul lagu atau nama artis, lalu pilih hasil untuk memakainya sebagai musik latar.
              </p>
            </div>
          </div>
          {ytResults.length > 0 ? (
            <span className={styles.subGroupBadge}>{ytResults.length} hasil</span>
          ) : null}
        </div>

        <div className={styles.ytSearchBar}>
          <span className={styles.ytSearchIcon} aria-hidden="true">
            <IconSearch size={15} />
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
            className={`${styles.input} ${styles.ytSearchInput}`}
            aria-label="Cari musik YouTube"
          />
          {ytQuery && !ytSearching ? (
            <button
              type="button"
              onClick={() => {
                setYtQuery("");
                setYtError(null);
              }}
              className={styles.ytSearchClear}
              aria-label="Hapus kata kunci pencarian"
              title="Hapus pencarian"
            >
              <IconXCircle size={15} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => void searchYouTube()}
            disabled={ytSearching || !ytQuery.trim()}
            className={`${styles.ytSearchSubmit} ${ytSearching ? styles.ytSearchSubmitLoading : ""}`}
          >
            {ytSearching ? (
              <>
                <span className={styles.ytSearchSpinner} aria-hidden="true" />
                <span>Mencari...</span>
              </>
            ) : (
              <span>Cari</span>
            )}
          </button>
        </div>

        {ytError ? (
          <div role="alert" className={styles.warningBox}>
            {ytError}
          </div>
        ) : null}

        {ytResults.length > 0 ? (
          <ul className={styles.ytResults}>
            {ytResults.map((r) => {
              const isPlaying = playingVideoId === r.videoId;
              const isSelected = youtubeId === r.videoId;
              return (
                <li
                  key={r.videoId}
                  className={`${styles.ytResult} ${isPlaying ? styles.ytResultActive : ""} ${isSelected ? styles.ytResultSelected : ""}`}
                >
                  {r.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.thumbnail}
                      alt=""
                      className={styles.ytThumb}
                    />
                  ) : (
                    <span className={styles.ytThumbFallback}>
                      <IconPlay size={16} />
                    </span>
                  )}
                  <div className={styles.ytMeta}>
                    <strong className={styles.ytTitle}>{r.title}</strong>
                    {r.channelTitle ? <small className={styles.ytChannel}>{r.channelTitle}</small> : null}
                  </div>
                  <div className={styles.ytActions}>
                    <button
                      type="button"
                      onClick={() =>
                        setPlayingVideoId((cur) => (cur === r.videoId ? null : r.videoId))
                      }
                      className={`${styles.btnSecondary} ${styles.btnSmall}`}
                      aria-label={`Putar pratinjau ${r.title}`}
                    >
                      <IconPlay size={12} />
                      <span>{isPlaying ? "Stop" : "Putar"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => pilihMusikYouTube(r)}
                      className={`${isSelected ? styles.ytBtnSelected : styles.btnPrimary} ${styles.btnSmall}`}
                    >
                      {isSelected ? <IconCheck size={12} /> : null}
                      <span>{isSelected ? "Dipakai" : "Pakai"}</span>
                    </button>
                  </div>
                  {isPlaying ? (
                    <MusicPlayer
                      key={r.videoId}
                      src={r.url}
                      startTime={isSelected ? editing.musik_start : undefined}
                      endTime={isSelected ? editing.musik_end : undefined}
                    />
                  ) : null}
                </li>
              );
            })}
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
              {editing.musik_start || editing.musik_end ? (
                <button
                  type="button"
                  onClick={testTrimmedPlay}
                  className={`${styles.btnPrimary} ${styles.btnSmall}`}
                >
                  <IconPlay />
                  <span>{testingLoop ? "Ulangi Potongan" : "Uji Potongan"}</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setTestingLoop(false);
                  setPlayingVideoId(null);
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
            <div
              ref={ytPreviewHostRef}
              aria-label="Pratinjau musik YouTube"
              style={{
                width: "100%",
                height: 200,
                borderRadius: 12,
                overflow: "hidden",
                background: "#131b2e",
              }}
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
              Geser pemutar di atas lalu klik Ambil Waktu di bawah untuk memotong reff.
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
              {audioUrl ? (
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
              {audioUrl ? (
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
