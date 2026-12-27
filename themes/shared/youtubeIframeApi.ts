export const YT_STATE = {
  UNSTARTED: -1,
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
} as const;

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

export interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (options: { videoId: string; startSeconds?: number; endSeconds?: number }) => void;
  cueVideoById: (options: { videoId: string; startSeconds?: number; endSeconds?: number }) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

export interface YTPlayerEvent {
  target: YTPlayer;
  data?: number;
}

export interface YTPlayerOptions {
  host?: string;
  width?: string | number;
  height?: string | number;
  videoId: string;
  playerVars?: Record<string, string | number | undefined>;
  events?: {
    onReady?: (event: YTPlayerEvent) => void;
    onStateChange?: (event: YTPlayerEvent) => void;
    onError?: (event: YTPlayerEvent) => void;
  };
}

export interface YTNamespace {
  Player: new (element: HTMLElement | string, options: YTPlayerOptions) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;
let preconnected = false;

export function preconnectYouTube(): void {
  if (typeof document === "undefined" || preconnected) return;
  preconnected = true;
  const origins = [
    "https://www.youtube-nocookie.com",
    "https://www.youtube.com",
    "https://i.ytimg.com",
  ];
  for (const href of origins) {
    if (document.querySelector(`link[rel="preconnect"][href="${href}"]`)) continue;
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = href;
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);
  }
}

export function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("YouTube IFrame API requires a browser environment."));
  }

  if (window.YT && typeof window.YT.Player === "function") {
    return Promise.resolve(window.YT);
  }

  if (apiPromise) {
    return apiPromise;
  }

  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      try {
        prevReady?.();
      } catch {
        // Ignore errors from any pre-existing callback
      }
      if (window.YT && typeof window.YT.Player === "function") {
        resolve(window.YT);
      } else {
        apiPromise = null;
        reject(new Error("YouTube IFrame API loaded without YT.Player."));
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (existing) {
      // Script tag already exists; poll briefly in case it finished loading before handler attached
      const checkTimer = window.setInterval(() => {
        if (window.YT && typeof window.YT.Player === "function") {
          window.clearInterval(checkTimer);
          resolve(window.YT);
        }
      }, 150);
      window.setTimeout(() => {
        window.clearInterval(checkTimer);
      }, 15000);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      apiPromise = null;
      reject(new Error("Gagal memuat YouTube IFrame Player API."));
    };
    document.head.appendChild(script);
  });

  return apiPromise;
}
