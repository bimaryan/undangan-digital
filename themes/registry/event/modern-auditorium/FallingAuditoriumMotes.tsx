"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "cobalt-dot" | "silver-bar" | "oak-spark";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "cobalt-dot", left: "8%", size: 8, duration: "16s", delay: "-2s", sway: "14px", rot: "18deg" },
  { id: 2, kind: "silver-bar", left: "19%", size: 12, duration: "19s", delay: "-6s", sway: "-12px", rot: "-20deg" },
  { id: 3, kind: "oak-spark", left: "32%", size: 7, duration: "15s", delay: "-9s", sway: "12px", rot: "22deg" },
  { id: 4, kind: "cobalt-dot", left: "46%", size: 8, duration: "17s", delay: "-4s", sway: "-14px", rot: "-16deg" },
  { id: 5, kind: "silver-bar", left: "61%", size: 11, duration: "20s", delay: "-11s", sway: "12px", rot: "24deg" },
  { id: 6, kind: "oak-spark", left: "74%", size: 7, duration: "14s", delay: "-7s", sway: "-12px", rot: "-22deg" },
  { id: 7, kind: "cobalt-dot", left: "86%", size: 8, duration: "18s", delay: "-3s", sway: "14px", rot: "20deg" },
  { id: 8, kind: "silver-bar", left: "93%", size: 11, duration: "19s", delay: "-8s", sway: "-10px", rot: "-18deg" },
];

export function FallingAuditoriumMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 4) : PARTICLES;

  return (
    <div className="mad-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="mad-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--mad-sway": p.sway,
              "--mad-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "silver-bar" ? (
            <svg viewBox="0 0 18 18" width="100%" height="100%" fill="none">
              <rect x="7.5" y="2" width="3" height="14" rx="1.5" fill="#CBD5E1" fillOpacity="0.62" />
            </svg>
          ) : p.kind === "cobalt-dot" ? (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.4" fill="#3B82F6" fillOpacity="0.72" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="2.8" fill="#D4A373" fillOpacity="0.68" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
