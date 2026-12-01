"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { loadYouTubeIframeApi, YT_STATE, type YTPlayer } from "./youtubeIframeApi";

export function parseTimeToSeconds(val?: string | number): number {
  if (val === undefined || val === null || val === "") return 0;
  if (typeof val === "number") return val >= 0 ? val : 0;
  const s = String(val).trim();
  if (!s) return 0;
  if (s.includes(":")) {
    const parts = s.split(":");
    if (parts.length === 2) {
      const min = parseFloat(parts[0]) || 0;
      const sec = parseFloat(parts[1]) || 0;
      return Math.max(0, min * 60 + sec);
    }
    if (parts.length === 3) {
      const hr = parseFloat(parts[0]) || 0;
      const min = parseFloat(parts[1]) || 0;
      const sec = parseFloat(parts[2]) || 0;
      return Math.max(0, hr * 3600 + min * 60 + sec);
    }
  }
  const num = parseFloat(s);
  return !isNaN(num) && num >= 0 ? num : 0;
}

export function parseYouTubeId(url?: string): string | null {
  if (!url) return null;
  const clean = url.trim();
  if (!clean) return null;

  let match = clean.match(/youtu\.be\/([A-Za-z0-9_-]{11})/);
  if (match) return match[1];

  match = clean.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  if (match) return match[1];

  match = clean.match(/youtube(?:-nocookie)?\.com\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/);
  if (match) return match[1];

  return null;
}

export function isYouTubeUrl(url?: string): boolean {
  return parseYouTubeId(url) !== null;
}

function YouTubeMusicPlayer({
  videoId,
  startSec,
  endSec,
}: {
  videoId: string;
  startSec: number;
  endSec: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const rangeRef = useRef({ startSec, endSec });

  useEffect(() => {
    rangeRef.current = { startSec, endSec };

    const player = playerRef.current;
    if (!player || !readyRef.current) return;

    try {
      const state = player.getPlayerState();
      if (state === YT_STATE.PLAYING || state === YT_STATE.BUFFERING) {
        const cur = player.getCurrentTime();
        const dur = player.getDuration();
        const clampedStart =
          Number.isFinite(dur) && dur > 1 ? Math.min(startSec, Math.max(0, dur - 0.5)) : startSec;

        if (
          (clampedStart > 0 && cur < clampedStart - 0.5) ||
          (endSec > clampedStart && cur >= endSec)
        ) {
          player.seekTo(clampedStart, true);
        }
      }
    } catch {
      // Ignore transient YouTube API readiness errors
    }
  }, [startSec, endSec]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let cancelled = false;
    let pollId: number | null = null;
    readyRef.current = false;

    const mountEl = document.createElement("div");
    container.innerHTML = "";
    container.appendChild(mountEl);

    const getClampedStart = (player: YTPlayer) => {
      const { startSec: rawStart } = rangeRef.current;
      const dur = player.getDuration();
      return Number.isFinite(dur) && dur > 1 ? Math.min(rawStart, Math.max(0, dur - 0.5)) : rawStart;
    };

    const ensurePlaying = () => {
      const player = playerRef.current;
      if (!player || !readyRef.current) return;
      try {
        const state = player.getPlayerState();
        if (state === YT_STATE.PLAYING) return;
        const start = getClampedStart(player);
        const { endSec: end } = rangeRef.current;
        const cur = player.getCurrentTime();
        if (
          !Number.isFinite(cur) ||
          cur < start - 0.5 ||
          (end > start && cur >= end)
        ) {
          player.seekTo(start, true);
        }
        player.playVideo();
      } catch {
        // Ignore playback gesture errors
      }
    };

    const onFirstGesture = () => {
      ensurePlaying();
    };

    document.addEventListener("click", onFirstGesture, { capture: true });
    document.addEventListener("touchstart", onFirstGesture, { capture: true });
    document.addEventListener("keydown", onFirstGesture, { capture: true });

    void loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;
        const initialStart = Math.floor(rangeRef.current.startSec);

        const player = new YT.Player(mountEl, {
          host: "https://www.youtube-nocookie.com",
          videoId,
          width: "1",
          height: "1",
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            iv_load_policy: 3,
            enablejsapi: 1,
            origin: window.location.origin,
            ...(initialStart > 0 ? { start: initialStart } : {}),
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              readyRef.current = true;
              const target = event.target;
              const start = getClampedStart(target);
              if (start > 0) {
                try {
                  const cur = target.getCurrentTime();
                  if (!Number.isFinite(cur) || Math.abs(cur - start) > 1) {
                    target.seekTo(start, true);
                  }
                } catch {}
              }
              try {
                target.playVideo();
              } catch {}
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT_STATE.ENDED) {
                const start = getClampedStart(event.target);
                try {
                  event.target.seekTo(start, true);
                  event.target.playVideo();
                } catch {}
              }
            },
          },
        });

        playerRef.current = player;

        pollId = window.setInterval(() => {
          if (!readyRef.current || !playerRef.current) return;
          try {
            const state = playerRef.current.getPlayerState();
            if (state !== YT_STATE.PLAYING) return;
            const start = getClampedStart(playerRef.current);
            const { endSec: end } = rangeRef.current;
            if (end > start) {
              const cur = playerRef.current.getCurrentTime();
              if (Number.isFinite(cur) && cur >= end) {
                playerRef.current.seekTo(start, true);
                playerRef.current.playVideo();
              }
            }
          } catch {
            // Ignore transient polling errors
          }
        }, 250);
      })
      .catch(() => {
        // Ignore API script load failure gracefully
      });

    return () => {
      cancelled = true;
      readyRef.current = false;
      if (pollId !== null) window.clearInterval(pollId);
      document.removeEventListener("click", onFirstGesture, { capture: true });
      document.removeEventListener("touchstart", onFirstGesture, { capture: true });
      document.removeEventListener("keydown", onFirstGesture, { capture: true });
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {}
        playerRef.current = null;
      }
      container.innerHTML = "";
    };
  }, [videoId]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        width: 1,
        height: 1,
        overflow: "hidden",
        opacity: 0,
        pointerEvents: "none",
        left: -9999,
        top: -9999,
      }}
    />
  );
}

