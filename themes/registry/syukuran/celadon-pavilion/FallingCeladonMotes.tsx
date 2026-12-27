"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "petal-white" | "petal-peach" | "leaf-celadon" | "gold-mote";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "petal-white", left: "6%", size: 15, duration: "17s", delay: "-2s", sway: "22px", rot: "28deg" },
  { id: 2, kind: "gold-mote", left: "15%", size: 8, duration: "13s", delay: "-6s", sway: "-14px", rot: "18deg" },
  { id: 3, kind: "leaf-celadon", left: "24%", size: 14, duration: "19s", delay: "-10s", sway: "18px", rot: "-24deg" },
  { id: 4, kind: "petal-peach", left: "36%", size: 14, duration: "16s", delay: "-4s", sway: "-20px", rot: "22deg" },
  { id: 5, kind: "gold-mote", left: "49%", size: 7, duration: "14s", delay: "-8s", sway: "14px", rot: "-16deg" },
  { id: 6, kind: "petal-white", left: "61%", size: 16, duration: "18s", delay: "-12s", sway: "-18px", rot: "30deg" },
  { id: 7, kind: "leaf-celadon", left: "73%", size: 13, duration: "20s", delay: "-3s", sway: "20px", rot: "-26deg" },
  { id: 8, kind: "petal-peach", left: "84%", size: 15, duration: "17s", delay: "-9s", sway: "-22px", rot: "24deg" },
  { id: 9, kind: "gold-mote", left: "93%", size: 8, duration: "15s", delay: "-5s", sway: "14px", rot: "20deg" },
  { id: 10, kind: "petal-white", left: "19%", size: 12, duration: "21s", delay: "-14s", sway: "16px", rot: "-18deg" },
  { id: 11, kind: "leaf-celadon", left: "79%", size: 12, duration: "19s", delay: "-11s", sway: "-16px", rot: "26deg" },
];

export function FallingCeladonMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 6) : PARTICLES;

  return (
    <div className="cdp-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="cdp-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--cdp-sway": p.sway,
              "--cdp-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "petal-white" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 2 C17 7 18 15 12 22 C6 15 7 7 12 2 Z"
                fill="#FFFFFF"
                fillOpacity="0.88"
                stroke="#D5C29B"
                strokeWidth="0.9"
              />
            </svg>
          ) : p.kind === "petal-peach" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 3 C17 8 17 16 12 21 C7 16 7 8 12 3 Z"
                fill="#F2D1C2"
                fillOpacity="0.82"
                stroke="#C5A25A"
                strokeWidth="0.8"
              />
            </svg>
          ) : p.kind === "leaf-celadon" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M19 4 C10 5 5 11 5 20 C14 19 19 13 19 4 Z"
                fill="#8AA899"
                fillOpacity="0.72"
                stroke="#5B7B6C"
                strokeWidth="0.8"
              />
              <path d="M6 19 L17 6" stroke="#FAF6EE" strokeOpacity="0.55" strokeWidth="0.8" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.4" fill="#E6CC8E" fillOpacity="0.82" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
