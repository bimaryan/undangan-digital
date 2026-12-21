"use client";

import React, { useMemo } from "react";

type FallingTerracottaCoutureProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type ParticleItem = {
  id: number;
  kind: "petal" | "sparkle" | "copper" | "blossom";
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

export function FallingTerracottaCouture({
  count = 20,
  contained = false,
  burstKey = 0,
}: FallingTerracottaCoutureProps) {
  const items = useMemo<ParticleItem[]>(() => {
    const kinds: ParticleItem["kind"][] = [
      "petal",
      "sparkle",
      "blossom",
      "copper",
      "petal",
      "sparkle",
    ];
    return Array.from({ length: count }, (_, idx) => {
      const s = idx + 1 + burstKey * 41;
      const kind = kinds[idx % kinds.length];
      return {
        id: idx,
        kind,
        leftPct: 4 + seededUnit(s * 3.1) * 92,
        delaySec: -(seededUnit(s * 7.3) * 14),
        durationSec:
          kind === "blossom"
            ? 14 + seededUnit(s * 5.7) * 8
            : 11 + seededUnit(s * 5.7) * 8,
        sizePx:
          kind === "blossom"
            ? 15 + seededUnit(s * 2.9) * 8
            : kind === "petal"
              ? 11 + seededUnit(s * 2.9) * 8
              : kind === "sparkle"
                ? 8 + seededUnit(s * 2.9) * 6
                : 5 + seededUnit(s * 2.9) * 4,
        swayPx: (seededUnit(s * 11.1) - 0.5) * 62,
        opacity:
          kind === "blossom"
            ? 0.72 + seededUnit(s * 13.7) * 0.22
            : 0.45 + seededUnit(s * 13.7) * 0.35,
        rotateDeg: -28 + seededUnit(s * 17.3) * 56,
      };
    });
  }, [count, burstKey]);

  return (
    <div
      className={`tc-falling-layer${contained ? " is-contained" : ""}`}
      aria-hidden="true"
    >
      {items.map((p) => (
        <span
          key={`${burstKey}-${p.id}`}
          className={`tc-particle is-${p.kind}`}
          style={
            {
              left: `${p.leftPct.toFixed(2)}%`,
              animationDelay: `${p.delaySec.toFixed(2)}s`,
              animationDuration: `${p.durationSec.toFixed(2)}s`,
              width: `${p.sizePx.toFixed(1)}px`,
              height: `${p.sizePx.toFixed(1)}px`,
              opacity: Number(p.opacity.toFixed(2)),
              "--tc-sway": `${p.swayPx.toFixed(1)}px`,
              "--tc-rot": `${p.rotateDeg.toFixed(1)}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "blossom" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <circle cx="12" cy="5.5" r="3.4" fill="#C85A26" stroke="#DFB975" strokeWidth="0.7" />
              <circle cx="18.2" cy="10" r="3.4" fill="#B5481C" stroke="#DFB975" strokeWidth="0.7" />
              <circle cx="15.8" cy="17.2" r="3.4" fill="#C85A26" stroke="#DFB975" strokeWidth="0.7" />
              <circle cx="8.2" cy="17.2" r="3.4" fill="#A63F17" stroke="#DFB975" strokeWidth="0.7" />
              <circle cx="5.8" cy="10" r="3.4" fill="#C85A26" stroke="#DFB975" strokeWidth="0.7" />
              <circle cx="12" cy="12" r="2.4" fill="#E6C37E" />
            </svg>
          ) : p.kind === "sparkle" ? (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <path
                d="M8 0.5 L9.8 6.2 L15.5 8 L9.8 9.8 L8 15.5 L6.2 9.8 L0.5 8 L6.2 6.2 Z"
                fill="#DFB975"
              />
            </svg>
          ) : null}
        </span>
      ))}
    </div>
  );
}
