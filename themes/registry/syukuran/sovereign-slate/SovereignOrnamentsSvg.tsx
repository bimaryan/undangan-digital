"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Architectural Brushed-Brass Archway & Crescent Crest */
export function SovereignArchCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 184 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="20" x2="64" y2="20" stroke="#C8A252" strokeOpacity="0.65" strokeWidth="1.15" />
      <line x1="120" y1="20" x2="172" y2="20" stroke="#C8A252" strokeOpacity="0.65" strokeWidth="1.15" />
      {/* Mini Architectural Arch Silhouette */}
      <path
        d="M82 28 V17 A10 10 0 0 1 102 17 V28"
        stroke="#E0BF74"
        strokeWidth="1.45"
        fill="#C8A252"
        fillOpacity="0.12"
      />
      <path d="M86 28 V19 A6 6 0 0 1 98 19 V28" stroke="#C8A252" strokeOpacity="0.72" strokeWidth="1" />
      <path
        d="M93.5 11.5 A3.2 3.2 0 1 0 93.5 17.5 A2.5 2.5 0 1 1 93.5 11.5 Z"
        fill="#F3DFAB"
      />
      {/* Flanking Muted Eucalyptus Accents */}
      <circle cx="56" cy="20" r="2.2" fill="#7D9889" />
      <circle cx="128" cy="20" r="2.2" fill="#7D9889" />
      <circle cx="42" cy="20" r="1.4" fill="#C8A252" />
      <circle cx="142" cy="20" r="1.4" fill="#C8A252" />
    </svg>
  );
}

/** Translucent Warm-Ivory Vellum Horizontal Belly Band with Gold Calligraphy & Geometric Medallions */
export function VellumAlhamdulillahBrassBandSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 420 68"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle Geometric Star Lattice Behind Calligraphy */}
      <g stroke="#C8A252" strokeOpacity="0.32" fill="none">
        <line x1="22" y1="34" x2="88" y2="34" strokeWidth="0.9" />
        <line x1="332" y1="34" x2="398" y2="34" strokeWidth="0.9" />
      </g>

      {/* Left Muted Eucalyptus Sprig */}
      <g opacity="0.86">
        <path d="M18 46 Q46 34 74 22" stroke="#5E7769" strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="32" cy="35" rx="6.2" ry="4.4" transform="rotate(-24 32 35)" fill="#789283" />
        <ellipse cx="47" cy="40" rx="5.8" ry="4.0" transform="rotate(18 47 40)" fill="#5F796A" />
        <ellipse cx="59" cy="24" rx="5.2" ry="3.6" transform="rotate(-20 59 24)" fill="#89A393" />
      </g>

      {/* Antique-Gold 8-Point Geometric Medallions Flanking Calligraphy */}
      <g stroke="#B8903D" strokeWidth="1.15" fill="none">
        <rect x="92" y="28" width="12" height="12" />
        <rect x="92" y="28" width="12" height="12" transform="rotate(45 98 34)" />
        <rect x="316" y="28" width="12" height="12" />
        <rect x="316" y="28" width="12" height="12" transform="rotate(45 322 34)" />
      </g>

      {/* Right Muted Eucalyptus Sprig */}
      <g opacity="0.86">
        <path d="M402 46 Q374 34 346 22" stroke="#5E7769" strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="388" cy="35" rx="6.2" ry="4.4" transform="rotate(24 388 35)" fill="#789283" />
        <ellipse cx="373" cy="40" rx="5.8" ry="4.0" transform="rotate(-18 373 40)" fill="#5F796A" />
        <ellipse cx="361" cy="24" rx="5.2" ry="3.6" transform="rotate(20 361 24)" fill="#89A393" />
      </g>

      {/* Center Arabic Calligraphy & Latin Subtitle (Generous Padding — Zero Clipping) */}
      <text
        x="210"
        y="32"
        textAnchor="middle"
        fill="#1B1F25"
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
        fill="#9B772C"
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

/** Miniature Architect Drafting Compass & Geometric Diamond Divider */
export function SovereignCompassDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="14" x2="86" y2="14" stroke="#C8A252" strokeOpacity="0.62" strokeWidth="1" />
      <line x1="134" y1="14" x2="208" y2="14" stroke="#C8A252" strokeOpacity="0.62" strokeWidth="1" />
      <path d="M110 5 L117 21 M110 5 L103 21" stroke="#C8A252" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M104.5 15 Q110 18 115.5 15" stroke="#E0BF74" strokeWidth="1.1" />
      <circle cx="110" cy="5.5" r="2.2" fill="#C8A252" />
      <circle cx="92" cy="14" r="1.9" fill="#7D9889" />
      <circle cx="128" cy="14" r="1.9" fill="#7D9889" />
    </svg>
  );
}

/** Bespoke Sovereign Slate Date Icon (Brushed Brass Architectural Calendar) */
export function SovereignDateIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="28" height="24" rx="5" fill="#FAF6EE" stroke="#C8A252" strokeWidth="1.5" />
      <path d="M4 15 H32" stroke="#1E2228" strokeOpacity="0.45" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#1E2228" strokeWidth="2" strokeLinecap="round" />
      <rect x="14.5" y="19.5" width="7" height="7" transform="rotate(45 18 23)" fill="#C8A252" />
    </svg>
  );
}

/** Bespoke Sovereign Slate Time Icon (Twilight Brass Lantern Clock) */
export function SovereignTimeIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="7" r="2.1" stroke="#1E2228" strokeWidth="1.4" />
      <circle cx="18" cy="20" r="11" fill="#FAF6EE" stroke="#C8A252" strokeWidth="1.6" />
      <circle cx="18" cy="20" r="7.5" stroke="#1E2228" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 20 V14.5 M18 20 L22.5 22.5" stroke="#1E2228" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="18" cy="20" r="1.8" fill="#C8A252" />
    </svg>
  );
}

/** Bespoke Sovereign Slate Location Icon (Arched Atelier Entrance) */
export function SovereignLocationIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="6" y="10" width="24" height="20" rx="2" fill="#FAF6EE" stroke="#1E2228" strokeWidth="1.4" />
      <path d="M4 10 L18 5 L32 10" stroke="#C8A252" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M13 30 V20 A5 5 0 0 1 23 20 V30" fill="#C8A252" fillOpacity="0.24" stroke="#1E2228" strokeWidth="1.35" />
    </svg>
  );
}
