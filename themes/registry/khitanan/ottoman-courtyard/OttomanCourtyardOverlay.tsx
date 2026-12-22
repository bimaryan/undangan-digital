"use client";

import React, { useEffect, useRef, useState } from "react";

type OttomanCourtyardOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
  heroImage?: string;
};

type Stage = "idle" | "bloom" | "unveil" | "fadeout";

/**
 * Living Bosphorus Blue Mosque Dome & Blooming Coral Tulip Opening Sequence.
 *
 * Uniquely personalized for Ottoman Courtyard (NOT generic hinged doors):
 * 1. "bloom" (0–380ms): Radiant Bosphorus dawn glow expands over the Iznik ceramic palace wall
 *    as a 12-point Iznik porcelain & gold star rosette awakens and coral Turkish tulips rise.
 * 2. "unveil" (380–1560ms): Foreground sculpted coral & porcelain-white Turkish tulips gracefully
 *    bloom and part left & right while the arched Blue Mosque Courtyard Dome glides smoothly
 *    toward the viewer in 3D perspective, mounting Section 2 at peak golden luminance (1340ms).
 * 3. "fadeout" (1560–2040ms): Warm porcelain-gold morning light dissolves cleanly to reveal
 *    the opened Ottoman Courtyard invitation sheet.
 *
 * Mounts an inner stage component only while active and stores callbacks in useRef so
 * parent 1-second countdown re-renders NEVER cancel timers.
 */
