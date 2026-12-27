"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "saffron-spark" | "silver-star" | "cobalt-chip";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "silver-star", left: "7%", size: 11, duration: "16s", delay: "-2s", sway: "18px", rot: "28deg" },
  { id: 2, kind: "saffron-spark", left: "16%", size: 8, duration: "13s", delay: "-6s", sway: "-14px", rot: "20deg" },
  { id: 3, kind: "cobalt-chip", left: "27%", size: 9, duration: "18s", delay: "-9s", sway: "16px", rot: "-24deg" },
  { id: 4, kind: "silver-star", left: "39%", size: 10, duration: "15s", delay: "-4s", sway: "-16px", rot: "24deg" },
  { id: 5, kind: "saffron-spark", left: "52%", size: 8, duration: "12s", delay: "-8s", sway: "14px", rot: "-18deg" },
  { id: 6, kind: "cobalt-chip", left: "64%", size: 9, duration: "19s", delay: "-11s", sway: "-18px", rot: "26deg" },
  { id: 7, kind: "silver-star", left: "76%", size: 11, duration: "17s", delay: "-3s", sway: "16px", rot: "-22deg" },
  { id: 8, kind: "saffron-spark", left: "87%", size: 8, duration: "14s", delay: "-10s", sway: "-14px", rot: "18deg" },
  { id: 9, kind: "silver-star", left: "93%", size: 9, duration: "16s", delay: "-5s", sway: "12px", rot: "-20deg" },
];

export function FallingCobaltMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 5) : PARTICLES;

  return (
    <div className="css-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="css-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--css-sway": p.sway,
              "--css-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "silver-star" ? (
            <svg viewBox="0 0 20 20" width="100%" height="100%" fill="none">
              <path
                d="M10 1.5 L12.3 7.7 L18.5 10 L12.3 12.3 L10 18.5 L7.7 12.3 L1.5 10 L7.7 7.7 Z"
                fill="#A7B3C4"
                fillOpacity="0.82"
              />
            </svg>
          ) : p.kind === "cobalt-chip" ? (
            <svg viewBox="0 0 18 18" width="100%" height="100%" fill="none">
              <path d="M9 2 L15 9 L9 16 L3 9 Z" fill="#28589E" fillOpacity="0.55" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.5" fill="#EEAF3C" fillOpacity="0.82" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
