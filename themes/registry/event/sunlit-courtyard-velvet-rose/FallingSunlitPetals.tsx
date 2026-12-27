"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "crimson-petal" | "blush-petal" | "sunlit-mote";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "crimson-petal", left: "7%", size: 13, duration: "17s", delay: "-2s", sway: "16px", rot: "28deg" },
  { id: 2, kind: "sunlit-mote", left: "18%", size: 9, duration: "15s", delay: "-6s", sway: "-14px", rot: "-20deg" },
  { id: 3, kind: "blush-petal", left: "31%", size: 12, duration: "19s", delay: "-10s", sway: "14px", rot: "24deg" },
  { id: 4, kind: "sunlit-mote", left: "46%", size: 8, duration: "16s", delay: "-4s", sway: "-12px", rot: "-18deg" },
  { id: 5, kind: "crimson-petal", left: "61%", size: 13, duration: "20s", delay: "-11s", sway: "16px", rot: "26deg" },
  { id: 6, kind: "blush-petal", left: "75%", size: 12, duration: "14s", delay: "-7s", sway: "-14px", rot: "-24deg" },
  { id: 7, kind: "sunlit-mote", left: "86%", size: 9, duration: "18s", delay: "-3s", sway: "14px", rot: "20deg" },
  { id: 8, kind: "crimson-petal", left: "93%", size: 11, duration: "19s", delay: "-8s", sway: "-12px", rot: "-22deg" },
];

export function FallingSunlitPetals({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 4) : PARTICLES;

  return (
    <div className="scv-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="scv-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--scv-sway": p.sway,
              "--scv-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "sunlit-mote" ? (
            <svg viewBox="0 0 18 18" width="100%" height="100%" fill="none">
              <circle cx="9" cy="9" r="3.6" fill="#F2C8AE" fillOpacity="0.82" />
            </svg>
          ) : p.kind === "crimson-petal" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 3 C18 6 20 14 12 21 C5 15 6 7 12 3 Z"
                fill="#A32844"
                fillOpacity="0.68"
                stroke="#F2CBB8"
                strokeWidth="0.6"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 3 C17 7 18 15 12 21 C6 15 7 7 12 3 Z"
                fill="#E8B2BC"
                fillOpacity="0.72"
                stroke="#C98A95"
                strokeWidth="0.6"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
