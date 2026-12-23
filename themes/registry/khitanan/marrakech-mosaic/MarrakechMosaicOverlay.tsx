"use client";

import React, { useEffect, useRef, useState } from "react";

type MarrakechMosaicOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
  heroImage?: string;
};

type Stage = "idle" | "drop" | "unfold" | "fadeout";

/**
 * Signature Marrakech Mosaic Opening — 4-Way Diagonal Glazed Zellige Ceramic Iris
 * & Descending Studio-Photographed Stained-Glass Moroccan Lantern.
 *
 * 100% distinct mechanic from Ottoman Courtyard (3D hinged doors) & Olive Grove (3D lantern approach):
 * 1. "drop" (0–460ms): Four real glazed Zellige ceramic mosaic diamond quadrants close smoothly
 *    around the center with golden brass inlay joints while a single hero studio-photographed
 *    stained-glass Moroccan lantern descends from the top, projecting warm turquoise, saffron &
 *    tangerine jewel-glass caustics across the mosaic.
 * 2. "unfold" (460–1480ms): The 4 Zellige ceramic quadrants glide apart diagonally toward all
 *    four corners (a true Moroccan diamond iris unfold!), revealing the opened invitation
 *    underneath at peak illumination (920ms) as the illuminated lantern lifts smoothly away.
 * 3. "fadeout" (1480–1860ms): Warm saffron & stained-glass prism glow dissolves cleanly.
 */
export function MarrakechMosaicOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: MarrakechMosaicOverlayProps) {
  if (!active) return null;

  return (
    <MarrakechZelligeIrisStage
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function MarrakechZelligeIrisStage({
  onDoorsPeak,
  onComplete,
}: {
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
      const raf = window.requestAnimationFrame(() => setStage("unfold"));
      const tPeak = window.setTimeout(() => peakRef.current?.(), 140);
      const tFade = window.setTimeout(() => setStage("fadeout"), 240);
      const tDone = window.setTimeout(() => completeRef.current?.(), 460);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const raf = window.requestAnimationFrame(() => setStage("drop"));
    const tUnfold = window.setTimeout(() => setStage("unfold"), 460);
    // Mount Section 2 right as the 4 diagonal ceramic quadrants begin parting cleanly from center
    const tPeak = window.setTimeout(() => peakRef.current?.(), 540);
    const tFade = window.setTimeout(() => setStage("fadeout"), 1480);
    const tDone = window.setTimeout(() => completeRef.current?.(), 1860);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(tUnfold);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`mrm-iris-overlay is-${stage}`}
      aria-hidden="true"
      role="presentation"
    >
      {/* 4-Way Diagonal Glazed Zellige Ceramic Mosaic Quadrants (Slide Outward to 4 Corners!) */}
      <div className="mrm-iris-quad is-tl">
        <div className="mrm-iris-quad-tile" />
        <div className="mrm-iris-quad-rim" />
      </div>
      <div className="mrm-iris-quad is-tr">
        <div className="mrm-iris-quad-tile" />
        <div className="mrm-iris-quad-rim" />
      </div>
      <div className="mrm-iris-quad is-bl">
        <div className="mrm-iris-quad-tile" />
        <div className="mrm-iris-quad-rim" />
      </div>
      <div className="mrm-iris-quad is-br">
        <div className="mrm-iris-quad-tile" />
        <div className="mrm-iris-quad-rim" />
      </div>

      {/* Central Brass 8-Point Khatam Diamond Seal Locking the 4 Quadrants Before Unfold */}
      <div className="mrm-iris-khatam-lock">
        <svg viewBox="0 0 180 180" fill="none" className="mrm-iris-khatam-svg">
          <rect
            x="32"
            y="32"
            width="116"
            height="116"
            rx="6"
            fill="rgba(16, 86, 96, 0.9)"
            stroke="#F2D07E"
            strokeWidth="2.4"
          />
          <rect
            x="32"
            y="32"
            width="116"
            height="116"
            rx="6"
            transform="rotate(45 90 90)"
            fill="rgba(223, 122, 59, 0.86)"
            stroke="#FCE4A6"
            strokeWidth="2.2"
          />
          <circle
            cx="90"
            cy="90"
            r="34"
            fill="rgba(255, 248, 226, 0.18)"
            stroke="#FFF2CE"
            strokeWidth="1.6"
          />
        </svg>
      </div>

      {/* Prismatic Stained-Glass Jewel Light Rays (Turquoise, Saffron & Warm Apricot) */}
      <div className="mrm-iris-prism-rays" />

      {/* Single Hero Studio-Photographed Stained-Glass Moroccan Lantern Descending From Top */}
      <div className="mrm-iris-hero-lantern">
        <div className="mrm-iris-lantern-sway">
          <div className="mrm-iris-lantern-halo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/marrakech-stained-lantern-hd.png"
            alt=""
            className="mrm-iris-lantern-img"
          />
        </div>
      </div>
    </div>
  );
}
