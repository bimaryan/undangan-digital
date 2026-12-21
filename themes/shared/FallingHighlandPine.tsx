"use client";

import React from "react";

type HighlandParticle = {
  id: number;
  kind: "needle" | "eucalyptus" | "spark";
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  rot: number;
  opacity: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 131.7 + 297.3) * 43758.5453123;
  return x - Math.floor(x);
}

const HIGHLAND_PARTICLES: HighlandParticle[] = Array.from({ length: 16 }, (_, i) => {
  const kinds: HighlandParticle["kind"][] = ["needle", "eucalyptus", "spark", "needle", "eucalyptus"];
  const kind = kinds[i % kinds.length];
  const left = Number((4 + seededUnit(i + 19) * 92).toFixed(2));
  const size = Number(
    (
      kind === "needle"
        ? 16 + seededUnit(i + 31) * 9
        : kind === "eucalyptus"
          ? 13 + seededUnit(i + 43) * 8
          : 7 + seededUnit(i + 59) * 5
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 71) * 18).toFixed(2));
  const duration = Number((15 + seededUnit(i + 89) * 11).toFixed(2));
  const sway = Number(((seededUnit(i + 103) - 0.5) * 44).toFixed(1));
  const rot = Number(((seededUnit(i + 117) - 0.5) * 36).toFixed(1));
  const opacity = Number((0.4 + seededUnit(i + 131) * 0.34).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingHighlandPineProps = {
  density?: "normal" | "calm";
};

export function FallingHighlandPine({ density = "normal" }: FallingHighlandPineProps) {
  const items = density === "calm" ? HIGHLAND_PARTICLES.slice(0, 10) : HIGHLAND_PARTICLES;

  return (
    <div className="hpm-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`hpm-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--hpm-sway": `${p.sway}px`,
              "--hpm-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "needle" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <defs>
                <linearGradient id={`hpmNeedleGrad-${p.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4F7963" />
                  <stop offset="100%" stopColor="#1D3C30" />
                </linearGradient>
              </defs>
              <path
                d="M12 2L14 21M12 6L7 12M12 7L17.5 13M12 11L6.5 17M12 12L17 18"
                stroke={`url(#hpmNeedleGrad-${p.id})`}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          ) : p.kind === "eucalyptus" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <defs>
                <linearGradient id={`hpmEucGrad-${p.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#94AE9B" />
                  <stop offset="100%" stopColor="#587461" />
                </linearGradient>
              </defs>
              <path
                d="M12 3C17 5.5 19.5 11.5 17.2 16.8C15.2 20.4 8.8 20.4 6.8 16.8C4.5 11.5 7 5.5 12 3Z"
                fill={`url(#hpmEucGrad-${p.id})`}
              />
              <path
                d="M12 4.5V19"
                stroke="#E6EDE6"
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.6"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 18 18" fill="none" width="100%" height="100%">
              <path
                d="M9 1L10.7 7.3L17 9L10.7 10.7L9 17L7.3 10.7L1 9L7.3 7.3L9 1Z"
                fill="#CFAF78"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
