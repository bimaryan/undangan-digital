"use client";

import React, { useMemo } from "react";

type FallingMauveCoutureProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type ParticleItem = {
  id: number;
  kind: "butterfly" | "pearl" | "petal" | "gold";
  leftPct: number;
  delaySec: number;
  durationSec: number;
  sizePx: number;
  swayPx: number;
  opacity: number;
  rotateDeg: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function FallingMauveCouture({
  count = 20,
  contained = false,
  burstKey = 0,
}: FallingMauveCoutureProps) {
  const items = useMemo<ParticleItem[]>(() => {
    const kinds: ParticleItem["kind"][] = ["butterfly", "pearl", "petal", "gold", "pearl", "petal"];
    return Array.from({ length: count }, (_, idx) => {
      const s = idx + 1 + burstKey * 37;
      const kind = kinds[idx % kinds.length];
      return {
        id: idx,
        kind,
        leftPct: 4 + seededUnit(s * 3.1) * 92,
        delaySec: -(seededUnit(s * 7.3) * 14),
        durationSec:
          kind === "butterfly"
            ? 14 + seededUnit(s * 5.7) * 8
            : 11 + seededUnit(s * 5.7) * 9,
        sizePx:
          kind === "butterfly"
            ? 18 + seededUnit(s * 2.9) * 10
            : kind === "petal"
              ? 10 + seededUnit(s * 2.9) * 8
              : kind === "pearl"
                ? 5 + seededUnit(s * 2.9) * 5
                : 6 + seededUnit(s * 2.9) * 5,
        swayPx: (seededUnit(s * 11.1) - 0.5) * 64,
        opacity:
          kind === "butterfly"
            ? 0.72 + seededUnit(s * 13.7) * 0.22
            : 0.45 + seededUnit(s * 13.7) * 0.35,
        rotateDeg: -26 + seededUnit(s * 17.3) * 52,
      };
    });
  }, [count, burstKey]);

  return (
    <div
      className={`mc-falling-layer${contained ? " is-contained" : ""}`}
      aria-hidden="true"
    >
      {items.map((p) => (
        <span
          key={`${burstKey}-${p.id}`}
          className={`mc-particle is-${p.kind}`}
          style={
            {
              left: `${p.leftPct.toFixed(2)}%`,
              animationDelay: `${p.delaySec.toFixed(2)}s`,
              animationDuration: `${p.durationSec.toFixed(2)}s`,
              width: `${p.sizePx.toFixed(1)}px`,
              height: `${p.sizePx.toFixed(1)}px`,
              opacity: Number(p.opacity.toFixed(2)),
              "--mc-sway": `${p.swayPx.toFixed(1)}px`,
              "--mc-rot": `${p.rotateDeg.toFixed(1)}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "butterfly" ? (
            <svg viewBox="0 0 36 28" width="100%" height="100%" fill="none">
              <path
                d="M18 14 C13 6, 3 4, 2 11 C1 16, 8 18, 15 16 C10 19, 6 24, 10 26 C14 27, 17 22, 18 17"
                fill={`url(#mcBfGradL-${p.id})`}
                stroke="#C69E5B"
                strokeWidth="0.9"
              />
              <path
                d="M18 14 C23 6, 33 4, 34 11 C35 16, 28 18, 21 16 C26 19, 30 24, 26 26 C22 27, 19 22, 18 17"
                fill={`url(#mcBfGradR-${p.id})`}
                stroke="#C69E5B"
                strokeWidth="0.9"
              />
              <ellipse cx="18" cy="15.5" rx="1.2" ry="4.5" fill="#9E4A6E" />
              <defs>
                <linearGradient id={`mcBfGradL-${p.id}`} x1="2" y1="6" x2="18" y2="24" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F2D0D7" />
                  <stop offset="55%" stopColor="#D799AE" />
                  <stop offset="100%" stopColor="#C69E5B" />
                </linearGradient>
                <linearGradient id={`mcBfGradR-${p.id}`} x1="34" y1="6" x2="18" y2="24" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F2D0D7" />
                  <stop offset="55%" stopColor="#D799AE" />
                  <stop offset="100%" stopColor="#C69E5B" />
                </linearGradient>
              </defs>
            </svg>
          ) : p.kind === "gold" ? (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <path
                d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z"
                fill="#D6B476"
              />
            </svg>
          ) : null}
        </span>
      ))}
    </div>
  );
}
