"use client";

import React from "react";

type SkyParticle = {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  kind: "compass-star" | "cloud-wisp" | "brass-dot";
};

const PARTICLES: SkyParticle[] = [
  { id: 1, left: "6%", size: 11, duration: "16s", delay: "0s", drift: "26px", opacity: 0.65, kind: "compass-star" },
  { id: 2, left: "16%", size: 18, duration: "22s", delay: "-6s", drift: "34px", opacity: 0.42, kind: "cloud-wisp" },
  { id: 3, left: "28%", size: 6, duration: "13s", delay: "-4s", drift: "-14px", opacity: 0.54, kind: "brass-dot" },
  { id: 4, left: "39%", size: 10, duration: "18s", delay: "-9s", drift: "22px", opacity: 0.6, kind: "compass-star" },
  { id: 5, left: "51%", size: 20, duration: "24s", delay: "-11s", drift: "-28px", opacity: 0.38, kind: "cloud-wisp" },
  { id: 6, left: "63%", size: 7, duration: "14s", delay: "-3s", drift: "18px", opacity: 0.56, kind: "brass-dot" },
  { id: 7, left: "74%", size: 12, duration: "17s", delay: "-8s", drift: "-20px", opacity: 0.62, kind: "compass-star" },
  { id: 8, left: "84%", size: 17, duration: "21s", delay: "-5s", drift: "26px", opacity: 0.4, kind: "cloud-wisp" },
  { id: 9, left: "93%", size: 6, duration: "15s", delay: "-12s", drift: "-16px", opacity: 0.52, kind: "brass-dot" },
];

export function FallingSkywardBrass() {
  return (
    <div className="swb-ambient-layer" aria-hidden="true">
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className={`swb-particle is-${p.kind}`}
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--swb-drift": p.drift,
            } as React.CSSProperties
          }
        >
          {p.kind === "compass-star" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M10 1L11.9 8.1L19 10L11.9 11.9L10 19L8.1 11.9L1 10L8.1 8.1L10 1Z"
                fill="#D4B066"
                stroke="#8F6B2E"
                strokeWidth="0.6"
              />
              <circle cx="10" cy="10" r="1.5" fill="#FBF7EF" />
            </svg>
          ) : p.kind === "cloud-wisp" ? (
            <svg viewBox="0 0 28 16" fill="none" width="100%" height="100%">
              <path
                d="M6 13H22C24.2 13 26 11.3 26 9.3C26 7.5 24.6 6 22.8 5.7C22.2 3.1 19.8 1.2 17 1.2C14.6 1.2 12.6 2.5 11.6 4.5C11 4.2 10.3 4 9.5 4C7.2 4 5.3 5.8 5.2 8.1C3.4 8.5 2 10 2 11.8C2 12.5 3.8 13 6 13Z"
                fill="#F8F5EE"
                fillOpacity="0.82"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" fill="none" width="100%" height="100%">
              <circle cx="6" cy="6" r="4.2" stroke="#CFA759" strokeWidth="1.2" fill="rgba(218,184,114,0.35)" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
