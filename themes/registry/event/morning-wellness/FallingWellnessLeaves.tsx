"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "eucalyptus-leaf" | "sun-mote" | "oat-petal";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "eucalyptus-leaf", left: "8%", size: 13, duration: "18s", delay: "-2s", sway: "15px", rot: "22deg" },
  { id: 2, kind: "sun-mote", left: "19%", size: 8, duration: "16s", delay: "-6s", sway: "-13px", rot: "-18deg" },
  { id: 3, kind: "oat-petal", left: "32%", size: 11, duration: "20s", delay: "-10s", sway: "14px", rot: "20deg" },
  { id: 4, kind: "sun-mote", left: "47%", size: 8, duration: "17s", delay: "-4s", sway: "-12px", rot: "-16deg" },
  { id: 5, kind: "eucalyptus-leaf", left: "62%", size: 13, duration: "21s", delay: "-12s", sway: "16px", rot: "24deg" },
  { id: 6, kind: "oat-petal", left: "76%", size: 11, duration: "15s", delay: "-7s", sway: "-14px", rot: "-20deg" },
  { id: 7, kind: "sun-mote", left: "87%", size: 9, duration: "19s", delay: "-3s", sway: "13px", rot: "18deg" },
  { id: 8, kind: "eucalyptus-leaf", left: "93%", size: 12, duration: "20s", delay: "-9s", sway: "-12px", rot: "-22deg" },
];

export function FallingWellnessLeaves({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 4) : PARTICLES;

  return (
    <div className="mwl-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="mwl-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--mwl-sway": p.sway,
              "--mwl-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "sun-mote" ? (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.6" fill="#E8CFA0" fillOpacity="0.82" />
            </svg>
          ) : p.kind === "eucalyptus-leaf" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <ellipse
                cx="12"
                cy="12"
                rx="7.5"
                ry="5.5"
                transform="rotate(-24 12 12)"
                fill="#809A88"
                fillOpacity="0.62"
                stroke="#DFC498"
                strokeWidth="0.65"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <path
                d="M12 4 C16.5 8 17 15 12 20 C7 15 7.5 8 12 4 Z"
                fill="#DFC9A6"
                fillOpacity="0.68"
                stroke="#B8955E"
                strokeWidth="0.6"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
