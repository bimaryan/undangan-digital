"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Classic Antique-Gold Pocket Watch & Laurel Heritage Crest */
export function BurgundyLaurelCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 184 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="20" x2="62" y2="20" stroke="#B89042" strokeOpacity="0.65" strokeWidth="1.15" />
      <line x1="122" y1="20" x2="172" y2="20" stroke="#B89042" strokeOpacity="0.65" strokeWidth="1.15" />
      {/* Mini Pocket Watch Medallion */}
      <circle cx="92" cy="20" r="10.5" fill="#FAF5EC" stroke="#B89042" strokeWidth="1.4" />
      <circle cx="92" cy="7.5" r="2.1" stroke="#5B1826" strokeWidth="1.25" />
      <path d="M92 20 V14.5 M92 20 L96 22" stroke="#5B1826" strokeWidth="1.4" strokeLinecap="round" />
      {/* Flanking Laurel Leaves */}
      <path d="M77 24 Q70 20 66 13" stroke="#9E7730" strokeWidth="1.1" strokeLinecap="round" />
      <ellipse cx="72" cy="18" rx="3.2" ry="1.8" transform="rotate(-35 72 18)" fill="#B89042" />
      <path d="M107 24 Q114 20 118 13" stroke="#9E7730" strokeWidth="1.1" strokeLinecap="round" />
      <ellipse cx="112" cy="18" rx="3.2" ry="1.8" transform="rotate(35 112 18)" fill="#B89042" />
      <circle cx="48" cy="20" r="1.6" fill="#5B1826" fillOpacity="0.5" />
      <circle cx="136" cy="20" r="1.6" fill="#5B1826" fillOpacity="0.5" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with "Alhamdulillah" Calligraphy & Antique-Gold Laurel Wreath */
export function VellumAlhamdulillahLaurelBandSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 420 68"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Antique-Gold Laurel Sprig */}
      <g opacity="0.9">
        <path d="M26 48 Q56 36 86 20" stroke="#9B742C" strokeWidth="1.35" strokeLinecap="round" />
        <ellipse cx="42" cy="36" rx="6.5" ry="3.2" transform="rotate(-26 42 36)" fill="#C59D4E" />
        <ellipse cx="56" cy="41" rx="6" ry="3" transform="rotate(20 56 41)" fill="#A88035" />
        <ellipse cx="68" cy="24" rx="5.6" ry="2.8" transform="rotate(-22 68 24)" fill="#D4B064" />
        <ellipse cx="81" cy="28" rx="4.8" ry="2.5" transform="rotate(14 81 28)" fill="#B89042" />
      </g>

      {/* Damask Gold Diamonds Flanking Calligraphy */}
      <g stroke="#B89042" strokeWidth="1.1" fill="none">
        <path d="M104 26 L112 34 L104 42 L96 34 Z" />
        <circle cx="104" cy="34" r="2" fill="#5B1826" />
        <path d="M316 26 L324 34 L316 42 L308 34 Z" />
        <circle cx="316" cy="34" r="2" fill="#5B1826" />
      </g>

      {/* Right Antique-Gold Laurel Sprig */}
      <g opacity="0.9">
        <path d="M394 48 Q364 36 334 20" stroke="#9B742C" strokeWidth="1.35" strokeLinecap="round" />
        <ellipse cx="378" cy="36" rx="6.5" ry="3.2" transform="rotate(26 378 36)" fill="#C59D4E" />
        <ellipse cx="364" cy="41" rx="6" ry="3" transform="rotate(-20 364 41)" fill="#A88035" />
        <ellipse cx="352" cy="24" rx="5.6" ry="2.8" transform="rotate(22 352 24)" fill="#D4B064" />
        <ellipse cx="339" cy="28" rx="4.8" ry="2.5" transform="rotate(-14 339 28)" fill="#B89042" />
      </g>

      {/* Center Arabic Calligraphy & Latin Subtitle (Generous Padding — Zero Clipping) */}
      <text
        x="210"
        y="32"
        textAnchor="middle"
        fill="#4B1420"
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
        fill="#9B742C"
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

/** Miniature Heritage Damask & Laurel Flourish Divider */
export function BurgundyDamaskDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="14" x2="84" y2="14" stroke="#B89042" strokeOpacity="0.62" strokeWidth="1" />
      <line x1="136" y1="14" x2="208" y2="14" stroke="#B89042" strokeOpacity="0.62" strokeWidth="1" />
      <path d="M110 5 L119 14 L110 23 L101 14 Z" fill="#5B1826" fillOpacity="0.12" stroke="#B89042" strokeWidth="1.25" />
      <circle cx="110" cy="14" r="2.8" fill="#5B1826" />
      <circle cx="92" cy="14" r="2" fill="#B89042" />
      <circle cx="128" cy="14" r="2" fill="#B89042" />
    </svg>
  );
}

/** Bespoke Burgundy Velvet Date Icon (Heritage Calendar) */
export function BurgundyDateIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#FAF5EC" stroke="#B89042" strokeWidth="1.5" />
      <path d="M4 15 H32" stroke="#5B1826" strokeOpacity="0.45" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#5B1826" strokeWidth="2" strokeLinecap="round" />
      <path d="M18 18 L22 23 L18 28 L14 23 Z" fill="#B89042" />
    </svg>
  );
}

/** Bespoke Burgundy Velvet Time Icon (Classic Brass Pocket Watch) */
export function BurgundyTimeIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="6.5" r="2.4" stroke="#5B1826" strokeWidth="1.4" />
      <circle cx="18" cy="20" r="11" fill="#FAF5EC" stroke="#B89042" strokeWidth="1.6" />
      <circle cx="18" cy="20" r="7.5" stroke="#5B1826" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 20 V14.5 M18 20 L22.5 22.5" stroke="#5B1826" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="18" cy="20" r="1.8" fill="#B89042" />
    </svg>
  );
}

/** Bespoke Burgundy Velvet Location Icon (Arched Heritage Study Window) */
export function BurgundyLocationIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 29 V15 A10 10 0 0 1 28 15 V29 Z"
        fill="#FAF5EC"
        stroke="#5B1826"
        strokeWidth="1.5"
      />
      <line x1="18" y1="5" x2="18" y2="29" stroke="#B89042" strokeWidth="1.25" />
      <line x1="8" y1="17" x2="28" y2="17" stroke="#B89042" strokeWidth="1.25" />
    </svg>
  );
}
