import React from "react";

/**
 * Frosted Vellum Belly Band Artwork:
 * Champagne-gold celestial constellations, crescent moon, botanical olive wreath
 * & twinkling stars echoing the translucent Doa & RSVP belly band.
 */
export function VellumCelestialBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Delicate champagne-gold top & bottom hairline rails */}
      <line x1="0" y1="5" x2="420" y2="5" stroke="#BA954E" strokeWidth="0.7" strokeOpacity="0.56" />
      <line x1="0" y1="53" x2="420" y2="53" stroke="#BA954E" strokeWidth="0.7" strokeOpacity="0.56" />

      {/* Left constellation lines & stars */}
      <g stroke="#B38D47" strokeWidth="0.8" strokeOpacity="0.72">
        <path d="M18 38L42 22L68 30L94 16L118 28" />
        <path d="M42 22L54 44L84 42" strokeOpacity="0.52" />
      </g>
      <g fill="#C49E56" fillOpacity="0.86">
        <circle cx="18" cy="38" r="1.8" />
        <circle cx="42" cy="22" r="2.1" />
        <circle cx="68" cy="30" r="1.7" />
        <circle cx="94" cy="16" r="2.2" />
        <circle cx="118" cy="28" r="1.6" />
        <circle cx="54" cy="44" r="1.4" />
        <circle cx="84" cy="42" r="1.6" />
      </g>

      {/* Left olive sprig curving toward center */}
      <g stroke="#8F9E84" strokeWidth="0.95" strokeLinecap="round" strokeOpacity="0.85">
        <path d="M132 46C144 38 154 28 164 16" />
        <path d="M142 38C136 35 133 31 132 27C137 28 141 32 142 38Z" />
        <path d="M150 30C156 28 160 25 162 21C157 22 152 25 150 30Z" />
      </g>

      {/* Center delicate crescent & star burst behind the golden crown seal */}
      <g stroke="#B8924C" strokeWidth="0.9" strokeOpacity="0.65">
        <circle cx="210" cy="29" r="20" strokeDasharray="2 3" />
      </g>

      {/* Right olive sprig curving toward center */}
      <g stroke="#8F9E84" strokeWidth="0.95" strokeLinecap="round" strokeOpacity="0.85">
        <path d="M288 46C276 38 266 28 256 16" />
        <path d="M278 38C284 35 287 31 288 27C283 28 279 32 278 38Z" />
        <path d="M270 30C264 28 260 25 258 21C263 22 268 25 270 30Z" />
      </g>

      {/* Right constellation lines & stars */}
      <g stroke="#B38D47" strokeWidth="0.8" strokeOpacity="0.72">
        <path d="M302 28L326 16L352 30L378 22L402 38" />
        <path d="M378 22L366 44L336 42" strokeOpacity="0.52" />
      </g>
      <g fill="#C49E56" fillOpacity="0.86">
        <circle cx="302" cy="28" r="1.6" />
        <circle cx="326" cy="16" r="2.2" />
        <circle cx="352" cy="30" r="1.7" />
        <circle cx="378" cy="22" r="2.1" />
        <circle cx="402" cy="38" r="1.8" />
        <circle cx="366" cy="44" r="1.4" />
        <circle cx="336" cy="42" r="1.6" />
      </g>
    </svg>
  );
}

/**
 * Champagne-Gold Little Prince Crown, Crescent & Olive Sprig Hairline Divider
 */
export function CelestialCrownDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="8" y1="13" x2="68" y2="13" stroke="#C5A059" strokeWidth="0.95" strokeOpacity="0.74" />
      <line x1="112" y1="13" x2="172" y2="13" stroke="#C5A059" strokeWidth="0.95" strokeOpacity="0.74" />
      {/* Tiny sage olive leaf flourishes */}
      <path d="M56 13C59 9.5 63 8.5 67 9.5C64 12.5 60 14 56 13Z" fill="#7D9477" fillOpacity="0.72" />
      <path d="M124 13C121 9.5 117 8.5 113 9.5C116 12.5 120 14 124 13Z" fill="#7D9477" fillOpacity="0.72" />
      {/* Center delicate golden prince crown */}
      <path
        d="M80 17L78 9L84 12.5L90 6.5L96 12.5L102 9L100 17H80Z"
        stroke="#B89047"
        strokeWidth="1.2"
        strokeLinejoin="round"
        fill="rgba(212, 178, 106, 0.24)"
      />
      <line x1="79.5" y1="19.5" x2="100.5" y2="19.5" stroke="#B89047" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="90" cy="4.2" r="1.2" fill="#C5A059" />
    </svg>
  );
}
