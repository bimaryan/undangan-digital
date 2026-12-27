"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Aged-Bronze Fig Leaf & Crescent Homecoming Crest */
export function FigLeafCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 184 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="19" x2="64" y2="19" stroke="#B08648" strokeOpacity="0.68" strokeWidth="1.15" />
      <line x1="120" y1="19" x2="172" y2="19" stroke="#B08648" strokeOpacity="0.68" strokeWidth="1.15" />
      {/* Mini Fig Fruit & Leaves */}
      <path
        d="M92 6 C96 13 100 18 98 24 C96 28 88 28 86 24 C84 18 88 13 92 6 Z"
        fill="#6A314F"
        fillOpacity="0.2"
        stroke="#5A2843"
        strokeWidth="1.3"
      />
      <path d="M92 26 C84 22 78 16 74 10" stroke="#9C7840" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M92 26 C100 22 106 16 110 10" stroke="#9C7840" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="56" cy="19" r="2.2" fill="#B46042" />
      <circle cx="128" cy="19" r="2.2" fill="#B46042" />
      <circle cx="42" cy="19" r="1.5" fill="#5A2843" />
      <circle cx="142" cy="19" r="1.5" fill="#5A2843" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with "Alhamdulillah", Fig Botanicals & Geometric Stars */
export function VellumAlhamdulillahFigBandSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 420 68"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Fig Sprig */}
      <g opacity="0.9">
        <path d="M22 46 Q50 34 80 22" stroke="#8C6B38" strokeWidth="1.35" strokeLinecap="round" />
        <ellipse cx="38" cy="34" rx="6.5" ry="4.2" transform="rotate(-24 38 34)" fill="#7E8E68" />
        <path
          d="M54 32 C58 36 59 42 54 46 C49 42 50 36 54 32 Z"
          fill="#69304E"
          fillOpacity="0.82"
        />
        <ellipse cx="68" cy="24" rx="5.6" ry="3.6" transform="rotate(-18 68 24)" fill="#8B9B74" />
      </g>

      {/* Aged-Bronze 8-Point Stars Flanking Calligraphy */}
      <g stroke="#9C7840" strokeWidth="1.1" fill="none">
        <rect x="94" y="28" width="12" height="12" />
        <rect x="94" y="28" width="12" height="12" transform="rotate(45 100 34)" />
        <rect x="314" y="28" width="12" height="12" />
        <rect x="314" y="28" width="12" height="12" transform="rotate(45 320 34)" />
      </g>

      {/* Right Fig Sprig */}
      <g opacity="0.9">
        <path d="M398 46 Q370 34 340 22" stroke="#8C6B38" strokeWidth="1.35" strokeLinecap="round" />
        <ellipse cx="382" cy="34" rx="6.5" ry="4.2" transform="rotate(24 382 34)" fill="#7E8E68" />
        <path
          d="M366 32 C370 36 371 42 366 46 C361 42 362 36 366 32 Z"
          fill="#69304E"
          fillOpacity="0.82"
        />
        <ellipse cx="352" cy="24" rx="5.6" ry="3.6" transform="rotate(18 352 24)" fill="#8B9B74" />
      </g>

      {/* Center Arabic Calligraphy & Latin Subtitle (Generous Padding — Zero Clipping) */}
      <text
        x="210"
        y="32"
        textAnchor="middle"
        fill="#4E223A"
        fontFamily="Amiri, Georgia, serif"
        fontSize="22"
        fontWeight="700"
      >
        الْحَمْدُ لِلَّهِ
      </text>
      <text
        x="210"
        y="53"
        textAnchor="middle"
        fill="#A85639"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="2.8"
      >
        ALHAMDULILLAH
      </text>
    </svg>
  );
}

/** Miniature Terracotta Archway & Bronze Star Divider */
export function FigArchDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="14" x2="84" y2="14" stroke="#B08648" strokeOpacity="0.65" strokeWidth="1" />
      <line x1="136" y1="14" x2="208" y2="14" stroke="#B08648" strokeOpacity="0.65" strokeWidth="1" />
      <path d="M100 20 V13 Q110 4 120 13 V20" stroke="#B46042" strokeWidth="1.4" fill="#5A2843" fillOpacity="0.14" />
      <circle cx="110" cy="14" r="2.4" fill="#5A2843" />
      <circle cx="92" cy="14" r="1.9" fill="#B08648" />
      <circle cx="128" cy="14" r="1.9" fill="#B08648" />
    </svg>
  );
}

/** Bespoke Fig & Hearth Date Icon */
export function FigDateIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#FBF8F2" stroke="#B46042" strokeWidth="1.45" />
      <path d="M4 15 H32" stroke="#5A2843" strokeOpacity="0.4" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#5A2843" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="23" r="3.6" fill="#B46042" />
    </svg>
  );
}

/** Bespoke Fig & Hearth Time Icon (Courtyard Lantern Clock) */
export function FigTimeIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="7" r="2.1" stroke="#5A2843" strokeWidth="1.4" />
      <circle cx="18" cy="20" r="11" fill="#FBF8F2" stroke="#B08648" strokeWidth="1.55" />
      <circle cx="18" cy="20" r="7.5" stroke="#B46042" strokeOpacity="0.42" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 20 V14.5 M18 20 L22.5 22.5" stroke="#5A2843" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="18" cy="20" r="1.8" fill="#B46042" />
    </svg>
  );
}

/** Bespoke Fig & Hearth Location Icon (Brick Courtyard Archway) */
export function FigLocationIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="6" y="7" width="24" height="23" rx="3" fill="#FBF8F2" stroke="#B46042" strokeWidth="1.45" />
      <path d="M12 30 V19 A6 6 0 0 1 24 19 V30" fill="#5A2843" fillOpacity="0.14" stroke="#5A2843" strokeWidth="1.4" />
      <circle cx="18" cy="12" r="1.6" fill="#B08648" />
    </svg>
  );
}
