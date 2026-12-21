"use client";

import React from "react";

type CoastalParticle = {
  id: number;
  kind: "eucalyptus" | "oat" | "spark";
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

const COASTAL_PARTICLES: CoastalParticle[] = Array.from({ length: 16 }, (_, i) => {
  const kinds: CoastalParticle["kind"][] = ["eucalyptus", "oat", "spark", "eucalyptus", "oat"];
  const kind = kinds[i % kinds.length];
  const left = Number((4 + seededUnit(i + 17) * 92).toFixed(2));
  const size = Number(
    (
      kind === "eucalyptus"
        ? 14 + seededUnit(i + 29) * 10
        : kind === "oat"
          ? 11 + seededUnit(i + 41) * 7
          : 7 + seededUnit(i + 53) * 5
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 67) * 18).toFixed(2));
  const duration = Number((15 + seededUnit(i + 83) * 11).toFixed(2));
  const sway = Number(((seededUnit(i + 97) - 0.5) * 46).toFixed(1));
  const rot = Number(((seededUnit(i + 109) - 0.5) * 34).toFixed(1));
  const opacity = Number((0.38 + seededUnit(i + 127) * 0.34).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingCoastalHorizonProps = {
  density?: "normal" | "calm";
};

export function FallingCoastalHorizon({ density = "normal" }: FallingCoastalHorizonProps) {
  const items = density === "calm" ? COASTAL_PARTICLES.slice(0, 10) : COASTAL_PARTICLES;

  return (
    <div className="ch-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`ch-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--ch-sway": `${p.sway}px`,
              "--ch-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "eucalyptus" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <defs>
                <linearGradient id={`chEucGrad-${p.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#B3C6B8" />
                  <stop offset="100%" stopColor="#7B9583" />
                </linearGradient>
              </defs>
              <path
                d="M12 3C17.2 5.4 20 11.4 17.5 16.8C15.5 20.6 8.5 20.6 6.5 16.8C4 11.4 6.8 5.4 12 3Z"
                fill={`url(#chEucGrad-${p.id})`}
              />
              <path
                d="M12 4.5V19.2"
                stroke="#EEF3EE"
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.65"
              />
            </svg>
          ) : p.kind === "oat" ? (
            <svg viewBox="0 0 20 24" fill="none" width="100%" height="100%">
              <defs>
                <linearGradient id={`chOatGrad-${p.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E4C889" />
                  <stop offset="100%" stopColor="#B88E46" />
                </linearGradient>
              </defs>
              <path
                d="M10 2C13.8 6.5 14.2 14.5 10 22C5.8 14.5 6.2 6.5 10 2Z"
                fill={`url(#chOatGrad-${p.id})`}
              />
            </svg>
          ) : (
            <svg viewBox="0 0 18 18" fill="none" width="100%" height="100%">
              <path
                d="M9 1L10.7 7.3L17 9L10.7 10.7L9 17L7.3 10.7L1 9L7.3 7.3L9 1Z"
                fill="#D4B274"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
