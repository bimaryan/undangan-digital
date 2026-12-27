"use client";

import React from "react";

type MoteSpec = {
  left: string;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  rot: number;
  kind: "wheat" | "hearth" | "leaf";
};

const MOTES: MoteSpec[] = [
  { left: "7%", size: 13, duration: 14.2, delay: 0.5, sway: 20, rot: 22, kind: "wheat" },
  { left: "18%", size: 7, duration: 11.6, delay: 2.8, sway: -16, rot: 14, kind: "hearth" },
  { left: "29%", size: 11, duration: 15.1, delay: 4.9, sway: 24, rot: -20, kind: "leaf" },
  { left: "44%", size: 8, duration: 12.2, delay: 1.4, sway: -14, rot: 18, kind: "hearth" },
  { left: "58%", size: 13, duration: 14.8, delay: 3.7, sway: 18, rot: -24, kind: "wheat" },
  { left: "71%", size: 10, duration: 13.0, delay: 6.1, sway: -22, rot: 20, kind: "leaf" },
  { left: "84%", size: 7, duration: 11.2, delay: 1.1, sway: 16, rot: -16, kind: "hearth" },
  { left: "92%", size: 12, duration: 14.5, delay: 4.2, sway: -18, rot: 24, kind: "wheat" },
];

/**
 * Gently drifting golden wheat grains, warm hearth embers, and forest moss leaves.
 */
export function FallingHarvestWheat({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? MOTES.slice(0, 5) : MOTES;
  return (
    <div className="hvh-particles" aria-hidden="true">
      {list.map((m, idx) => (
        <span
          key={idx}
          className="hvh-particle"
          style={
            {
              left: m.left,
              width: m.size,
              height: m.size,
              animationDuration: `${m.duration}s`,
              animationDelay: `${m.delay}s`,
              "--hvh-sway": `${m.sway}px`,
              "--hvh-rot": `${m.rot}deg`,
            } as React.CSSProperties
          }
        >
          {m.kind === "wheat" ? (
            <svg viewBox="0 0 18 18" width={m.size} height={m.size} fill="none">
              <ellipse cx="9" cy="9" rx="6.5" ry="2.8" transform="rotate(-32 9 9)" fill="#E4B55A" fillOpacity="0.86" />
              <line x1="12" y1="6" x2="16.5" y2="2" stroke="#F4D38B" strokeWidth="0.9" />
            </svg>
          ) : m.kind === "leaf" ? (
            <svg viewBox="0 0 16 16" width={m.size} height={m.size} fill="none">
              <path d="M2 13 C3 6 7 3 14 2 C13 9 10 13 2 13 Z" fill="#46684C" fillOpacity="0.78" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" width={m.size} height={m.size} fill="none">
              <circle cx="6" cy="6" r="3.2" fill="#FFE6A8" fillOpacity="0.88" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
