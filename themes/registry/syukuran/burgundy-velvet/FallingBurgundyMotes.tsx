"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "botanical-leaf" | "gold-mote" | "burgundy-petal";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "botanical-leaf", left: "7%", size: 14, duration: "18s", delay: "-2s", sway: "20px", rot: "28deg" },
  { id: 2, kind: "gold-mote", left: "16%", size: 8, duration: "14s", delay: "-6s", sway: "-14px", rot: "20deg" },
  { id: 3, kind: "burgundy-petal", left: "27%", size: 12, duration: "17s", delay: "-10s", sway: "18px", rot: "-24deg" },
  { id: 4, kind: "botanical-leaf", left: "39%", size: 13, duration: "20s", delay: "-4s", sway: "-16px", rot: "22deg" },
  { id: 5, kind: "gold-mote", left: "52%", size: 7, duration: "13s", delay: "-8s", sway: "14px", rot: "-18deg" },
  { id: 6, kind: "burgundy-petal", left: "64%", size: 13, duration: "19s", delay: "-12s", sway: "-18px", rot: "26deg" },
  { id: 7, kind: "botanical-leaf", left: "76%", size: 14, duration: "18s", delay: "-3s", sway: "16px", rot: "-22deg" },
  { id: 8, kind: "gold-mote", left: "87%", size: 8, duration: "15s", delay: "-9s", sway: "-14px", rot: "18deg" },
  { id: 9, kind: "burgundy-petal", left: "93%", size: 11, duration: "17s", delay: "-5s", sway: "14px", rot: "-20deg" },
];

export function FallingBurgundyMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 5) : PARTICLES;

  return (
    <div className="bgv-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="bgv-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--bgv-sway": p.sway,
              "--bgv-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "botanical-leaf" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M19 4 C10 5 5 11 5 20 C14 19 19 13 19 4 Z"
                fill="#B89B73"
                fillOpacity="0.68"
                stroke="#856840"
                strokeWidth="0.8"
              />
              <path d="M6 19 L17 6" stroke="#FAF5EC" strokeOpacity="0.45" strokeWidth="0.8" />
            </svg>
          ) : p.kind === "burgundy-petal" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 3 C17 8 17 16 12 21 C7 16 7 8 12 3 Z"
                fill="#7D2436"
                fillOpacity="0.62"
                stroke="#C89E4F"
                strokeWidth="0.7"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.4" fill="#DFB86B" fillOpacity="0.84" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
