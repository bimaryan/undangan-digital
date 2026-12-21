"use client";

import React from "react";

type CelestialParticle = {
  id: number;
  kind: "star" | "crescent" | "leaf";
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  rot: number;
  opacity: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 211.3 + 523.7) * 43758.5453123;
  return x - Math.floor(x);
}

const CELESTIAL_PARTICLES: CelestialParticle[] = Array.from({ length: 18 }, (_, i) => {
  const kinds: CelestialParticle["kind"][] = ["star", "leaf", "star", "crescent", "leaf"];
  const kind = kinds[i % kinds.length];
  const left = Number((4 + seededUnit(i + 13) * 92).toFixed(2));
  const size = Number(
    (
      kind === "leaf"
        ? 12 + seededUnit(i + 29) * 5
        : kind === "crescent"
          ? 10 + seededUnit(i + 43) * 4
          : 8 + seededUnit(i + 59) * 5
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 71) * 18).toFixed(2));
  const duration = Number((15 + seededUnit(i + 89) * 11).toFixed(2));
  const sway = Number(((seededUnit(i + 107) - 0.5) * 40).toFixed(1));
  const rot = Number(((seededUnit(i + 127) - 0.5) * 32).toFixed(1));
  const opacity = Number((0.46 + seededUnit(i + 149) * 0.36).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingCelestialPrinceProps = {
  density?: "normal" | "calm";
};

export function FallingCelestialPrince({ density = "normal" }: FallingCelestialPrinceProps) {
  const items = density === "calm" ? CELESTIAL_PARTICLES.slice(0, 10) : CELESTIAL_PARTICLES;

  return (
    <div className="cpg-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`cpg-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--cpg-sway": `${p.sway}px`,
              "--cpg-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "star" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 1L11.7 8.3L19 10L11.7 11.7L10 19L8.3 11.7L1 10L8.3 8.3L10 1Z"
                fill="#D4B26A"
              />
            </svg>
          ) : p.kind === "crescent" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M13.5 3.2C9.4 3.7 6.2 7.2 6.2 11.4C6.2 14.8 8.3 17.6 11.3 18.7C7.1 18.7 3.7 15.3 3.7 11C3.7 6.7 7.1 3.2 11.4 3.2C12.1 3.2 12.8 3.1 13.5 3.2Z"
                fill="#D7B773"
                fillOpacity="0.86"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <path
                d="M4 19C6.8 11.4 12.2 6.2 20 5C18.4 12.6 13.4 18.2 4 19Z"
                fill="#80977B"
                fillOpacity="0.68"
                stroke="#586E53"
                strokeWidth="0.7"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
