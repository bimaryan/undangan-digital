"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "fig-leaf" | "plum-petal" | "bronze-mote";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "fig-leaf", left: "7%", size: 14, duration: "18s", delay: "-2s", sway: "20px", rot: "28deg" },
  { id: 2, kind: "bronze-mote", left: "16%", size: 8, duration: "14s", delay: "-6s", sway: "-14px", rot: "20deg" },
  { id: 3, kind: "plum-petal", left: "27%", size: 12, duration: "17s", delay: "-10s", sway: "18px", rot: "-24deg" },
  { id: 4, kind: "fig-leaf", left: "39%", size: 13, duration: "20s", delay: "-4s", sway: "-16px", rot: "22deg" },
  { id: 5, kind: "bronze-mote", left: "52%", size: 7, duration: "13s", delay: "-8s", sway: "14px", rot: "-18deg" },
  { id: 6, kind: "plum-petal", left: "64%", size: 13, duration: "19s", delay: "-12s", sway: "-18px", rot: "26deg" },
  { id: 7, kind: "fig-leaf", left: "76%", size: 14, duration: "18s", delay: "-3s", sway: "16px", rot: "-22deg" },
  { id: 8, kind: "bronze-mote", left: "87%", size: 8, duration: "15s", delay: "-9s", sway: "-14px", rot: "18deg" },
  { id: 9, kind: "plum-petal", left: "93%", size: 11, duration: "17s", delay: "-5s", sway: "14px", rot: "-20deg" },
];

export function FallingFigMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 5) : PARTICLES;

  return (
    <div className="fhs-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="fhs-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--fhs-sway": p.sway,
              "--fhs-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "fig-leaf" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M19 4 C10 5 5 11 5 20 C14 19 19 13 19 4 Z"
                fill="#7D8E66"
                fillOpacity="0.68"
                stroke="#5A6946"
                strokeWidth="0.8"
              />
              <path d="M6 19 L17 6" stroke="#FBF8F2" strokeOpacity="0.45" strokeWidth="0.8" />
            </svg>
          ) : p.kind === "plum-petal" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 3 C17 8 17 16 12 21 C7 16 7 8 12 3 Z"
                fill="#723454"
                fillOpacity="0.6"
                stroke="#C49B58"
                strokeWidth="0.7"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.4" fill="#D5AA64" fillOpacity="0.82" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
