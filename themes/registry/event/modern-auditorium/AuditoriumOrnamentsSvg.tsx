"use client";

import React from "react";

type SvgProps = {
  className?: string;
};

/** Architectural Acoustic Slats & Amphitheater Crest */
export function AuditoriumSlatsCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 210 34"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left & Right Blind-Emboss Acoustic Slats */}
      <g stroke="#94A3B8" strokeWidth="1.2" strokeOpacity="0.72">
        {[18, 24, 30, 36, 42, 48, 54, 60].map((x) => (
          <line key={`l-${x}`} x1={x} y1="12" x2={x} y2="22" />
        ))}
        {[150, 156, 162, 168, 174, 180, 186, 192].map((x) => (
          <line key={`r-${x}`} x1={x} y1="12" x2={x} y2="22" />
        ))}
      </g>
      {/* Center Minimalist Amphitheater Emblem */}
      <path
        d="M84 25 L88 12 Q105 5 122 12 L126 25 H112 A7 7 0 0 0 98 25 Z"
        fill="rgba(37, 99, 235, 0.08)"
        stroke="#1D4ED8"
        strokeWidth="1.4"
      />
      <path d="M90 16 Q105 11 120 16" stroke="#64748B" strokeWidth="1.05" />
      <path d="M92 20 Q105 16 118 20" stroke="#94A3B8" strokeWidth="0.95" />
      <line x1="105" y1="8.5" x2="105" y2="18" stroke="#2563EB" strokeWidth="1.1" />
    </svg>
  );
}

/** Frosted Vellum Belly Band with Parallel Architectural Lines in Silver & Electric Cobalt */
export function VellumGridBandSvg({
  className,
  label = "KEYNOTE & PANEL DISKUSI",
}: SvgProps & { label?: string }) {
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      {/* Left Architectural Parallel Lines */}
      <g stroke="#64748B" strokeWidth="1.1" opacity="0.75">
        <path d="M10 18 H82 L102 26 H122" />
        <path d="M10 40 H82 L102 32 H122" />
        <path d="M10 23 H74 L94 28 H118" strokeOpacity="0.55" />
        <path d="M10 35 H74 L94 30 H118" strokeOpacity="0.55" />
      </g>
      <path d="M10 29 H124" stroke="#2563EB" strokeWidth="1.6" />

      {/* Right Architectural Parallel Lines */}
      <g stroke="#64748B" strokeWidth="1.1" opacity="0.75">
        <path d="M410 18 H338 L318 26 H298" />
        <path d="M410 40 H338 L318 32 H298" />
        <path d="M410 23 H346 L326 28 H302" strokeOpacity="0.55" />
        <path d="M410 35 H346 L326 30 H302" strokeOpacity="0.55" />
      </g>
      <path d="M410 29 H296" stroke="#2563EB" strokeWidth="1.6" />

      {/* Center Crisp Seminar Typography */}
      <text
        x="210"
        y="25"
        textAnchor="middle"
        fill="#0F172A"
        fontFamily="Space Grotesk, Plus Jakarta Sans, sans-serif"
        fontSize="11.2"
        fontWeight="700"
        letterSpacing="1.8"
      >
        {label.toUpperCase().slice(0, 26)}
      </text>
      <text
        x="210"
        y="42"
        textAnchor="middle"
        fill="#1D4ED8"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="2"
      >
        AGENDA · PEMBICARA · RSVP
      </text>
    </svg>
  );
}

/** Precision Electric Cobalt & Brushed Aluminum Divider */
export function AuditoriumStageDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 22"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="11" x2="86" y2="11" stroke="#94A3B8" strokeOpacity="0.65" strokeWidth="1" />
      <line x1="134" y1="11" x2="208" y2="11" stroke="#94A3B8" strokeOpacity="0.65" strokeWidth="1" />
      <rect x="96" y="7" width="28" height="8" rx="2" fill="rgba(37, 99, 235, 0.1)" stroke="#2563EB" strokeWidth="1.2" />
      <line x1="102" y1="11" x2="118" y2="11" stroke="#2563EB" strokeWidth="1.4" />
    </svg>
  );
}

/** Bespoke Architectural Date Icon */
export function AuditoriumDateIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="8" width="28" height="24" rx="5" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.4" />
      <path d="M4 15 H32" stroke="#2563EB" strokeWidth="1.4" />
      <path d="M12 5 V10 M24 5 V10" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
      <rect x="14.5" y="19.5" width="7" height="7" rx="1.5" fill="#2563EB" />
    </svg>
  );
}

/** Bespoke Architectural Time Icon */
export function AuditoriumTimeIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="12" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.4" />
      <circle cx="18" cy="18" r="8.5" stroke="#2563EB" strokeOpacity="0.35" strokeWidth="1" />
      <path d="M18 18 V12 M18 18 L23 20.5" stroke="#1D4ED8" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="18" cy="18" r="2" fill="#0F172A" />
    </svg>
  );
}

/** Bespoke Auditorium Venue Icon */
export function AuditoriumLocationIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 28 L8 13 Q18 8 28 13 L31 28 H22 A4 4 0 0 0 14 28 Z"
        fill="#FFFFFF"
        stroke="#64748B"
        strokeWidth="1.4"
      />
      <path d="M10 18 Q18 14 26 18" stroke="#2563EB" strokeWidth="1.35" />
      <circle cx="18" cy="24" r="2.2" fill="#2563EB" />
    </svg>
  );
}
