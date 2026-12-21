"use client";

import React from "react";

/**
 * Minimalist coastal horizon & calm tide ripple illustration for the warm taupe
 * matte envelope inner liner — crisp ivory paper with Champagne Gold hills/shoreline
 * and Deep Slate Navy ocean ripples.
 */
export function CoastalHorizonLinerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="280" height="260" fill="#FDFCF9" />
      <rect width="280" height="128" fill="url(#chSkyWash)" />
      <defs>
        <linearGradient id="chSkyWash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F5F0E6" />
        </linearGradient>
      </defs>

      <path
        d="M12 126 C44 114, 68 106, 98 118 C120 126, 134 116, 162 119 C188 122, 214 112, 248 124 L276 126"
        stroke="#C7A56B"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.88"
      />
      <line x1="8" y1="128" x2="272" y2="128" stroke="#C7A56B" strokeWidth="1.15" opacity="0.82" />

      <g className="ch-liner-waves-a">
        <path d="M18 136 C68 134, 128 137, 246 135" stroke="#465A6E" strokeWidth="1.15" strokeLinecap="round" opacity="0.76" />
        <path d="M36 144 C94 142, 162 145, 224 143" stroke="#2C3E50" strokeWidth="1.2" strokeLinecap="round" opacity="0.68" />
        <path d="M22 154 C84 150, 140 158, 256 151" stroke="#465A6E" strokeWidth="1.25" strokeLinecap="round" opacity="0.78" />
        <path d="M48 164 C104 161, 168 166, 232 162" stroke="#2C3E50" strokeWidth="1.1" strokeLinecap="round" opacity="0.62" />
      </g>

      <g className="ch-liner-waves-b">
        <path d="M14 178 C66 168, 124 184, 184 176 C222 171, 248 175, 268 180" stroke="#C7A56B" strokeWidth="1.4" strokeLinecap="round" opacity="0.92" />
        <path d="M16 194 C78 182, 134 202, 198 190 C230 184, 252 190, 270 196" stroke="#B89458" strokeWidth="1.35" strokeLinecap="round" opacity="0.88" />
        <path d="M20 212 C86 198, 152 218, 224 206 C246 202, 260 206, 272 211" stroke="#C7A56B" strokeWidth="1.3" strokeLinecap="round" opacity="0.82" />
        <path d="M28 229 C96 218, 162 234, 238 224" stroke="#465A6E" strokeWidth="1.05" strokeLinecap="round" opacity="0.52" />
      </g>
    </svg>
  );
}

/**
 * Fine Champagne Gold tide-ripple lines printed across the translucent Frosted Vellum Belly Band.
 */
export function VellumWaveBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 260 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 16 C42 6, 86 24, 132 15 C176 7, 218 22, 260 13" stroke="#C7A56B" strokeWidth="1.2" opacity="0.82" />
      <path d="M0 26 C48 15, 92 34, 138 25 C182 17, 222 32, 260 23" stroke="#B99457" strokeWidth="1.25" opacity="0.88" />
      <path d="M0 37 C46 26, 94 45, 142 35 C186 27, 224 41, 260 33" stroke="#C7A56B" strokeWidth="1.2" opacity="0.85" />
      <path d="M0 48 C50 38, 96 55, 146 46 C190 38, 228 52, 260 44" stroke="#B99457" strokeWidth="1.15" opacity="0.78" />
      <path d="M0 57 C54 48, 102 63, 152 55 C196 48, 232 60, 260 53" stroke="#C7A56B" strokeWidth="1.0" opacity="0.65" />
    </svg>
  );
}

/**
 * Subtle coastal wave rule with miniature compass star for section headings.
 */
export function TideDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M4 9 C24 4, 44 14, 68 9" stroke="#C7A56B" strokeWidth="1.15" strokeLinecap="round" opacity="0.85" />
      <path d="M112 9 C136 4, 156 14, 176 9" stroke="#C7A56B" strokeWidth="1.15" strokeLinecap="round" opacity="0.85" />
      <path d="M90 2 L92 7.2 L97.2 9 L92 10.8 L90 16 L88 10.8 L82.8 9 L88 7.2 Z" fill="#C7A56B" />
      <circle cx="90" cy="9" r="1.4" fill="#FAF8F3" />
    </svg>
  );
}

/**
 * Wide Resort Magazine Panorama Header: Sun rising/setting over coastal headlands & ocean ripples.
 */
export function CoastalHorizonMastheadSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 420 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Half-sun glow rising over horizon */}
      <path
        d="M174 44 A36 36 0 0 1 246 44"
        fill="rgba(224, 197, 146, 0.24)"
        stroke="#C7A56B"
        strokeWidth="1.05"
      />
      {/* Delicate sun rays */}
      <g stroke="#C7A56B" strokeWidth="0.85" strokeLinecap="round" opacity="0.72">
        <line x1="210" y1="2" x2="210" y2="9" />
        <line x1="184" y1="8" x2="188" y2="14" />
        <line x1="236" y1="8" x2="232" y2="14" />
        <line x1="164" y1="22" x2="171" y2="26" />
        <line x1="256" y1="22" x2="249" y2="26" />
      </g>
      {/* Distant coastal cape silhouettes */}
      <path
        d="M24 44 C64 34, 96 30, 134 40 C150 44, 162 42, 174 44"
        stroke="#8FA595"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M246 44 C268 41, 286 35, 316 32 C346 29, 372 38, 396 44"
        stroke="#8FA595"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Crisp ocean horizon line */}
      <line x1="8" y1="44" x2="412" y2="44" stroke="#2C3E50" strokeWidth="0.9" opacity="0.48" />
      {/* Calm ocean reflection ripples */}
      <path d="M58 53 C118 49, 162 56, 210 52 C258 48, 304 56, 362 52" stroke="#C7A56B" strokeWidth="1.1" strokeLinecap="round" opacity="0.78" />
      <path d="M106 62 C152 59, 184 64, 210 61 C236 58, 268 64, 314 61" stroke="#465A6E" strokeWidth="0.95" strokeLinecap="round" opacity="0.52" />
      <path d="M156 70 C184 68, 236 68, 264 70" stroke="#C7A56B" strokeWidth="0.9" strokeLinecap="round" opacity="0.62" />
    </svg>
  );
}

/**
 * Custom Coastal Horizon Date Icon (Hari & Tanggal):
 * Nautical brass calendar tablet with compass north-star & ocean wave footer.
 */
export function CoastalDateIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="4.5" y="6.8" width="19" height="16.4" rx="3" stroke="#E7CEA0" strokeWidth="1.3" fill="rgba(231,206,160,0.08)" />
      <path d="M4.5 11.4H23.5" stroke="#E7CEA0" strokeWidth="1.05" />
      <path d="M9.5 4.2V8.2M18.5 4.2V8.2" stroke="#E7CEA0" strokeWidth="1.4" strokeLinecap="round" />
      {/* Miniature 4-point nautical compass star */}
      <path d="M14 13.4L15 16L17.6 17L15 18L14 20.6L13 18L10.4 17L13 16Z" fill="#FAF8F3" />
      <path d="M7.8 20.8C10 19.8 12 21.4 14 20.6C16 19.8 18 21.4 20.2 20.4" stroke="#A8C0AF" strokeWidth="0.95" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Custom Coastal Horizon Time Icon (Waktu Pelaksanaan):
 * Coastal sunset sundial & tide-horizon timepiece.
 */
export function CoastalTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <circle cx="14" cy="14" r="9.2" stroke="#E7CEA0" strokeWidth="1.3" fill="rgba(231,206,160,0.08)" />
      <circle cx="14" cy="14" r="6.8" stroke="#A8C0AF" strokeWidth="0.7" strokeDasharray="1.8 1.8" />
      {/* Horizon sea line across lower third */}
      <path d="M6.8 17.6H21.2" stroke="#A8C0AF" strokeWidth="0.95" />
      <path d="M9.2 19.8C11.4 19 13 20.4 15.2 19.6C16.8 19 18 19.8 19 19.4" stroke="#E7CEA0" strokeWidth="0.85" strokeLinecap="round" />
      {/* Clock hands pointing to golden hour */}
      <path d="M14 14V9.6M14 14L17.6 15.6" stroke="#FAF8F3" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="14" cy="14" r="1.25" fill="#E7CEA0" />
    </svg>
  );
}

/**
 * Custom Coastal Horizon Location Icon (Lokasi Acara):
 * Seaside pavilion silhouette & beacon over calm coastal tide waves.
 */
export function CoastalLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Seaside beach pavilion roof */}
      <path d="M5.5 13.8L14 7.4L22.5 13.8H5.5Z" stroke="#E7CEA0" strokeWidth="1.25" strokeLinejoin="round" fill="rgba(231,206,160,0.16)" />
      {/* Pavilion columns */}
      <path d="M8.4 13.8V20.2M19.6 13.8V20.2M12.2 13.8V20.2M15.8 13.8V20.2" stroke="#FAF8F3" strokeWidth="1.15" strokeLinecap="round" />
      {/* Beacon star above pavilion */}
      <circle cx="14" cy="5" r="1.15" fill="#E7CEA0" />
      {/* Ocean shoreline ripples beneath */}
      <path d="M4.5 20.8C7.5 19.6 10.5 22 14 20.8C17.5 19.6 20.5 22 23.5 20.8" stroke="#A8C0AF" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M7.5 23.4C10.5 22.6 13.5 24 16.5 23.2C18.5 22.7 19.8 23.4 20.8 23.2" stroke="#E7CEA0" strokeWidth="0.95" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Solar Phase Icons for the Coastal Sun-to-Sunset Itinerary (Afternoon -> Golden Hour -> Starlit Shore).
 */
