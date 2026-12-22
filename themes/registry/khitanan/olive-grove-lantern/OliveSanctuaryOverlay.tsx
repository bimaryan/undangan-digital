"use client";

import React, { useEffect, useRef, useState } from "react";

type OliveSanctuaryOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

function OliveFanoosAwakenInner({
  onDoorsPeak,
  onComplete,
}: {
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [stage, setStage] = useState<"kindle" | "approach" | "fadeout">("kindle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  });

  useEffect(() => {
    // 0–380ms: Lantern sways alive and candlelight flame kindles with Khatam starlight
    const tApproach = window.setTimeout(() => setStage("approach"), 380);
    // 1360ms: Glowing Fanoos lantern glides past camera — mount Section 2 cleanly underneath
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1360);
    // 1560ms: Golden sanctuary light veil dissolves cleanly
    const tFade = window.setTimeout(() => setStage("fadeout"), 1560);
    // 2040ms: Unmount overlay cleanly
    const tDone = window.setTimeout(() => completeRef.current?.(), 2040);

    return () => {
      window.clearTimeout(tApproach);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div className={`ogl-lantern-overlay is-${stage}`} aria-hidden="true">
      {/* Twilight Olive-Grove & Warm Dusk Sanctuary Atmosphere */}
      <div className="ogl-sanctuary-sky" />

      {/* Rotating 8-Point Islamic Geometric Khatam Starlight Mandala Projected by the Lantern */}
      <div className="ogl-khatam-rays">
        <svg viewBox="0 0 420 420" className="ogl-khatam-svg" aria-hidden="true">
          <defs>
            <radialGradient id="ogl-ray-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0.95" />
              <stop offset="40%" stopColor="#E4BE6D" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#B38A42" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="210" cy="210" r="196" fill="url(#ogl-ray-glow)" />
          <g
            transform="translate(210 210)"
            fill="none"
            stroke="#F6DFA2"
            strokeWidth="1.2"
            opacity="0.72"
          >
            <rect x="-112" y="-112" width="224" height="224" />
            <rect x="-112" y="-112" width="224" height="224" transform="rotate(45)" />
            <rect x="-148" y="-148" width="296" height="296" strokeDasharray="6 6" opacity="0.55" />
            <rect
              x="-148"
              y="-148"
              width="296"
              height="296"
              transform="rotate(45)"
              strokeDasharray="6 6"
              opacity="0.55"
            />
            <circle cx="0" cy="0" r="82" strokeDasharray="3 5" />
          </g>
        </svg>
      </div>

      {/* Parting Olive Foliage Silhouettes Sweeping Left & Right */}
      <svg viewBox="0 0 260 420" className="ogl-branch-curtain is-left" aria-hidden="true">
        <path
          d="M-10 380 C45 300, 95 210, 155 120 C180 80, 215 48, 245 20"
          fill="none"
          stroke="#465A3D"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {[
          [60, 285, -35],
          [98, 232, 24],
          [120, 188, -32],
          [154, 140, 22],
          [184, 96, -28],
          [214, 58, 18],
        ].map(([cx, cy, rot], idx) => (
          <ellipse
            key={idx}
            cx={cx}
            cy={cy}
            rx="28"
            ry="11"
            transform={`rotate(${rot} ${cx} ${cy})`}
            fill={idx % 2 === 0 ? "#6A7F5C" : "#4E6345"}
            stroke="#B9944A"
            strokeWidth="1"
          />
        ))}
        <circle cx="108" cy="248" r="9" fill="#8B9E6D" stroke="#3B4E34" strokeWidth="1.5" />
        <circle cx="164" cy="158" r="8.5" fill="#8B9E6D" stroke="#3B4E34" strokeWidth="1.5" />
      </svg>

      <svg viewBox="0 0 260 420" className="ogl-branch-curtain is-right" aria-hidden="true">
        <path
          d="M270 380 C215 300, 165 210, 105 120 C80 80, 45 48, 15 20"
          fill="none"
          stroke="#465A3D"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {[
          [200, 285, 35],
          [162, 232, -24],
          [140, 188, 32],
          [106, 140, -22],
          [76, 96, 28],
          [46, 58, -18],
        ].map(([cx, cy, rot], idx) => (
          <ellipse
            key={idx}
            cx={cx}
            cy={cy}
            rx="28"
            ry="11"
            transform={`rotate(${rot} ${cx} ${cy})`}
            fill={idx % 2 === 0 ? "#6A7F5C" : "#4E6345"}
            stroke="#B9944A"
            strokeWidth="1"
          />
        ))}
        <circle cx="152" cy="248" r="9" fill="#8B9E6D" stroke="#3B4E34" strokeWidth="1.5" />
        <circle cx="96" cy="158" r="8.5" fill="#8B9E6D" stroke="#3B4E34" strokeWidth="1.5" />
      </svg>

      {/* 3D Perspective Stage for the Living Glowing Brass Fanoos Lantern Approaching Screen */}
      <div className="ogl-fanoos-stage">
        <div className="ogl-fanoos-approach-rig">
          <div className="ogl-fanoos-sway-wrap">
            {/* Pulsing Living Candlelight Aura Behind & Inside the Lantern Glass */}
            <div className="ogl-fanoos-candle-aura" />

            {/* Razor-Sharp Photorealistic Isolated Brass Fanoos Lantern */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/olive-grove-fanoos-fly.png"
              alt=""
              className="ogl-fanoos-sprite"
            />

            {/* Flickering Core Flame Sparkle Right Inside the Pierced Arch Window */}
            <span className="ogl-fanoos-flame-core" />
          </div>
        </div>
      </div>

      {/* Warm Golden Sanctuary Radiance Veil at Peak Approach Before Clean Reveal */}
      <div className="ogl-sanctuary-veil" />
    </div>
  );
}

export function OliveSanctuaryOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: OliveSanctuaryOverlayProps) {
  if (!active) return null;
  return <OliveFanoosAwakenInner onDoorsPeak={onDoorsPeak} onComplete={onComplete} />;
}
