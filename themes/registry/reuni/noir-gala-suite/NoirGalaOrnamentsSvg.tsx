"use client";

import React from "react";

/**
 * Art Deco geometric gold crisscross pattern printed across the translucent
 * Frosted Vellum Belly Band — echoing the reference Gala Schedule & RSVP band.
 */
export function VellumArtDecoBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g stroke="#CFA968" strokeWidth="1.1" opacity="0.86">
        {/* Diagonal stepped Art Deco diamond lattice */}
        <line x1="-10" y1="66" x2="66" y2="0" />
        <line x1="8" y1="66" x2="84" y2="0" />
        <line x1="26" y1="66" x2="102" y2="0" />
        <line x1="-10" y1="0" x2="66" y2="66" />
        <line x1="8" y1="0" x2="84" y2="66" />

        <line x1="178" y1="66" x2="254" y2="0" />
        <line x1="196" y1="66" x2="272" y2="0" />
        <line x1="214" y1="66" x2="290" y2="0" />
        <line x1="178" y1="0" x2="254" y2="66" />
        <line x1="196" y1="0" x2="272" y2="66" />
      </g>
      <line x1="0" y1="6" x2="280" y2="6" stroke="#CFA968" strokeWidth="0.9" opacity="0.58" />
      <line x1="0" y1="60" x2="280" y2="60" stroke="#CFA968" strokeWidth="0.9" opacity="0.58" />
    </svg>
  );
}

/**
 * Refined Art Deco stepped arch & sunburst divider for Noir Gala Suite section headers.
 */
export function ArtDecoDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="6" y1="9" x2="68" y2="9" stroke="#CFA968" strokeWidth="1.05" opacity="0.85" />
      <line x1="112" y1="9" x2="174" y2="9" stroke="#CFA968" strokeWidth="1.05" opacity="0.85" />
      <line x1="24" y1="12" x2="64" y2="12" stroke="#CFA968" strokeWidth="0.7" opacity="0.55" />
      <line x1="116" y1="12" x2="156" y2="12" stroke="#CFA968" strokeWidth="0.7" opacity="0.55" />
      <path
        d="M90 2 L97 9 L90 16 L83 9 Z"
        stroke="#CFA968"
        strokeWidth="1.2"
        fill="rgba(207, 169, 104, 0.22)"
      />
      <circle cx="90" cy="9" r="2" fill="#CFA968" />
    </svg>
  );
}
