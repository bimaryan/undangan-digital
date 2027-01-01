"use client";

import React from "react";

type PetalSpec = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  kind: "cornflower" | "buttercup" | "chamomile";
};

const PETALS: PetalSpec[] = [
  { id: 1, left: 6, size: 13, duration: 15, delay: 0, drift: 26, kind: "cornflower" },
  { id: 2, left: 16, size: 11, duration: 18, delay: 2.6, drift: -22, kind: "buttercup" },
  { id: 3, left: 28, size: 12, duration: 16.5, delay: 5.2, drift: 20, kind: "chamomile" },
  { id: 4, left: 41, size: 14, duration: 19, delay: 1.4, drift: -28, kind: "cornflower" },
  { id: 5, left: 56, size: 10, duration: 15.5, delay: 6.4, drift: 24, kind: "buttercup" },
  { id: 6, left: 69, size: 13, duration: 17.5, delay: 3.3, drift: -20, kind: "cornflower" },
  { id: 7, left: 81, size: 11, duration: 16, delay: 7.5, drift: 18, kind: "chamomile" },
  { id: 8, left: 92, size: 12, duration: 18.5, delay: 4.1, drift: -24, kind: "buttercup" },
];

export function FallingCornflowerPetals({ contained = false }: { contained?: boolean }) {
  return (
    <div
      className={contained ? "cc-petals-layer is-contained" : "cc-petals-layer"}
      aria-hidden="true"
    >
      {PETALS.map((p) => (
        <span
          key={p.id}
          className={`cc-petal-drop cc-petal-${p.kind}`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              "--cc-drift": `${p.drift}px`,
            } as React.CSSProperties
          }
        >
          {p.kind === "chamomile" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <g fill="#FFFDF8" stroke="#DCE5EF" strokeWidth="0.6">
                <ellipse cx="12" cy="5.5" rx="2.2" ry="4.5" />
                <ellipse cx="12" cy="18.5" rx="2.2" ry="4.5" />
                <ellipse cx="5.5" cy="12" rx="4.5" ry="2.2" />
                <ellipse cx="18.5" cy="12" rx="4.5" ry="2.2" />
              </g>
              <circle cx="12" cy="12" r="3.4" fill="#E8C252" />
            </svg>
          ) : p.kind === "buttercup" ? (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <path
                d="M12 2.5C16.8 5.2 19.5 11.2 16.2 17.6C13.8 21.8 9.2 21.6 7.4 17.5C4.5 11.5 7.4 5.4 12 2.5Z"
                fill="#F4DC8B"
                stroke="#D9B65B"
                strokeWidth="0.7"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
              <path
                d="M12 2L14.8 7.5L20 6L16.5 11.5L21 15.5L15 16L12 22L9 16L3 15.5L7.5 11.5L4 6L9.2 7.5L12 2Z"
                fill="#769BC4"
                fillOpacity="0.88"
                stroke="#4F74A1"
                strokeWidth="0.6"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
