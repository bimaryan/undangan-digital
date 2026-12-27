import { preconnect, preload } from "react-dom";
import { parseYouTubeId } from "./youtubeIframeApi";

/**
 * Emit React 19 HTML <head> resource hints (preconnect & preload) selama SSR
 * agar browser mulai koneksi TLS / unduh script & audio SEBELUM JS selesai hidrasi.
 */
export function emitMusicHeadHints(src?: string | null): void {
  const clean = (src || "").trim();
  if (!clean) return;

  if (parseYouTubeId(clean)) {
    preconnect("https://www.youtube-nocookie.com");
    preconnect("https://www.youtube.com");
    preconnect("https://i.ytimg.com");
    preload("https://www.youtube.com/iframe_api", { as: "script" });
    return;
  }

  // Untuk file audio langsung (MP3/M4A/OGG di /api/media/... atau CDN)
  preload(clean, { as: "audio" });
}
