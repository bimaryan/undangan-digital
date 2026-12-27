"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type RoyalAmethystOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type RoyalAmethystCathedralOverlayProps = {
  open: boolean;
  contained?: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: RoyalAmethystOriginRect | null;
  judulSampul?: string;
  coupleLabel?: string;
  tempatSingkat?: string;
  onPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "promenade" | "enter" | "fadeout";

const WISTERIA_BLOSSOMS = [
  { id: 1, left: "18%", top: "14%", dx: "36px", dy: "165px", delay: "0.04s", size: 11, rot: "54deg", tone: "wisteria" },
  { id: 2, left: "31%", top: "18%", dx: "-28px", dy: "180px", delay: "0.14s", size: 9, rot: "-46deg", tone: "lavender" },
  { id: 3, left: "44%", top: "12%", dx: "24px", dy: "195px", delay: "0.22s", size: 10, rot: "38deg", tone: "wisteria" },
  { id: 4, left: "58%", top: "15%", dx: "-34px", dy: "175px", delay: "0.09s", size: 11, rot: "-62deg", tone: "amethyst" },
  { id: 5, left: "72%", top: "19%", dx: "26px", dy: "160px", delay: "0.28s", size: 9, rot: "48deg", tone: "lavender" },
  { id: 6, left: "82%", top: "16%", dx: "-42px", dy: "172px", delay: "0.18s", size: 10, rot: "-35deg", tone: "wisteria" },
  { id: 7, left: "38%", top: "26%", dx: "18px", dy: "140px", delay: "0.34s", size: 6, rot: "20deg", tone: "gold" },
  { id: 8, left: "63%", top: "28%", dx: "-22px", dy: "148px", delay: "0.42s", size: 6, rot: "-24deg", tone: "gold" },
  { id: 9, left: "49%", top: "22%", dx: "12px", dy: "156px", delay: "0.5s", size: 8, rot: "64deg", tone: "lavender" },
  { id: 10, left: "26%", top: "30%", dx: "30px", dy: "130px", delay: "0.38s", size: 5, rot: "12deg", tone: "gold" },
];

/**
 * Signature Royal Amethyst Living Cover Opening — "Wisteria Promenade & Sunlit Château Arch":
 *
 * Brings the exact cover photograph alive with zero blur:
 * 1. "awake" (0–540ms):
 *    Expands directly from the cover's sculpted Gothic Lancet frame (`originRect`) into a
 *    razor-sharp portrait cinema viewport framed by sheer amethyst-silk side veils & a gilded crest.
 * 2. "promenade" (540–1860ms):
 *    - The amethyst-gold royal crest dissolves in a champagne-lavender light bloom;
 *    - Twin sheer amethyst drapes glide gracefully outward;
 *    - Flat GPU camera glides forward down the sunlit limestone Wisteria Promenade straight
 *      toward the French Château arch (50% 53%) with ZERO preserve-3d blur;
 *    - Diagonal afternoon sunbeams shimmer through the overhead iron Wisteria pergola;
 *    - Both brass garden lanterns (24.5% 61% & 75.5% 61%) ignite with warm candlelight;
 *    - Fresh lavender wisteria blossoms & gold dust motes drift from the canopy.
 * 3. "enter" -> "fadeout" (1860–2480ms):
 *    The Imperial Royal Amethyst Couple Plaque rises cleanly before Section 2 reveals.
 */
