"use client";

import React from "react";

type AlabasterParticle = {
  id: number;
  kind: "copper" | "arch" | "palm";
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  rot: number;
  opacity: number;
};

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 197.3 + 467.1) * 43758.5453123;
  return x - Math.floor(x);
}

const ALABASTER_PARTICLES: AlabasterParticle[] = Array.from({ length: 16 }, (_, i) => {
  const kinds: AlabasterParticle["kind"][] = ["copper", "arch", "palm", "copper", "arch"];
  const kind = kinds[i % kinds.length];
  const left = Number((4 + seededUnit(i + 19) * 92).toFixed(2));
  const size = Number(
    (
      kind === "palm"
        ? 13 + seededUnit(i + 31) * 5
        : kind === "arch"
          ? 11 + seededUnit(i + 47) * 5
          : 7 + seededUnit(i + 61) * 4
    ).toFixed(1)
  );
  const delay = Number((-seededUnit(i + 73) * 18).toFixed(2));
  const duration = Number((15 + seededUnit(i + 91) * 11).toFixed(2));
  const sway = Number(((seededUnit(i + 109) - 0.5) * 40).toFixed(1));
  const rot = Number(((seededUnit(i + 127) - 0.5) * 32).toFixed(1));
  const opacity = Number((0.44 + seededUnit(i + 139) * 0.34).toFixed(2));
  return { id: i, kind, left, size, delay, duration, sway, rot, opacity };
});

type FallingAlabasterCopperProps = {
  density?: "normal" | "calm";
};

export function FallingAlabasterCopper({ density = "normal" }: FallingAlabasterCopperProps) {
  const items = density === "calm" ? ALABASTER_PARTICLES.slice(0, 10) : ALABASTER_PARTICLES;

  return (
    <div className="aac-particles" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={`aac-particle is-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              "--aac-sway": `${p.sway}px`,
              "--aac-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "copper" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 1L11.6 8.4L19 10L11.6 11.6L10 19L8.4 11.6L1 10L8.4 8.4L10 1Z"
                fill="#C47D56"
              />
            </svg>
          ) : p.kind === "arch" ? (
            <svg viewBox="0 0 22 22" fill="none" width="100%" height="100%">
              <path
                d="M4 19V11C4 7.1 7.1 4 11 4C14.9 4 18 7.1 18 11V19"
                stroke="#B8714B"
                strokeWidth="1.3"
                strokeOpacity="0.72"
              />
              <path
                d="M7.5 19V11.5C7.5 9.6 9.1 8 11 8C12.9 8 14.5 9.6 14.5 11.5V19"
                stroke="#C99A5B"
                strokeWidth="1"
                strokeOpacity="0.65"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <path
                d="M12 20L5 9C8 5.5 16 5.5 19 9L12 20Z"
                fill="#C9AE82"
                fillOpacity="0.62"
                stroke="#8F734D"
                strokeWidth="0.7"
              />
              <path
                d="M12 19V7M12 19L8.5 8M12 19L15.5 8"
                stroke="#8F734D"
                strokeWidth="0.55"
                strokeOpacity="0.65"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
