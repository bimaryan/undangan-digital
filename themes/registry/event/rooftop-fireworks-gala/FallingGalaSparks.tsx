"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "champagne-star" | "gold-spark" | "champagne-bubble";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "champagne-star", left: "7%", size: 11, duration: "16s", delay: "-2s", sway: "14px", rot: "28deg" },
  { id: 2, kind: "champagne-bubble", left: "18%", size: 8, duration: "19s", delay: "-7s", sway: "-14px", rot: "-20deg" },
  { id: 3, kind: "gold-spark", left: "30%", size: 10, duration: "15s", delay: "-10s", sway: "12px", rot: "24deg" },
  { id: 4, kind: "champagne-star", left: "46%", size: 9, duration: "18s", delay: "-4s", sway: "-14px", rot: "-24deg" },
  { id: 5, kind: "champagne-bubble", left: "61%", size: 9, duration: "20s", delay: "-12s", sway: "16px", rot: "20deg" },
  { id: 6, kind: "gold-spark", left: "75%", size: 11, duration: "14s", delay: "-6s", sway: "-12px", rot: "-26deg" },
  { id: 7, kind: "champagne-star", left: "86%", size: 10, duration: "17s", delay: "-3s", sway: "14px", rot: "22deg" },
  { id: 8, kind: "champagne-bubble", left: "93%", size: 8, duration: "19s", delay: "-9s", sway: "-10px", rot: "-18deg" },
];

export function FallingGalaSparks({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 4) : PARTICLES;

  return (
    <div className="rfg-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="rfg-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--rfg-sway": p.sway,
              "--rfg-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "champagne-star" ? (
            <svg viewBox="0 0 18 18" width="100%" height="100%" fill="none">
              <path
                d="M9 1.2 L11.1 6.7 L16.8 6.9 L12.3 10.4 L13.9 16 L9 12.7 L4.1 16 L5.7 10.4 L1.2 6.9 L6.9 6.7 Z"
                fill="#E8CA82"
                fillOpacity="0.82"
              />
            </svg>
          ) : p.kind === "gold-spark" ? (
            <svg viewBox="0 0 18 18" width="100%" height="100%" fill="none">
              <path
                d="M9 1 L10.8 7.2 L17 9 L10.8 10.8 L9 17 L7.2 10.8 L1 9 L7.2 7.2 Z"
                fill="#F7E5B4"
                fillOpacity="0.86"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle
                cx="8"
                cy="8"
                r="4.2"
                fill="#F5DFAB"
                fillOpacity="0.34"
                stroke="#E5C478"
                strokeWidth="0.9"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
