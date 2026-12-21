"use client";

import React from "react";

type PatioParticle = {
  id: number;
  kind: "bulb" | "spark" | "leaf";
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  rot: number;
  opacity: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 163.3 + 271.7) * 43758.5453123;
  return x - Math.floor(x);
}

const PATIO_PARTICLES: PatioParticle[] = Array.from({ length: 18 }, (_, i) => {
  const kinds: PatioParticle["kind"][] = ["bulb", "spark", "bulb", "leaf", "spark"];
  const kind = kinds[i % kinds.length];
  const left = Number((4 + seededUnit(i + 13) * 92).toFixed(2));
  const size = Number(
    (
      kind === "bulb"
        ? 10 + seededUnit(i + 29) * 8
        : kind === "spark"
          ? 7 + seededUnit(i + 41) * 5
          : 12 + seededUnit(i + 53) * 6
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 67) * 18).toFixed(2));
  const duration = Number((15 + seededUnit(i + 83) * 11).toFixed(2));
  const sway = Number(((seededUnit(i + 97) - 0.5) * 40).toFixed(1));
  const rot = Number(((seededUnit(i + 113) - 0.5) * 32).toFixed(1));
  const opacity = Number((0.46 + seededUnit(i + 127) * 0.36).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingNocturneCafeProps = {
  density?: "normal" | "calm";
};

export function FallingNocturneCafe({ density = "normal" }: FallingNocturneCafeProps) {
  const items = density === "calm" ? PATIO_PARTICLES.slice(0, 11) : PATIO_PARTICLES;

  return (
    <div className="ncp-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`ncp-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--ncp-sway": `${p.sway}px`,
              "--ncp-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "bulb" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <defs>
                <radialGradient id={`ncpBulb-${p.id}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFF5D4" stopOpacity="1" />
                  <stop offset="42%" stopColor="#F2B962" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#C88B38" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="12" cy="12" r="11" fill={`url(#ncpBulb-${p.id})`} />
            </svg>
          ) : p.kind === "spark" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 1L11.7 8.3L19 10L11.7 11.7L10 19L8.3 11.7L1 10L8.3 8.3L10 1Z"
                fill="#E8C688"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <path
                d="M4 19C6.8 11.5 12.2 6.2 20 5C18.4 12.6 13.4 18.2 4 19Z"
                fill="#7B8765"
                fillOpacity="0.72"
                stroke="#C59A5F"
                strokeWidth="0.7"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
