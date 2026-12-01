"use client";

import React, { useEffect, useMemo, useRef } from "react";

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
  const params = new URLSearchParams({
    autoplay: "1",
    controls: "0",
    disablekb: "1",
    modestbranding: "1",
    playsinline: "1",
    rel: "0",
    iv_load_policy: "3",
    loop: "1",
    playlist: videoId,
  });
  if (startSec > 0) params.set("start", String(Math.floor(startSec)));
  if (endSec > startSec) params.set("end", String(Math.floor(endSec)));

  return (
    <iframe
      title="Musik latar YouTube"
      src={`https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`}
      allow="autoplay; encrypted-media"
      allowFullScreen={false}
      referrerPolicy="strict-origin-when-cross-origin"
      tabIndex={-1}
      aria-hidden="true"
      style={{
        position: "absolute",
        width: 0,
        height: 0,
        border: 0,
        opacity: 0,
        pointerEvents: "none",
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
