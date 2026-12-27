"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "cobalt-spark" | "magenta-spark" | "steel-shard";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "cobalt-spark", left: "7%", size: 8, duration: "15s", delay: "-2s", sway: "16px", rot: "22deg" },
  { id: 2, kind: "magenta-spark", left: "18%", size: 9, duration: "17s", delay: "-6s", sway: "-14px", rot: "-24deg" },
  { id: 3, kind: "steel-shard", left: "30%", size: 11, duration: "19s", delay: "-10s", sway: "14px", rot: "28deg" },
  { id: 4, kind: "cobalt-spark", left: "44%", size: 8, duration: "14s", delay: "-4s", sway: "-16px", rot: "-18deg" },
  { id: 5, kind: "magenta-spark", left: "58%", size: 9, duration: "16s", delay: "-8s", sway: "16px", rot: "26deg" },
  { id: 6, kind: "steel-shard", left: "72%", size: 10, duration: "18s", delay: "-12s", sway: "-14px", rot: "-22deg" },
  { id: 7, kind: "cobalt-spark", left: "84%", size: 8, duration: "15s", delay: "-3s", sway: "14px", rot: "20deg" },
  { id: 8, kind: "magenta-spark", left: "93%", size: 8, duration: "17s", delay: "-7s", sway: "-12px", rot: "-20deg" },
];

export function FallingIndustrialMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 4) : PARTICLES;

  return (
    <div className="ioa-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="ioa-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--ioa-sway": p.sway,
              "--ioa-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "steel-shard" ? (
            <svg viewBox="0 0 18 18" width="100%" height="100%" fill="none">
              <polygon points="9,1 14,9 9,17 4,9" fill="#CBD5E1" fillOpacity="0.58" />
            </svg>
          ) : p.kind === "cobalt-spark" ? (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.6" fill="#38BDF8" fillOpacity="0.82" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.6" fill="#EC4899" fillOpacity="0.82" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
