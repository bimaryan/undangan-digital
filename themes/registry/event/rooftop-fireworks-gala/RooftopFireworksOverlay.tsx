"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type RooftopOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type RooftopFireworksOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: RooftopOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "midnight" | "enter" | "fadeout";

/**
 * Signature Rooftop & Fireworks Gala Opening — "Midnight Chime & Champagne Fireworks Finale":
 *
 * Distinct from Acoustic Slate, Alabaster Ribbon, Modern Auditorium, Industrial Open-Air & Sunset Amphitheater:
 * 1. "awake" (0–680ms):
 *    The aspect-locked 4:3 HD Sky Lounge Rooftop stage expands behind sculpted Midnight Navy Satin
 *    curtain wings sealed by the Burnished-Brass Midnight Clock Wax Seal, while an animated golden
 *    clock-hand ring sweeps swiftly into 12:00 Midnight.
 * 2. "midnight" (680–1960ms):
 *    - A radial Champagne-Gold midnight chime wave radiates outward as the wax seal dissolves;
 *    - Twin Midnight Navy Satin curtains part smoothly left and right;
 *    - The HD Rooftop terrace comes alive with ZERO blur: a choreographed grand central Champagne-Gold
 *      firework starburst blooms dynamically in the starry midnight sky above the central skyline,
 *      twin flanking fireworks sparkle in sync, the brass rooftop wall clock at (90.3%, 36.1%) emits
 *      a golden chime pulse, and overhead festoon Edison bulbs shimmer warmly as the camera glides in!
 * 3. "enter" -> "fadeout" (1960–2660ms):
 *    The Midnight Navy, Obsidian & Champagne Gold New Year's Eve Plaque rises before Section 2 mounts.
 */
export function RooftopFireworksOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: RooftopFireworksOverlayProps) {
  if (!active) return null;

  return (
    <RooftopLivingStage
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      judulSampul={judulSampul}
      namaEvent={namaEvent}
      tempatSingkat={tempatSingkat}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function RooftopLivingStage({
  photoSrc,
  isCustomPhoto,
  originRect,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: {
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: RooftopOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("awake");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect) {
      return {
        "--rfg-dx": "0px",
        "--rfg-dy": "-4vh",
        "--rfg-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--rfg-dx": `${dx.toFixed(1)}px`,
      "--rfg-dy": `${dy.toFixed(1)}px`,
      "--rfg-start-scale": startScale.toFixed(3),
    } as React.CSSProperties;
  }, [originRect]);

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

    const tMidnight = window.setTimeout(() => setPhase("midnight"), 680);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1940);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2040);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2160);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2660);

    return () => {
      window.clearTimeout(tMidnight);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`rfg-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Obsidian Marble & Midnight Navy Night Sky Surround */}
      <div className="rfg-living-surround" />

      {/* Aspect-Locked 4:3 Sky Lounge Rooftop Cinema Frame */}
      <div className="rfg-living-camera">
        <div className="rfg-living-stage">
          {/* Flat Razor-Sharp Rooftop Motion Layer (ZERO preserve-3d blur!) */}
          <div className="rfg-stage-motion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`rfg-stage-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 44%" }}
            />

            {/* Calibrated Live Fireworks, Wall Clock Chime Halo & Overhead Festoon Bulbs */}
            {!isCustomPhoto ? (
              <>
                {/* Grand Central Midnight Champagne Firework Burst in Open Sky */}
                <div className="rfg-fw-burst is-center">
                  <svg viewBox="0 0 220 220" className="rfg-fw-svg" fill="none">
                    <defs>
                      <radialGradient id="rfg-fw-core" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFFDF5" stopOpacity="1" />
                        <stop offset="32%" stopColor="#F8DC94" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#D4AF6A" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <circle cx="110" cy="110" r="34" fill="url(#rfg-fw-core)" />
                    {Array.from({ length: 24 }, (_, idx) => {
                      const angle = (idx * 15 * Math.PI) / 180;
                      const inner = idx % 2 === 0 ? 14 : 22;
                      const outer = idx % 2 === 0 ? 98 : 72;
                      const x1 = (110 + Math.cos(angle) * inner).toFixed(1);
                      const y1 = (110 + Math.sin(angle) * inner).toFixed(1);
                      const x2 = (110 + Math.cos(angle) * outer).toFixed(1);
                      const y2 = (110 + Math.sin(angle) * outer).toFixed(1);
                      return (
                        <g key={idx}>
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={idx % 2 === 0 ? "#FFF4D2" : "#E5BE6E"}
                            strokeWidth={idx % 2 === 0 ? "2.1" : "1.3"}
                            strokeLinecap="round"
                            className="rfg-fw-ray"
                          />
                          <circle
                            cx={x2}
                            cy={y2}
                            r={idx % 2 === 0 ? "2.3" : "1.5"}
                            fill="#FFFDF2"
                            className="rfg-fw-tip"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Flanking Left & Right Golden Firework Shimmer Glints */}
                <div className="rfg-fw-glint is-left" />
                <div className="rfg-fw-glint is-right" />

                {/* Brass Rooftop Wall Clock Midnight Chime Pulse (90.3%, 36.1%) */}
                <div className="rfg-wall-clock-chime" />

                {/* Overhead Terrace Festoon String Bulbs Shimmer */}
                <span className="rfg-festoon-bulb b1" />
                <span className="rfg-festoon-bulb b2" />
                <span className="rfg-festoon-bulb b3" />
                <span className="rfg-festoon-bulb b4" />
                <span className="rfg-festoon-bulb b5" />
                <span className="rfg-festoon-bulb b6" />
                <span className="rfg-festoon-bulb b7" />

                {/* Warm Candlelight & Champagne Terrace Reflection */}
                <div className="rfg-terrace-glow" />
              </>
            ) : null}
          </div>

          {/* Twin Midnight Navy Satin & Champagne-Gold Curtains Parting Outward */}
          <div className="rfg-satin-wing is-left" />
          <div className="rfg-satin-wing is-right" />

          {/* Midnight Clock Countdown Dial Ring + Burnished-Brass Wax Seal */}
          <div className="rfg-seal-hub">
            <span className="rfg-chime-wave" />
            <svg viewBox="0 0 132 132" className="rfg-clock-ring-svg" fill="none">
              <circle
                cx="66"
                cy="66"
                r="60"
                stroke="#EED398"
                strokeWidth="1.4"
                strokeDasharray="4 4"
                opacity="0.85"
              />
              <circle cx="66" cy="66" r="53" stroke="#CFA65A" strokeWidth="0.9" opacity="0.7" />
              {/* Sweeping Minute Hand Ticking to 12:00 */}
              <g className="rfg-clock-hand-sweep">
                <line
                  x1="66"
                  y1="66"
                  x2="66"
                  y2="14"
                  stroke="#FFF4D2"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="66" cy="14" r="3" fill="#FFFDF5" />
              </g>
            </svg>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/rooftop-fireworks-wax-seal.png"
              alt=""
              className="rfg-seal-medallion-img"
            />
          </div>

          <div className="rfg-living-vignette" />
        </div>
      </div>

      {/* Obsidian, Midnight Navy & Champagne Gold NYE Gala Plaque */}
      <div className="rfg-greeting-plaque">
        <span className="rfg-greeting-kicker">
          <span className="rfg-live-dot" />
          <span>{judulSampul}</span>
        </span>
        <strong className="rfg-greeting-title">{namaEvent}</strong>
        <span className="rfg-greeting-venue">{tempatSingkat}</span>
      </div>
    </div>
  );
}
