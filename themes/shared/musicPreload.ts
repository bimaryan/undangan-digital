"use client";

import {
  loadYouTubeIframeApi,
  parseTimeToSeconds,
  parseYouTubeId,
  preconnectYouTube,
  YT_STATE,
  type YTPlayer,
} from "./youtubeIframeApi";

type EngineMode = "youtube" | "audio";

interface MusicSession {
  key: string;
  scopeKey: string | null;
  mode: EngineMode;
  src: string;
  videoId: string | null;
  startSec: number;
  endSec: number;
  activated: boolean;
  ready: boolean;
  preBufferedAtStart: boolean;
  consumers: number;
  destroyTimer: number | null;
  idleCoverTimer: number | null;
  loopPollTimer: number | null;
  fadeRaf: number | null;
  // YouTube resources
  hostEl: HTMLDivElement | null;
  ytPlayer: YTPlayer | null;
  // HTML5 audio resources
  audio: HTMLAudioElement | null;
  // Gesture retry listener (only attached when activated & autoplay blocked)
  gestureHandler: (() => void) | null;
}

// Pertahankan iframe YouTube hangat hingga 90 dtk saat idle agar perpindahan
// pratinjau cepat tidak perlu mengulang cold-boot iframe dari nol.
const IDLE_YT_KEEPALIVE_MS = 90_000;
const IDLE_AUDIO_DISPOSE_MS = 260;
const IDLE_COVER_PAUSE_MS = 25_000;
const AUDIO_POOL_MAX = 6;

let activeSession: MusicSession | null = null;

// Pool LRU HTML5 Audio di RAM klien agar pindah cepat antar tema MP3/M4A = 0ms
const audioPool = new Map<string, HTMLAudioElement>();

// Deduplikasi prefetch lintas-tab dari katalog beranda
const prefetchedUrls = new Set<string>();
let ytApiPrefetched = false;

/**
 * Pra-panaskan cache HTTP lintas-tab & koneksi TLS saat pengunjung mengarahkan kursor /
 * menyentuh tombol "Pratinjau" di katalog. Bekerja efektif bahkan saat dibuka di tab baru.
 */
export function prefetchMusicAsset(src?: string | null): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const clean = (src || "").trim();
  if (!clean) return;

  if (parseYouTubeId(clean)) {
    preconnectYouTube();
    if (!ytApiPrefetched) {
      ytApiPrefetched = true;
      if (!document.querySelector('link[rel="prefetch"][href="https://www.youtube.com/iframe_api"]')) {
        const link = document.createElement("link");
        link.rel = "prefetch";
        link.as = "script";
        link.href = "https://www.youtube.com/iframe_api";
        document.head.appendChild(link);
      }
    }
    return;
  }

  if (prefetchedUrls.has(clean)) return;
  prefetchedUrls.add(clean);

  // Masukkan file MP3/M4A ke browser HTTP cache (berbagi antar semua tab!)
  if (clean.startsWith("/") || clean.startsWith("http")) {
    void fetch(clean, {
      method: "GET",
      credentials: "same-origin",
      cache: "force-cache",
    }).catch(() => {
      prefetchedUrls.delete(clean);
    });
  }
}

function getOrCreatePooledAudio(src: string): HTMLAudioElement {
  const existing = audioPool.get(src);
  if (existing) {
    // LRU bump
    audioPool.delete(src);
    audioPool.set(src, existing);
    return existing;
  }

  while (audioPool.size >= AUDIO_POOL_MAX) {
    const oldestSrc = audioPool.keys().next().value;
    if (!oldestSrc) break;
    const oldest = audioPool.get(oldestSrc);
    if (oldest && activeSession?.audio !== oldest) {
      try {
        oldest.pause();
        oldest.removeAttribute("src");
        oldest.load();
      } catch {}
    }
    audioPool.delete(oldestSrc);
  }

  const audio = new Audio();
  audio.preload = "auto";
  audio.src = src;
  try {
    audio.load();
  } catch {}
  audioPool.set(src, audio);
  return audio;
}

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

function getSessionKey(src: string): { key: string; mode: EngineMode; videoId: string | null } {
  const ytId = parseYouTubeId(src);
  if (ytId) {
    return { key: `yt:${ytId}`, mode: "youtube", videoId: ytId };
  }
  return { key: `audio:${src}`, mode: "audio", videoId: null };
}

