"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Geometric Saffron-Amber & Brushed-Silver Star-Crescent Crest */
export function CobaltStarCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 184 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="18" x2="64" y2="18" stroke="#9EA8B8" strokeOpacity="0.72" strokeWidth="1.15" />
      <line x1="120" y1="18" x2="172" y2="18" stroke="#9EA8B8" strokeOpacity="0.72" strokeWidth="1.15" />
      {/* 8-Point Islamic Star & Crescent */}
      <rect x="83" y="9" width="18" height="18" stroke="#D49022" strokeWidth="1.25" />
      <rect x="83" y="9" width="18" height="18" transform="rotate(45 92 18)" stroke="#1D447A" strokeWidth="1.2" />
      <path
        d="M93.5 13.5 A4.5 4.5 0 1 0 93.5 22.5 A3.5 3.5 0 1 1 93.5 13.5 Z"
        fill="#D49022"
      />
      <circle cx="56" cy="18" r="2.2" fill="#D49022" />
      <circle cx="128" cy="18" r="2.2" fill="#D49022" />
      <circle cx="42" cy="18" r="1.5" fill="#1D447A" />
      <circle cx="142" cy="18" r="1.5" fill="#1D447A" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with "Alhamdulillah" & Silver-Saffron Geometric Borders */
export function VellumAlhamdulillahCobaltBandSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 420 68"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Geometric Silver & Saffron Filigree */}
      <g stroke="#8F9AA9" strokeWidth="1.1" fill="none" opacity="0.88">
        <rect x="24" y="22" width="24" height="24" />
        <rect x="24" y="22" width="24" height="24" transform="rotate(45 36 34)" />
        <circle cx="36" cy="34" r="4" stroke="#D49022" />
        <line x1="56" y1="34" x2="88" y2="34" stroke="#C7841E" strokeOpacity="0.65" />
      </g>

      {/* Flanking 8-Point Saffron Stars */}
      <g stroke="#D49022" strokeWidth="1.15" fill="none">
        <rect x="94" y="28" width="12" height="12" />
        <rect x="94" y="28" width="12" height="12" transform="rotate(45 100 34)" />
        <rect x="314" y="28" width="12" height="12" />
        <rect x="314" y="28" width="12" height="12" transform="rotate(45 320 34)" />
      </g>

      {/* Right Geometric Silver & Saffron Filigree */}
      <g stroke="#8F9AA9" strokeWidth="1.1" fill="none" opacity="0.88">
        <line x1="332" y1="34" x2="364" y2="34" stroke="#C7841E" strokeOpacity="0.65" />
        <rect x="372" y="22" width="24" height="24" />
        <rect x="372" y="22" width="24" height="24" transform="rotate(45 384 34)" />
        <circle cx="384" cy="34" r="4" stroke="#D49022" />
      </g>

      {/* Center Arabic Calligraphy & Latin Subtitle (Generous Padding — Zero Clipping) */}
      <text
        x="210"
        y="32"
        textAnchor="middle"
        fill="#163563"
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
        fill="#C4821D"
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

/** Miniature Islamic Arch & Saffron Diamond Divider */
export function CobaltArchDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="14" x2="84" y2="14" stroke="#9EA8B8" strokeOpacity="0.72" strokeWidth="1" />
      <line x1="136" y1="14" x2="208" y2="14" stroke="#9EA8B8" strokeOpacity="0.72" strokeWidth="1" />
      <path d="M100 20 V13 Q110 4 120 13 V20" stroke="#1D447A" strokeWidth="1.35" fill="#F0B84A" fillOpacity="0.2" />
      <circle cx="110" cy="14" r="2.4" fill="#D49022" />
      <circle cx="92" cy="14" r="1.8" fill="#1D447A" />
      <circle cx="128" cy="14" r="1.8" fill="#1D447A" />
    </svg>
  );
}

/** Bespoke Cobalt & Saffron Date Icon */
export function CobaltDateIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#F8F8F5" stroke="#1D447A" strokeWidth="1.45" />
      <path d="M4 15 H32" stroke="#9EA8B8" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#1D447A" strokeWidth="2" strokeLinecap="round" />
      <rect x="14.5" y="19.5" width="7" height="7" transform="rotate(45 18 23)" fill="#DC9626" />
    </svg>
  );
}

/** Bespoke Cobalt & Saffron Time Icon */
export function CobaltTimeIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="7" r="2.1" stroke="#9EA8B8" strokeWidth="1.4" />
      <circle cx="18" cy="20" r="11" fill="#F8F8F5" stroke="#1D447A" strokeWidth="1.5" />
      <circle cx="18" cy="20" r="7.5" stroke="#DC9626" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 20 V14.5 M18 20 L22.5 22.5" stroke="#163563" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="18" cy="20" r="1.8" fill="#DC9626" />
    </svg>
  );
}

/** Bespoke Cobalt & Saffron Location Icon (Mosque Courtyard Dome & Pool) */
export function CobaltLocationIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 17 Q10 9 18 6 Q26 9 26 17" fill="#F0B84A" fillOpacity="0.28" stroke="#1D447A" strokeWidth="1.45" />
      <path d="M7 17 H29 V27 H7 Z" fill="#F8F8F5" stroke="#9EA8B8" strokeWidth="1.35" />
      <rect x="12" y="29" width="12" height="3" rx="1.5" fill="#1D447A" />
      <circle cx="18" cy="5" r="1.4" fill="#DC9626" />
    </svg>
  );
}
