"use client";

import React from "react";

type ColonialParticle = {
  id: number;
  kind: "petal" | "leaf" | "brass";
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  rot: number;
  opacity: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 191.7 + 419.3) * 43758.5453123;
  return x - Math.floor(x);
}

const COLONIAL_PARTICLES: ColonialParticle[] = Array.from({ length: 16 }, (_, i) => {
  const kinds: ColonialParticle["kind"][] = ["petal", "leaf", "brass", "petal", "leaf"];
  const kind = kinds[i % kinds.length];
  const left = Number((4 + seededUnit(i + 13) * 92).toFixed(2));
  const size = Number(
    (
      kind === "petal"
        ? 12 + seededUnit(i + 27) * 6
        : kind === "leaf"
          ? 13 + seededUnit(i + 41) * 5
          : 7 + seededUnit(i + 59) * 4
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 71) * 18).toFixed(2));
  const duration = Number((15 + seededUnit(i + 89) * 11).toFixed(2));
  const sway = Number(((seededUnit(i + 103) - 0.5) * 42).toFixed(1));
  const rot = Number(((seededUnit(i + 119) - 0.5) * 38).toFixed(1));
  const opacity = Number((0.46 + seededUnit(i + 131) * 0.34).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingColonialPetalsProps = {
  density?: "normal" | "calm";
};

export function FallingColonialPetals({ density = "normal" }: FallingColonialPetalsProps) {
  const items = density === "calm" ? COLONIAL_PARTICLES.slice(0, 10) : COLONIAL_PARTICLES;

  return (
    <div className="cgr-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`cgr-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--cgr-sway": `${p.sway}px`,
              "--cgr-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "petal" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <path
                d="M12 3C16.8 5.2 20 9.6 18.6 15.2C17.4 19.6 13.8 21.2 12 21.2C10.2 21.2 6.6 19.6 5.4 15.2C4 9.6 7.2 5.2 12 3Z"
                fill="#B34A5E"
                fillOpacity="0.72"
                stroke="#863144"
                strokeWidth="0.7"
              />
              <path d="M12 5.5V18.5" stroke="#D97C8D" strokeWidth="0.6" strokeOpacity="0.6" />
            </svg>
          ) : p.kind === "leaf" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <path
                d="M4 19C6.8 11.4 12.2 6.2 20 5C18.4 12.6 13.4 18.2 4 19Z"
                fill="#6C8161"
                fillOpacity="0.68"
                stroke="#45563E"
                strokeWidth="0.7"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 1L11.6 8.4L19 10L11.6 11.6L10 19L8.4 11.6L1 10L8.4 8.4L10 1Z"
                fill="#C8A565"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
