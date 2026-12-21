"use client";

import React, { useMemo } from "react";

type FallingCeriaUpinIpinProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type ParticleItem = {
  id: number;
  kind: "star" | "kamboja" | "leaf" | "sky";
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

export function FallingCeriaUpinIpin({
  count = 18,
  contained = false,
  burstKey = 0,
}: FallingCeriaUpinIpinProps) {
  const items = useMemo<ParticleItem[]>(() => {
    const kinds: ParticleItem["kind"][] = ["star", "kamboja", "leaf", "sky", "star", "kamboja"];
    return Array.from({ length: count }, (_, idx) => {
      const s = idx + 1 + burstKey * 47;
      const kind = kinds[idx % kinds.length];
      return {
        id: idx,
        kind,
        leftPct: 4 + seededUnit(s * 3.1) * 92,
        delaySec: -(seededUnit(s * 7.3) * 14),
        durationSec:
          kind === "leaf"
            ? 14 + seededUnit(s * 5.7) * 7
            : 10 + seededUnit(s * 5.7) * 8,
        sizePx:
          kind === "star"
            ? 12 + seededUnit(s * 2.9) * 7
            : kind === "kamboja"
              ? 13 + seededUnit(s * 2.9) * 7
              : kind === "leaf"
                ? 14 + seededUnit(s * 2.9) * 6
                : 7 + seededUnit(s * 2.9) * 5,
        swayPx: (seededUnit(s * 11.1) - 0.5) * 64,
        opacity:
          kind === "star"
            ? 0.72 + seededUnit(s * 13.7) * 0.22
            : 0.52 + seededUnit(s * 13.7) * 0.34,
        rotateDeg: -30 + seededUnit(s * 17.3) * 60,
      };
    });
  }, [count, burstKey]);

  return (
    <div
      className={`ui-falling-layer${contained ? " is-contained" : ""}`}
      aria-hidden="true"
    >
      {items.map((p) => (
        <span
          key={`${burstKey}-${p.id}`}
          className={`ui-particle is-${p.kind}`}
          style={
            {
              left: `${p.leftPct.toFixed(2)}%`,
              animationDelay: `${p.delaySec.toFixed(2)}s`,
              animationDuration: `${p.durationSec.toFixed(2)}s`,
              width: `${p.sizePx.toFixed(1)}px`,
              height: `${p.sizePx.toFixed(1)}px`,
              opacity: Number(p.opacity.toFixed(2)),
              "--ui-sway": `${p.swayPx.toFixed(1)}px`,
              "--ui-rot": `${p.rotateDeg.toFixed(1)}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "star" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 2 L14.9 8.2 L21.8 9 L16.7 13.8 L18.1 20.6 L12 17.2 L5.9 20.6 L7.3 13.8 L2.2 9 L9.1 8.2 Z"
                fill="#F7C927"
                stroke="#E59A17"
                strokeWidth="0.9"
              />
            </svg>
          ) : p.kind === "leaf" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M19 4 C11 5, 5 11, 4 19 C12 18, 18 12, 19 4 Z"
                fill="#3C9A5F"
                stroke="#256B3E"
                strokeWidth="0.8"
              />
              <path d="M5 18 L18 5" stroke="#A6E0B4" strokeWidth="0.9" />
            </svg>
          ) : null}
        </span>
      ))}
    </div>
  );
}
