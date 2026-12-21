"use client";

import React from "react";

type OliveParticle = {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  kind: "olive-leaf" | "lantern-glow" | "islamic-star";
};

const PARTICLES: OliveParticle[] = [
  { id: 1, left: "6%", size: 13, duration: "17s", delay: "0s", drift: "24px", opacity: 0.65, kind: "olive-leaf" },
  { id: 2, left: "16%", size: 7, duration: "14s", delay: "-5s", drift: "-14px", opacity: 0.62, kind: "lantern-glow" },
  { id: 3, left: "27%", size: 10, duration: "19s", delay: "-9s", drift: "18px", opacity: 0.56, kind: "islamic-star" },
  { id: 4, left: "39%", size: 14, duration: "18s", delay: "-3s", drift: "-20px", opacity: 0.64, kind: "olive-leaf" },
  { id: 5, left: "51%", size: 6, duration: "13s", delay: "-7s", drift: "16px", opacity: 0.58, kind: "lantern-glow" },
  { id: 6, left: "63%", size: 11, duration: "20s", delay: "-11s", drift: "-22px", opacity: 0.54, kind: "islamic-star" },
  { id: 7, left: "74%", size: 13, duration: "16s", delay: "-4s", drift: "18px", opacity: 0.66, kind: "olive-leaf" },
  { id: 8, left: "85%", size: 7, duration: "15s", delay: "-8s", drift: "-16px", opacity: 0.6, kind: "lantern-glow" },
  { id: 9, left: "93%", size: 12, duration: "19s", delay: "-13s", drift: "20px", opacity: 0.58, kind: "olive-leaf" },
];

export function FallingOliveLantern() {
  return (
    <div className="ogl-ambient-layer" aria-hidden="true">
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className={`ogl-particle is-${p.kind}`}
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--ogl-drift": p.drift,
            } as React.CSSProperties
          }
        >
          {p.kind === "olive-leaf" ? (
            <svg viewBox="0 0 22 22" fill="none" width="100%" height="100%">
              <path
                d="M18 3.5C11.5 4.5 6 9 4 18C12.5 16.5 17 11 18 3.5Z"
                fill="#7D8F6C"
                fillOpacity="0.72"
                stroke="#B69049"
                strokeWidth="0.65"
              />
              <path d="M5 17L16.5 5.5" stroke="#EFE6D2" strokeWidth="0.6" strokeOpacity="0.72" />
            </svg>
          ) : p.kind === "islamic-star" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <rect
                x="4.5"
                y="4.5"
                width="11"
                height="11"
                stroke="#CFA75A"
                strokeWidth="0.9"
                fill="rgba(226, 196, 128, 0.25)"
              />
              <rect
                x="4.5"
                y="4.5"
                width="11"
                height="11"
                transform="rotate(45 10 10)"
                stroke="#CFA75A"
                strokeWidth="0.9"
                fill="rgba(226, 196, 128, 0.25)"
              />
              <circle cx="10" cy="10" r="1.4" fill="#F8E7BC" />
            </svg>
          ) : (
            <svg viewBox="0 0 14 14" fill="none" width="100%" height="100%">
              <circle cx="7" cy="7" r="5" fill="#F3D68C" fillOpacity="0.45" />
              <circle cx="7" cy="7" r="2.2" fill="#FFF7DF" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
