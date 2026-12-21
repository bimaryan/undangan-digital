"use client";

import React from "react";

type GalaParticle = {
  id: number;
  kind: "diamond" | "spark" | "petal";
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  rot: number;
  opacity: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 137.3 + 281.9) * 43758.5453123;
  return x - Math.floor(x);
}

const GALA_PARTICLES: GalaParticle[] = Array.from({ length: 16 }, (_, i) => {
  const kinds: GalaParticle["kind"][] = ["spark", "diamond", "petal", "spark", "diamond"];
  const kind = kinds[i % kinds.length];
  const left = Number((4 + seededUnit(i + 13) * 92).toFixed(2));
  const size = Number(
    (
      kind === "petal"
        ? 12 + seededUnit(i + 29) * 7
        : kind === "diamond"
          ? 8 + seededUnit(i + 41) * 5
          : 7 + seededUnit(i + 53) * 5
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 67) * 18).toFixed(2));
  const duration = Number((15 + seededUnit(i + 83) * 11).toFixed(2));
  const sway = Number(((seededUnit(i + 97) - 0.5) * 40).toFixed(1));
  const rot = Number(((seededUnit(i + 113) - 0.5) * 34).toFixed(1));
  const opacity = Number((0.42 + seededUnit(i + 127) * 0.36).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingNoirGalaProps = {
  density?: "normal" | "calm";
};

export function FallingNoirGala({ density = "normal" }: FallingNoirGalaProps) {
  const items = density === "calm" ? GALA_PARTICLES.slice(0, 10) : GALA_PARTICLES;

  return (
    <div className="ngs-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`ngs-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--ngs-sway": `${p.sway}px`,
              "--ngs-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "spark" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 1L11.8 8.2L19 10L11.8 11.8L10 19L8.2 11.8L1 10L8.2 8.2L10 1Z"
                fill="#DFC086"
              />
            </svg>
          ) : p.kind === "diamond" ? (
            <svg viewBox="0 0 18 18" fill="none" width="100%" height="100%">
              <defs>
                <linearGradient id={`ngsDiaGrad-${p.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F2DBAA" />
                  <stop offset="100%" stopColor="#B88E49" />
                </linearGradient>
              </defs>
              <path
                d="M9 1.5L16.5 9L9 16.5L1.5 9L9 1.5Z"
                stroke={`url(#ngsDiaGrad-${p.id})`}
                strokeWidth="1.4"
                fill="rgba(223, 192, 134, 0.28)"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <defs>
                <linearGradient id={`ngsPetGrad-${p.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFDF9" />
                  <stop offset="100%" stopColor="#E6DCCB" />
                </linearGradient>
              </defs>
              <path
                d="M12 2.5C16.8 6.5 18 13.5 12 21.5C6 13.5 7.2 6.5 12 2.5Z"
                fill={`url(#ngsPetGrad-${p.id})`}
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