export function MusicPlayer({
  src,
  title,
  startTime,
  endTime,
}: {
  src: string;
  title?: string;
  startTime?: string;
  endTime?: string;
}) {
  const startSec = useMemo(() => parseTimeToSeconds(startTime), [startTime]);
  const endSec = useMemo(() => parseTimeToSeconds(endTime), [endTime]);
  const youtubeId = useMemo(() => parseYouTubeId(src), [src]);

  if (youtubeId) {
    return <YouTubeMusicPlayer videoId={youtubeId} startSec={startSec} endSec={endSec} />;
  }

  return <AudioMusicPlayer src={src} title={title} startSec={startSec} endSec={endSec} />;
}

function AudioMusicPlayer({
  src,
  startSec,
  endSec,
}: {
  src: string;
  title?: string;
  startSec: number;
  endSec: number;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const setStartPos = () => {
      if (startSec > 0 && Math.abs(audio.currentTime - startSec) > 1) {
        try {
          audio.currentTime = startSec;
        } catch {}
      }
    };

    const tryPlay = () => {
      if (startedRef.current) return;
      setStartPos();
      audio
        .play()
        .then(() => {
          startedRef.current = true;
          setStartPos();
        })
        .catch(() => {
          // Autoplay diblokir browser — menunggu interaksi pertama tamu
        });
    };

    const onFirstGesture = () => {
      tryPlay();
    };

    const onTimeUpdate = () => {
      if (endSec > startSec && audio.currentTime >= endSec) {
        audio.currentTime = startSec;
        audio.play().catch(() => {});
      }
    };

    const onEnded = () => {
      audio.currentTime = startSec;
      audio.play().catch(() => {});
    };

    if (audio.readyState >= 1) {
      setStartPos();
    }

    if (audio.readyState >= 3) {
      tryPlay();
    } else {
      audio.addEventListener("loadedmetadata", setStartPos, { once: true });
      audio.addEventListener("canplay", tryPlay, { once: true });
    }

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);

    document.addEventListener("click", onFirstGesture, { once: true, capture: true });
    document.addEventListener("touchstart", onFirstGesture, { once: true, capture: true });
    document.addEventListener("keydown", onFirstGesture, { once: true, capture: true });

    return () => {
      audio.removeEventListener("loadedmetadata", setStartPos);
      audio.removeEventListener("canplay", tryPlay);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      document.removeEventListener("click", onFirstGesture, { capture: true });
      document.removeEventListener("touchstart", onFirstGesture, { capture: true });
      document.removeEventListener("keydown", onFirstGesture, { capture: true });
    };
  }, [src, startSec, endSec]);

  return (
    <audio
      ref={audioRef}
      src={src}
      loop={endSec <= startSec}
      preload="auto"
      style={{ display: "none" }}
      aria-hidden="true"
    />
  );
}
