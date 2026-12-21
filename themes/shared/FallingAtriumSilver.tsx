"use client";

import React from "react";

type AtriumParticle = {
  id: number;
  kind: "glint" | "cube" | "leaf";
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  rot: number;
  opacity: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 173.1 + 317.9) * 43758.5453123;
  return x - Math.floor(x);
}

const ATRIUM_PARTICLES: AtriumParticle[] = Array.from({ length: 16 }, (_, i) => {
  const kinds: AtriumParticle["kind"][] = ["glint", "cube", "leaf", "glint", "cube"];
  const kind = kinds[i % kinds.length];
  const left = Number((4 + seededUnit(i + 17) * 92).toFixed(2));
  const size = Number(
    (
      kind === "leaf"
        ? 12 + seededUnit(i + 29) * 6
        : kind === "cube"
          ? 9 + seededUnit(i + 41) * 5
          : 8 + seededUnit(i + 53) * 5
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 67) * 18).toFixed(2));
  const duration = Number((15 + seededUnit(i + 83) * 11).toFixed(2));
  const sway = Number(((seededUnit(i + 97) - 0.5) * 38).toFixed(1));
  const rot = Number(((seededUnit(i + 113) - 0.5) * 30).toFixed(1));
  const opacity = Number((0.42 + seededUnit(i + 127) * 0.34).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingAtriumSilverProps = {
  density?: "normal" | "calm";
};

export function FallingAtriumSilver({ density = "normal" }: FallingAtriumSilverProps) {
  const items = density === "calm" ? ATRIUM_PARTICLES.slice(0, 10) : ATRIUM_PARTICLES;

  return (
    <div className="ass-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`ass-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--ass-sway": `${p.sway}px`,
              "--ass-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "glint" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 1L11.6 8.4L19 10L11.6 11.6L10 19L8.4 11.6L1 10L8.4 8.4L10 1Z"
                fill="#C7D2D8"
              />
            </svg>
          ) : p.kind === "cube" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 2L17 6V14L10 18L3 14V6L10 2Z"
                stroke="#8EA1AA"
                strokeWidth="1.2"
                fill="rgba(220, 228, 232, 0.36)"
              />
              <path d="M10 2V18M3 6L10 10L17 6" stroke="#A8B5BC" strokeWidth="0.9" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <path
                d="M4 19C6.8 11.5 12.2 6.2 20 5C18.4 12.6 13.4 18.2 4 19Z"
                fill="#6C8C68"
                fillOpacity="0.62"
                stroke="#4D6A4A"
                strokeWidth="0.7"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
