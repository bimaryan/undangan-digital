"use client";

import React from "react";

/**
 * Gold city skyline silhouette line-art printed across the translucent
 * Frosted Vellum Belly Band — echoing the reference Rooftop Itinerary & RSVP band.
 */
export function VellumSkylineBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Top & bottom hairline rules */}
      <line x1="0" y1="6" x2="320" y2="6" stroke="#C89B4F" strokeWidth="0.85" opacity="0.55" />
      <line x1="0" y1="62" x2="320" y2="62" stroke="#C89B4F" strokeWidth="0.95" opacity="0.76" />

      {/* Crisp gold architectural skyline silhouette */}
      <g stroke="#C89B4F" strokeWidth="1.05" opacity="0.88" strokeLinejoin="miter">
        {/* Left skyscrapers */}
        <path d="M6 62V45H18V62" />
        <path d="M18 62V34H30V62" />
        <path d="M24 34V28" />
        <path d="M30 62V26H35V20H41V26H46V62" />
        <path d="M38 20V11" />
        <path d="M46 62V41H59V62" />
        <path d="M59 62V30H74V62" />
        <path d="M74 62V38H88V62" />
        <path d="M88 62V22H94V16H102V22H108V62" />
        <path d="M98 16V8" />
        <path d="M108 62V43H124V62" />

        {/* Right skyscrapers */}
        <path d="M196 62V42H210V62" />
        <path d="M210 62V24H216V18H224V24H230V62" />
        <path d="M220 18V9" />
        <path d="M230 62V36H246V62" />
        <path d="M246 62V28L260 34V62" />
        <path d="M260 62V31H276V62" />
        <path d="M276 62V21H282V15H290V21H296V62" />
        <path d="M286 15V8" />
        <path d="M296 62V40H314V62" />

        {/* Subtle vertical architectural ribs */}
        <line x1="38" y1="28" x2="38" y2="58" strokeWidth="0.65" opacity="0.65" />
        <line x1="66" y1="34" x2="66" y2="58" strokeWidth="0.65" opacity="0.65" />
        <line x1="98" y1="24" x2="98" y2="58" strokeWidth="0.65" opacity="0.65" />
        <line x1="220" y1="26" x2="220" y2="58" strokeWidth="0.65" opacity="0.65" />
        <line x1="268" y1="35" x2="268" y2="58" strokeWidth="0.65" opacity="0.65" />
        <line x1="286" y1="23" x2="286" y2="58" strokeWidth="0.65" opacity="0.65" />
      </g>
    </svg>
  );
}

/**
 * Refined twilight skyline & star divider for section headers.
 */
export function SkylineDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="6" y1="12" x2="66" y2="12" stroke="#D1A254" strokeWidth="1" opacity="0.82" />
      <line x1="114" y1="12" x2="174" y2="12" stroke="#D1A254" strokeWidth="1" opacity="0.82" />
      <line x1="26" y1="15" x2="64" y2="15" stroke="#D1A254" strokeWidth="0.65" opacity="0.52" />
      <line x1="116" y1="15" x2="154" y2="15" stroke="#D1A254" strokeWidth="0.65" opacity="0.52" />
      {/* Mini skyline spire emblem */}
      <path
        d="M74 15V10H80V7H86V15M86 15V4L90 1.5L94 4V15M94 15V8H100V11H106V15"
        stroke="#D1A254"
        strokeWidth="1.15"
        strokeLinejoin="miter"
      />
      <circle cx="90" cy="15" r="1.4" fill="#D1A254" />
    </svg>
  );
}
