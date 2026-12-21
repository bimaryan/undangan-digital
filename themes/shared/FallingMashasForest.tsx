"use client";

import React from "react";

type WoodlandParticle = {
  id: number;
  kind: "leaf" | "berry" | "petal" | "star";
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  rot: number;
  opacity: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const WOODLAND_PARTICLES: WoodlandParticle[] = Array.from({ length: 18 }, (_, i) => {
  const kinds: WoodlandParticle["kind"][] = ["leaf", "petal", "berry", "star", "leaf", "petal"];
  const kind = kinds[i % kinds.length];
  const left = Number((3 + seededUnit(i + 11) * 94).toFixed(2));
  const size = Number(
    (
      kind === "leaf"
        ? 14 + seededUnit(i + 23) * 10
        : kind === "petal"
          ? 12 + seededUnit(i + 37) * 8
          : kind === "berry"
            ? 8 + seededUnit(i + 47) * 5
            : 10 + seededUnit(i + 61) * 6
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 73) * 18).toFixed(2));
  const duration = Number((13 + seededUnit(i + 89) * 10).toFixed(2));
  const sway = Number(((seededUnit(i + 101) - 0.5) * 44).toFixed(1));
  const rot = Number(((seededUnit(i + 113) - 0.5) * 38).toFixed(1));
  const opacity = Number((0.46 + seededUnit(i + 131) * 0.34).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingMashasForestProps = {
  burstKey?: number;
  density?: "normal" | "calm";
};

export function FallingMashasForest({
  burstKey = 0,
  density = "normal",
}: FallingMashasForestProps) {
  const items = density === "calm" ? WOODLAND_PARTICLES.slice(0, 12) : WOODLAND_PARTICLES;

  return (
    <div
      className="mfg-particles"
      aria-hidden="true"
      data-burst={burstKey}
    >
      {items.map((p) => (
        <span
          key={p.id}
          className={`mfg-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--mfg-sway": `${p.sway}px`,
              "--mfg-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "leaf" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <defs>
                <linearGradient id={`mfgLeafGrad-${p.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6B9467" />
                  <stop offset="100%" stopColor="#3B5C3C" />
                </linearGradient>
              </defs>
              <path
                d="M12 2C17.5 6 19.5 13 12 22C4.5 13 6.5 6 12 2Z"
                fill={`url(#mfgLeafGrad-${p.id})`}
              />
              <path
                d="M12 4.5V19.5M12 9.5L8.8 11.8M12 13.2L15.2 15.2"
                stroke="#D8E5CE"
                strokeWidth="1.1"
                strokeLinecap="round"
                opacity="0.72"
              />
            </svg>
          ) : p.kind === "petal" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <defs>
                <linearGradient id={`mfgPetalGrad-${p.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E6529A" />
                  <stop offset="100%" stopColor="#B81D68" />
                </linearGradient>
              </defs>
              <path
                d="M12 3C16.2 6.8 18 12.2 14.4 17.5C12.8 19.8 11.2 19.8 9.6 17.5C6 12.2 7.8 6.8 12 3Z"
                fill={`url(#mfgPetalGrad-${p.id})`}
              />
            </svg>
          ) : p.kind === "berry" ? (
            <svg viewBox="0 0 18 18" fill="none" width="100%" height="100%">
              <defs>
                <radialGradient id={`mfgBerryGrad-${p.id}`} cx="35%" cy="32%" r="65%">
                  <stop offset="0%" stopColor="#F06458" />
                  <stop offset="65%" stopColor="#C1262D" />
                  <stop offset="100%" stopColor="#7A1118" />
                </radialGradient>
              </defs>
              <circle cx="9" cy="9" r="7" fill={`url(#mfgBerryGrad-${p.id})`} />
              <circle cx="6.8" cy="6.6" r="1.9" fill="#FFF2EE" opacity="0.6" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 1.5L12.1 7.4L18.2 9.5L12.1 11.6L10 17.5L7.9 11.6L1.8 9.5L7.9 7.4L10 1.5Z"
                fill="#E8B93D"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