function clearSessionTimers(session: MusicSession) {
  if (session.destroyTimer !== null) {
    window.clearTimeout(session.destroyTimer);
    session.destroyTimer = null;
  }
  if (session.idleCoverTimer !== null) {
    window.clearTimeout(session.idleCoverTimer);
    session.idleCoverTimer = null;
  }
  if (session.loopPollTimer !== null) {
    window.clearInterval(session.loopPollTimer);
    session.loopPollTimer = null;
  }
  if (session.fadeRaf !== null) {
    window.cancelAnimationFrame(session.fadeRaf);
    session.fadeRaf = null;
  }
}

function detachGestureFallback(session: MusicSession) {
  if (!session.gestureHandler) return;
  document.removeEventListener("pointerdown", session.gestureHandler, { capture: true });
  document.removeEventListener("click", session.gestureHandler, { capture: true });
  document.removeEventListener("touchstart", session.gestureHandler, { capture: true });
  document.removeEventListener("keydown", session.gestureHandler, { capture: true });
  session.gestureHandler = null;
}

function attachGestureFallback(session: MusicSession) {
  if (session.gestureHandler) return;
  const handler = () => {
    if (activeSession !== session || !session.activated) return;
    playActiveSession(session, false);
  };
  session.gestureHandler = handler;
  document.addEventListener("pointerdown", handler, { capture: true });
  document.addEventListener("click", handler, { capture: true });
  document.addEventListener("touchstart", handler, { capture: true });
  document.addEventListener("keydown", handler, { capture: true });
}

function destroySession(session: MusicSession) {
  if (activeSession === session) {
    activeSession = null;
  }
  session.activated = false;
  session.ready = false;
  clearSessionTimers(session);
  detachGestureFallback(session);

  if (session.ytPlayer) {
    try {
      session.ytPlayer.destroy();
    } catch {}
    session.ytPlayer = null;
  }
  if (session.hostEl) {
    if (session.hostEl.parentNode) {
      session.hostEl.parentNode.removeChild(session.hostEl);
    }
    session.hostEl = null;
  }
  if (session.audio) {
    try {
      session.audio.pause();
    } catch {}
    session.audio = null;
  }
}

function rampAudioVolume(
  session: MusicSession,
  audio: HTMLAudioElement,
  from: number,
  to: number,
  durationMs: number
) {
  if (session.fadeRaf !== null) {
    window.cancelAnimationFrame(session.fadeRaf);
    session.fadeRaf = null;
  }
  const startVal = Math.max(0, Math.min(1, from));
  const endVal = Math.max(0, Math.min(1, to));
  try {
    audio.volume = startVal;
  } catch {
    return;
  }
  const startTs = performance.now();
  const step = (now: number) => {
    if (activeSession !== session || !session.activated) {
      session.fadeRaf = null;
      return;
    }
    const p = Math.min(1, (now - startTs) / durationMs);
    const eased = 1 - Math.pow(1 - p, 2);
    try {
      audio.volume = startVal + (endVal - startVal) * eased;
    } catch {}
    if (p < 1) {
      session.fadeRaf = window.requestAnimationFrame(step);
    } else {
      session.fadeRaf = null;
    }
  };
  session.fadeRaf = window.requestAnimationFrame(step);
}

function getClampedYtStart(player: YTPlayer, startSec: number): number {
  try {
    const dur = player.getDuration();
    return Number.isFinite(dur) && dur > 1 ? Math.min(startSec, Math.max(0, dur - 0.5)) : startSec;
  } catch {
    return startSec;
  }
}

function scheduleIdleCoverPause(session: MusicSession) {
  if (session.idleCoverTimer !== null) {
    window.clearTimeout(session.idleCoverTimer);
  }
  session.idleCoverTimer = window.setTimeout(() => {
    if (activeSession === session && !session.activated && session.ytPlayer) {
      try {
        session.ytPlayer.pauseVideo();
      } catch {}
    }
  }, IDLE_COVER_PAUSE_MS);
}

