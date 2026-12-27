"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "freesia-petal" | "gold-star" | "silver-leaf";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "freesia-petal", left: "7%", size: 13, duration: "18s", delay: "-2s", sway: "18px", rot: "26deg" },
  { id: 2, kind: "gold-star", left: "17%", size: 10, duration: "15s", delay: "-6s", sway: "-14px", rot: "-20deg" },
  { id: 3, kind: "silver-leaf", left: "29%", size: 13, duration: "19s", delay: "-10s", sway: "16px", rot: "22deg" },
  { id: 4, kind: "gold-star", left: "43%", size: 9, duration: "14s", delay: "-4s", sway: "-14px", rot: "-18deg" },
  { id: 5, kind: "freesia-petal", left: "58%", size: 12, duration: "17s", delay: "-9s", sway: "18px", rot: "28deg" },
  { id: 6, kind: "silver-leaf", left: "72%", size: 13, duration: "20s", delay: "-12s", sway: "-16px", rot: "-24deg" },
  { id: 7, kind: "gold-star", left: "84%", size: 10, duration: "16s", delay: "-3s", sway: "14px", rot: "20deg" },
  { id: 8, kind: "freesia-petal", left: "93%", size: 11, duration: "18s", delay: "-7s", sway: "-14px", rot: "-22deg" },
];

export function FallingAlabasterMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 4) : PARTICLES;

  return (
    <div className="alr-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="alr-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--alr-sway": p.sway,
              "--alr-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "gold-star" ? (
            <svg viewBox="0 0 18 18" width="100%" height="100%" fill="none">
              <path
                d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z"
                fill="#D8BC82"
                fillOpacity="0.82"
              />
            </svg>
          ) : p.kind === "freesia-petal" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 3 C17 7 18 15 12 21 C6 15 7 7 12 3 Z"
                fill="#FFFFFF"
                fillOpacity="0.78"
                stroke="#D4BC88"
                strokeWidth="0.8"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M18 4 C10 6 6 12 6 20 C14 18 18 12 18 4 Z"
                fill="#A7B5C2"
                fillOpacity="0.65"
                stroke="#7E9BB5"
                strokeWidth="0.75"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
