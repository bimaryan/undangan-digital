"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Flowing Pale-Gold Silk Ribbon Bow & Star Crest */
export function AlabasterRibbonBowSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 210 38"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 20 Q52 10 88 19"
        stroke="#C5A66A"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M198 20 Q158 10 122 19"
        stroke="#C5A66A"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Delicate Silk Bow Center */}
      <path
        d="M105 19 C96 8 81 10 82 19 C83 27 96 27 105 19 C114 8 129 10 128 19 C127 27 114 27 105 19 Z"
        fill="rgba(201, 173, 116, 0.14)"
        stroke="#B59556"
        strokeWidth="1.35"
      />
      <path d="M103 21 Q96 29 88 33" stroke="#B59556" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M107 21 Q114 29 122 33" stroke="#B59556" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="105" cy="19" r="2.6" fill="#C9AD74" />
      {/* Tiny Champagne Stars */}
      <path d="M56 14 L57.5 17.5 L61 19 L57.5 20.5 L56 24 L54.5 20.5 L51 19 L54.5 17.5 Z" fill="#C9AD74" />
      <path d="M154 14 L155.5 17.5 L159 19 L155.5 20.5 L154 24 L152.5 20.5 L149 19 L152.5 17.5 Z" fill="#C9AD74" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with Flowing Silk Ribbon Knot & Twinkling Stars (Ref: Program & RSVP) */
export function VellumRibbonBandSvg({
  className,
  label = "GALA DINNER & AUCTION",
}: SvgProps & { label?: string }) {
  return (
    <svg
      viewBox="0 0 420 60"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Flowing Ribbon Loops Left & Right */}
      <path
        d="M12 32 C34 14 66 44 98 26 C112 18 124 22 134 28"
        stroke="#B8995C"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M18 39 C44 26 70 46 106 31"
        stroke="#D4BC88"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      <path
        d="M408 32 C386 14 354 44 322 26 C308 18 296 22 286 28"
        stroke="#B8995C"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M402 39 C376 26 350 46 314 31"
        stroke="#D4BC88"
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      {/* Twinkling Star Accents */}
      <path d="M62 16 L63.5 19.5 L67 21 L63.5 22.5 L62 26 L60.5 22.5 L57 21 L60.5 19.5 Z" fill="#C9AD74" />
      <path d="M358 16 L359.5 19.5 L363 21 L359.5 22.5 L358 26 L356.5 22.5 L353 21 L356.5 19.5 Z" fill="#C9AD74" />
      <circle cx="90" cy="42" r="1.6" fill="#7E9BB5" />
      <circle cx="330" cy="42" r="1.6" fill="#7E9BB5" />

      {/* Center Editorial Label */}
      <text
        x="210"
        y="27"
        textAnchor="middle"
        fill="#2B445E"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="2"
      >
        {label.toUpperCase().slice(0, 24)}
      </text>
      <text
        x="210"
        y="44"
        textAnchor="middle"
        fill="#9B7E47"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontStyle="italic"
        fontSize="11"
        fontWeight="600"
      >
        Program, Donasi &amp; Konfirmasi Kehadiran
      </text>
    </svg>
  );
}

/** Lantern & Pale-Gold Star Divider */
export function AlabasterLanternDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 28"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="14" x2="88" y2="14" stroke="#C5A66A" strokeOpacity="0.6" strokeWidth="1" />
      <line x1="132" y1="14" x2="208" y2="14" stroke="#C5A66A" strokeOpacity="0.6" strokeWidth="1" />
      <path
        d="M110 4 L116 11 L114 22 H106 L104 11 Z"
        fill="rgba(201, 173, 116, 0.22)"
        stroke="#A68A52"
        strokeWidth="1.25"
      />
      <circle cx="110" cy="14" r="2.2" fill="#C9AD74" />
      <circle cx="94" cy="14" r="1.8" fill="#7E9BB5" />
      <circle cx="126" cy="14" r="1.8" fill="#7E9BB5" />
    </svg>
  );
}

/** Bespoke Dusty Blue & Pale-Gold Date Icon */
export function AlabasterDateIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#FBFBF8" stroke="#7E9BB5" strokeWidth="1.45" />
      <path d="M4 15 H32" stroke="#C9AD74" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#4D6B88" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="23" r="3.5" fill="#C9AD74" />
    </svg>
  );
}

/** Bespoke Gala Time Icon */
export function AlabasterTimeIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="12" fill="#FBFBF8" stroke="#7E9BB5" strokeWidth="1.45" />
      <circle cx="18" cy="18" r="8" stroke="#C9AD74" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 18 V12 M18 18 L22.5 21" stroke="#4D6B88" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="18" cy="18" r="1.9" fill="#C9AD74" />
    </svg>
  );
}

/** Bespoke Pillared Ballroom Venue Icon */
export function AlabasterLocationIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path d="M6 29 H30 M8 14 H28 L18 7 Z" stroke="#7E9BB5" strokeWidth="1.4" fill="#FBFBF8" />
      <path d="M11 14 V29 M18 14 V29 M25 14 V29" stroke="#C9AD74" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
