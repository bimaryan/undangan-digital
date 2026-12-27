import React from "react";

type SvgProps = {
  className?: string;
};

/**
 * Art Deco Firework Starburst & Midnight Clock Crest (exact 220x38 Event ratio)
 */
export function RooftopFireworksCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 38"
      className={className}
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rfg-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5E2B3" />
          <stop offset="52%" stopColor="#CFA65A" />
          <stop offset="100%" stopColor="#8F6B2E" />
        </linearGradient>
      </defs>
      {/* Left Art Deco geometric wings */}
      <path d="M12 19 H82 M28 14 H76 M36 24 H78" stroke="url(#rfg-gold)" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M12 19 L19 14 L26 19 L19 24 Z" stroke="url(#rfg-gold)" strokeWidth="1" fill="#F6E3B4" fillOpacity="0.22" />
      {/* Right Art Deco geometric wings */}
      <path d="M138 19 H208 M144 14 H192 M142 24 H184" stroke="url(#rfg-gold)" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M208 19 L201 14 L194 19 L201 24 Z" stroke="url(#rfg-gold)" strokeWidth="1" fill="#F6E3B4" fillOpacity="0.22" />
      {/* Center Midnight Firework Medallion */}
      <g transform="translate(110 19)">
        <circle r="15" stroke="url(#rfg-gold)" strokeWidth="1.2" fill="#142038" fillOpacity="0.92" />
        <circle r="11.5" stroke="url(#rfg-gold)" strokeWidth="0.65" strokeDasharray="2 2.2" />
        <path
          d="M0 -10 V-5.5 M0 5.5 V10 M-10 0 H-5.5 M5.5 0 H10 M-7.2 -7.2 L-4.2 -4.2 M7.2 -7.2 L4.2 -4.2 M-7.2 7.2 L-4.2 4.2 M7.2 7.2 L4.2 4.2"
          stroke="url(#rfg-gold)"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path d="M0 0 V-7 M0 0 L-2.1 -4.8" stroke="#FAF2DF" strokeWidth="1.25" strokeLinecap="round" />
        <circle r="1.7" fill="#F5E2B3" />
      </g>
    </svg>
  );
}

/**
 * Art Deco City Skyline & Champagne Starburst Divider
 */
export function RooftopSkylineDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 320 34"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <line x1="12" y1="22" x2="108" y2="22" stroke="#C8A054" strokeWidth="1" strokeOpacity="0.6" />
      <line x1="212" y1="22" x2="308" y2="22" stroke="#C8A054" strokeWidth="1" strokeOpacity="0.6" />
      {/* Miniature Art Deco skyline center */}
      <path
        d="M114 26 V18 H124 V14 H134 V20 H142 V10 H150 V7 H156 V4 H164 V7 H170 V10 H178 V20 H186 V14 H196 V18 H206 V26"
        stroke="#B5893C"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <line x1="160" y1="1.5" x2="160" y2="4" stroke="#CFA65A" strokeWidth="1.2" strokeLinecap="round" />
      {/* Tiny side diamond stars */}
      <path d="M98 22 L102 18 L106 22 L102 26 Z" fill="#CFA65A" />
      <path d="M214 22 L218 18 L222 22 L218 26 Z" fill="#CFA65A" />
      <circle cx="130" cy="8" r="1.4" fill="#CFA65A" />
      <circle cx="190" cy="8" r="1.4" fill="#CFA65A" />
    </svg>
  );
}

/**
 * Frosted Vellum Belly Band with Gold-Foil Firework Starbursts & Subtitle (exact 420x62 Event ratio)
 */
export function VellumFireworksBandSvg({
  className,
  label = "GALA DINNER & COUNTDOWN",
}: SvgProps & { label?: string }) {
  return (
    <svg
      viewBox="0 0 420 62"
      className={className}
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rfg-vfoil" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9A7230" />
          <stop offset="50%" stopColor="#DFBA70" />
          <stop offset="100%" stopColor="#9A7230" />
        </linearGradient>
      </defs>

      {/* Left Firework Burst */}
      <g transform="translate(56 31)" stroke="url(#rfg-vfoil)" strokeLinecap="round" opacity="0.9">
        <path d="M0 -18 V-7 M0 7 V18 M-18 0 H-7 M7 0 H18 M-13 -13 L-5 -5 M13 -13 L5 -5 M-13 13 L-5 5 M13 13 L5 5" strokeWidth="1.2" />
        <path d="M-7 -15 L-3 -7 M7 -15 L3 -7 M-15 -7 L-7 -3 M15 -7 L7 -3 M-7 15 L-3 7 M7 15 L3 7 M-15 7 L-7 3 M15 7 L7 3" strokeWidth="0.85" strokeOpacity="0.72" />
        <circle r="2.2" fill="#CFA65A" stroke="none" />
      </g>

      {/* Right Firework Burst */}
      <g transform="translate(364 31)" stroke="url(#rfg-vfoil)" strokeLinecap="round" opacity="0.9">
        <path d="M0 -18 V-7 M0 7 V18 M-18 0 H-7 M7 0 H18 M-13 -13 L-5 -5 M13 -13 L5 -5 M-13 13 L-5 5 M13 13 L5 5" strokeWidth="1.2" />
        <path d="M-7 -15 L-3 -7 M7 -15 L3 -7 M-15 -7 L-7 -3 M15 -7 L7 -3 M-7 15 L-3 7 M7 15 L3 7 M-15 7 L-7 3 M15 7 L7 3" strokeWidth="0.85" strokeOpacity="0.72" />
        <circle r="2.2" fill="#CFA65A" stroke="none" />
      </g>

      {/* Flanking Sparkle Stars */}
      <path d="M98 20 L100 16 L102 20 L106 22 L102 24 L100 28 L98 24 L94 22 Z" fill="#CFA65A" fillOpacity="0.82" />
      <path d="M320 20 L322 16 L324 20 L328 22 L324 24 L322 28 L320 24 L316 22 Z" fill="#CFA65A" fillOpacity="0.82" />

      <text
        x="210"
        y="29"
        textAnchor="middle"
        fill="#142038"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="11.2"
        fontWeight="700"
        letterSpacing="1.8"
      >
        {label.toUpperCase().slice(0, 26)}
      </text>
      <text
        x="210"
        y="46"
        textAnchor="middle"
        fill="#9A7432"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontStyle="italic"
        fontSize="11.2"
        fontWeight="600"
      >
        Agenda, Champagne Toast &amp; RSVP
      </text>
    </svg>
  );
}

/**
 * Date Icon — New Year's Eve Calendar Plaque
 */
export function RooftopDateIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3.5 9.8 H20.5 M8 3 V6.5 M16 3 V6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12 12.6 L13.1 14.8 L15.4 15.1 L13.7 16.7 L14.1 19 L12 17.9 L9.9 19 L10.3 16.7 L8.6 15.1 L10.9 14.8 Z" fill="currentColor" />
    </svg>
  );
}

/**
 * Time Icon — Midnight Pocket Watch
 */
export function RooftopTimeIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="13" r="8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 2.5 H14 M12 2.5 V5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12 13 V8.2 M12 13 L10.2 9.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="13" r="1.2" fill="currentColor" />
    </svg>
  );
}

/**
 * Location Icon — High-Rise Rooftop Skyline Pin
 */
export function RooftopLocationIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 21 C12 21 18.5 15.3 18.5 10.2 A6.5 6.5 0 1 0 5.5 10.2 C5.5 15.3 12 21 12 21 Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9.5 12.5 V8.8 H11 V7.2 H13 V8.8 H14.5 V12.5" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
