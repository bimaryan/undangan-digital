"use client";

import { useEffect } from "react";
import {
  isYouTubeUrl,
  parseTimeToSeconds,
  parseYouTubeId,
} from "./youtubeIframeApi";
import {
  activateMusicSession,
  updateMusicRange,
} from "./musicPreload";

export { isYouTubeUrl, parseTimeToSeconds, parseYouTubeId };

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
  useEffect(() => {
    const cleanSrc = (src || "").trim();
    if (!cleanSrc) return;
    return activateMusicSession(cleanSrc, startTime, endTime, true);
    // Hanya re-mount sesi saat sumber lagu berubah; perubahan start/end ditangani effect di bawah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  useEffect(() => {
    updateMusicRange(src, startTime, endTime);
  }, [src, startTime, endTime]);

  return null;
}
