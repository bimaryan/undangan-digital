"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "amber-firefly" | "gold-ray" | "terracotta-petal";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "amber-firefly", left: "8%", size: 9, duration: "16s", delay: "-2s", sway: "16px", rot: "20deg" },
  { id: 2, kind: "terracotta-petal", left: "19%", size: 12, duration: "19s", delay: "-6s", sway: "-16px", rot: "-24deg" },
  { id: 3, kind: "gold-ray", left: "31%", size: 10, duration: "15s", delay: "-9s", sway: "14px", rot: "24deg" },
  { id: 4, kind: "amber-firefly", left: "45%", size: 8, duration: "17s", delay: "-4s", sway: "-14px", rot: "-18deg" },
  { id: 5, kind: "terracotta-petal", left: "60%", size: 12, duration: "20s", delay: "-11s", sway: "16px", rot: "26deg" },
  { id: 6, kind: "gold-ray", left: "74%", size: 10, duration: "14s", delay: "-7s", sway: "-14px", rot: "-22deg" },
  { id: 7, kind: "amber-firefly", left: "86%", size: 9, duration: "18s", delay: "-3s", sway: "14px", rot: "20deg" },
  { id: 8, kind: "terracotta-petal", left: "93%", size: 11, duration: "19s", delay: "-8s", sway: "-12px", rot: "-20deg" },
];

export function FallingSunsetMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 4) : PARTICLES;

  return (
    <div className="sat-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="sat-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--sat-sway": p.sway,
              "--sat-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "gold-ray" ? (
            <svg viewBox="0 0 18 18" width="100%" height="100%" fill="none">
              <path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#E7C47E" fillOpacity="0.8" />
            </svg>
          ) : p.kind === "amber-firefly" ? (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.6" fill="#F6BE6A" fillOpacity="0.85" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 3 C17 7 18 15 12 21 C6 15 7 7 12 3 Z"
                fill="#C06747"
                fillOpacity="0.58"
                stroke="#E7C47E"
                strokeWidth="0.7"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
