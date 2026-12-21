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

/**
 * Custom Celestial Date Icon (Hari & Tanggal):
 * Starlit arched calendar tablet with golden crescent moon & twinkling star.
 */
export function CelestialDateIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect
        x="4.5"
        y="6.5"
        width="19"
        height="17"
        rx="3.2"
        stroke="#E7CA88"
        strokeWidth="1.35"
        fill="rgba(231, 202, 136, 0.08)"
      />
      <path d="M4.5 11.5H23.5" stroke="#E7CA88" strokeWidth="1.15" />
      <path d="M9.5 4.2V8M18.5 4.2V8" stroke="#E7CA88" strokeWidth="1.45" strokeLinecap="round" />
      {/* Miniature golden crescent moon & 4-point star inside calendar */}
      <path
        d="M15.4 14.3C13.6 14.3 12.1 15.8 12.1 17.6C12.1 19.4 13.6 20.9 15.4 20.9C16.2 20.9 16.9 20.6 17.5 20.1C16.9 20.2 16.3 20.1 15.8 19.8C14.7 19.1 14.3 17.7 14.9 16.5C15.2 15.9 15.8 15.4 16.5 15.2C16.1 14.6 15.8 14.3 15.4 14.3Z"
        fill="#F4DC9E"
      />
      <path
        d="M18.3 13.6L18.8 15.1L20.3 15.6L18.8 16.1L18.3 17.6L17.8 16.1L16.3 15.6L17.8 15.1L18.3 13.6Z"
        fill="#F4DC9E"
      />
      <circle cx="9.2" cy="17.5" r="1.1" fill="#A9BFA2" />
    </svg>
  );
}

/**
 * Custom Celestial Time Icon (Waktu Pelaksanaan):
 * Starlight astrolabe timepiece with crescent accent & golden star hands.
 */
export function CelestialTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <circle
        cx="14"
        cy="14.5"
        r="9.2"
        stroke="#E7CA88"
        strokeWidth="1.35"
        fill="rgba(231, 202, 136, 0.08)"
      />
      <circle
        cx="14"
        cy="14.5"
        r="6.8"
        stroke="#A9BFA2"
        strokeWidth="0.75"
        strokeDasharray="1.6 2.2"
      />
      {/* Top crown ring */}
      <path d="M12.2 4.2H15.8M14 4.2V5.3" stroke="#E7CA88" strokeWidth="1.3" strokeLinecap="round" />
      {/* Cardinal star ticks */}
      <circle cx="14" cy="7.6" r="0.9" fill="#F4DC9E" />
      <circle cx="20.9" cy="14.5" r="0.9" fill="#F4DC9E" />
      <circle cx="14" cy="21.4" r="0.9" fill="#F4DC9E" />
      <circle cx="7.1" cy="14.5" r="0.9" fill="#F4DC9E" />
      {/* Clock hands */}
      <path d="M14 14.5V10.1" stroke="#F6E2AE" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M14 14.5L17.4 16.4" stroke="#E7CA88" strokeWidth="1.35" strokeLinecap="round" />
      <circle cx="14" cy="14.5" r="1.4" fill="#F4DC9E" />
    </svg>
  );
}

/**
 * Custom Celestial Location Icon (Tempat Acara):
 * Royal arched pavilion pin crowned with a miniature prince crown & sage olive sprigs.
 */
export function CelestialLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Miniature prince crown above pin */}
      <path
        d="M10.4 7.8L9.8 5.2L12.1 6.4L14 4.2L15.9 6.4L18.2 5.2L17.6 7.8H10.4Z"
        fill="#F4DC9E"
        stroke="#E7CA88"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
      {/* Royal arch location teardrop */}
      <path
        d="M14 9.2C10.3 9.2 7.5 12 7.5 15.6C7.5 19.8 14 24.4 14 24.4C14 24.4 20.5 19.8 20.5 15.6C20.5 12 17.7 9.2 14 9.2Z"
        stroke="#E7CA88"
        strokeWidth="1.35"
        fill="rgba(231, 202, 136, 0.1)"
      />
      {/* Starlight 4-point spark inside location pin */}
      <path
        d="M14 12.3L14.9 14.7L17.3 15.6L14.9 16.5L14 18.9L13.1 16.5L10.7 15.6L13.1 14.7L14 12.3Z"
        fill="#F4DC9E"
      />
      {/* Subtle sage olive leaves cradling the base */}
      <path d="M6.4 22.8C7.8 21.8 9.4 21.8 10.6 22.8C9.2 23.8 7.6 23.8 6.4 22.8Z" fill="#9BB594" />
      <path d="M21.6 22.8C20.2 21.8 18.6 21.8 17.4 22.8C18.8 23.8 20.4 23.8 21.6 22.8Z" fill="#9BB594" />
    </svg>
  );
}
