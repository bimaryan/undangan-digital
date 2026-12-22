"use client";

import React, { useEffect, useRef, useState } from "react";

type MarrakechMosaicOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
  heroImage?: string;
};

type Stage = "idle" | "glow" | "part" | "fadeout";

/**
 * Living Stained-Glass Moroccan Lanterns & 3D Moorish Riad Keyhole Portal Opening.
 *
 * Uniquely personalized for Marrakech Mosaic (100% distinct from Ottoman & Olive Grove):
 * 1. "glow" (0–380ms): Four colorful stained-glass Moroccan lanterns (turquoise, saffron gold,
 *    warm tangerine, mint emerald) descend and ignite over the sunlit Zellige Riad wall while
 *    an 8-point glazed Zellige star mandala awakens at center.
 * 2. "part" (380–1560ms): The hanging stained-glass lanterns sweep outward left & right while
 *    the Moorish keyhole Riad courtyard portal glides toward the viewer in 3D perspective,
 *    mounting Section 2 at peak warm saffron-gold radiance (1340ms).
 * 3. "fadeout" (1560–2040ms): Warm sunlit Marrakech gold dissolves cleanly to reveal the
 *    opened invitation sheet.
 *
 * Mounts an inner stage component only while active and keeps callbacks in useRef so
 * 1-second countdown re-renders NEVER cancel timers (zero React 19 set-state-in-effect).
 */
export function MarrakechMosaicOverlay({
  active,
  onDoorsPeak,
  onComplete,
  heroImage = "/images/marrakech-mosaic-editorial-cover.jpg",
}: MarrakechMosaicOverlayProps) {
  if (!active) return null;

  return (
    <MarrakechLivingStage
      heroImage={heroImage}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function MarrakechLivingStage({
  heroImage,
  onDoorsPeak,
  onComplete,
}: {
  heroImage: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [stage, setStage] = useState<Stage>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const raf = window.requestAnimationFrame(() => setStage("part"));
      const tPeak = window.setTimeout(() => peakRef.current?.(), 140);
      const tFade = window.setTimeout(() => setStage("fadeout"), 240);
      const tDone = window.setTimeout(() => completeRef.current?.(), 480);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const raf = window.requestAnimationFrame(() => setStage("glow"));
    const tPart = window.setTimeout(() => setStage("part"), 380);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1340);
    const tFade = window.setTimeout(() => setStage("fadeout"), 1560);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2040);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(tPart);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`mrm-living-overlay is-${stage}`}
      aria-hidden="true"
      role="presentation"
    >
      {/* Sunlit Zellige Mosaic Riad Atmosphere */}
      <div className="mrm-living-sky" />

      {/* Warm Saffron & Tangerine Courtyard Sunlight Radiance */}
      <div className="mrm-living-sunburst" />

      {/* Spinning 8-Point Glazed Zellige Ceramic Mandala */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        className="mrm-living-mandala"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="mrmMandalaGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF5D4" stopOpacity="0.94" />
            <stop offset="46%" stopColor="#E6B640" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#146F7C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="180" r="168" fill="url(#mrmMandalaGlow)" />
        {/* Interlocking 8-point Moroccan Khatam Star Rings */}
        <rect
          x="64"
          y="64"
          width="232"
          height="232"
          rx="10"
          stroke="#F1D484"
          strokeWidth="1.6"
          fill="rgba(24,140,154,0.16)"
        />
        <rect
          x="64"
          y="64"
          width="232"
          height="232"
          rx="10"
          transform="rotate(45 180 180)"
          stroke="#EB9359"
          strokeWidth="1.6"
          fill="rgba(223,122,59,0.14)"
        />
        {Array.from({ length: 8 }).map((_, idx) => (
          <g key={idx} transform={`rotate(${idx * 45} 180 180)`}>
            <polygon
              points="180,26 196,74 180,96 164,74"
              fill={
                idx % 4 === 0
                  ? "#1E96A5"
                  : idx % 4 === 1
                    ? "#DF7A3B"
                    : idx % 4 === 2
                      ? "#E6B640"
                      : "#5D9A7C"
              }
              fillOpacity="0.72"
              stroke="#FFF4D4"
              strokeWidth="1"
            />
          </g>
        ))}
      </svg>

      {/* Four Festive Stained-Glass Moroccan Lanterns Sweeping Outward Left & Right */}
      <div className="mrm-living-lantern-group is-left">
        <StainedLanternSvg
          glassColor="#27B4C4"
          glowColor="#8AE9F4"
          chainHeight={74}
          className="mrm-living-lantern is-outer"
        />
        <StainedLanternSvg
          glassColor="#E6B640"
          glowColor="#FFF1B0"
          chainHeight={116}
          className="mrm-living-lantern is-inner"
        />
      </div>

      <div className="mrm-living-lantern-group is-right">
        <StainedLanternSvg
          glassColor="#DF7A3B"
          glowColor="#FFD09E"
          chainHeight={110}
          className="mrm-living-lantern is-inner"
        />
        <StainedLanternSvg
          glassColor="#5D9A7C"
          glowColor="#B8F0D2"
          chainHeight={68}
          className="mrm-living-lantern is-outer"
        />
      </div>

      {/* 3D Advancing Moorish Keyhole Arch Riad Portal */}
      <div className="mrm-living-portal-stage">
        <div className="mrm-living-portal-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heroImage} alt="" className="mrm-living-portal-img" />
          <div className="mrm-living-portal-glint" />
        </div>
        <div className="mrm-living-portal-badge">
          <span>MARRAKECH RIAD</span>
        </div>
      </div>

      {/* Final Warm Saffron-Ivory Sunlit Flash */}
      <div className="mrm-living-dawn-flash" />
    </div>
  );
}

