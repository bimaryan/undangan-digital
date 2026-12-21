"use client";

import React from "react";

type OttomanParticle = {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  kind: "tulip-petal" | "iznik-star" | "gold-mote";
};

const PARTICLES: OttomanParticle[] = [
  { id: 1, left: "7%", size: 13, duration: "17s", delay: "0s", drift: "22px", opacity: 0.62, kind: "tulip-petal" },
  { id: 2, left: "17%", size: 10, duration: "19s", delay: "-6s", drift: "-18px", opacity: 0.56, kind: "iznik-star" },
  { id: 3, left: "28%", size: 7, duration: "14s", delay: "-9s", drift: "15px", opacity: 0.62, kind: "gold-mote" },
  { id: 4, left: "40%", size: 14, duration: "18s", delay: "-3s", drift: "-20px", opacity: 0.6, kind: "tulip-petal" },
  { id: 5, left: "52%", size: 11, duration: "20s", delay: "-11s", drift: "18px", opacity: 0.54, kind: "iznik-star" },
  { id: 6, left: "64%", size: 6, duration: "13s", delay: "-7s", drift: "-14px", opacity: 0.6, kind: "gold-mote" },
  { id: 7, left: "75%", size: 13, duration: "16s", delay: "-4s", drift: "20px", opacity: 0.62, kind: "tulip-petal" },
  { id: 8, left: "86%", size: 10, duration: "19s", delay: "-8s", drift: "-16px", opacity: 0.56, kind: "iznik-star" },
  { id: 9, left: "93%", size: 7, duration: "15s", delay: "-13s", drift: "16px", opacity: 0.58, kind: "gold-mote" },
];

export function FallingOttomanTulips() {
  return (
    <div className="otc-ambient-layer" aria-hidden="true">
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className={`otc-particle is-${p.kind}`}
          style={
            {
              left: p.left,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDuration: p.duration,
              animationDelay: p.delay,
              "--otc-drift": p.drift,
            } as React.CSSProperties
          }
        >
          {p.kind === "tulip-petal" ? (
            <svg viewBox="0 0 22 22" fill="none" width="100%" height="100%">
              <path
                d="M11 2.5C15.5 6 17.5 11.5 14 17.5C12.5 19.2 9.5 19.2 8 17.5C4.5 11.5 6.5 6 11 2.5Z"
                fill="#D6624D"
                fillOpacity="0.72"
                stroke="#F0B19E"
                strokeWidth="0.65"
              />
              <path d="M11 4.5V16.8" stroke="#F8DDD4" strokeWidth="0.55" strokeOpacity="0.65" />
            </svg>
          ) : p.kind === "iznik-star" ? (
            <svg viewBox="0 0 20 20" fill="none" width="100%" height="100%">
              <rect
                x="4.5"
                y="4.5"
                width="11"
                height="11"
                stroke="#4B8EA3"
                strokeWidth="0.95"
                fill="rgba(75, 142, 163, 0.24)"
              />
              <rect
                x="4.5"
                y="4.5"
                width="11"
                height="11"
                transform="rotate(45 10 10)"
                stroke="#C89E44"
                strokeWidth="0.85"
                fill="rgba(224, 190, 114, 0.2)"
              />
              <circle cx="10" cy="10" r="1.5" fill="#D25B47" />
            </svg>
          ) : (
            <svg viewBox="0 0 14 14" fill="none" width="100%" height="100%">
              <circle cx="7" cy="7" r="5" fill="#EAC878" fillOpacity="0.45" />
              <circle cx="7" cy="7" r="2.2" fill="#FFF7DF" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
