"use client";

import React from "react";

type Particle = {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  kind: "melati" | "gold-mote" | "leaf";
};

const PARTICLES: Particle[] = [
  { id: 1, left: "5%", size: 12, duration: "16s", delay: "0s", drift: "22px", opacity: 0.72, kind: "melati" },
  { id: 2, left: "13%", size: 7, duration: "13s", delay: "-4s", drift: "-16px", opacity: 0.56, kind: "gold-mote" },
  { id: 3, left: "22%", size: 11, duration: "18s", delay: "-9s", drift: "18px", opacity: 0.54, kind: "leaf" },
  { id: 4, left: "33%", size: 13, duration: "17s", delay: "-3s", drift: "-20px", opacity: 0.7, kind: "melati" },
  { id: 5, left: "44%", size: 6, duration: "12s", delay: "-7s", drift: "14px", opacity: 0.52, kind: "gold-mote" },
  { id: 6, left: "56%", size: 11, duration: "19s", delay: "-11s", drift: "-22px", opacity: 0.68, kind: "melati" },
  { id: 7, left: "67%", size: 10, duration: "15s", delay: "-5s", drift: "16px", opacity: 0.5, kind: "leaf" },
  { id: 8, left: "77%", size: 7, duration: "14s", delay: "-8s", drift: "-14px", opacity: 0.58, kind: "gold-mote" },
  { id: 9, left: "86%", size: 12, duration: "17s", delay: "-2s", drift: "20px", opacity: 0.72, kind: "melati" },
  { id: 10, left: "94%", size: 10, duration: "20s", delay: "-13s", drift: "-18px", opacity: 0.48, kind: "leaf" },
];

export function FallingNusantaraRoyal() {
  return (
    <div className="nrh-ambient-layer" aria-hidden="true">
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className={`nrh-particle is-${p.kind}`}
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--nrh-drift": p.drift,
            } as React.CSSProperties
          }
        >
          {p.kind === "melati" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <g fill="#FDFBF5" stroke="#D5C8AE" strokeWidth="0.6">
                <ellipse cx="12" cy="6.2" rx="2.7" ry="4.6" />
                <ellipse cx="17.5" cy="10.2" rx="2.7" ry="4.6" transform="rotate(72 17.5 10.2)" />
                <ellipse cx="15.4" cy="16.7" rx="2.7" ry="4.6" transform="rotate(144 15.4 16.7)" />
                <ellipse cx="8.6" cy="16.7" rx="2.7" ry="4.6" transform="rotate(216 8.6 16.7)" />
                <ellipse cx="6.5" cy="10.2" rx="2.7" ry="4.6" transform="rotate(288 6.5 10.2)" />
              </g>
              <circle cx="12" cy="12" r="2.1" fill="#D5B163" />
            </svg>
          ) : p.kind === "leaf" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <path
                d="M16 3C10 4 5 8.5 3.5 16.5C11.5 15 15.5 10 16 3Z"
                fill="#2E6B5D"
                fillOpacity="0.65"
                stroke="#C5A052"
                strokeWidth="0.6"
              />
              <path d="M4.5 15.5L14.5 5" stroke="#E5CE95" strokeWidth="0.6" strokeOpacity="0.7" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" fill="none" width="100%" height="100%">
              <path
                d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
                fill="#DFC078"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
