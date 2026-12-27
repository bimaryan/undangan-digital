"use client";

import React from "react";

type ParticleSpec = {
  id: number;
  kind: "amber-spark" | "brass-star" | "eucalyptus-leaf";
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
};

const PARTICLES: ParticleSpec[] = [
  { id: 1, kind: "eucalyptus-leaf", left: "7%", size: 14, duration: "18s", delay: "-2s", sway: "20px", rot: "28deg" },
  { id: 2, kind: "brass-star", left: "16%", size: 10, duration: "14s", delay: "-6s", sway: "-14px", rot: "24deg" },
  { id: 3, kind: "amber-spark", left: "26%", size: 7, duration: "13s", delay: "-9s", sway: "16px", rot: "14deg" },
  { id: 4, kind: "eucalyptus-leaf", left: "38%", size: 13, duration: "20s", delay: "-4s", sway: "-18px", rot: "-26deg" },
  { id: 5, kind: "brass-star", left: "51%", size: 9, duration: "15s", delay: "-11s", sway: "14px", rot: "30deg" },
  { id: 6, kind: "amber-spark", left: "63%", size: 8, duration: "12s", delay: "-7s", sway: "-16px", rot: "-18deg" },
  { id: 7, kind: "eucalyptus-leaf", left: "75%", size: 15, duration: "19s", delay: "-3s", sway: "18px", rot: "22deg" },
  { id: 8, kind: "brass-star", left: "86%", size: 10, duration: "16s", delay: "-10s", sway: "-14px", rot: "-24deg" },
  { id: 9, kind: "amber-spark", left: "93%", size: 7, duration: "14s", delay: "-5s", sway: "12px", rot: "18deg" },
  { id: 10, kind: "eucalyptus-leaf", left: "21%", size: 12, duration: "21s", delay: "-14s", sway: "15px", rot: "-20deg" },
];

export function FallingSovereignMotes({ density = "normal" }: { density?: "normal" | "calm" }) {
  const list = density === "calm" ? PARTICLES.slice(0, 5) : PARTICLES;

  return (
    <div className="svs-particles" aria-hidden="true">
      {list.map((p) => (
        <span
          key={p.id}
          className="svs-particle"
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--svs-sway": p.sway,
              "--svs-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "eucalyptus-leaf" ? (
            <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
              <ellipse
                cx="12"
                cy="12"
                rx="6.2"
                ry="8.8"
                transform="rotate(-24 12 12)"
                fill="#7D9889"
                fillOpacity="0.7"
                stroke="#4D6357"
                strokeWidth="0.8"
              />
              <path d="M8 18 L16 6" stroke="#D9E4DD" strokeOpacity="0.45" strokeWidth="0.8" />
            </svg>
          ) : p.kind === "brass-star" ? (
            <svg viewBox="0 0 20 20" width="100%" height="100%" fill="none">
              <path
                d="M10 1.5 L12.3 7.7 L18.5 10 L12.3 12.3 L10 18.5 L7.7 12.3 L1.5 10 L7.7 7.7 Z"
                fill="#E0BF74"
                fillOpacity="0.82"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="100%" height="100%" fill="none">
              <circle cx="8" cy="8" r="3.6" fill="#F0B95D" fillOpacity="0.78" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
