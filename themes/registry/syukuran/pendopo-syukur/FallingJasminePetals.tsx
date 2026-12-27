"use client";

import React from "react";

type FallingJasminePetalsProps = {
  density?: "normal" | "calm";
};

type JasmineMote = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  rotate: number;
  kind: "jasmine" | "leaf" | "gold";
};

const MOTES: JasmineMote[] = [
  { id: 1, left: 6, size: 13, duration: 14.5, delay: -2.1, sway: 18, rotate: 24, kind: "jasmine" },
  { id: 2, left: 16, size: 11, duration: 17.2, delay: -8.4, sway: -16, rotate: -30, kind: "leaf" },
  { id: 3, left: 26, size: 7, duration: 12.8, delay: -4.2, sway: 14, rotate: 18, kind: "gold" },
  { id: 4, left: 37, size: 14, duration: 16.0, delay: -10.5, sway: -20, rotate: 36, kind: "jasmine" },
  { id: 5, left: 48, size: 8, duration: 13.4, delay: -6.0, sway: 15, rotate: -15, kind: "gold" },
  { id: 6, left: 59, size: 12, duration: 18.0, delay: -12.3, sway: -18, rotate: 28, kind: "leaf" },
  { id: 7, left: 69, size: 13, duration: 15.2, delay: -3.5, sway: 22, rotate: -26, kind: "jasmine" },
  { id: 8, left: 79, size: 7, duration: 13.0, delay: -9.1, sway: -14, rotate: 20, kind: "gold" },
  { id: 9, left: 88, size: 14, duration: 16.6, delay: -5.4, sway: 16, rotate: -34, kind: "jasmine" },
  { id: 10, left: 94, size: 11, duration: 17.8, delay: -14.0, sway: -16, rotate: 22, kind: "leaf" },
];

/**
 * Gently Drifting Fresh White Jasmine Blossoms (Melati), Leaf Green Sprigs
 * & Royal Marigold Gold Sparkles for Pendopo Syukur.
 */
export function FallingJasminePetals({ density = "normal" }: FallingJasminePetalsProps) {
  const items = density === "calm" ? MOTES.slice(0, 6) : MOTES;

  return (
    <div className="pds-particles" aria-hidden="true">
      {items.map((item) => (
        <span
          key={item.id}
          className={`pds-particle is-${item.kind}`}
          style={
            {
              left: `${item.left}%`,
              width: `${item.size}px`,
              height: `${item.size}px`,
              animationDuration: `${item.duration}s`,
              animationDelay: `${item.delay}s`,
              "--pds-sway": `${item.sway}px`,
              "--pds-rot": `${item.rotate}deg`,
            } as React.CSSProperties
          }
        >
          {item.kind === "jasmine" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <g fill="#FAF9F4" stroke="#E5B95C" strokeWidth="0.8">
                <ellipse cx="12" cy="6.2" rx="2.7" ry="4.5" />
                <ellipse cx="12" cy="17.8" rx="2.7" ry="4.5" />
                <ellipse cx="6.2" cy="12" rx="4.5" ry="2.7" />
                <ellipse cx="17.8" cy="12" rx="4.5" ry="2.7" />
              </g>
              <circle cx="12" cy="12" r="2.2" fill="#E5A93B" />
            </svg>
          ) : item.kind === "leaf" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M17 3 C9 4 4 9 3 17 C11 16 16 11 17 3 Z"
                fill="#4D7E52"
                fillOpacity="0.82"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" fill="none" width="100%" height="100%">
              <path d="M6 1 L7.4 4.6 L11 6 L7.4 7.4 L6 11 L4.6 7.4 L1 6 L4.6 4.6 Z" fill="#E5A93B" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
