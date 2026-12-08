"use client";

import React from "react";

type TwilightParticle = {
  id: number;
  kind: "fairy" | "star" | "leaf";
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  rot: number;
  opacity: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 149.7 + 311.3) * 43758.5453123;
  return x - Math.floor(x);
}

const TWILIGHT_PARTICLES: TwilightParticle[] = Array.from({ length: 18 }, (_, i) => {
  const kinds: TwilightParticle["kind"][] = ["fairy", "star", "fairy", "leaf", "star"];
  const kind = kinds[i % kinds.length];
  const left = Number((4 + seededUnit(i + 11) * 92).toFixed(2));
  const size = Number(
    (
      kind === "fairy"
        ? 9 + seededUnit(i + 23) * 8
        : kind === "star"
          ? 7 + seededUnit(i + 37) * 5
          : 11 + seededUnit(i + 51) * 6
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 61) * 18).toFixed(2));
  const duration = Number((14 + seededUnit(i + 79) * 11).toFixed(2));
  const sway = Number(((seededUnit(i + 97) - 0.5) * 42).toFixed(1));
  const rot = Number(((seededUnit(i + 113) - 0.5) * 32).toFixed(1));
  const opacity = Number((0.46 + seededUnit(i + 131) * 0.36).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingTwilightSkylineProps = {
  density?: "normal" | "calm";
};

export function FallingTwilightSkyline({ density = "normal" }: FallingTwilightSkylineProps) {
  const items = density === "calm" ? TWILIGHT_PARTICLES.slice(0, 11) : TWILIGHT_PARTICLES;

  return (
    <div className="tsg-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`tsg-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--tsg-sway": `${p.sway}px`,
              "--tsg-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "fairy" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <defs>
                <radialGradient id={`tsgFairy-${p.id}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFF7D6" stopOpacity="1" />
                  <stop offset="45%" stopColor="#F0C774" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#D1A254" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="12" cy="12" r="11" fill={`url(#tsgFairy-${p.id})`} />
            </svg>
          ) : p.kind === "star" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 1L11.7 8.3L19 10L11.7 11.7L10 19L8.3 11.7L1 10L8.3 8.3L10 1Z"
                fill="#E8C27D"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <path
                d="M4 19C6.5 11.5 12.2 6 20 5C18.5 12.6 13.4 18.2 4 19Z"
                fill="#44543F"
                fillOpacity="0.68"
                stroke="#C69C53"
                strokeWidth="0.7"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
