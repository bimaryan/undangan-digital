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
  const audioRef = useRef<HTMLAudioElement>(null);
  const startedRef = useRef(false);

  const startSec = useMemo(() => parseTimeToSeconds(startTime), [startTime]);
  const endSec = useMemo(() => parseTimeToSeconds(endTime), [endTime]);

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
