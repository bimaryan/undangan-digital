"use client";

import React, { useMemo } from "react";

type FallingPrincessElsaProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type ParticleItem = {
  id: number;
  kind: "snowflake" | "crystal" | "pearl" | "lavender";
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

export function FallingPrincessElsa({
  count = 20,
  contained = false,
  burstKey = 0,
}: FallingPrincessElsaProps) {
  const items = useMemo<ParticleItem[]>(() => {
    const kinds: ParticleItem["kind"][] = [
      "snowflake",
      "pearl",
      "crystal",
      "lavender",
      "snowflake",
      "pearl",
    ];
    return Array.from({ length: count }, (_, idx) => {
      const s = idx + 1 + burstKey * 53;
      const kind = kinds[idx % kinds.length];
      return {
        id: idx,
        kind,
        leftPct: 4 + seededUnit(s * 3.1) * 92,
        delaySec: -(seededUnit(s * 7.3) * 14),
        durationSec:
          kind === "snowflake"
            ? 13 + seededUnit(s * 5.7) * 8
            : 11 + seededUnit(s * 5.7) * 8,
        sizePx:
          kind === "snowflake"
            ? 14 + seededUnit(s * 2.9) * 8
            : kind === "crystal"
              ? 9 + seededUnit(s * 2.9) * 5
              : 5 + seededUnit(s * 2.9) * 4,
        swayPx: (seededUnit(s * 11.1) - 0.5) * 60,
        opacity:
          kind === "snowflake"
            ? 0.68 + seededUnit(s * 13.7) * 0.26
            : 0.48 + seededUnit(s * 13.7) * 0.34,
        rotateDeg: -30 + seededUnit(s * 17.3) * 60,
      };
    });
  }, [count, burstKey]);

  return (
    <div
      className={`pe-falling-layer${contained ? " is-contained" : ""}`}
      aria-hidden="true"
    >
      {items.map((p) => (
        <span
          key={`${burstKey}-${p.id}`}
          className={`pe-particle is-${p.kind}`}
          style={
            {
              left: `${p.leftPct.toFixed(2)}%`,
              animationDelay: `${p.delaySec.toFixed(2)}s`,
              animationDuration: `${p.durationSec.toFixed(2)}s`,
              width: `${p.sizePx.toFixed(1)}px`,
              height: `${p.sizePx.toFixed(1)}px`,
              opacity: Number(p.opacity.toFixed(2)),
              "--pe-sway": `${p.swayPx.toFixed(1)}px`,
              "--pe-rot": `${p.rotateDeg.toFixed(1)}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "snowflake" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <g stroke="#B8CCE2" strokeWidth="1.25" strokeLinecap="round">
                <line x1="12" y1="2" x2="12" y2="22" />
                <line x1="3.3" y1="7" x2="20.7" y2="17" />
                <line x1="20.7" y1="7" x2="3.3" y2="17" />
                <path d="M9.5 5 L12 7.5 L14.5 5" />
                <path d="M9.5 19 L12 16.5 L14.5 19" />
              </g>
              <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" stroke="#9CB6D4" strokeWidth="0.9" />
            </svg>
          ) : p.kind === "crystal" ? (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <path
                d="M8 0.5 L10 6 L15.5 8 L10 10 L8 15.5 L6 10 L0.5 8 L6 6 Z"
                fill="#D7D2EE"
                stroke="#FFFFFF"
                strokeWidth="0.6"
              />
            </svg>
          ) : null}
        </span>
      ))}
    </div>
  );
}
