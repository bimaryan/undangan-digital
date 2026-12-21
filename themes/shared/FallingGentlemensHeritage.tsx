"use client";

import React, { useMemo } from "react";

type FallingGentlemensHeritageProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type ParticleItem = {
  id: number;
  kind: "oak" | "amber" | "diamond" | "bronze";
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

export function FallingGentlemensHeritage({
  count = 18,
  contained = false,
  burstKey = 0,
}: FallingGentlemensHeritageProps) {
  const items = useMemo<ParticleItem[]>(() => {
    const kinds: ParticleItem["kind"][] = ["oak", "amber", "diamond", "bronze", "amber", "diamond"];
    return Array.from({ length: count }, (_, idx) => {
      const s = idx + 1 + burstKey * 43;
      const kind = kinds[idx % kinds.length];
      return {
        id: idx,
        kind,
        leftPct: 4 + seededUnit(s * 3.1) * 92,
        delaySec: -(seededUnit(s * 7.3) * 14),
        durationSec:
          kind === "oak"
            ? 15 + seededUnit(s * 5.7) * 8
            : 12 + seededUnit(s * 5.7) * 8,
        sizePx:
          kind === "oak"
            ? 15 + seededUnit(s * 2.9) * 8
            : kind === "diamond"
              ? 8 + seededUnit(s * 2.9) * 5
              : 5 + seededUnit(s * 2.9) * 4,
        swayPx: (seededUnit(s * 11.1) - 0.5) * 54,
        opacity:
          kind === "oak"
            ? 0.58 + seededUnit(s * 13.7) * 0.24
            : 0.4 + seededUnit(s * 13.7) * 0.34,
        rotateDeg: -28 + seededUnit(s * 17.3) * 56,
      };
    });
  }, [count, burstKey]);

  return (
    <div
      className={`gh-falling-layer${contained ? " is-contained" : ""}`}
      aria-hidden="true"
    >
      {items.map((p) => (
        <span
          key={`${burstKey}-${p.id}`}
          className={`gh-particle is-${p.kind}`}
          style={
            {
              left: `${p.leftPct.toFixed(2)}%`,
              animationDelay: `${p.delaySec.toFixed(2)}s`,
              animationDuration: `${p.durationSec.toFixed(2)}s`,
              width: `${p.sizePx.toFixed(1)}px`,
              height: `${p.sizePx.toFixed(1)}px`,
              opacity: Number(p.opacity.toFixed(2)),
              "--gh-sway": `${p.swayPx.toFixed(1)}px`,
              "--gh-rot": `${p.rotateDeg.toFixed(1)}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "oak" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 2 C10.4 3.4, 9.6 5.2, 10.6 6.4 C8.4 6.1, 6.8 7.8, 8.2 9.6 C6.2 10.2, 5.8 12.6, 8.2 13.8 C6.9 15.6, 8.2 17.8, 10.7 17.5 L11.5 21.8 L12.5 21.8 L13.3 17.5 C15.8 17.8, 17.1 15.6, 15.8 13.8 C18.2 12.6, 17.8 10.2, 15.8 9.6 C17.2 7.8, 15.6 6.1, 13.4 6.4 C14.4 5.2, 13.6 3.4, 12 2 Z"
                fill={`url(#ghOakGrad-${p.id})`}
                stroke="#DF9D6B"
                strokeWidth="0.6"
              />
              <line x1="12" y1="4.5" x2="12" y2="19.5" stroke="#5A331C" strokeWidth="0.7" opacity="0.6" />
              <defs>
                <linearGradient id={`ghOakGrad-${p.id}`} x1="6" y1="2" x2="18" y2="21" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#DF9E6C" />
                  <stop offset="55%" stopColor="#B8764C" />
                  <stop offset="100%" stopColor="#7C4A2B" />
                </linearGradient>
              </defs>
            </svg>
          ) : p.kind === "diamond" ? (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <path
                d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z"
                fill="#D49262"
              />
            </svg>
          ) : null}
        </span>
      ))}
    </div>
  );
}
