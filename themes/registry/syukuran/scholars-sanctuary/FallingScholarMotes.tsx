"use client";

import React from "react";

type FallingScholarMotesProps = {
  density?: "normal" | "calm";
};

type ScholarMote = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  rotate: number;
  kind: "eucalyptus" | "star" | "dust";
};

const MOTES: ScholarMote[] = [
  { id: 1, left: 7, size: 13, duration: 15.6, delay: -2.4, sway: 18, rotate: 24, kind: "eucalyptus" },
  { id: 2, left: 17, size: 9, duration: 13.8, delay: -7.1, sway: -14, rotate: 30, kind: "star" },
  { id: 3, left: 28, size: 7, duration: 12.2, delay: -4.5, sway: 15, rotate: -18, kind: "dust" },
  { id: 4, left: 39, size: 12, duration: 17.0, delay: -10.8, sway: -20, rotate: -28, kind: "eucalyptus" },
  { id: 5, left: 50, size: 8, duration: 14.0, delay: -6.2, sway: 14, rotate: 22, kind: "star" },
  { id: 6, left: 61, size: 7, duration: 13.0, delay: -11.4, sway: -16, rotate: -20, kind: "dust" },
  { id: 7, left: 72, size: 13, duration: 16.4, delay: -3.2, sway: 20, rotate: 26, kind: "eucalyptus" },
  { id: 8, left: 82, size: 9, duration: 14.6, delay: -8.9, sway: -15, rotate: -32, kind: "star" },
  { id: 9, left: 91, size: 12, duration: 17.4, delay: -5.6, sway: 16, rotate: 20, kind: "eucalyptus" },
];

/**
 * Gently Drifting Muted Eucalyptus Leaves, Celestial Burnished-Gold Stars
 * & Warm Dawn Motes for Scholar's Sanctuary.
 */
export function FallingScholarMotes({ density = "normal" }: FallingScholarMotesProps) {
  const items = density === "calm" ? MOTES.slice(0, 5) : MOTES;

  return (
    <div className="sch-particles" aria-hidden="true">
      {items.map((item) => (
        <span
          key={item.id}
          className={`sch-particle is-${item.kind}`}
          style={
            {
              left: `${item.left}%`,
              width: `${item.size}px`,
              height: `${item.size}px`,
              animationDuration: `${item.duration}s`,
              animationDelay: `${item.delay}s`,
              "--sch-sway": `${item.sway}px`,
              "--sch-rot": `${item.rotate}deg`,
            } as React.CSSProperties
          }
        >
          {item.kind === "eucalyptus" ? (
            <svg viewBox="0 0 22 22" fill="none" width="100%" height="100%">
              <ellipse cx="11" cy="11" rx="7.5" ry="5.2" transform="rotate(-32 11 11)" fill="#789282" fillOpacity="0.82" />
              <line x1="6" y1="15" x2="16" y2="7" stroke="#4D6658" strokeWidth="0.9" strokeOpacity="0.7" />
            </svg>
          ) : item.kind === "star" ? (
            <svg viewBox="0 0 16 16" fill="none" width="100%" height="100%">
              <path d="M8 1 L9.7 6.3 L15 8 L9.7 9.7 L8 15 L6.3 9.7 L1 8 L6.3 6.3 Z" fill="#DFB454" />
            </svg>
          ) : (
            <svg viewBox="0 0 10 10" fill="none" width="100%" height="100%">
              <circle cx="5" cy="5" r="3.4" fill="#F6DC96" fillOpacity="0.82" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
