"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Precision Brushed-Aluminum & Warm-Amber Soundwave Crest */
export function AcousticWaveformBarSvg({ className }: SvgProps) {
  const heights = [4, 9, 15, 7, 19, 12, 24, 14, 18, 8, 22, 13, 16, 9, 6];
  return (
    <svg
      viewBox="0 0 210 34"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="8" y1="17" x2="56" y2="17" stroke="#9EA7B5" strokeOpacity="0.55" strokeWidth="1.1" />
      <line x1="154" y1="17" x2="202" y2="17" stroke="#9EA7B5" strokeOpacity="0.55" strokeWidth="1.1" />
      {heights.map((h, i) => {
        const x = 64 + i * 6;
        const y1 = 17 - h / 2;
        const y2 = 17 + h / 2;
        const isAmber = i === 4 || i === 6 || i === 10;
        return (
          <line
            key={i}
            x1={x}
            y1={y1}
            x2={x}
            y2={y2}
            stroke={isAmber ? "#E4A857" : "#CFD6E0"}
            strokeWidth={isAmber ? "2" : "1.5"}
            strokeLinecap="round"
          />
        );
      })}
      <circle cx="48" cy="17" r="2" fill="#D99B4E" />
      <circle cx="162" cy="17" r="2" fill="#D99B4E" />
    </svg>
  );
}

/** Frosted Vellum Belly Band Inside the Pocket-Folder: Silver Soundwaves + Custom Event Label */
export function VellumAcousticBandSvg({
  className,
  label = "NOCTURNE & MUSIC",
}: SvgProps & { label?: string }) {
  const wave = [4, 10, 18, 9, 22, 14, 7, 15, 10, 5];
  return (
    <svg
      viewBox="0 0 420 56"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Silver Soundwave */}
      <line x1="12" y1="28" x2="36" y2="28" stroke="#626A76" strokeOpacity="0.55" strokeWidth="1.1" />
      {wave.map((h, i) => (
        <line
          key={`l-${i}`}
          x1={42 + i * 6}
          y1={28 - h / 2}
          x2={42 + i * 6}
          y2={28 + h / 2}
          stroke={i === 4 ? "#B97D32" : "#565E6A"}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ))}

      {/* Right Silver Soundwave */}
      {wave
        .slice()
        .reverse()
        .map((h, i) => (
          <line
            key={`r-${i}`}
            x1={324 + i * 6}
            y1={28 - h / 2}
            x2={324 + i * 6}
            y2={28 + h / 2}
            stroke={i === 5 ? "#B97D32" : "#565E6A"}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        ))}
      <line x1="384" y1="28" x2="408" y2="28" stroke="#626A76" strokeOpacity="0.55" strokeWidth="1.1" />

      {/* Center Editorial Typography */}
      <text
        x="210"
        y="25"
        textAnchor="middle"
        fill="#1E2229"
        fontFamily="Space Grotesk, Plus Jakarta Sans, sans-serif"
        fontSize="12.5"
        fontWeight="700"
        letterSpacing="2.2"
      >
        {label.toUpperCase().slice(0, 22)}
      </text>
      <text
        x="210"
        y="42"
        textAnchor="middle"
        fill="#8E5F24"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="2.4"
      >
        STAGE PASS · LISTENING NOTES
      </text>
    </svg>
  );
}

/** 45-RPM Brass Adapter & Vinyl Groove Divider */
export function VinylGrooveDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 26"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="13" x2="88" y2="13" stroke="#9EA7B5" strokeOpacity="0.45" strokeWidth="1" />
      <line x1="132" y1="13" x2="208" y2="13" stroke="#9EA7B5" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="110" cy="13" r="8.5" stroke="#D99B4E" strokeWidth="1.35" fill="rgba(217,155,78,0.12)" />
      <circle cx="110" cy="13" r="3.2" fill="#D99B4E" />
      <circle cx="94" cy="13" r="1.7" fill="#CFD6E0" />
      <circle cx="126" cy="13" r="1.7" fill="#CFD6E0" />
    </svg>
  );
}

/** Bespoke Anodized Event Date Icon */
export function AcousticDateIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#232730" stroke="#C5CCD6" strokeWidth="1.4" />
      <path d="M4 15 H32" stroke="#D99B4E" strokeOpacity="0.7" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#E4A857" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="23" r="3.5" fill="#D99B4E" />
    </svg>
  );
}

/** Bespoke Acoustic Time Icon (Turntable / Stage Clock) */
export function AcousticTimeIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="12" fill="#232730" stroke="#C5CCD6" strokeWidth="1.45" />
      <circle cx="18" cy="18" r="8.2" stroke="#D99B4E" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2.5 2" />
      <path d="M18 18 V12 M18 18 L23 21" stroke="#E4A857" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="18" cy="18" r="2" fill="#F4F6FA" />
    </svg>
  );
}

/** Bespoke Acoustic Stage Venue Icon */
export function AcousticLocationIconSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 5 C11.9 5 7 9.9 7 16 C7 23.6 18 32 18 32 C18 32 29 23.6 29 16 C29 9.9 24.1 5 18 5 Z"
        fill="#232730"
        stroke="#C5CCD6"
        strokeWidth="1.4"
      />
      <circle cx="18" cy="15.5" r="4.2" fill="#D99B4E" />
    </svg>
  );
}