function playActiveSession(session: MusicSession, isInitialActivation: boolean) {
  if (activeSession !== session || !session.activated) return;

  if (session.idleCoverTimer !== null) {
    window.clearTimeout(session.idleCoverTimer);
    session.idleCoverTimer = null;
  }

  if (session.mode === "youtube") {
    const player = session.ytPlayer;
    if (!player || !session.ready) return;
    try {
      const state = player.getPlayerState();
      const start = getClampedYtStart(player, session.startSec);
      const end = session.endSec;

      if (state === YT_STATE.PLAYING) {
        const cur = player.getCurrentTime();
        const driftedFromStart =
          isInitialActivation && (!Number.isFinite(cur) || Math.abs(cur - start) > 0.9);
        const passedEnd = end > start && Number.isFinite(cur) && cur >= end;
        if (driftedFromStart || passedEnd) {
          player.seekTo(start, true);
        }
        player.unMute();
        player.setVolume(100);
        detachGestureFallback(session);
        return;
      }

      if (isInitialActivation) {
        const cur = player.getCurrentTime();
        if (!Number.isFinite(cur) || Math.abs(cur - start) > 0.6) {
          player.seekTo(start, true);
        }
      } else if (state !== YT_STATE.BUFFERING) {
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
      // Ignore transient YouTube API errors
    }
    return;
  }

  // HTML5 Audio — langsung mulai dari startSec dengan micro fade-in halus
  const audio = session.audio;
  if (!audio) return;
  audio.loop = session.endSec <= session.startSec;

  if (!audio.paused && audio.volume > 0.5 && !isInitialActivation) {
    detachGestureFallback(session);
    return;
  }

  const start = session.startSec;
  const end = session.endSec;
  if (
    isInitialActivation ||
    (start > 0 && audio.currentTime < start - 0.5) ||
    (end > start && audio.currentTime >= end)
  ) {
    if (Math.abs(audio.currentTime - start) > 0.2) {
      try {
        audio.currentTime = start;
      } catch {}
    }
  }

  try {
    audio.muted = false;
    audio.volume = 0.45;
  } catch {}

  audio
    .play()
    .then(() => {
      if (activeSession !== session || !session.activated) {
        audio.pause();
        return;
      }
      detachGestureFallback(session);
      rampAudioVolume(session, audio, 0.45, 1, 90);
    })
    .catch(() => {
      attachGestureFallback(session);
    });
}

function createOrReuseSession(
  src: string,
  startSec: number,
  endSec: number,
  scopeKey?: string | null
): MusicSession {
  const { key, mode, videoId } = getSessionKey(src);
  const normalizedScope = scopeKey ?? null;

  // 1. Jika sedang pada sesi & scope yang sama (mis. Strict Mode remount atau <MusicPlayer />
  //    menyambung sesi yang sudah disiapkan ThemeRenderer), langsung pakai kembali.
  const sameScope =
    normalizedScope === null || activeSession?.scopeKey === normalizedScope;

  if (activeSession && activeSession.key === key && sameScope) {
    if (activeSession.destroyTimer !== null) {
      window.clearTimeout(activeSession.destroyTimer);
      activeSession.destroyTimer = null;
    }
    activeSession.startSec = startSec;
    activeSession.endSec = endSec;
    if (activeSession.mode === "audio" && activeSession.audio) {
      activeSession.audio.loop = endSec <= startSec;
    }
    return activeSession;
  }

  // 2. FAST-PATH YOUTUBE REUSE: Jika pindah cepat antar tema YouTube (baik lagu sama maupun lagu baru)
  //    saat iframe YouTube sebelumnya masih hangat & ready, gunakan kembali iframe yang ada!
  //    Ini menghilangkan 1.2–2.2 detik cold-boot iframe setiap pindah pratinjau!
  const prevSession = activeSession;
  const prevYtPlayer = prevSession?.ytPlayer ?? null;
  if (
    mode === "youtube" &&
    videoId &&
    prevSession &&
    prevSession.mode === "youtube" &&
    prevSession.ready &&
    prevYtPlayer
  ) {
    const reused = prevSession;
    const player = prevYtPlayer;
    if (reused.destroyTimer !== null) {
      window.clearTimeout(reused.destroyTimer);
      reused.destroyTimer = null;
    }
    detachGestureFallback(reused);
    const sameVideo = reused.videoId === videoId;
    reused.key = key;
    reused.scopeKey = normalizedScope;
    reused.src = src;
    reused.videoId = videoId;
    reused.startSec = startSec;
    reused.endSec = endSec;
    reused.activated = false;
    reused.preBufferedAtStart = false;

    try {
      player.mute();
      if (sameVideo) {
        // Lagu sama di tema baru — langsung parkir tepat di startSec dari RAM buffer (0ms!)
        const start = getClampedYtStart(player, startSec);
        player.seekTo(start, true);
        player.playVideo();
      } else {
        // Lagu berbeda — ganti video di dalam iframe hangat tanpa destroy/recreate iframe!
        player.loadVideoById({
          videoId,
          startSeconds: Math.max(0, Math.floor(startSec)),
        });
      }
      scheduleIdleCoverPause(reused);
    } catch {
      // Jika iframe lama error, fallback buat baru di bawah
      destroySession(reused);
    }

    if (activeSession === reused) {
      return reused;
    }
  }

  if (activeSession) {
    destroySession(activeSession);
  }

  const session: MusicSession = {
    key,
    scopeKey: normalizedScope,
    mode,
    src,
    videoId,
    startSec,
    endSec,
    activated: false,
    ready: false,
    preBufferedAtStart: false,
    consumers: 0,
    destroyTimer: null,
    idleCoverTimer: null,
    loopPollTimer: null,
    fadeRaf: null,
    hostEl: null,
    ytPlayer: null,
    audio: null,
    gestureHandler: null,
  };

  activeSession = session;

  if (mode === "youtube" && videoId) {
    preconnectYouTube();
    const hostEl = createOffscreenHost();
    const mountEl = document.createElement("div");
    hostEl.appendChild(mountEl);
    session.hostEl = hostEl;

    void loadYouTubeIframeApi()
      .then((YT) => {
        if (activeSession !== session) return;
        const initialStart = Math.floor(session.startSec);

        const player = new YT.Player(mountEl, {
          host: "https://www.youtube-nocookie.com",
          videoId,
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
            start: Math.max(0, initialStart),
          },
          events: {
            onReady: (event) => {
              if (activeSession !== session) return;
              session.ready = true;
              session.ytPlayer = event.target;

              if (session.activated) {
                playActiveSession(session, true);
              } else {
                try {
                  const start = getClampedYtStart(event.target, session.startSec);
                  const cur = event.target.getCurrentTime();
                  if (!Number.isFinite(cur) || Math.abs(cur - start) > 0.8) {
                    event.target.seekTo(start, true);
                  }
                  event.target.mute();
                  event.target.playVideo();
                } catch {}
                scheduleIdleCoverPause(session);
              }
            },
            onStateChange: (event) => {
              if (activeSession !== session) return;
              if (event.data === YT_STATE.PLAYING) {
                if (session.activated) {
                  try {
                    if (event.target.isMuted()) {
                      event.target.unMute();
                      event.target.setVolume(100);
                    }
                  } catch {}
                  detachGestureFallback(session);
                } else {
                  try {
                    if (!event.target.isMuted()) {
                      event.target.mute();
                    }
                  } catch {}
                }
              } else if (event.data === YT_STATE.ENDED) {
                const start = getClampedYtStart(event.target, session.startSec);
                try {
                  event.target.seekTo(start, true);
                  if (session.activated) {
                    event.target.unMute();
                    event.target.setVolume(100);
                  } else {
                    event.target.mute();
                  }
                  event.target.playVideo();
                } catch {}
              }
            },
          },
        });

        session.ytPlayer = player;

        session.loopPollTimer = window.setInterval(() => {
          if (activeSession !== session || !session.ready || !session.ytPlayer) return;
          try {
            const state = session.ytPlayer.getPlayerState();
            if (state !== YT_STATE.PLAYING) return;
            const start = getClampedYtStart(session.ytPlayer, session.startSec);
            const cur = session.ytPlayer.getCurrentTime();

            // Selama masih di sampul (belum dibuka): setelah ~1.0 dtk buffer masuk ke RAM,
            // parkir tepat di startSec dalam keadaan jeda senyap agar selalu mulai dari detik awal!
            if (!session.activated) {
              if (!session.preBufferedAtStart && Number.isFinite(cur) && cur >= start + 1.0) {
                session.preBufferedAtStart = true;
                session.ytPlayer.pauseVideo();
                session.ytPlayer.seekTo(start, true);
              }
              return;
            }

            const end = session.endSec;
            if (end > start && Number.isFinite(cur) && cur >= end) {
              session.ytPlayer.seekTo(start, true);
              session.ytPlayer.playVideo();
            }
          } catch {
            // Ignore transient polling errors
          }
        }, 180);
      })
      .catch(() => {
        if (activeSession === session) {
          destroySession(session);
        }
      });
  } else {
    // HTML5 Audio — ambil dari LRU pool RAM klien (0ms saat pindah tema cepat!)
    const audio = getOrCreatePooledAudio(src);
    audio.pause();
    audio.loop = endSec <= startSec;
    session.audio = audio;

    const resetAudioToStart = () => {
      if (activeSession !== session) return;
      session.ready = true;
      if (Math.abs(audio.currentTime - session.startSec) > 0.25) {
        try {
          audio.currentTime = session.startSec;
        } catch {}
      }
      if (session.activated && audio.paused) {
        playActiveSession(session, true);
      }
    };

    if (audio.readyState >= 1) {
      resetAudioToStart();
    } else {
      audio.addEventListener("loadedmetadata", resetAudioToStart, { once: true });
      audio.addEventListener("canplay", resetAudioToStart, { once: true });
    }

    audio.ontimeupdate = () => {
      if (activeSession !== session) return;
      const start = session.startSec;
      const end = session.endSec;
      if (end > start && audio.currentTime >= end) {
        audio.currentTime = start;
        if (session.activated) {
          audio.play().catch(() => {});
        }
      }
    };

    audio.onended = () => {
      if (activeSession !== session) return;
      audio.currentTime = session.startSec;
      if (session.activated) {
        audio.play().catch(() => {});
      }
    };
  }

  return session;
}

