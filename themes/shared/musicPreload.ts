"use client";

import {
  loadYouTubeIframeApi,
  parseTimeToSeconds,
  parseYouTubeId,
  preconnectYouTube,
  YT_STATE,
  type YTPlayer,
  type YTPlayerEvent,
} from "./youtubeIframeApi";

export type WarmYouTubeHandle = {
  videoId: string;
  hostEl: HTMLDivElement;
  player: YTPlayer | null;
  ready: boolean;
  claimed: boolean;
  setHandlers: (handlers: {
    onReady?: (event: YTPlayerEvent) => void;
    onStateChange?: (event: YTPlayerEvent) => void;
  }) => void;
  destroy: () => void;
};

type WarmAudioEntry = {
  src: string;
  audio: HTMLAudioElement;
  claimed: boolean;
};

let warmYouTube: WarmYouTubeHandle | null = null;
let warmAudio: WarmAudioEntry | null = null;

function createOffscreenHost(): HTMLDivElement {
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.position = "fixed";
  host.style.width = "1px";
  host.style.height = "1px";
  host.style.overflow = "hidden";
  host.style.opacity = "0";
  host.style.pointerEvents = "none";
  host.style.left = "-9999px";
  host.style.top = "-9999px";
  document.body.appendChild(host);
  return host;
}

function disposeWarmYouTubeInternal() {
  if (!warmYouTube) return;
  const target = warmYouTube;
  warmYouTube = null;
  if (!target.claimed) {
    target.destroy();
  }
}

function disposeWarmAudioInternal() {
  if (!warmAudio) return;
  const target = warmAudio;
  warmAudio = null;
  if (!target.claimed) {
    try {
      target.audio.pause();
      target.audio.removeAttribute("src");
      target.audio.load();
    } catch {
      // Ignore cleanup errors
    }
  }
}

/**
 * Pra-muat audio atau YouTube IFrame Player di latar belakang saat tamu
 * masih melihat sampul undangan, sehingga musik langsung mulai tanpa jeda
 * begitu undangan dibuka.
 */
export function warmMusicSource(src?: string | null, startTime?: string | number): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const cleanSrc = (src || "").trim();
  if (!cleanSrc) return;

  const startSec = parseTimeToSeconds(startTime);
  const ytId = parseYouTubeId(cleanSrc);

  if (ytId) {
    disposeWarmAudioInternal();
    if (warmYouTube && warmYouTube.videoId === ytId && !warmYouTube.claimed) {
      return;
    }
    disposeWarmYouTubeInternal();
    preconnectYouTube();

    const hostEl = createOffscreenHost();
    const mountEl = document.createElement("div");
    hostEl.appendChild(mountEl);

    let destroyed = false;
    let primedBuffer = false;
    let onReadyCb: ((event: YTPlayerEvent) => void) | undefined;
    let onStateChangeCb: ((event: YTPlayerEvent) => void) | undefined;
    let readyEvent: YTPlayerEvent | null = null;

    const handle: WarmYouTubeHandle = {
      videoId: ytId,
      hostEl,
      player: null,
      ready: false,
      claimed: false,
      setHandlers(handlers) {
        onReadyCb = handlers.onReady;
        onStateChangeCb = handlers.onStateChange;
        if (handle.ready && readyEvent && onReadyCb) {
          onReadyCb(readyEvent);
        }
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (warmYouTube === handle) {
          warmYouTube = null;
        }
        if (handle.player) {
          try {
            handle.player.destroy();
          } catch {}
          handle.player = null;
        }
        if (hostEl.parentNode) {
          hostEl.parentNode.removeChild(hostEl);
        }
      },
    };

    warmYouTube = handle;

    void loadYouTubeIframeApi()
      .then((YT) => {
        if (destroyed) return;
        const initialStart = Math.floor(startSec);
        const player = new YT.Player(mountEl, {
          host: "https://www.youtube-nocookie.com",
          videoId: ytId,
          width: "1",
          height: "1",
          playerVars: {
            autoplay: 1,
            mute: 1,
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
              if (destroyed) return;
              handle.ready = true;
              readyEvent = event;
              if (onReadyCb) {
                onReadyCb(event);
              } else {
                // Pra-buffer senyap di latar belakang saat tamu masih di sampul
                try {
                  event.target.mute();
                  event.target.playVideo();
                } catch {}
              }
            },
            onStateChange: (event) => {
              if (destroyed) return;
              if (!handle.claimed) {
                if (event.data === YT_STATE.PLAYING && !primedBuffer) {
                  primedBuffer = true;
                  // Audio chunk sudah masuk buffer — jeda senyap di posisi awal agar siap putar seketika
                  try {
                    event.target.pauseVideo();
                    event.target.seekTo(startSec, true);
                  } catch {}
                }
                return;
              }
              if (onStateChangeCb) {
                onStateChangeCb(event);
              }
            },
          },
        });
        handle.player = player;
      })
      .catch(() => {
        handle.destroy();
      });

    return;
  }

  // HTML5 Audio pre-buffer
  disposeWarmYouTubeInternal();
  if (warmAudio && warmAudio.src === cleanSrc && !warmAudio.claimed) {
    return;
  }
  disposeWarmAudioInternal();

  const audio = new Audio();
  audio.preload = "auto";
  audio.src = cleanSrc;
  if (startSec > 0) {
    audio.addEventListener(
      "loadedmetadata",
      () => {
        if (warmAudio?.audio === audio && !warmAudio.claimed) {
          try {
            audio.currentTime = startSec;
          } catch {}
        }
      },
      { once: true }
    );
  }
  try {
    audio.load();
  } catch {
    // Ignore browser preload restrictions
  }

  warmAudio = {
    src: cleanSrc,
    audio,
    claimed: false,
  };
}

export function claimWarmYouTube(videoId: string): WarmYouTubeHandle | null {
  if (!warmYouTube || warmYouTube.videoId !== videoId || warmYouTube.claimed) {
    return null;
  }
  warmYouTube.claimed = true;
  const claimed = warmYouTube;
  warmYouTube = null;
  return claimed;
}

export function claimWarmAudio(src: string): HTMLAudioElement | null {
  if (!warmAudio || warmAudio.src !== src || warmAudio.claimed) {
    return null;
  }
  warmAudio.claimed = true;
  const audio = warmAudio.audio;
  warmAudio = null;
  return audio;
}

export function disposeUnclaimedWarmMusic(): void {
  disposeWarmYouTubeInternal();
  disposeWarmAudioInternal();
}
