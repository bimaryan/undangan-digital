"use client";

import React from "react";

/**
 * Gold city skyline silhouette line-art printed across the translucent
 * Frosted Vellum Belly Band.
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
      <line x1="0" y1="6" x2="320" y2="6" stroke="#C89B4F" strokeWidth="0.85" opacity="0.55" />
      <line x1="0" y1="62" x2="320" y2="62" stroke="#C89B4F" strokeWidth="0.95" opacity="0.76" />

      <g stroke="#C89B4F" strokeWidth="1.05" opacity="0.88" strokeLinejoin="miter">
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

        <path d="M196 62V42H210V62" />
        <path d="M210 62V24H216V18H224V24H230V62" />
        <path d="M220 18V9" />
        <path d="M230 62V36H246V62" />
        <path d="M246 62V28L260 34V62" />
        <path d="M260 62V31H276V62" />
        <path d="M276 62V21H282V15H290V21H296V62" />
        <path d="M286 15V8" />
        <path d="M296 62V40H314V62" />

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

/**
 * Metropolitan Skyscraper Silhouette & Twilight Star Crest for headers & RSVP.
 */
export function TwilightSkylineCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="8" y1="34" x2="272" y2="34" stroke="#E4B96A" strokeWidth="0.9" opacity="0.6" />
      {/* Central twin skyscraper spires */}
      <path
        d="M98 34 V24 H108 V18 H118 V34 M118 34 V14 H125 V9 H133 V14 H140 V34 M129 9 V3 M140 34 V16 H148 V11 H156 V16 H162 V34 M152 11 V5 M162 34 V22 H174 V26 H182 V34"
        stroke="#E4B96A"
        strokeWidth="1.2"
        fill="rgba(228, 185, 106, 0.14)"
      />
      {/* Twinkling evening twilight stars */}
      <path d="M84 12 L85.3 15.2 L88.5 16.5 L85.3 17.8 L84 21 L82.7 17.8 L79.5 16.5 L82.7 15.2 Z" fill="#F5D799" />
      <path d="M196 10 L197.3 13.2 L200.5 14.5 L197.3 15.8 L196 19 L194.7 15.8 L191.5 14.5 L194.7 13.2 Z" fill="#F5D799" />
      <circle cx="110" cy="10" r="1.1" fill="#F5D799" opacity="0.8" />
      <circle cx="174" cy="14" r="1.1" fill="#F5D799" opacity="0.8" />
    </svg>
  );
}

/**
 * Bespoke Twilight Date Icon — Modern skyline calendar tablet with evening crescent star.
 */
export function TwilightDateIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect
        x="4.5"
        y="6.5"
        width="19"
        height="17.5"
        rx="3"
        stroke="#E4B96A"
        strokeWidth="1.4"
        fill="rgba(228, 185, 106, 0.1)"
      />
      <path d="M4.5 11.5 H23.5" stroke="#E4B96A" strokeWidth="1.2" />
      <path d="M9.5 4 V8.2 M18.5 4 V8.2" stroke="#E4B96A" strokeWidth="1.45" strokeLinecap="round" />
      {/* Evening star inside date card */}
      <path
        d="M14 13.6 L15.3 16.7 L18.4 18 L15.3 19.3 L14 22.4 L12.7 19.3 L9.6 18 L12.7 16.7 Z"
        fill="#FAF6EE"
      />
    </svg>
  );
}

/**
 * Bespoke Twilight Time Icon — Dusk-to-night metropolitan horizon clock dial.
 */
export function TwilightTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="14" cy="14" r="9.5" stroke="#E4B96A" strokeWidth="1.4" fill="rgba(228, 185, 106, 0.1)" />
      <path d="M14 4.5 V6.4 M23.5 14 H21.6 M14 23.5 V21.6 M4.5 14 H6.4" stroke="#E4B96A" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M14 9 V14 L18 16.4" stroke="#FAF6EE" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="14" r="1.25" fill="#E4B96A" />
    </svg>
  );
}