function StainedLanternSvg({
  glassColor,
  glowColor,
  chainHeight,
  className,
}: {
  glassColor: string;
  glowColor: string;
  chainHeight: number;
  className?: string;
}) {
  const totalH = chainHeight + 132;
  const y = chainHeight;
  return (
    <svg
      viewBox={`0 0 92 ${totalH}`}
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Hanging brass chain */}
      <line
        x1="46"
        y1="0"
        x2="46"
        y2={y + 8}
        stroke="#F1D484"
        strokeWidth="2.2"
        strokeDasharray="4 3"
      />
      {/* Warm colored glass halo */}
      <circle cx="46" cy={y + 68} r="40" fill={glowColor} fillOpacity="0.28" />
      {/* Pierced brass crown & suspension ring */}
      <circle cx="46" cy={y + 11} r="5" stroke="#F1D484" strokeWidth="2" />
      <path
        d={`M30 ${y + 34} C32 ${y + 20} 38 ${y + 16} 46 ${y + 16} C54 ${y + 16} 60 ${y + 20} 62 ${y + 34} Z`}
        fill="#B6822A"
        stroke="#F6DC92"
        strokeWidth="1.5"
      />
      {/* Faceted colorful stained-glass Moroccan body */}
      <path
        d={`M25 ${y + 34} H67 L61 ${y + 94} H31 L25 ${y + 34} Z`}
        fill={glassColor}
        stroke="#F6DC92"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Bright inner candle flame core */}
      <path
        d={`M46 ${y + 48} C51 ${y + 57} 54 ${y + 64} 54 ${y + 70} C54 ${y + 76} 50.5 ${y + 80} 46 ${y + 80} C41.5 ${y + 80} 38 ${y + 76} 38 ${y + 70} C38 ${y + 64} 41 ${y + 57} 46 ${y + 48} Z`}
        fill="#FFF9E0"
        fillOpacity="0.92"
      />
      {/* Pierced Moorish lattice mullions */}
      <path
        d={`M36 ${y + 34} L39 ${y + 94} M56 ${y + 34} L53 ${y + 94} M28 ${y + 64} H64`}
        stroke="#F6DC92"
        strokeWidth="1.2"
        strokeOpacity="0.82"
      />
      {/* Tapered brass finial base & tassel */}
      <path
        d={`M31 ${y + 94} L46 ${y + 112} L61 ${y + 94} Z`}
        fill="#A67420"
        stroke="#F6DC92"
        strokeWidth="1.5"
      />
      <circle cx="46" cy={y + 118} r="3.8" fill="#F6DC92" />
    </svg>
  );
}
