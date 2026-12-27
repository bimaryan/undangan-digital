"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Delicate Pale-Gold Lotus & Crescent Crest Flanked by Celadon Leaves */
export function CeladonLotusCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 184 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="21" x2="62" y2="21" stroke="#C5A25A" strokeOpacity="0.62" strokeWidth="1.15" />
      <line x1="122" y1="21" x2="172" y2="21" stroke="#C5A25A" strokeOpacity="0.62" strokeWidth="1.15" />
      {/* Center Lotus Blossom */}
      <path
        d="M92 6 C98 13 98 22 92 27 C86 22 86 13 92 6 Z"
        fill="#F5E4D9"
        stroke="#B89348"
        strokeWidth="1.25"
      />
      <path
        d="M92 27 C98 18 106 14 112 17 C108 25 100 28 92 27 Z"
        fill="#FAF6EE"
        stroke="#B89348"
        strokeWidth="1.15"
      />
      <path
        d="M92 27 C86 18 78 14 72 17 C76 25 84 28 92 27 Z"
        fill="#FAF6EE"
        stroke="#B89348"
        strokeWidth="1.15"
      />
      {/* Flanking Celadon Leaf Buds */}
      <ellipse cx="56" cy="21" rx="4.5" ry="2.5" fill="#7D9B8D" />
      <ellipse cx="128" cy="21" rx="4.5" ry="2.5" fill="#7D9B8D" />
      <circle cx="42" cy="21" r="1.6" fill="#C5A25A" />
      <circle cx="142" cy="21" r="1.6" fill="#C5A25A" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with "Alhamdulillah", Pale-Gold Lotus Blooms & 8-Point Stars */
export function VellumAlhamdulillahLotusBandSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 420 68"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Lotus Blossom & Lily Leaf */}
      <g opacity="0.92" transform="translate(46 34)">
        <ellipse cx="-14" cy="11" rx="14" ry="5" fill="#9BB6A8" fillOpacity="0.48" stroke="#6E8E7F" strokeWidth="1" />
        <path d="M0 -18 C7 -9 7 3 0 10 C-7 3 -7 -9 0 -18 Z" fill="#FBF7F0" stroke="#B89348" strokeWidth="1.2" />
        <path d="M0 10 C7 0 16 -5 23 -1 C18 8 10 12 0 10 Z" fill="#F5DFD2" stroke="#B89348" strokeWidth="1.1" />
        <path d="M0 10 C-7 0 -16 -5 -23 -1 C-18 8 -10 12 0 10 Z" fill="#F5DFD2" stroke="#B89348" strokeWidth="1.1" />
      </g>

      {/* Islamic 8-Point Pale-Gold Stars Flanking Calligraphy */}
      <g stroke="#B89348" strokeWidth="1.1" fill="none">
        <rect x="94" y="28" width="11" height="11" />
        <rect x="94" y="28" width="11" height="11" transform="rotate(45 99.5 33.5)" />
        <rect x="315" y="28" width="11" height="11" />
        <rect x="315" y="28" width="11" height="11" transform="rotate(45 320.5 33.5)" />
      </g>

      {/* Right Lotus Blossom & Lily Leaf */}
      <g opacity="0.92" transform="translate(374 34)">
        <ellipse cx="14" cy="11" rx="14" ry="5" fill="#9BB6A8" fillOpacity="0.48" stroke="#6E8E7F" strokeWidth="1" />
        <path d="M0 -18 C7 -9 7 3 0 10 C-7 3 -7 -9 0 -18 Z" fill="#FBF7F0" stroke="#B89348" strokeWidth="1.2" />
        <path d="M0 10 C7 0 16 -5 23 -1 C18 8 10 12 0 10 Z" fill="#F5DFD2" stroke="#B89348" strokeWidth="1.1" />
        <path d="M0 10 C-7 0 -16 -5 -23 -1 C-18 8 -10 12 0 10 Z" fill="#F5DFD2" stroke="#B89348" strokeWidth="1.1" />
      </g>

      {/* Center Arabic Calligraphy & Latin Subtitle (Generous Vertical Padding — Zero Clipping) */}
      <text
        x="210"
        y="32"
        textAnchor="middle"
        fill="#354C42"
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
        fill="#A27F38"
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

/** Miniature Arched Footbridge & Lotus Bloom Divider */
export function CeladonBridgeDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="15" x2="80" y2="15" stroke="#C5A25A" strokeOpacity="0.6" strokeWidth="1" />
      <line x1="140" y1="15" x2="208" y2="15" stroke="#C5A25A" strokeOpacity="0.6" strokeWidth="1" />
      <path d="M88 18 Q110 7 132 18" stroke="#537264" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M92 14 Q110 4 128 14" stroke="#C5A25A" strokeWidth="1" strokeLinecap="round" />
      <line x1="99" y1="12" x2="99" y2="16" stroke="#537264" strokeWidth="1" />
      <line x1="110" y1="9" x2="110" y2="14" stroke="#537264" strokeWidth="1" />
      <line x1="121" y1="12" x2="121" y2="16" stroke="#537264" strokeWidth="1" />
      <circle cx="84" cy="15" r="2" fill="#E3B8A2" />
      <circle cx="136" cy="15" r="2" fill="#E3B8A2" />
    </svg>
  );
}

/** Bespoke Celadon Pavilion Date Icon (Lotus Calendar) */
export function CeladonDateIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#FBF9F4" stroke="#C5A25A" strokeWidth="1.5" />
      <path d="M4 15 H32" stroke="#537264" strokeOpacity="0.42" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#456154" strokeWidth="2" strokeLinecap="round" />
      <path d="M18 18 C20.5 21 20.5 25 18 27 C15.5 25 15.5 21 18 18 Z" fill="#C5A25A" />
      <path d="M18 27 C20 23.5 23 22 25 23.5 C23.5 26.5 21 27.5 18 27 Z" fill="#E3B8A2" />
      <path d="M18 27 C16 23.5 13 22 11 23.5 C12.5 26.5 15 27.5 18 27 Z" fill="#E3B8A2" />
    </svg>
  );
}

/** Bespoke Celadon Pavilion Time Icon (Brass Lantern Clock) */
export function CeladonTimeIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="7" r="2.1" stroke="#456154" strokeWidth="1.4" />
      <circle cx="18" cy="20" r="11" fill="#FBF9F4" stroke="#C5A25A" strokeWidth="1.6" />
      <circle cx="18" cy="20" r="7.5" stroke="#537264" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="2.2 2.2" />
      <path d="M18 20 V14.5 M18 20 L22.5 22.5" stroke="#354C42" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="18" cy="20" r="1.8" fill="#C5A25A" />
    </svg>
  );
}

/** Bespoke Celadon Pavilion Location Icon (Curved-Eave Wooden Pavilion & Pond) */
export function CeladonLocationIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6 16 Q18 6 30 16 Z"
        fill="#EED2C3"
        fillOpacity="0.55"
        stroke="#456154"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M10 16 V26 M18 16 V26 M26 16 V26" stroke="#C5A25A" strokeWidth="1.5" />
      <path d="M7 26 H29" stroke="#456154" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9 30 Q14 28 18 30 Q22 32 27 30" stroke="#7E9B8E" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