/**
 * Pra-muat & panaskan buffer audio/YouTube senyap sejak sampul tampil.
 */
export function prepareMusicSession(
  src?: string | null,
  startTime?: string | number,
  endTime?: string | number,
  scopeKey?: string | null
): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  const cleanSrc = (src || "").trim();
  if (!cleanSrc) return () => {};

  const startSec = parseTimeToSeconds(startTime);
  const endSec = parseTimeToSeconds(endTime);
  const session = createOrReuseSession(cleanSrc, startSec, endSec, scopeKey);
  session.consumers += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    session.consumers = Math.max(0, session.consumers - 1);
    scheduleDisposeIfUnused(session);
  };
}

/**
 * Aktifkan suara seketika (dipanggil sinkron tepat saat pointerdown/klik "Buka Undangan"
 * maupun saat <MusicPlayer /> mount).
 */
export function activateMusicSession(
  src?: string | null,
  startTime?: string | number,
  endTime?: string | number,
  holdConsumer = false,
  scopeKey?: string | null
): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  const cleanSrc = (src || "").trim();
  if (!cleanSrc) return () => {};

  const startSec = parseTimeToSeconds(startTime);
  const endSec = parseTimeToSeconds(endTime);
  const session = createOrReuseSession(cleanSrc, startSec, endSec, scopeKey);

  if (holdConsumer) {
    session.consumers += 1;
  }

  const wasActivated = session.activated;
  session.activated = true;
  attachGestureFallback(session);
  playActiveSession(session, !wasActivated);

  if (!holdConsumer) {
    return () => {};
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    session.consumers = Math.max(0, session.consumers - 1);
    scheduleDisposeIfUnused(session);
  };
}

