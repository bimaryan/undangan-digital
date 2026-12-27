"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Steel Stage Truss & Dual-Neon Soundwave Crest */
export function IndustrialTrussCrestSvg({ className }: SvgProps) {
  const leftBars = [4, 9, 16, 10, 20, 12];
  const rightBars = [12, 20, 10, 16, 9, 4];
  return (
    <svg
      viewBox="0 0 220 34"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Electric Cobalt Waveform */}
      <line x1="8" y1="17" x2="26" y2="17" stroke="#38BDF8" strokeOpacity="0.6" strokeWidth="1.2" />
      {leftBars.map((h, i) => (
        <line
          key={`l-${i}`}
          x1={32 + i * 6}
          y1={17 - h / 2}
          x2={32 + i * 6}
          y2={17 + h / 2}
          stroke="#38BDF8"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      ))}

      {/* Center Brushed-Steel Festival Truss Icon */}
      <g stroke="#CBD5E1" strokeWidth="1.25">
        <rect x="86" y="7" width="48" height="20" rx="1.5" fill="rgba(148, 163, 184, 0.08)" />
        <line x1="86" y1="12" x2="134" y2="12" />
        <line x1="94" y1="7" x2="94" y2="27" />
        <line x1="126" y1="7" x2="126" y2="27" />
        <path d="M94 7 L102 12 L110 7 L118 12 L126 7" strokeOpacity="0.7" />
      </g>
      <circle cx="104" cy="18" r="2.2" fill="#38BDF8" />
      <circle cx="116" cy="18" r="2.2" fill="#EC4899" />

      {/* Right Neon Magenta Waveform */}
      {rightBars.map((h, i) => (
        <line
          key={`r-${i}`}
          x1={152 + i * 6}
          y1={17 - h / 2}
          x2={152 + i * 6}
          y2={17 + h / 2}
          stroke="#EC4899"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      ))}
      <line x1="194" y1="17" x2="212" y2="17" stroke="#EC4899" strokeOpacity="0.6" strokeWidth="1.2" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with Steel Stage Truss & Electric Cobalt / Neon Magenta Soundwaves */
export function VellumTrussBandSvg({
  className,
  label = "FESTIVAL PASS & INFO",
}: SvgProps & { label?: string }) {
  const wave = [4, 10, 18, 9, 22, 13, 7, 15, 9, 4];
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Cobalt Soundwave */}
      <line x1="10" y1="29" x2="30" y2="29" stroke="#2563EB" strokeOpacity="0.65" strokeWidth="1.2" />
      {wave.map((h, i) => (
        <line
          key={`l-${i}`}
          x1={36 + i * 6}
          y1={29 - h / 2}
          x2={36 + i * 6}
          y2={29 + h / 2}
          stroke="#1D4ED8"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ))}

      {/* Right Neon Magenta Soundwave */}
      {wave
        .slice()
        .reverse()
        .map((h, i) => (
          <line
            key={`r-${i}`}
            x1={328 + i * 6}
            y1={29 - h / 2}
            x2={328 + i * 6}
            y2={29 + h / 2}
            stroke="#BE185D"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        ))}
      <line x1="390" y1="29" x2="410" y2="29" stroke="#DB2777" strokeOpacity="0.65" strokeWidth="1.2" />

      {/* Center Truss Frame Backdrop Silhouette */}
      <rect x="116" y="9" width="188" height="40" rx="4" stroke="#64748B" strokeOpacity="0.4" strokeWidth="1" />

      {/* Center Bold Festival Typography */}
      <text
        x="210"
        y="26"
        textAnchor="middle"
        fill="#0F172A"
        fontFamily="Space Grotesk, Plus Jakarta Sans, sans-serif"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="2"
      >
        {label.toUpperCase().slice(0, 24)}
      </text>
      <text
        x="210"
        y="42"
        textAnchor="middle"
        fill="#1D4ED8"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="2.2"
      >
        LINEUP · STAGE MAP · RSVP
      </text>
    </svg>
  );
}

/** Dual-Neon Cobalt & Magenta Stage Rig Divider */
export function IndustrialStageDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 22"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="11" x2="90" y2="11" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.1" />
      <line x1="130" y1="11" x2="208" y2="11" stroke="#EC4899" strokeOpacity="0.55" strokeWidth="1.1" />
      <polygon points="110,4 118,11 110,18 102,11" fill="rgba(236,72,153,0.18)" stroke="#CBD5E1" strokeWidth="1.2" />
      <circle cx="110" cy="11" r="2.2" fill="#38BDF8" />
    </svg>
  );
}

/** Bespoke Industrial Festival Date Icon */
export function IndustrialDateIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="8" width="28" height="24" rx="5" fill="#171B24" stroke="#94A3B8" strokeWidth="1.4" />
      <path d="M4 15 H32" stroke="#38BDF8" strokeWidth="1.4" />
      <path d="M12 5 V10 M24 5 V10" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
      <rect x="14.5" y="19.5" width="7" height="7" rx="1.5" fill="#38BDF8" />
    </svg>
  );
}

/** Bespoke Industrial Gate Open Time Icon */
export function IndustrialTimeIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="12" fill="#171B24" stroke="#94A3B8" strokeWidth="1.4" />
      <circle cx="18" cy="18" r="8.2" stroke="#EC4899" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2.5 2" />
      <path d="M18 18 V12 M18 18 L23 21" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="18" cy="18" r="2" fill="#F8FAFC" />
    </svg>
  );
}

/** Bespoke Open-Air Arena Venue Icon */
export function IndustrialLocationIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 5 C11.9 5 7 9.9 7 16 C7 23.6 18 32 18 32 C18 32 29 23.6 29 16 C29 9.9 24.1 5 18 5 Z"
        fill="#171B24"
        stroke="#94A3B8"
        strokeWidth="1.4"
      />
      <circle cx="18" cy="15.5" r="4.2" fill="#EC4899" />
    </svg>
  );
}