export function CoastalSolarPhaseIconSvg({
  phase,
  className,
}: {
  phase: "afternoon" | "sunset" | "evening";
  className?: string;
}) {
  if (phase === "afternoon") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" stroke="#B68E48" strokeWidth="1.4" fill="rgba(224,197,146,0.34)" />
        <path
          d="M12 3.5V5.6M12 18.4V20.5M3.5 12H5.6M18.4 12H20.5M6 6L7.5 7.5M16.5 16.5L18 18M18 6L16.5 7.5M7.5 16.5L6 18"
          stroke="#B68E48"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (phase === "sunset") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M7.2 14.8A4.8 4.8 0 0 1 16.8 14.8" stroke="#C58B42" strokeWidth="1.4" fill="rgba(224,180,112,0.34)" />
        <path d="M12 5.6V7.6M6.8 8.2L8.1 9.5M17.2 8.2L15.9 9.5" stroke="#C58B42" strokeWidth="1.25" strokeLinecap="round" />
        <path d="M3.8 15.2H20.2" stroke="#2C3E50" strokeWidth="1.25" strokeLinecap="round" />
        <path d="M6.4 18.2C8.8 17.2 11.2 19.2 14 18.2C15.8 17.6 17 18.4 18 18.1" stroke="#8FA595" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M15.4 14.8A5.8 5.8 0 0 1 9.2 5.4A6.2 6.2 0 1 0 18.6 14.6A5.6 5.6 0 0 1 15.4 14.8Z"
        stroke="#2C3E50"
        strokeWidth="1.35"
        fill="rgba(44,62,80,0.14)"
      />
      <path d="M16.5 5.2L17.1 6.7L18.6 7.3L17.1 7.9L16.5 9.4L15.9 7.9L14.4 7.3L15.9 6.7Z" fill="#C7A56B" />
    </svg>
  );
}

/**
 * Vintage Resort Postcard Cancellation Stamp for the Section 3 Seaside Postcard RSVP.
 */
export function CoastalPostmarkSvg({
  className,
  subtitle = "RESORT EDITION",
}: {
  className?: string;
  subtitle?: string;
}) {
  const shortSub = subtitle.length > 18 ? `${subtitle.slice(0, 17).trim()}…` : subtitle;
  return (
    <svg viewBox="0 0 132 72" fill="none" className={className} aria-hidden="true">
      {/* Circular maritime postmark */}
      <circle cx="36" cy="36" r="29" stroke="#2C3E50" strokeWidth="1.1" strokeOpacity="0.45" />
      <circle cx="36" cy="36" r="23.5" stroke="#2C3E50" strokeWidth="0.7" strokeDasharray="2 2" strokeOpacity="0.42" />
      <text
        x="36"
        y="25"
        textAnchor="middle"
        fill="#2C3E50"
        fillOpacity="0.58"
        fontSize="5.4"
        fontWeight="700"
        letterSpacing="1.1"
        fontFamily='"Cinzel", Georgia, serif'
      >
        COASTAL POST
      </text>
      <path d="M36 28.5L37.4 33.4L42.2 34.8L37.4 36.2L36 41L34.6 36.2L29.8 34.8L34.6 33.4Z" fill="#B89352" fillOpacity="0.75" />
      <text
        x="36"
        y="50"
        textAnchor="middle"
        fill="#2C3E50"
        fillOpacity="0.56"
        fontSize="4.6"
        fontWeight="700"
        letterSpacing="0.8"
      >
        {shortSub}
      </text>
      {/* Wavy postal cancellation lines */}
      <g stroke="#2C3E50" strokeWidth="0.95" strokeOpacity="0.34" strokeLinecap="round">
        <path d="M70 22 C82 17, 94 27, 106 22 C114 19, 121 21, 127 23" />
        <path d="M70 31 C82 26, 94 36, 106 31 C114 28, 121 30, 127 32" />
        <path d="M70 40 C82 35, 94 45, 106 40 C114 37, 121 39, 127 41" />
        <path d="M70 49 C82 44, 94 54, 106 49 C114 46, 121 48, 127 50" />
      </g>
    </svg>
  );
}