function RoyalAmethystLivingStage({
  contained,
  photoSrc,
  isCustomPhoto,
  originRect,
  judulSampul,
  coupleLabel,
  tempatSingkat,
  onPeak,
  onComplete,
}: {
  contained: boolean;
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: RoyalAmethystOriginRect | null;
  judulSampul: string;
  coupleLabel: string;
  tempatSingkat: string;
  onPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("awake");
  const peakRef = useRef(onPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onPeak;
    completeRef.current = onComplete;
  }, [onPeak, onComplete]);

  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect || contained) {
      return {
        "--ra-dx": "0px",
        "--ra-dy": "-6vh",
        "--ra-start-scale": "0.48",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(720, vw * 0.96, (vh * 0.92 * 3) / 4);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(240, stageW)));

    return {
      "--ra-dx": `${dx.toFixed(1)}px`,
      "--ra-dy": `${dy.toFixed(1)}px`,
      "--ra-start-scale": startScale.toFixed(3),
    } as React.CSSProperties;
  }, [originRect, contained]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const tPeak = window.setTimeout(() => peakRef.current?.(), 160);
      const tFade = window.setTimeout(() => setPhase("fadeout"), 240);
      const tDone = window.setTimeout(() => completeRef.current?.(), 500);
      return () => {
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const tPromenade = window.setTimeout(() => setPhase("promenade"), 540);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1840);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1940);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2060);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2520);

    return () => {
      window.clearTimeout(tPromenade);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "ra-living-overlay",
        contained ? "is-contained" : "",
        `is-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Royal Plum-Amethyst & Warm Champagne Atmospheric Surround */}
      <div className="ra-living-surround" />

      {/* Aspect-Locked 3:4 Portrait Wisteria Promenade Cinema Viewport */}
      <div className="ra-living-camera">
        <div className="ra-living-stage">
          {/* Flat Razor-Sharp Motion Layer (ZERO preserve-3d blur!) */}
          <div className={`ra-stage-motion${isCustomPhoto ? " is-custom-motion" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`ra-stage-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 50%" }}
            />

            {/* Diagonal Sunbeams Filtering Through the Overhead Wisteria Pergola */}
            <div className="ra-sunbeam-ray is-ray1" />
            <div className="ra-sunbeam-ray is-ray2" />

            {/* Calibrated Living Lights on Default Wisteria Château Cover */}
            {!isCustomPhoto ? (
              <>
                {/* Warm Candlelight Glow on Left & Right Brass Garden Lanterns */}
                <span className="ra-garden-lantern is-left" />
                <span className="ra-garden-lantern is-right" />

                {/* Inviting Champagne-Gold Radiance Blooming at the Château Archway */}
                <div className="ra-chateau-arch-glow" />

                {/* Overhead Wisteria Canopy Shimmer */}
                <div className="ra-canopy-shimmer" />
              </>
            ) : (
              <div className="ra-custom-halo" />
            )}

            {/* Drifting Wisteria Petals & Champagne-Gold Pollen Motes */}
            <div className="ra-blossom-layer">
              {WISTERIA_BLOSSOMS.map((p) => (
                <span
                  key={p.id}
                  className={`ra-blossom-petal is-${p.tone}`}
                  style={
                    {
                      left: p.left,
                      top: p.top,
                      width: `${p.size}px`,
                      height: `${Math.round(p.size * 1.45)}px`,
                      "--dx": p.dx,
                      "--dy": p.dy,
                      "--rot": p.rot,
                      animationDelay: p.delay,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          </div>

          {/* Twin Sheer Royal Amethyst Velvet-Silk Drapes Parting Outward */}
          <div className="ra-silk-veil is-left" />
          <div className="ra-silk-veil is-right" />

          {/* Center Amethyst-Gold Crown Crest Dissolving into Lavender Light */}
          <div className="ra-crest-hub">
            <span className="ra-crest-flare" />
            <div className="ra-crest-medallion">
              <svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke="#E5C98E"
                  strokeWidth="1.4"
                  strokeDasharray="3 2.5"
                  opacity="0.82"
                />
                <path
                  d="M17 40 L21 24 L28 31 L32 19 L36 31 L43 24 L47 40 Z"
                  fill="none"
                  stroke="#F5DFB0"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                <circle cx="32" cy="16" r="2.2" fill="#E5C98E" />
                <circle cx="20.5" cy="21.5" r="1.7" fill="#E5C98E" />
                <circle cx="43.5" cy="21.5" r="1.7" fill="#E5C98E" />
                <line
                  x1="18"
                  y1="44"
                  x2="46"
                  y2="44"
                  stroke="#D9B672"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Soft Gilded Gothic Inner Vignette */}
          <div className="ra-living-vignette" />
        </div>
      </div>

      {/* Imperial Royal Amethyst Greeting Plaque */}
      <div className="ra-greeting-plaque">
        <span className="ra-greeting-kicker">
          <span className="ra-live-dot" />
          <span>{judulSampul}</span>
        </span>
        <strong className="ra-greeting-title">{coupleLabel}</strong>
        {tempatSingkat ? (
          <span className="ra-greeting-venue">{tempatSingkat}</span>
        ) : null}
      </div>
    </div>
  );
}

export function RoyalAmethystCathedralOverlay({
  open,
  contained = false,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul = "THE WEDDING OF",
  coupleLabel = "Royal Amethyst",
  tempatSingkat = "",
  onPeak,
  onComplete,
}: RoyalAmethystCathedralOverlayProps) {
  if (!open) return null;
  return (
    <RoyalAmethystLivingStage
      contained={contained}
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      judulSampul={judulSampul}
      coupleLabel={coupleLabel}
      tempatSingkat={tempatSingkat}
      onPeak={onPeak}
      onComplete={onComplete}
    />
  );
}
