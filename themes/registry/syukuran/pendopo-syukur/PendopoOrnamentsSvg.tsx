"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Subtle Sculpted Javanese Joglo Roofline & Kawung Diamond Crest */
export function PendopoJogloCrownSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 180 34"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 26 H54 L72 16 L90 5 L108 16 L126 26 H168"
        stroke="#D48E1F"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M62 24 L90 10 L118 24"
        stroke="#5C3419"
        strokeWidth="1.2"
        strokeOpacity="0.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M90 15 L95 21 L90 27 L85 21 Z" fill="#D48E1F" />
      <circle cx="90" cy="21" r="1.8" fill="#FAF9F4" />
      <circle cx="46" cy="26" r="2.2" fill="#3C6B42" />
      <circle cx="134" cy="26" r="2.2" fill="#3C6B42" />
      <circle cx="32" cy="26" r="1.5" fill="#D48E1F" />
      <circle cx="148" cy="26" r="1.5" fill="#D48E1F" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with "Barakallahu Fiikum", Geometric Gold Frame & Jasmine Sprigs */
export function VellumBarakallahuBandSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 420 68"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Jasmine Sprig & Leaf Green */}
      <g opacity="0.9">
        <path
          d="M18 46 Q42 34 68 24"
          stroke="#3C6B42"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <ellipse cx="34" cy="36" rx="7" ry="3.2" transform="rotate(-28 34 36)" fill="#4D7E52" />
        <ellipse cx="48" cy="40" rx="6.5" ry="3" transform="rotate(20 48 40)" fill="#3C6B42" />
        <ellipse cx="56" cy="25" rx="6" ry="2.8" transform="rotate(-22 56 25)" fill="#5A8B5E" />
        <circle cx="28" cy="42" r="3.4" fill="#FAF9F4" stroke="#D48E1F" strokeWidth="0.9" />
        <circle cx="44" cy="30" r="3.8" fill="#FAF9F4" stroke="#D48E1F" strokeWidth="0.9" />
        <circle cx="65" cy="24" r="3.2" fill="#FAF9F4" stroke="#D48E1F" strokeWidth="0.9" />
      </g>

      {/* Geometric Gold 8-Point Stars Flanking Calligraphy */}
      <g stroke="#C8871C" strokeWidth="1.15" fill="none">
        <rect x="88" y="27" width="12" height="12" />
        <rect x="88" y="27" width="12" height="12" transform="rotate(45 94 33)" />
        <rect x="320" y="27" width="12" height="12" />
        <rect x="320" y="27" width="12" height="12" transform="rotate(45 326 33)" />
      </g>

      {/* Right Jasmine Sprig & Leaf Green */}
      <g opacity="0.9">
        <path
          d="M402 46 Q378 34 352 24"
          stroke="#3C6B42"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <ellipse cx="386" cy="36" rx="7" ry="3.2" transform="rotate(28 386 36)" fill="#4D7E52" />
        <ellipse cx="372" cy="40" rx="6.5" ry="3" transform="rotate(-20 372 40)" fill="#3C6B42" />
        <ellipse cx="364" cy="25" rx="6" ry="2.8" transform="rotate(22 364 25)" fill="#5A8B5E" />
        <circle cx="392" cy="42" r="3.4" fill="#FAF9F4" stroke="#D48E1F" strokeWidth="0.9" />
        <circle cx="376" cy="30" r="3.8" fill="#FAF9F4" stroke="#D48E1F" strokeWidth="0.9" />
        <circle cx="355" cy="24" r="3.2" fill="#FAF9F4" stroke="#D48E1F" strokeWidth="0.9" />
      </g>

      {/* Center Arabic Calligraphy & Latin Subtitle with Generous Padding (Zero Clipping) */}
      <text
        x="210"
        y="31"
        textAnchor="middle"
        fill="#4A2912"
        fontFamily="Amiri, Georgia, serif"
        fontSize="21"
        fontWeight="700"
      >
        بَارَكَ اللَّهُ فِيْكُمْ
      </text>
      <text
        x="210"
        y="53"
        textAnchor="middle"
        fill="#A46B14"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="2.4"
      >
        BARAKALLAHU FIIKUM
      </text>
    </svg>
  );
}

/** Miniature Gold Gunungan & Jasmine Bud Divider */
export function PendopoGununganDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="13" x2="88" y2="13" stroke="#D48E1F" strokeOpacity="0.6" strokeWidth="1" />
      <line x1="132" y1="13" x2="208" y2="13" stroke="#D48E1F" strokeOpacity="0.6" strokeWidth="1" />
      <path
        d="M110 3 C114 8 119 13 117 20 H103 C101 13 106 8 110 3 Z"
        fill="#D48E1F"
        fillOpacity="0.2"
        stroke="#B87A18"
        strokeWidth="1.2"
      />
      <circle cx="110" cy="14" r="2.1" fill="#5C3419" />
      <circle cx="94" cy="13" r="2.2" fill="#3C6B42" />
      <circle cx="126" cy="13" r="2.2" fill="#3C6B42" />
    </svg>
  );
}

/** Bespoke Pendopo Syukur Date Icon (Batik-Rimmed Calendar & Crescent) */
export function PendopoDateIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#F9F4E8" stroke="#B87A18" strokeWidth="1.5" />
      <path d="M4 15 H32" stroke="#D48E1F" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#5C3419" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M18 18 L22 22 L18 26 L14 22 Z"
        fill="#D48E1F"
        fillOpacity="0.32"
        stroke="#5C3419"
        strokeWidth="1.2"
      />
      <circle cx="18" cy="22" r="1.6" fill="#3C6B42" />
    </svg>
  );
}

/** Bespoke Pendopo Syukur Time Icon (Hanging Pendopo Brass Lantern) */
export function PendopoTimeIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 4 V9" stroke="#5C3419" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M13 12 Q18 7 23 12 Z" fill="#D48E1F" stroke="#5C3419" strokeWidth="1.3" />
      <path
        d="M11.5 12 H24.5 L23 25 H13 L11.5 12 Z"
        fill="#FFF7DF"
        stroke="#B87A18"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M18 16 C19.8 18.2 19.6 21 18 21.8 C16.4 21 16.2 18.2 18 16 Z" fill="#D48E1F" />
      <path d="M14 25 L18 30 L22 25" stroke="#5C3419" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Bespoke Pendopo Syukur Location Icon (Javanese Joglo Pendopo Pavilion) */
export function PendopoLocationIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 17 L13 12 L18 6 L23 12 L31 17 H5 Z"
        fill="#D48E1F"
        fillOpacity="0.28"
        stroke="#5C3419"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M9 17 V28 M15 17 V28 M21 17 V28 M27 17 V28" stroke="#5C3419" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M6 28 H30" stroke="#B87A18" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="23" r="2.2" fill="#3C6B42" />
    </svg>
  );
}