/**
 * Bespoke Twilight Rooftop Location Icon — Illuminated penthouse skyscraper towers & crescent.
 */
export function TwilightRooftopIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 23 V13.5 H10 V23" stroke="#E4B96A" strokeWidth="1.35" fill="rgba(228,185,106,0.12)" />
      <path d="M10 23 V8 H14 V5.5 L18 8 V23" stroke="#FAF6EE" strokeWidth="1.4" fill="rgba(228,185,106,0.2)" />
      <path d="M18 23 V12 H23 V23" stroke="#E4B96A" strokeWidth="1.35" fill="rgba(228,185,106,0.12)" />
      <path d="M14 3.5 V5.5 M3.5 23 H24.5" stroke="#E4B96A" strokeWidth="1.35" strokeLinecap="round" />
      {/* Tiny skyscraper window lights */}
      <rect x="12.5" y="11" width="1.4" height="1.4" fill="#FAF6EE" />
      <rect x="15.1" y="11" width="1.4" height="1.4" fill="#FAF6EE" />
      <rect x="12.5" y="14.5" width="1.4" height="1.4" fill="#E4B96A" />
      <rect x="15.1" y="14.5" width="1.4" height="1.4" fill="#E4B96A" />
    </svg>
  );
}

/**
 * Bespoke Rooftop Evening Phase Icons for the Rundown Itinerary:
 *  - "cocktail": Rooftop sunset welcome glass
 *  - "toast": Sky-lounge dinner & warm horizon
 *  - "citylight": Night skyline acoustic stars
 */
export function TwilightHourIconSvg({
  variant,
  className,
}: {
  variant: "cocktail" | "toast" | "citylight";
  className?: string;
}) {
  if (variant === "cocktail") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M5.5 6.5 H18.5 L12 13.5 Z" stroke="#E4B96A" strokeWidth="1.35" fill="rgba(228,185,106,0.2)" strokeLinejoin="round" />
        <path d="M12 13.5 V19.5 M8.5 19.5 H15.5" stroke="#FAF6EE" strokeWidth="1.35" strokeLinecap="round" />
        <circle cx="13.5" cy="9" r="1.1" fill="#FAF6EE" />
      </svg>
    );
  }
  if (variant === "citylight") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M12 4 L13.8 9.2 L19 11 L13.8 12.8 L12 18 L10.2 12.8 L5 11 L10.2 9.2 Z" stroke="#E4B96A" strokeWidth="1.3" fill="rgba(228,185,106,0.24)" />
        <circle cx="17.5" cy="6.2" r="1.1" fill="#FAF6EE" />
        <circle cx="6.8" cy="17.5" r="1" fill="#FAF6EE" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4.5 18.5 V12 H9.5 V18.5 M9.5 18.5 V7.5 H14.5 V18.5 M14.5 18.5 V10.5 H19.5 V18.5" stroke="#E4B96A" strokeWidth="1.3" fill="rgba(228,185,106,0.16)" />
      <path d="M3.5 18.5 H20.5" stroke="#FAF6EE" strokeWidth="1.35" strokeLinecap="round" />
      <circle cx="12" cy="4.5" r="1.2" fill="#FAF6EE" />
    </svg>
  );
}

/**
 * Radiant Twilight Star Bullet for the Midnight Sky-Lounge Entertainment Panel.
 */
export function TwilightStarBulletSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M10 2.6 L11.8 8.2 L17.4 10 L11.8 11.8 L10 17.4 L8.2 11.8 L2.6 10 L8.2 8.2 Z"
        stroke="#E4B96A"
        strokeWidth="1.2"
        fill="rgba(228, 185, 106, 0.28)"
      />
      <circle cx="10" cy="10" r="1.4" fill="#FAF6EE" />
    </svg>
  );
}
