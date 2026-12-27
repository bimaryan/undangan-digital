"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Delicate Celestial Brass Astrolabe & Crescent Crest */
export function ScholarAstrolabeCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 180 34"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="18" x2="64" y2="18" stroke="#C99A3B" strokeOpacity="0.65" strokeWidth="1.2" />
      <line x1="116" y1="18" x2="168" y2="18" stroke="#C99A3B" strokeOpacity="0.65" strokeWidth="1.2" />
      <circle cx="90" cy="18" r="12" stroke="#C99A3B" strokeWidth="1.35" />
      <circle cx="90" cy="18" r="7.5" stroke="#163844" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="2.5 2.5" />
      <path d="M90 4 V32 M76 18 H104" stroke="#C99A3B" strokeWidth="1" strokeOpacity="0.7" />
      <circle cx="90" cy="18" r="2.6" fill="#C99A3B" />
      <circle cx="56" cy="18" r="2.2" fill="#6D8576" />
      <circle cx="124" cy="18" r="2.2" fill="#6D8576" />
      <circle cx="42" cy="18" r="1.4" fill="#C99A3B" />
      <circle cx="138" cy="18" r="1.4" fill="#C99A3B" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with "Alhamdulillah", Celestial Rays & Muted Eucalyptus */
export function VellumAlhamdulillahStarBandSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 420 68"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle Celestial Radiance Arcs Behind Calligraphy */}
      <g stroke="#C99A3B" strokeOpacity="0.34" fill="none">
        <circle cx="210" cy="34" r="52" strokeWidth="0.9" strokeDasharray="3 4" />
        <line x1="144" y1="12" x2="276" y2="56" strokeWidth="0.7" />
        <line x1="144" y1="56" x2="276" y2="12" strokeWidth="0.7" />
      </g>

      {/* Left Muted Eucalyptus Sprig */}
      <g opacity="0.88">
        <path d="M18 46 Q46 34 74 22" stroke="#536B5D" strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="32" cy="35" rx="6.5" ry="4.5" transform="rotate(-24 32 35)" fill="#789282" />
        <ellipse cx="47" cy="40" rx="6" ry="4.2" transform="rotate(18 47 40)" fill="#5F796A" />
        <ellipse cx="58" cy="24" rx="5.5" ry="3.8" transform="rotate(-20 58 24)" fill="#88A090" />
        <ellipse cx="70" cy="28" rx="4.5" ry="3.2" transform="rotate(14 70 28)" fill="#6D8576" />
      </g>

      {/* Islamic 8-Point Brass Stars Flanking Calligraphy */}
      <g stroke="#B8892E" strokeWidth="1.15" fill="none">
        <rect x="92" y="28" width="11" height="11" />
        <rect x="92" y="28" width="11" height="11" transform="rotate(45 97.5 33.5)" />
        <rect x="317" y="28" width="11" height="11" />
        <rect x="317" y="28" width="11" height="11" transform="rotate(45 322.5 33.5)" />
      </g>

      {/* Right Muted Eucalyptus Sprig */}
      <g opacity="0.88">
        <path d="M402 46 Q374 34 346 22" stroke="#536B5D" strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="388" cy="35" rx="6.5" ry="4.5" transform="rotate(24 388 35)" fill="#789282" />
        <ellipse cx="373" cy="40" rx="6" ry="4.2" transform="rotate(-18 373 40)" fill="#5F796A" />
        <ellipse cx="362" cy="24" rx="5.5" ry="3.8" transform="rotate(20 362 24)" fill="#88A090" />
        <ellipse cx="350" cy="28" rx="4.5" ry="3.2" transform="rotate(-14 350 28)" fill="#6D8576" />
      </g>

      {/* Center Arabic Calligraphy & Latin Subtitle (Generous Padding — Zero Clipping) */}
      <text
        x="210"
        y="32"
        textAnchor="middle"
        fill="#163844"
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
        fill="#A5771F"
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

/** Miniature Open Manuscript Book & Celestial Compass Divider */
export function ScholarBookDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="14" x2="86" y2="14" stroke="#C99A3B" strokeOpacity="0.62" strokeWidth="1" />
      <line x1="134" y1="14" x2="208" y2="14" stroke="#C99A3B" strokeOpacity="0.62" strokeWidth="1" />
      <path
        d="M96 19 Q103 15 110 19 Q117 15 124 19 V9 Q117 6 110 10 Q103 6 96 9 Z"
        fill="#C99A3B"
        fillOpacity="0.18"
        stroke="#163844"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="110" y1="10" x2="110" y2="19" stroke="#C99A3B" strokeWidth="1.1" />
      <circle cx="90" cy="14" r="2" fill="#6D8576" />
      <circle cx="130" cy="14" r="2" fill="#6D8576" />
    </svg>
  );
}

/** Bespoke Scholar's Sanctuary Date Icon (Celestial Calendar & Star) */
export function ScholarDateIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#FAF6EE" stroke="#C99A3B" strokeWidth="1.5" />
      <path d="M4 15 H32" stroke="#163844" strokeOpacity="0.45" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#163844" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M18 18 L19.8 21.2 L23 23 L19.8 24.8 L18 28 L16.2 24.8 L13 23 L16.2 21.2 Z"
        fill="#C99A3B"
      />
    </svg>
  );
}

/** Bespoke Scholar's Sanctuary Time Icon (Antique Brass Astrolabe Dial) */
export function ScholarTimeIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="7" r="2.2" stroke="#163844" strokeWidth="1.4" />
      <circle cx="18" cy="20" r="11" fill="#FAF6EE" stroke="#C99A3B" strokeWidth="1.6" />
      <circle cx="18" cy="20" r="7.5" stroke="#163844" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 20 V14.5 M18 20 L22.5 22.5" stroke="#163844" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="18" cy="20" r="1.8" fill="#C99A3B" />
    </svg>
  );
}

/** Bespoke Scholar's Sanctuary Location Icon (Islamic Library Dome & Arch) */
export function ScholarLocationIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M10 17 Q10 9 18 6 Q26 9 26 17"
        fill="#C99A3B"
        fillOpacity="0.22"
        stroke="#163844"
        strokeWidth="1.5"
      />
      <path d="M7 17 H29 V29 H7 Z" fill="#FAF6EE" stroke="#C99A3B" strokeWidth="1.4" />
      <path d="M14 29 V22 Q18 19 22 22 V29" fill="#163844" fillOpacity="0.14" stroke="#163844" strokeWidth="1.3" />
      <circle cx="18" cy="5" r="1.4" fill="#C99A3B" />
    </svg>
  );
}
