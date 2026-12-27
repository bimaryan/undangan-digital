"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "amber-spark" | "silver-star" | "dust-mote";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "amber-spark", left: "8%", size: 8, duration: "16s", delay: "-2s", sway: "16px", rot: "20deg" },
  { id: 2, kind: "silver-star", left: "18%", size: 11, duration: "19s", delay: "-6s", sway: "-14px", rot: "-24deg" },
  { id: 3, kind: "dust-mote", left: "30%", size: 7, duration: "14s", delay: "-9s", sway: "12px", rot: "18deg" },
  { id: 4, kind: "amber-spark", left: "44%", size: 9, duration: "18s", delay: "-4s", sway: "-16px", rot: "28deg" },
  { id: 5, kind: "silver-star", left: "58%", size: 10, duration: "20s", delay: "-11s", sway: "14px", rot: "-18deg" },
  { id: 6, kind: "dust-mote", left: "71%", size: 7, duration: "15s", delay: "-7s", sway: "-12px", rot: "22deg" },
  { id: 7, kind: "amber-spark", left: "84%", size: 8, duration: "17s", delay: "-3s", sway: "16px", rot: "-26deg" },
  { id: 8, kind: "silver-star", left: "92%", size: 10, duration: "19s", delay: "-8s", sway: "-14px", rot: "20deg" },
];

export function FallingAcousticMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 4) : PARTICLES;

  return (
    <div className="acs-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="acs-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--acs-sway": p.sway,
              "--acs-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "silver-star" ? (
            <svg viewBox="0 0 18 18" width="100%" height="100%" fill="none">
              <path
                d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z"
                fill="#CFD6E0"
                fillOpacity="0.64"
              />
            </svg>
          ) : p.kind === "amber-spark" ? (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.6" fill="#E8A955" fillOpacity="0.78" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="2.6" fill="#B8C0CC" fillOpacity="0.5" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
