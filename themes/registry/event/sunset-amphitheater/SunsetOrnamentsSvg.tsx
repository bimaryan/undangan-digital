"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Golden Sunburst Horizon & Soundwave Crest */
export function SunsetSunburstCrestSvg({ className }: SvgProps) {
  const wave = [4, 9, 14, 7, 11, 5];
  return (
    <svg
      viewBox="0 0 220 38"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Sand-Gold Soundwave */}
      <line x1="8" y1="24" x2="32" y2="24" stroke="#CFA256" strokeOpacity="0.6" strokeWidth="1.1" />
      {wave.map((h, i) => (
        <line
          key={`l-${i}`}
          x1={38 + i * 6}
          y1={24 - h / 2}
          x2={38 + i * 6}
          y2={24 + h / 2}
          stroke="#C06747"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      ))}

      {/* Center Rising/Setting Golden Sun + Rays */}
      <line x1="82" y1="28" x2="138" y2="28" stroke="#3B3F66" strokeWidth="1.35" />
      <path d="M96 28 A14 14 0 0 1 124 28 Z" fill="rgba(232, 150, 67, 0.28)" stroke="#C06747" strokeWidth="1.3" />
      <g stroke="#CFA256" strokeWidth="1.15" strokeLinecap="round">
        <line x1="110" y1="5" x2="110" y2="11" />
        <line x1="96" y1="9" x2="100" y2="14" />
        <line x1="124" y1="9" x2="120" y2="14" />
        <line x1="86" y1="18" x2="92" y2="20" />
        <line x1="134" y1="18" x2="128" y2="20" />
      </g>

      {/* Right Sand-Gold Soundwave */}
      {wave
        .slice()
        .reverse()
        .map((h, i) => (
          <line
            key={`r-${i}`}
            x1={152 + i * 6}
            y1={24 - h / 2}
            x2={152 + i * 6}
            y2={24 + h / 2}
            stroke="#C06747"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        ))}
      <line x1="188" y1="24" x2="212" y2="24" stroke="#CFA256" strokeOpacity="0.6" strokeWidth="1.1" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with Golden Sunset & Festoon String Lights (Ref: Lineup & RSVP) */
export function VellumSunsetBandSvg({
  className,
  label = "SUNSET STAGE & LOUNGE",
}: SvgProps & { label?: string }) {
  return (
    <svg
      viewBox="0 0 420 62"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left & Right Festoon String Light Arcs */}
      <path d="M8 14 Q64 34 128 24" stroke="#9E7632" strokeWidth="1.15" />
      <path d="M412 14 Q356 34 292 24" stroke="#9E7632" strokeWidth="1.15" />
      {[
        [28, 22],
        [54, 27],
        [82, 28],
        [108, 26],
        [312, 26],
        [338, 28],
        [366, 27],
        [392, 22],
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy + 3.5}
          r="2.8"
          fill="#E89643"
          fillOpacity="0.85"
          stroke="#9E7632"
          strokeWidth="0.7"
        />
      ))}

      {/* Subtle Sunburst Behind Center Text */}
      <path d="M188 19 A22 22 0 0 1 232 19" stroke="#CFA256" strokeOpacity="0.55" strokeWidth="1" />
      <text
        x="210"
        y="31"
        textAnchor="middle"
        fill="#2E2F52"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="11.2"
        fontWeight="700"
        letterSpacing="1.8"
      >
        {label.toUpperCase().slice(0, 24)}
      </text>
      <text
        x="210"
        y="48"
        textAnchor="middle"
        fill="#B4593B"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontStyle="italic"
        fontSize="11.2"
        fontWeight="600"
      >
        Lineup, Jadwal Senja &amp; RSVP
      </text>
    </svg>
  );
}

/** Sunburst & Twilight Indigo Divider */
export function SunsetHorizonDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 24"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="15" x2="88" y2="15" stroke="#CFA256" strokeOpacity="0.65" strokeWidth="1" />
      <line x1="132" y1="15" x2="208" y2="15" stroke="#CFA256" strokeOpacity="0.65" strokeWidth="1" />
      <path d="M100 15 A10 10 0 0 1 120 15 Z" fill="#E89643" fillOpacity="0.32" stroke="#C06747" strokeWidth="1.25" />
      <circle cx="94" cy="15" r="1.8" fill="#3B3F66" />
      <circle cx="126" cy="15" r="1.8" fill="#3B3F66" />
    </svg>
  );
}

/** Bespoke Terracotta & Brass Date Icon */
export function SunsetDateIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#FBF7EE" stroke="#C06747" strokeWidth="1.45" />
      <path d="M4 15 H32" stroke="#3B3F66" strokeOpacity="0.45" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#3B3F66" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="23" r="3.6" fill="#E89643" />
    </svg>
  );
}

/** Bespoke Golden Hour Time Icon */
export function SunsetTimeIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="12" fill="#FBF7EE" stroke="#CFA256" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="8" stroke="#C06747" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 18 V12 M18 18 L23 20.5" stroke="#3B3F66" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="18" cy="18" r="1.9" fill="#C06747" />
    </svg>
  );
}

/** Bespoke Open-Air Amphitheater Venue Icon */
export function SunsetLocationIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path d="M6 27 Q18 19 30 27" stroke="#C06747" strokeWidth="1.5" />
      <path d="M9 22 Q18 16 27 22" stroke="#CFA256" strokeWidth="1.3" />
      <path d="M12 17 A6 6 0 0 1 24 17 Z" fill="#E89643" fillOpacity="0.35" stroke="#3B3F66" strokeWidth="1.35" />
    </svg>
  );
}
