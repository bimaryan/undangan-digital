"use client";

import React from "react";

type PetalSpec = {
  left: string;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  rot: number;
  kind: "jasmine" | "marigold" | "gold";
};

const PETALS: PetalSpec[] = [
  { left: "6%", size: 12, duration: 13.5, delay: 0.4, sway: 22, rot: 26, kind: "jasmine" },
  { left: "16%", size: 9, duration: 11.2, delay: 2.6, sway: -18, rot: -20, kind: "marigold" },
  { left: "26%", size: 11, duration: 14.8, delay: 5.1, sway: 26, rot: 30, kind: "jasmine" },
  { left: "38%", size: 7, duration: 10.6, delay: 1.5, sway: -16, rot: 18, kind: "gold" },
  { left: "51%", size: 12, duration: 15.2, delay: 3.9, sway: 20, rot: -24, kind: "jasmine" },
  { left: "64%", size: 9, duration: 12.1, delay: 6.3, sway: -24, rot: 28, kind: "marigold" },
  { left: "76%", size: 11, duration: 13.8, delay: 0.9, sway: 18, rot: -18, kind: "jasmine" },
  { left: "86%", size: 8, duration: 11.6, delay: 4.5, sway: -20, rot: 22, kind: "gold" },
  { left: "93%", size: 10, duration: 14.2, delay: 2.1, sway: -15, rot: -26, kind: "marigold" },
];

/**
 * Gently drifting white Indonesian jasmine (melati) buds, marigold petals, and golden sparkles.
 */
export function FallingSisingaanPetals({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PETALS.slice(0, 6) : PETALS;
  return (
    <div className="spm-particles" aria-hidden="true">
      {list.map((p, idx) => (
        <span
          key={idx}
          className="spm-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              "--spm-sway": `${p.sway}px`,
              "--spm-rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.kind === "jasmine" ? (
            <svg viewBox="0 0 20 20" width={p.size} height={p.size} fill="none">
              <circle cx="10" cy="4.5" r="3.4" fill="#FFFDF7" fillOpacity="0.92" />
              <circle cx="15.5" cy="10" r="3.4" fill="#FFFDF7" fillOpacity="0.92" />
              <circle cx="10" cy="15.5" r="3.4" fill="#FFFDF7" fillOpacity="0.92" />
              <circle cx="4.5" cy="10" r="3.4" fill="#FFFDF7" fillOpacity="0.92" />
              <circle cx="10" cy="10" r="2.2" fill="#E8A624" />
            </svg>
          ) : p.kind === "marigold" ? (
            <svg viewBox="0 0 16 16" width={p.size} height={p.size} fill="none">
              <ellipse cx="8" cy="8" rx="6.5" ry="3.8" fill="#F2AE26" fillOpacity="0.86" />
              <ellipse cx="8" cy="8" rx="3.4" ry="1.8" fill="#D65C3B" fillOpacity="0.7" />
            </svg>
          ) : (
            <svg viewBox="0 0 14 14" width={p.size} height={p.size} fill="none">
              <polygon points="7,0.5 8.8,5.2 13.5,7 8.8,8.8 7,13.5 5.2,8.8 0.5,7 5.2,5.2" fill="#FFE696" fillOpacity="0.9" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