export function updateMusicRange(
  src?: string | null,
  startTime?: string | number,
  endTime?: string | number
): void {
  if (typeof window === "undefined") return;
  const cleanSrc = (src || "").trim();
  if (!cleanSrc || !activeSession) return;
  const { key } = getSessionKey(cleanSrc);
  if (activeSession.key !== key) return;

  const startSec = parseTimeToSeconds(startTime);
  const endSec = parseTimeToSeconds(endTime);
  activeSession.startSec = startSec;
  activeSession.endSec = endSec;

  if (activeSession.mode === "youtube" && activeSession.ytPlayer && activeSession.ready) {
    try {
      const state = activeSession.ytPlayer.getPlayerState();
      if (state === YT_STATE.PLAYING || state === YT_STATE.BUFFERING) {
        const start = getClampedYtStart(activeSession.ytPlayer, startSec);
        const cur = activeSession.ytPlayer.getCurrentTime();
        if (
          (start > 0 && cur < start - 0.5) ||
          (endSec > start && cur >= endSec)
        ) {
          activeSession.ytPlayer.seekTo(start, true);
        }
      }
    } catch {}
  } else if (activeSession.mode === "audio" && activeSession.audio) {
    activeSession.audio.loop = endSec <= startSec;
  }
}

function scheduleDisposeIfUnused(session: MusicSession) {
  if (session.consumers > 0) return;

  // Hentikan suara seketika (0ms) saat keluar halaman / Admin klik Stop,
  // dan parkir di startSec agar siap jika pengunjung cepat membuka tema berikutnya.
  if (session.activated) {
    session.activated = false;
    detachGestureFallback(session);
    if (session.mode === "youtube" && session.ytPlayer && session.ready) {
      try {
        session.ytPlayer.mute();
        session.ytPlayer.pauseVideo();
      } catch {}
    } else if (session.audio) {
      try {
        session.audio.pause();
        session.audio.currentTime = session.startSec;
      } catch {}
    }
  }

  if (session.destroyTimer !== null) {
    window.clearTimeout(session.destroyTimer);
  }
  const keepaliveMs =
    session.mode === "youtube" ? IDLE_YT_KEEPALIVE_MS : IDLE_AUDIO_DISPOSE_MS;
  session.destroyTimer = window.setTimeout(() => {
    if (session.consumers === 0 && activeSession === session) {
      destroySession(session);
    }
  }, keepaliveMs);
}
