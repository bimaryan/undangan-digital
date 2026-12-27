"use client";

import React, { useEffect, useRef, useState } from "react";

type SisingaanPayungOverlayProps = {
  active: boolean;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Stage = "idle" | "unfurl" | "lift" | "fadeout";

/**
 * Signature Sisingaan & Payung Mas Opening — Unfurling Royal Golden Ceremonial Umbrella
 * (Payung Kebesaran Mas) & Sweeping Sundanese Festival Bunting Canopy.
 *
 * 100% unique mechanic across ALL 8 Khitanan themes:
 * 1. "unfurl" (0–460ms): Warm sunlit marigold-songket radiance expands as the real
 *    studio-photographed Royal Golden Ceremonial Umbrella (Payung Kebesaran Mas) unfurls
 *    majestically from below with a gentle ceremonial spin, accompanied by festive marigold &
 *    terracotta triangular Sundanese bunting pennants sweeping across the top.
 * 2. "lift" (460–1520ms): Section 2 mounts cleanly underneath (560ms) as the golden Payung Mas
 *    rises overhead like sheltering an honored Khitanan prince entering the pendopo, parting the
 *    festive bunting & golden jasmine starburst upward to unveil the invitation sheet.
 * 3. "fadeout" (1520–1900ms): Warm sunlight dissolves cleanly and unmounts.
 *
 * Mounts inner stage only while active & uses useRef callbacks so 1-second countdown
 * re-renders NEVER cancel timers.
 */
export function SisingaanPayungOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: SisingaanPayungOverlayProps) {
  if (!active) return null;

  return (
    <SisingaanPayungStage
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function SisingaanPayungStage({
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
      const raf = window.requestAnimationFrame(() => setStage("lift"));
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

    const raf = window.requestAnimationFrame(() => setStage("unfurl"));
    const tLift = window.setTimeout(() => setStage("lift"), 460);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 580);
    const tFade = window.setTimeout(() => setStage("fadeout"), 1520);
    const tDone = window.setTimeout(() => completeRef.current?.(), 1900);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(tLift);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`spm-payung-overlay is-${stage}`}
      aria-hidden="true"
      role="presentation"
    >
      {/* Royal Marigold Songket Curtain Raising Upward Like a Ceremonial Canopy */}
      <div className="spm-payung-curtain" />

      {/* Warm Golden Marigold Sunburst Halo Behind the Payung Mas */}
      <div className="spm-payung-sunburst" />

      {/* Festive Sundanese Marigold, Terracotta & Emerald Bunting Pennants Sweeping Upward */}
      <svg
        viewBox="0 0 800 130"
        preserveAspectRatio="none"
        className="spm-payung-bunting"
        aria-hidden="true"
      >
        <path
          d="M0 16 Q 200 72 400 32 Q 600 72 800 16"
          stroke="#FFE696"
          strokeWidth="2.4"
          fill="none"
        />
        {[
          { x: 40, y: 27, c: "#E8A21C" },
          { x: 100, y: 41, c: "#D65C3B" },
          { x: 162, y: 50, c: "#266945" },
          { x: 224, y: 52, c: "#F4C244" },
          { x: 286, y: 46, c: "#D65C3B" },
          { x: 346, y: 36, c: "#E8A21C" },
          { x: 454, y: 36, c: "#E8A21C" },
          { x: 514, y: 46, c: "#D65C3B" },
          { x: 576, y: 52, c: "#F4C244" },
          { x: 638, y: 50, c: "#266945" },
          { x: 700, y: 41, c: "#D65C3B" },
          { x: 760, y: 27, c: "#E8A21C" },
        ].map((flag, idx) => (
          <polygon
            key={idx}
            points={`${flag.x - 24},${flag.y} ${flag.x + 24},${flag.y} ${flag.x},${flag.y + 52}`}
            fill={flag.c}
            stroke="#FFF4CC"
            strokeWidth="1.2"
          />
        ))}
      </svg>

      {/* Real Studio-Photographed Royal Golden Ceremonial Umbrella (Payung Kebesaran Mas) */}
      <div className="spm-payung-rig">
        <div className="spm-payung-spin-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/sisingaan-payung-hd.png"
            alt=""
            className="spm-payung-photo"
          />
        </div>
        <div className="spm-payung-banner">
          <span>SISINGAAN &amp; PAYUNG MAS</span>
        </div>
      </div>
    </div>
  );
}