export function OttomanCourtyardOverlay({
  active,
  onDoorsPeak,
  onComplete,
  heroImage = "/images/ottoman-courtyard-editorial-cover.jpg",
}: OttomanCourtyardOverlayProps) {
  if (!active) return null;

  return (
    <OttomanCourtyardStage
      heroImage={heroImage}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function OttomanCourtyardStage({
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
      const raf = window.requestAnimationFrame(() => setStage("unveil"));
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

    const raf = window.requestAnimationFrame(() => setStage("bloom"));
    const tUnveil = window.setTimeout(() => setStage("unveil"), 380);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1340);
    const tFade = window.setTimeout(() => setStage("fadeout"), 1560);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2040);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(tUnveil);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`otc-living-overlay is-${stage}`}
      aria-hidden="true"
      role="presentation"
    >
      {/* Iznik Cobalt & Bosphorus Ceramic Wall Atmosphere */}
      <div className="otc-living-sky" />

      {/* Warm Golden Dawn Sunburst Behind the Blue Mosque Arch */}
      <div className="otc-living-sunburst" />

      {/* Rotating 12-Point Iznik Porcelain & Polished Gold Star Kaleidoscope */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        className="otc-living-rosette"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="otcRosetteGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#65B8CE" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#1B395D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="180" cy="180" r="168" fill="url(#otcRosetteGlow)" />
        <circle
          cx="180"
          cy="180"
          r="150"
          stroke="#E8CA7E"
          strokeWidth="1.2"
          strokeDasharray="6 6"
          strokeOpacity="0.72"
        />
        <circle
          cx="180"
          cy="180"
          r="124"
          stroke="#7DC7DB"
          strokeWidth="1.4"
          strokeOpacity="0.62"
        />
        {/* 12-Point Interlaced Iznik Ceramic Star */}
        {Array.from({ length: 12 }).map((_, idx) => (
          <g key={idx} transform={`rotate(${idx * 30} 180 180)`}>
            <path
              d="M180 34 L194 92 L180 124 L166 92 Z"
              fill={idx % 2 === 0 ? "rgba(232,202,126,0.22)" : "rgba(63,127,148,0.26)"}
              stroke="#E8CA7E"
              strokeWidth="1.05"
              strokeOpacity="0.78"
            />
            <circle
              cx="180"
              cy="64"
              r="3.2"
              fill={idx % 2 === 0 ? "#E47A65" : "#89D0E3"}
            />
          </g>
        ))}
      </svg>

      {/* 3D Advancing Pointed Ottoman Arch Portal (Blue Mosque Courtyard Dome) */}
      <div className="otc-living-arch-stage">
        <div className="otc-living-arch-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroImage}
            alt=""
            className="otc-living-arch-img"
          />
          <div className="otc-living-arch-glint" />
        </div>
        <div className="otc-living-arch-badge">
          <span>OTTOMAN COURTYARD</span>
        </div>
      </div>

      {/* Foreground Blooming Turkish Coral & Porcelain Tulips Parting Left & Right */}
      <svg
        viewBox="0 0 280 420"
        fill="none"
        className="otc-living-tulips is-left"
        aria-hidden="true"
      >
        {/* Graceful turquoise-sage tulip stems & sweeping leaves */}
        <path
          d="M28 420 C42 330 68 250 108 168"
          stroke="#468A7B"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M12 420 C68 354 114 294 176 236"
          stroke="#3D7F7A"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M46 392 C18 320 22 252 64 202 C54 274 60 330 76 382 Z"
          fill="#2D6A6B"
          fillOpacity="0.92"
        />
        <path
          d="M66 376 C108 322 152 292 204 276 C158 322 118 356 84 398 Z"
          fill="#3E8285"
          fillOpacity="0.88"
        />
        {/* Primary Coral-Terracotta Ottoman Tulip */}
        <g transform="translate(108 154) rotate(14)">
          <path
            d="M0 24 C-26 12 -32 -22 -14 -48 C-4 -32 0 -16 0 -6 C0 -16 4 -32 14 -48 C32 -22 26 12 0 24 Z"
            fill="#D25B47"
            stroke="#F2D488"
            strokeWidth="1.5"
          />
          <path
            d="M0 22 C-12 4 -12 -24 0 -54 C12 -24 12 4 0 22 Z"
            fill="#E77F6B"
            stroke="#FFF4DC"
            strokeWidth="1.1"
          />
        </g>
        {/* Secondary Porcelain-Ivory Ottoman Tulip */}
        <g transform="translate(178 228) rotate(32) scale(0.84)">
          <path
            d="M0 24 C-24 12 -28 -20 -12 -44 C-4 -30 0 -16 0 -6 C0 -16 4 -30 12 -44 C28 -20 24 12 0 24 Z"
            fill="#F9F5EB"
            stroke="#D6AE5C"
            strokeWidth="1.5"
          />
          <path
            d="M0 20 C-10 4 -10 -22 0 -48 C10 -22 10 4 0 20 Z"
            fill="#FFFFFF"
            stroke="#E8CA7E"
            strokeWidth="1"
          />
        </g>
      </svg>

      <svg
        viewBox="0 0 280 420"
        fill="none"
        className="otc-living-tulips is-right"
        aria-hidden="true"
      >
        <path
          d="M252 420 C238 330 212 250 172 168"
          stroke="#468A7B"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M268 420 C212 354 166 294 104 236"
          stroke="#3D7F7A"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M234 392 C262 320 258 252 216 202 C226 274 220 330 204 382 Z"
          fill="#2D6A6B"
          fillOpacity="0.92"
        />
        <path
          d="M214 376 C172 322 128 292 76 276 C122 322 162 356 196 398 Z"
          fill="#3E8285"
          fillOpacity="0.88"
        />
        {/* Primary Coral-Terracotta Ottoman Tulip */}
        <g transform="translate(172 154) rotate(-14)">
          <path
            d="M0 24 C-26 12 -32 -22 -14 -48 C-4 -32 0 -16 0 -6 C0 -16 4 -32 14 -48 C32 -22 26 12 0 24 Z"
            fill="#D25B47"
            stroke="#F2D488"
            strokeWidth="1.5"
          />
          <path
            d="M0 22 C-12 4 -12 -24 0 -54 C12 -24 12 4 0 22 Z"
            fill="#E77F6B"
            stroke="#FFF4DC"
            strokeWidth="1.1"
          />
        </g>
        {/* Secondary Porcelain-Ivory Ottoman Tulip */}
        <g transform="translate(102 228) rotate(-32) scale(0.84)">
          <path
            d="M0 24 C-24 12 -28 -20 -12 -44 C-4 -30 0 -16 0 -6 C0 -16 4 -30 12 -44 C28 -20 24 12 0 24 Z"
            fill="#F9F5EB"
            stroke="#D6AE5C"
            strokeWidth="1.5"
          />
          <path
            d="M0 20 C-10 4 -10 -22 0 -48 C10 -22 10 4 0 20 Z"
            fill="#FFFFFF"
            stroke="#E8CA7E"
            strokeWidth="1"
          />
        </g>
      </svg>

      {/* Final Warm Porcelain-Gold Dawn Flash at Peak Reveal */}
      <div className="otc-living-dawn-flash" />
    </div>
  );
}
