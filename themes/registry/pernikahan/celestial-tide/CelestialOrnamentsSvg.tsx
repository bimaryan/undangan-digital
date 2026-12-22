import React from "react";

/**
 * Frosted Vellum Celestial Astrolabe & Star-Chart Belly Band Artwork:
 * Delicate gilded gold constellation lines, oceanic horizon ripples, and astrolabe arcs
 * flanking the Antique Gold Sea-Fan Wax Seal on the cover.
 */
export function CelestialAstrolabeBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <line x1="0" y1="6" x2="420" y2="6" stroke="#D8B262" strokeWidth="0.75" strokeOpacity="0.62" />
      <line x1="0" y1="52" x2="420" y2="52" stroke="#D8B262" strokeWidth="0.75" strokeOpacity="0.62" />

      {/* Left constellation map & starlight nodes */}
      <g stroke="#E9CA7E" strokeWidth="0.9" strokeOpacity="0.78">
        <path d="M18 38 L46 22 L78 32 L106 16 L138 28" />
        <path d="M46 22 L62 44 L96 40" strokeOpacity="0.52" />
      </g>
      <g fill="#F6E2AC">
        <circle cx="18" cy="38" r="1.9" />
        <circle cx="46" cy="22" r="2.2" />
        <circle cx="78" cy="32" r="1.7" />
        <circle cx="106" cy="16" r="2.3" />
        <circle cx="138" cy="28" r="1.8" />
        <circle cx="62" cy="44" r="1.4" fill="#FAF9F5" />
        <circle cx="96" cy="40" r="1.5" fill="#FAF9F5" />
      </g>

      {/* Center astronomical meridian rings framing the sea-fan wax seal */}
      <g stroke="#D8B262" strokeWidth="0.95" strokeOpacity="0.7">
        <circle cx="210" cy="29" r="26" strokeDasharray="2.5 3" />
        <circle cx="210" cy="29" r="20" strokeOpacity="0.48" />
        <path d="M168 29 Q188 18 210 29 T252 29" strokeOpacity="0.6" />
      </g>

      {/* Right constellation map & gentle tidal waves */}
      <g stroke="#E9CA7E" strokeWidth="0.9" strokeOpacity="0.78">
        <path d="M282 28 L314 16 L342 32 L374 22 L402 38" />
        <path d="M324 40 L358 44 L374 22" strokeOpacity="0.52" />
      </g>
      <g fill="#F6E2AC">
        <circle cx="282" cy="28" r="1.8" />
        <circle cx="314" cy="16" r="2.3" />
        <circle cx="342" cy="32" r="1.7" />
        <circle cx="374" cy="22" r="2.2" />
        <circle cx="402" cy="38" r="1.9" />
        <circle cx="324" cy="40" r="1.5" fill="#FAF9F5" />
        <circle cx="358" cy="44" r="1.4" fill="#FAF9F5" />
      </g>
    </svg>
  );
}

/**
 * Celestial Star-Compass, Pearls & Tidal Wave Divider
 */
export function CelestialCompassDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 13 Q34 8 64 13" stroke="#D8B262" strokeWidth="0.95" strokeOpacity="0.72" />
      <path d="M116 13 Q146 8 172 13" stroke="#D8B262" strokeWidth="0.95" strokeOpacity="0.72" />
      <circle cx="68" cy="12" r="1.8" fill="#FAF9F5" />
      <circle cx="112" cy="12" r="1.8" fill="#FAF9F5" />
      {/* 4-point celestial compass star */}
      <path
        d="M90 2 L92.3 9.7 L100 12 L92.3 14.3 L90 22 L87.7 14.3 L80 12 L87.7 9.7 Z"
        fill="#F3D997"
        stroke="#C49A42"
        strokeWidth="0.7"
      />
      <circle cx="90" cy="12" r="1.7" fill="#102238" />
    </svg>
  );
}

/**
 * Astronomical Crescent, Astrolabe Rings & Ocean Horizon Crest for Hero & Section 3 Header.
 */
export function CelestialObservatoryCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 26 Q56 18 100 26" stroke="#E8C97E" strokeWidth="0.9" strokeOpacity="0.6" />
      <path d="M180 26 Q224 18 264 26" stroke="#E8C97E" strokeWidth="0.9" strokeOpacity="0.6" />
      {/* Astrolabe outer meridian */}
      <circle cx="140" cy="21" r="16" stroke="#E8C97E" strokeWidth="1" strokeDasharray="2 2.5" strokeOpacity="0.75" />
      {/* Luminous Crescent Moon */}
      <path
        d="M144 10.5 A10 10 0 1 0 149 27.5 A7.8 7.8 0 1 1 144 10.5 Z"
        fill="#F3D997"
      />
      {/* Companion North Star */}
      <path
        d="M146.5 14 L147.6 17.4 L151 18.5 L147.6 19.6 L146.5 23 L145.4 19.6 L142 18.5 L145.4 17.4 Z"
        fill="#FAF9F5"
      />
      <circle cx="110" cy="24" r="1.6" fill="#FAF9F5" />
      <circle cx="170" cy="24" r="1.6" fill="#FAF9F5" />
    </svg>
  );
}

/**
 * Bespoke Akad Nikah Sanctuary Icon — Gilded crescent arch & twin union rings.
 */
export function CelestialAkadIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M5.5 22.5 V12.5 C5.5 7.8 9.3 4.8 14 4.8 C18.7 4.8 22.5 7.8 22.5 12.5 V22.5"
        stroke="#D8B262"
        strokeWidth="1.35"
        fill="rgba(216,178,98,0.1)"
      />
      <circle cx="12" cy="15.5" r="3.4" stroke="#F3D997" strokeWidth="1.3" />
      <circle cx="16" cy="15.5" r="3.4" stroke="#FAF9F5" strokeWidth="1.3" />
      <path d="M14 7.5 L14.7 9.4 L16.6 10.1 L14.7 10.8 L14 12.7 L13.3 10.8 L11.4 10.1 L13.3 9.4 Z" fill="#F3D997" />
      <line x1="4" y1="22.5" x2="24" y2="22.5" stroke="#D8B262" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Resepsi Ocean Gala Icon — Glowing seaside lantern over tidal horizon.
 */
export function CelestialResepsiIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M14 4 V7" stroke="#D8B262" strokeWidth="1.3" strokeLinecap="round" />
      <path
        d="M9.5 10.5 L14 7 L18.5 10.5 V17.5 L14 20.5 L9.5 17.5 Z"
        stroke="#F3D997"
        strokeWidth="1.35"
        fill="rgba(243,217,151,0.16)"
      />
      <circle cx="14" cy="13.8" r="2.1" fill="#FAF9F5" />
      <path d="M4.5 23 Q9.2 20.8 14 23 T23.5 23" stroke="#D8B262" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Maritime Compass Map Pin Icon.
 */
export function CelestialCompassPinSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="11" cy="11" r="8.2" stroke="#F3D997" strokeWidth="1.3" />
      <path d="M11 4.8 L12.8 9.2 L17.2 11 L12.8 12.8 L11 17.2 L9.2 12.8 L4.8 11 L9.2 9.2 Z" fill="#F3D997" />
      <circle cx="11" cy="11" r="1.6" fill="#102238" />
    </svg>
  );
}
