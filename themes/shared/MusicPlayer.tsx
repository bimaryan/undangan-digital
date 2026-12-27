"use client";

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import {
  isYouTubeUrl,
  loadYouTubeIframeApi,
  parseTimeToSeconds,
  parseYouTubeId,
  preconnectYouTube,
  YT_STATE,
  type YTPlayer,
} from "./youtubeIframeApi";
import {
  claimWarmAudio,
  claimWarmYouTube,
  type WarmYouTubeHandle,
} from "./musicPreload";

export { isYouTubeUrl, parseTimeToSeconds, parseYouTubeId };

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
  const warmHandleRef = useRef<WarmYouTubeHandle | null>(null);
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

    const getClampedStart = (player: YTPlayer) => {
      const { startSec: rawStart } = rangeRef.current;
      const dur = player.getDuration();
      return Number.isFinite(dur) && dur > 1 ? Math.min(rawStart, Math.max(0, dur - 0.5)) : rawStart;
    };

    const startPlayback = (player: YTPlayer, allowSeek: boolean) => {
      try {
        if (allowSeek) {
          const start = getClampedStart(player);
          const { endSec: end } = rangeRef.current;
          const cur = player.getCurrentTime();
          if (
            (start > 0 && (!Number.isFinite(cur) || cur < start - 0.5)) ||
            (end > start && Number.isFinite(cur) && cur >= end)
          ) {
            player.seekTo(start, true);
          }
        }
        player.unMute();
        player.setVolume(100);
        player.playVideo();
      } catch {
        // Ignore playback gesture errors
      }
    };

    const ensurePlaying = () => {
      const player = playerRef.current;
      if (!player || !readyRef.current) return;
      try {
        const state = player.getPlayerState();
        if (state === YT_STATE.PLAYING) return;
        startPlayback(player, true);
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

    const handleReady = (target: YTPlayer) => {
      if (cancelled) return;
      readyRef.current = true;
      playerRef.current = target;
      startPlayback(target, true);
    };

    const handleStateChange = (target: YTPlayer, data?: number) => {
      if (cancelled) return;
      if (data === YT_STATE.ENDED) {
        const start = getClampedStart(target);
        try {
          target.seekTo(start, true);
          target.playVideo();
        } catch {}
      }
    };

    const startLoopPoller = () => {
      if (pollId !== null) return;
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
    };

    // 1. Adopsi player yang sudah dipanaskan sejak halaman sampul tampil
    const warm = claimWarmYouTube(videoId);
    if (warm) {
      warmHandleRef.current = warm;
      playerRef.current = warm.player;
      warm.setHandlers({
        onReady: (event) => handleReady(event.target),
        onStateChange: (event) => handleStateChange(event.target, event.data),
      });
      startLoopPoller();
    } else {
      // 2. Fallback: buat player baru (mis. saat ganti lagu di admin)
      preconnectYouTube();
      const mountEl = document.createElement("div");
      container.innerHTML = "";
      container.appendChild(mountEl);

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
              onReady: (event) => handleReady(event.target),
              onStateChange: (event) => handleStateChange(event.target, event.data),
            },
          });

          playerRef.current = player;
          startLoopPoller();
        })
        .catch(() => {
          // Ignore API script load failure gracefully
        });
    }

    return () => {
      cancelled = true;
      readyRef.current = false;
      if (pollId !== null) window.clearInterval(pollId);
      document.removeEventListener("click", onFirstGesture, { capture: true });
      document.removeEventListener("touchstart", onFirstGesture, { capture: true });
      document.removeEventListener("keydown", onFirstGesture, { capture: true });
      if (warmHandleRef.current) {
        warmHandleRef.current.destroy();
        warmHandleRef.current = null;
        playerRef.current = null;
      } else if (playerRef.current) {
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
    return (
      <YouTubeMusicPlayer
        key={youtubeId}
        videoId={youtubeId}
        startSec={startSec}
        endSec={endSec}
      />
    );
  }

  return (
    <AudioMusicPlayer
      key={src}
      src={src}
      startSec={startSec}
      endSec={endSec}
    />
  );
}

function AudioMusicPlayer({
  src,
  startSec,
  endSec,
}: {
  src: string;
  startSec: number;
  endSec: number;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const startedRef = useRef(false);
  const rangeRef = useRef({ startSec, endSec });

  useEffect(() => {
    rangeRef.current = { startSec, endSec };
  }, [startSec, endSec]);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const rampVolume = useCallback(
    (audio: HTMLAudioElement, from: number, to: number, durationMs: number) => {
      cancelFade();
      const clampedFrom = Math.max(0, Math.min(1, from));
      const clampedTo = Math.max(0, Math.min(1, to));
      try {
        audio.volume = clampedFrom;
      } catch {
        return;
      }
      const startTs = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTs) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 2);
        try {
          audio.volume = clampedFrom + (clampedTo - clampedFrom) * eased;
        } catch {}
        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
        }
      };
      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade]
  );

  useEffect(() => {
    let cancelled = false;
    startedRef.current = false;

    const audio = claimWarmAudio(src) ?? new Audio(src);
    audio.preload = "auto";
    audio.loop = rangeRef.current.endSec <= rangeRef.current.startSec;
    audioRef.current = audio;

    const setStartPos = () => {
      const { startSec: start } = rangeRef.current;
      if (start > 0 && Math.abs(audio.currentTime - start) > 1) {
        try {
          audio.currentTime = start;
        } catch {}
      }
    };

    const tryPlay = () => {
      if (cancelled || startedRef.current) return;
      setStartPos();
      cancelFade();
      try {
        audio.volume = 0.25;
      } catch {}
      audio
        .play()
        .then(() => {
          if (cancelled) {
            audio.pause();
            return;
          }
          startedRef.current = true;
          setStartPos();
          rampVolume(audio, 0.25, 1, 140);
        })
        .catch(() => {
          // Autoplay diblokir browser — menunggu interaksi pertama tamu
        });
    };

    const onFirstGesture = () => {
      tryPlay();
    };

    const onTimeUpdate = () => {
      const { startSec: start, endSec: end } = rangeRef.current;
      if (end > start && audio.currentTime >= end) {
        audio.currentTime = start;
        audio.play().catch(() => {});
      }
    };

    const onEnded = () => {
      const { startSec: start } = rangeRef.current;
      audio.currentTime = start;
      audio.play().catch(() => {});
    };

    if (audio.readyState >= 1) {
      setStartPos();
    }

    if (audio.readyState >= 2) {
      tryPlay();
    } else {
      audio.addEventListener("loadedmetadata", setStartPos, { once: true });
      audio.addEventListener("canplay", tryPlay, { once: true });
      try {
        audio.load();
      } catch {}
    }

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);

    document.addEventListener("click", onFirstGesture, { capture: true });
    document.addEventListener("touchstart", onFirstGesture, { capture: true });
    document.addEventListener("keydown", onFirstGesture, { capture: true });

    return () => {
      cancelled = true;
      cancelFade();
      audio.removeEventListener("loadedmetadata", setStartPos);
      audio.removeEventListener("canplay", tryPlay);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      document.removeEventListener("click", onFirstGesture, { capture: true });
      document.removeEventListener("touchstart", onFirstGesture, { capture: true });
      document.removeEventListener("keydown", onFirstGesture, { capture: true });
      try {
        audio.pause();
      } catch {}
      audioRef.current = null;
    };
  }, [src, cancelFade, rampVolume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = endSec <= startSec;
  }, [startSec, endSec]);

  return null;
}
