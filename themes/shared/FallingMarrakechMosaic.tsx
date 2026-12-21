"use client";

import React from "react";

type MarrakechParticle = {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  rot: string;
  opacity: number;
  kind: "zellige-teal" | "zellige-tangerine" | "saffron-mote";
};

const PARTICLES: MarrakechParticle[] = [
  { id: 1, left: "6%", size: 12, duration: "17s", delay: "0s", sway: "22px", rot: "20deg", opacity: 0.62, kind: "zellige-teal" },
  { id: 2, left: "16%", size: 11, duration: "19s", delay: "-6s", sway: "-18px", rot: "-18deg", opacity: 0.6, kind: "zellige-tangerine" },
  { id: 3, left: "27%", size: 7, duration: "14s", delay: "-9s", sway: "15px", rot: "14deg", opacity: 0.64, kind: "saffron-mote" },
  { id: 4, left: "39%", size: 12, duration: "18s", delay: "-3s", sway: "-20px", rot: "-22deg", opacity: 0.58, kind: "zellige-teal" },
  { id: 5, left: "51%", size: 10, duration: "20s", delay: "-11s", sway: "18px", rot: "16deg", opacity: 0.58, kind: "zellige-tangerine" },
  { id: 6, left: "63%", size: 6, duration: "13s", delay: "-7s", sway: "-14px", rot: "-12deg", opacity: 0.62, kind: "saffron-mote" },
  { id: 7, left: "74%", size: 12, duration: "16s", delay: "-4s", sway: "20px", rot: "18deg", opacity: 0.62, kind: "zellige-teal" },
  { id: 8, left: "85%", size: 10, duration: "19s", delay: "-8s", sway: "-16px", rot: "-20deg", opacity: 0.58, kind: "zellige-tangerine" },
  { id: 9, left: "93%", size: 7, duration: "15s", delay: "-13s", sway: "16px", rot: "14deg", opacity: 0.6, kind: "saffron-mote" },
];

export function FallingMarrakechMosaic({ density = "normal" }: { density?: "normal" | "calm" }) {
  const activeList = density === "calm" ? PARTICLES.filter((_, i) => i % 2 === 0) : PARTICLES;

  return (
    <div className="mrm-particles" aria-hidden="true">
      {activeList.map((p) => (
        <span
          key={p.id}
          className={`mrm-particle is-${p.kind}`}
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              opacity: density === "calm" ? p.opacity * 0.72 : p.opacity,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--mrm-sway": p.sway,
              "--mrm-rot": p.rot,
            } as React.CSSProperties
          }
        >
          {p.kind === "zellige-teal" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <rect
                x="4.5"
                y="4.5"
                width="11"
                height="11"
                stroke="#188C9A"
                strokeWidth="0.95"
                fill="rgba(24, 140, 154, 0.26)"
              />
              <rect
                x="4.5"
                y="4.5"
                width="11"
                height="11"
                transform="rotate(45 10 10)"
                stroke="#D9A73E"
                strokeWidth="0.85"
                fill="rgba(232, 194, 98, 0.22)"
              />
              <circle cx="10" cy="10" r="1.6" fill="#E07538" />
            </svg>
          ) : p.kind === "zellige-tangerine" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <rect
                x="4.5"
                y="4.5"
                width="11"
                height="11"
                stroke="#DF7A3B"
                strokeWidth="0.95"
                fill="rgba(223, 122, 59, 0.24)"
              />
              <rect
                x="4.5"
                y="4.5"
                width="11"
                height="11"
                transform="rotate(45 10 10)"
                stroke="#589C7A"
                strokeWidth="0.85"
                fill="rgba(88, 156, 122, 0.2)"
              />
              <circle cx="10" cy="10" r="1.5" fill="#F2C85B" />
            </svg>
          ) : (
            <svg viewBox="0 0 14 14" fill="none" width="100%" height="100%">
              <circle cx="7" cy="7" r="5" fill="#F3C962" fillOpacity="0.48" />
              <circle cx="7" cy="7" r="2.2" fill="#FFF8E2" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
