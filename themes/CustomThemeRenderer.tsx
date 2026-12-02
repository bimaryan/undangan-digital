"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { InvitationData } from "./types";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DEFAULT_SCROLL_SETTINGS,
  type CanvasElement,
  type CustomThemeDesign,
} from "./customThemeTypes";
import {
  CustomElementVisual,
  getPagePatternStyle,
  type ResolvedCountdown,
} from "./CustomElementVisual";
import {
  AmbientEffectOverlay,
  getPageTransitionClass,
  MotionElementWrapper,
} from "./CustomMotionWrapper";
import { MusicPlayer } from "./shared/MusicPlayer";

type CustomThemeRendererProps = {
  design: CustomThemeDesign;
  data?: InvitationData | null;
  guest?: string;
  previewMode?: boolean;
};

function computeCountdown(tanggal?: string | Date, jam?: string): ResolvedCountdown {
  let targetMs = Date.now() + 14 * 86400_000;
  if (tanggal) {
    const datePart =
      tanggal instanceof Date
        ? tanggal.toISOString().slice(0, 10)
        : String(tanggal).slice(0, 10);
    const timePart = jam && /^\d{2}:\d{2}/.test(jam) ? jam.slice(0, 5) : "08:00";
    const parsed = new Date(`${datePart}T${timePart}:00+07:00`).getTime();
    if (Number.isFinite(parsed)) targetMs = parsed;
  }

  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / 86400_000);
  const hours = Math.floor((diff % 86400_000) / 3600_000);
  const minutes = Math.floor((diff % 3600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export default function CustomThemeRenderer({
  design,
  data,
  guest,
  previewMode = false,
}: CustomThemeRendererProps) {
  const pages = design.pages.length > 0 ? design.pages : [];
  const scrollCfg = {
    ...DEFAULT_SCROLL_SETTINGS,
    ...(design.scrollSettings || {}),
  };

  const hasCoverGate =
    !previewMode &&
    scrollCfg.coverGate &&
    pages.length > 1 &&
    Boolean(
      pages[0]?.elements.some(
        (el) => !el.hidden && el.type === "button" && el.buttonAction === "next_page"
      )
    );

  const rootRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);
  const [viewport, setViewport] = useState({ scale: 1, logicalH: CANVAS_HEIGHT });
  const [opened, setOpened] = useState(!hasCoverGate);
  const [autoScrolling, setAutoScrolling] = useState(
    () => scrollCfg.autoScroll && (!hasCoverGate || previewMode)
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>(() =>
    pages[0] ? { [pages[0].id]: true } : {}
  );
  const [copiedAcc, setCopiedAcc] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<ResolvedCountdown>(() =>
    computeCountdown(data?.tanggal, data?.jam)
  );

  // RSVP form state
  const [rsvpNama, setRsvpNama] = useState(
    guest && guest !== "[Nama Tamu]" ? guest : ""
  );
  const [rsvpHadir, setRsvpHadir] = useState(true);
  const [rsvpUcapan, setRsvpUcapan] = useState("");
  const [rsvpSending, setRsvpSending] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);

  const visiblePages = opened ? pages : pages.slice(0, 1);
  const hasBottomNav = opened && scrollCfg.showBottomNav && pages.length > 1;

  // Responsive viewport measurement
  useEffect(() => {
    const recalc = () => {
      const container = rootRef.current;
      const w = container ? container.clientWidth : window.innerWidth;
      const h = previewMode && container ? container.clientHeight : window.innerHeight;
      if (w <= 0 || h <= 0) return;
      const nextScale = Math.max(0.45, Math.min(w / CANVAS_WIDTH, h / CANVAS_HEIGHT));
      const nextLogicalH = Math.max(CANVAS_HEIGHT, Math.round(h / nextScale));
      setViewport({ scale: nextScale, logicalH: nextLogicalH });
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    if (rootRef.current) ro.observe(rootRef.current);
    window.addEventListener("resize", recalc);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", recalc);
    };
  }, [previewMode]);

  // IntersectionObserver for active section highlight & scroll-triggered animations
  useEffect(() => {
    if (visiblePages.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = Number(entry.target.getAttribute("data-page-idx"));
          const pageId = entry.target.getAttribute("data-page-id");
          if (Number.isFinite(idx)) {
            setActiveIndex(idx);
          }
          if (pageId) {
            setRevealedIds((prev) => (prev[pageId] ? prev : { ...prev, [pageId]: true }));
          }
        }
      },
      {
        root: previewMode ? rootRef.current : null,
        threshold: 0.35,
      }
    );

    sectionRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [visiblePages.length, opened, previewMode]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(data?.tanggal, data?.jam));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data?.tanggal, data?.jam]);

  // Smooth Cinematic Auto-Scroll (auto-pauses on user wheel/touch interaction)
  useEffect(() => {
    if (!opened || !scrollCfg.autoScroll || !autoScrolling || pages.length <= 1) return;

    const pxPerSec =
      scrollCfg.autoScrollSpeed === "fast"
        ? 72
        : scrollCfg.autoScrollSpeed === "normal"
        ? 44
        : 24;

    let rafId = 0;
    let lastTs = performance.now();
    let carry = 0;

    const stopOnUserInput = () => {
      setAutoScrolling(false);
    };

    const scrollTarget: HTMLElement | Window =
      previewMode && rootRef.current ? rootRef.current : window;

    scrollTarget.addEventListener("wheel", stopOnUserInput, { passive: true });
    scrollTarget.addEventListener("touchstart", stopOnUserInput, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      carry += pxPerSec * dt;
      const step = Math.floor(carry);
      if (step >= 1) {
        carry -= step;
        if (previewMode && rootRef.current) {
          const el = rootRef.current;
          if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
            setAutoScrolling(false);
            return;
          }
          el.scrollTop += step;
        } else {
          if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
            setAutoScrolling(false);
            return;
          }
          window.scrollBy(0, step);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      scrollTarget.removeEventListener("wheel", stopOnUserInput);
      scrollTarget.removeEventListener("touchstart", stopOnUserInput);
    };
  }, [opened, scrollCfg.autoScroll, scrollCfg.autoScrollSpeed, autoScrolling, pages.length, previewMode]);

  const dj = data?.data_json || {};
  const musikUrl = typeof dj.musik_url === "string" && !dj.musik_disabled ? dj.musik_url : "";
  const musikJudul = typeof dj.musik_judul === "string" ? dj.musik_judul : "";
  const musikStart = typeof dj.musik_start === "string" ? dj.musik_start : "";
  const musikEnd = typeof dj.musik_end === "string" ? dj.musik_end : "";

  const scrollToPage = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(pages.length - 1, targetIdx));
    const el = sectionRefs.current[clamped];
    if (!el) return;

    setActiveIndex(clamped);

    if (scrollCfg.behavior === "instant") {
      el.scrollIntoView({ behavior: "auto", block: "start" });
      return;
    }

    if (scrollCfg.behavior === "butter") {
      // Custom eased 900ms cubic-in-out glide for luxury cinematic scrolling
      const container = previewMode && rootRef.current ? rootRef.current : null;
      const startY = container ? container.scrollTop : window.scrollY;
      const targetY = container
        ? el.offsetTop
        : el.getBoundingClientRect().top + window.scrollY;
      const delta = targetY - startY;
      const duration = 900;
      let startTs: number | null = null;

      const easeInOutCubic = (t: number) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const step = (now: number) => {
        if (startTs === null) startTs = now;
        const progress = Math.min(1, (now - startTs) / duration);
        const y = startY + delta * easeInOutCubic(progress);
        if (container) container.scrollTop = y;
        else window.scrollTo(0, y);
        if (progress < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
      return;
    }

    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleButtonAction = (
    action: CanvasElement["buttonAction"],
    currentSectionIdx: number
  ) => {
    if (action === "next_page") {
      const nextIdx = Math.min(pages.length - 1, currentSectionIdx + 1);
      if (!opened) {
        setOpened(true);
        if (scrollCfg.autoScroll) setAutoScrolling(true);
        window.requestAnimationFrame(() => {
          window.setTimeout(() => scrollToPage(nextIdx), 60);
        });
      } else {
        scrollToPage(nextIdx);
      }
      return;
    }
    if (action === "maps") {
      const target =
        data?.maps_url ||
        (data?.lokasi
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.lokasi)}`
          : "https://maps.google.com");
      window.open(target, "_blank", "noopener,noreferrer");
      return;
    }
    if (action === "rsvp_scroll") {
      const rsvpPageIdx = pages.findIndex((p) => p.elements.some((e) => e.type === "rsvp"));
      if (rsvpPageIdx >= 0) {
        if (!opened) {
          setOpened(true);
          window.requestAnimationFrame(() => {
            window.setTimeout(() => scrollToPage(rsvpPageIdx), 60);
          });
        } else {
          scrollToPage(rsvpPageIdx);
        }
      }
      return;
    }
    if (action === "calendar") {
      if (data?.slug && !previewMode) {
        window.open(`/api/calendar/${encodeURIComponent(data.slug)}`, "_blank", "noopener,noreferrer");
      }
      return;
    }
    if (action === "whatsapp") {
      const text = encodeURIComponent(
        `Halo, saya ingin mengonfirmasi kehadiran pada acara ${data?.nama_anak || "undangan ini"}.`
      );
      window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
    }
  };

  const handleCopyAccount = (no: string) => {
    navigator.clipboard?.writeText(no).catch(() => {});
    setCopiedAcc(no);
    window.setTimeout(() => setCopiedAcc(null), 2000);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpNama.trim() || rsvpSending) return;
    if (previewMode || !data?.slug) {
      setRsvpSent(true);
      return;
    }
    setRsvpSending(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          nama: rsvpNama.trim(),
          hadir: rsvpHadir,
          ucapan: rsvpUcapan.trim(),
        }),
      });
      if (res.ok) {
        setRsvpSent(true);
        setRsvpUcapan("");
      }
    } finally {
      setRsvpSending(false);
    }
  };

  const rsvpNode = useMemo(() => {
    const accent = design.palette?.accent || "#a44b5c";
    const ink = design.palette?.ink || "#131b2e";

    if (rsvpSent) {
      return (
        <div
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            gap: 8,
            padding: 12,
          }}
        >
          <div style={{ fontSize: 28, color: accent }}>✓</div>
          <strong style={{ fontSize: 15, color: ink }}>
            Terima kasih atas do&apos;a &amp; konfirmasinya!
          </strong>
          <button
            type="button"
            onClick={() => setRsvpSent(false)}
            style={{
              marginTop: 6,
              padding: "7px 14px",
              borderRadius: 999,
              border: `1px solid ${accent}50`,
              background: "transparent",
              color: ink,
              fontSize: 11.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Kirim Ucapan Lagi
          </button>
        </div>
      );
    }

    const rsvpContent = (
      <>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: accent,
            textAlign: "center",
          }}
        >
          Konfirmasi Kehadiran &amp; Ucapan
        </div>
        <input
          type="text"
          required={!previewMode}
          value={rsvpNama}
          onChange={(e) => setRsvpNama(e.target.value)}
          placeholder="Nama Anda"
          style={{
            width: "100%",
            height: 36,
            borderRadius: 9,
            border: `1px solid ${accent}45`,
            padding: "0 10px",
            fontSize: 12.5,
            background: "rgba(255,255,255,0.85)",
            color: "#131b2e",
            outline: "none",
          }}
        />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button
            type="button"
            onClick={() => setRsvpHadir(true)}
            style={{
              height: 34,
              borderRadius: 9,
              border: `1px solid ${accent}`,
              background: rsvpHadir ? accent : "transparent",
              color: rsvpHadir ? "#ffffff" : ink,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            InsyaAllah Hadir
          </button>
          <button
            type="button"
            onClick={() => setRsvpHadir(false)}
            style={{
              height: 34,
              borderRadius: 9,
              border: `1px solid ${accent}55`,
              background: !rsvpHadir ? accent : "transparent",
              color: !rsvpHadir ? "#ffffff" : ink,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Berhalangan
          </button>
        </div>
        <textarea
          value={rsvpUcapan}
          onChange={(e) => setRsvpUcapan(e.target.value)}
          placeholder="Tulis do'a dan ucapan terbaik..."
          rows={3}
          style={{
            width: "100%",
            borderRadius: 9,
            border: `1px solid ${accent}45`,
            padding: 10,
            fontSize: 12.5,
            background: "rgba(255,255,255,0.85)",
            color: "#131b2e",
            resize: "none",
            outline: "none",
          }}
        />
        <button
          type={previewMode ? "button" : "submit"}
          disabled={rsvpSending}
          onClick={previewMode ? () => setRsvpSent(true) : undefined}
          style={{
            height: 38,
            borderRadius: 999,
            border: 0,
            background: ink,
            color: "#ffffff",
            fontSize: 12.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {rsvpSending ? "Mengirim..." : "Kirim Konfirmasi"}
        </button>
      </>
    );

    if (previewMode) {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {rsvpContent}
        </div>
      );
    }

    return (
      <form
        onSubmit={(e) => void handleRsvpSubmit(e)}
        style={{ display: "flex", flexDirection: "column", gap: 9 }}
      >
        {rsvpContent}
      </form>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rsvpSent, rsvpNama, rsvpHadir, rsvpUcapan, rsvpSending, design.palette]);

  if (pages.length === 0) {
    return null;
  }

  const extraY = Math.max(0, viewport.logicalH - CANVAS_HEIGHT);

  const getResponsiveBox = (el: CanvasElement) => {
    if (extraY <= 2) {
      return { y: el.y, h: el.h };
    }
    if (el.h >= 540) {
      return { y: el.y, h: el.h + extraY };
    }
    if (el.type === "ornament" && el.y < 140) {
      return { y: el.y, h: el.h };
    }
    if (el.type === "ornament" && el.y + el.h > 550) {
      return { y: el.y + extraY, h: el.h };
    }
    if (el.type === "text" && el.y < 75 && el.h <= 40) {
      return { y: Math.round(el.y + extraY * 0.16), h: el.h };
    }
    if (el.type === "button" && el.y >= 530) {
      return { y: Math.round(el.y + extraY * 0.78), h: el.h };
    }
    return { y: Math.round(el.y + extraY * 0.44), h: el.h };
  };

  return (
    <div
      ref={rootRef}
      style={{
        position: "relative",
        width: "100%",
        height: previewMode ? "100dvh" : undefined,
        minHeight: "100dvh",
        overflowY: previewMode ? "auto" : undefined,
        overflowX: "hidden",
        scrollBehavior: scrollCfg.behavior === "instant" ? "auto" : "smooth",
        scrollSnapType:
          scrollCfg.snapMode === "none" || autoScrolling
            ? undefined
            : `y ${scrollCfg.snapMode}`,
        background: design.palette?.bg || "#f7f4ec",
      }}
    >
      {!previewMode && musikUrl && opened ? (
        <MusicPlayer
          src={musikUrl}
          title={musikJudul}
          startTime={musikStart}
          endTime={musikEnd}
        />
      ) : null}

      {/* Stacked Full-Screen Scrollable Sections */}
      {visiblePages.map((page, pageIdx) => {
        const isRevealed = Boolean(revealedIds[page.id]) || pageIdx === 0;
        return (
          <section
            key={page.id}
            ref={(node) => {
              sectionRefs.current[pageIdx] = node;
            }}
            data-page-idx={pageIdx}
            data-page-id={page.id}
            aria-label={page.name}
            style={{
              position: "relative",
              width: "100%",
              minHeight: "100dvh",
              overflow: "hidden",
              scrollSnapAlign: scrollCfg.snapMode === "none" ? undefined : "start",
              background: page.background || design.palette?.bg || "#f7f4ec",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-start",
              paddingBottom:
                hasBottomNav && pageIdx === visiblePages.length - 1 ? 76 : 0,
            }}
          >
            {/* Full-bleed background image */}
            {page.backgroundImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={page.backgroundImage}
                alt=""
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  pointerEvents: "none",
                }}
              />
            ) : null}

            {/* Full-bleed subtle pattern */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                ...getPagePatternStyle(page.pattern),
              }}
            />

            {/* Full-bleed ambient particles */}
            <AmbientEffectOverlay
              effect={page.ambientEffect}
              accent={design.palette?.accent || "#a44b5c"}
            />

            {/* Scaled Section Artboard */}
            <div
              className={isRevealed ? getPageTransitionClass(page.transition) : undefined}
              style={{
                position: "relative",
                width: Math.round(CANVAS_WIDTH * viewport.scale),
                height: Math.round(viewport.logicalH * viewport.scale),
                flexShrink: 0,
                zIndex: 10,
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: CANVAS_WIDTH,
                  height: viewport.logicalH,
                  transform: `scale(${viewport.scale})`,
                  transformOrigin: "top left",
                }}
              >
                {page.elements
                  .filter((el) => !el.hidden)
                  .map((el) => {
                    const box = getResponsiveBox(el);
                    return (
                      <div
                        key={el.id}
                        style={{
                          position: "absolute",
                          left: el.x,
                          top: box.y,
                          width: el.w,
                          height: box.h,
                          transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                          opacity: el.opacity ?? 1,
                        }}
                      >
                        <MotionElementWrapper
                          element={el}
                          active={isRevealed}
                          replayKey={isRevealed ? 1 : 0}
                        >
                          <CustomElementVisual
                            element={el}
                            data={data}
                            guest={guest}
                            interactive
                            countdown={countdown}
                            onButtonAction={(action) => handleButtonAction(action, pageIdx)}
                            copiedAcc={copiedAcc}
                            onCopyAccount={handleCopyAccount}
                            rsvpNode={rsvpNode}
                          />
                        </MotionElementWrapper>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Subtle Scroll-Down Cue on non-last sections when unlocked */}
            {opened && scrollCfg.showScrollCue && pageIdx < visiblePages.length - 1 ? (
              <button
                type="button"
                onClick={() => scrollToPage(pageIdx + 1)}
                aria-label="Gulir ke bagian berikutnya"
                style={{
                  position: "absolute",
                  bottom: hasBottomNav ? 66 : 16,
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 25,
                  padding: "4px 12px",
                  borderRadius: 999,
                  border: `1px solid ${design.palette?.accent || "#a44b5c"}44`,
                  background: "rgba(255, 255, 255, 0.72)",
                  backdropFilter: "blur(6px)",
                  color: design.palette?.ink || "#131b2e",
                  fontSize: 10.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  animation: "ct-loop-float 2.6s ease-in-out infinite",
                }}
              >
                Gulir ↓
              </button>
            ) : null}
          </section>
        );
      })}

      {/* Floating Auto-Scroll Toggle Pill (only if autoScroll is enabled in theme) */}
      {opened && scrollCfg.autoScroll && pages.length > 1 ? (
        <button
          type="button"
          onClick={() => setAutoScrolling((v) => !v)}
          style={{
            position: "fixed",
            bottom: hasBottomNav ? 64 : 18,
            right: 16,
            zIndex: 45,
            padding: "7px 12px",
            borderRadius: 999,
            border: "1px solid rgba(247,244,236,0.25)",
            background: "rgba(19, 27, 46, 0.88)",
            color: "#f7f4ec",
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 8px 20px rgba(19,27,46,0.24)",
          }}
        >
          {autoScrolling ? "❚❚ Auto-Scroll" : "▶ Auto-Scroll"}
        </button>
      ) : null}

      {/* Floating Bottom Section Quick-Jump Nav */}
      {hasBottomNav ? (
        <nav
          aria-label="Navigasi bagian undangan"
          className="ct-no-scrollbar"
          style={{
            position: "fixed",
            bottom: 14,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 40,
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 8px",
            borderRadius: 999,
            background: "rgba(19, 27, 46, 0.9)",
            backdropFilter: "blur(10px)",
            boxShadow: "0 12px 30px rgba(19, 27, 46, 0.28)",
            maxWidth: "calc(100vw - 24px)",
            overflowX: "auto",
          }}
        >
          {pages.map((p, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => scrollToPage(idx)}
                style={{
                  padding: "7px 13px",
                  borderRadius: 999,
                  border: 0,
                  background: active ? design.palette?.accent || "#a44b5c" : "transparent",
                  color: active ? "#ffffff" : "rgba(247, 244, 236, 0.8)",
                  fontSize: 11.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {p.name}
              </button>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}
