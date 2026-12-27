import React from "react";

/**
 * Jet-Black & 24K Gold Baroque Damask Ribbon Sash Artwork:
 * Ornate gilded Rococo filigree flourishes flanking the 24K Gold Royal Crest Wax Seal.
 */
export function VersaillesBaroqueBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <line x1="0" y1="6" x2="420" y2="6" stroke="#D9B258" strokeWidth="0.9" strokeOpacity="0.72" />
      <line x1="0" y1="52" x2="420" y2="52" stroke="#D9B258" strokeWidth="0.9" strokeOpacity="0.72" />
      <line x1="0" y1="10" x2="420" y2="10" stroke="#F6DF9C" strokeWidth="0.45" strokeOpacity="0.42" />
      <line x1="0" y1="48" x2="420" y2="48" stroke="#F6DF9C" strokeWidth="0.45" strokeOpacity="0.42" />

      {/* Left 24K Gold Baroque Rococo Scrollwork */}
      <g stroke="#E9C772" strokeWidth="1.05" strokeLinecap="round" strokeOpacity="0.86">
        <path d="M14 29 C32 14 54 14 70 29 C86 44 108 44 128 29 C142 18 156 18 168 29" />
        <path d="M24 29 C38 40 52 40 66 29 M88 29 C102 18 116 18 130 29" strokeOpacity="0.62" />
        <path d="M48 29 L54 23 L60 29 L54 35 Z" fill="rgba(246,223,156,0.22)" />
        <path d="M108 29 L114 23 L120 29 L114 35 Z" fill="rgba(246,223,156,0.22)" />
      </g>

      {/* Center Royal Crest Halo */}
      <circle cx="210" cy="29" r="25" stroke="#D9B258" strokeWidth="1" strokeDasharray="2 3" strokeOpacity="0.72" />

      {/* Right 24K Gold Baroque Rococo Scrollwork */}
      <g stroke="#E9C772" strokeWidth="1.05" strokeLinecap="round" strokeOpacity="0.86">
        <path d="M252 29 C264 18 278 18 292 29 C312 44 334 44 350 29 C366 14 388 14 406 29" />
        <path d="M290 29 C304 18 318 18 332 29 M354 29 C368 40 382 40 396 29" strokeOpacity="0.62" />
        <path d="M300 29 L306 23 L312 29 L306 35 Z" fill="rgba(246,223,156,0.22)" />
        <path d="M360 29 L366 23 L372 29 L366 35 Z" fill="rgba(246,223,156,0.22)" />
      </g>
    </svg>
  );
}

/**
 * Royal Versailles Palace Crown & Chandelier Pediment Crest for Hero & Section 3 Header.
 */
export function VersaillesPalaceCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 27 C48 18 76 32 104 24" stroke="#D9B258" strokeWidth="0.95" strokeOpacity="0.72" />
      <path d="M176 24 C204 32 232 18 266 27" stroke="#D9B258" strokeWidth="0.95" strokeOpacity="0.72" />
      {/* Royal Palace Crown */}
      <path
        d="M118 30 L114 15 L127 21 L140 8 L153 21 L166 15 L162 30 Z"
        stroke="#F6DF9C"
        strokeWidth="1.3"
        fill="rgba(217, 178, 88, 0.22)"
      />
      <line x1="115" y1="34" x2="165" y2="34" stroke="#D9B258" strokeWidth="1.25" />
      <circle cx="140" cy="6" r="2" fill="#F6DF9C" />
      <circle cx="114" cy="13" r="1.6" fill="#F6DF9C" />
      <circle cx="166" cy="13" r="1.6" fill="#F6DF9C" />
    </svg>
  );
}

/**
 * Bespoke Akad Nikah Royal Icon — Gilded Baroque palace arch & twin rings.
 */
export function VersaillesAkadIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M5.5 22.5 V12 C5.5 7.6 9.3 4.8 14 4.8 C18.7 4.8 22.5 7.6 22.5 12 V22.5"
        stroke="#D9B258"
        strokeWidth="1.35"
        fill="rgba(217,178,88,0.12)"
      />
      <circle cx="12" cy="15.8" r="3.3" stroke="#F6DF9C" strokeWidth="1.3" />
      <circle cx="16" cy="15.8" r="3.3" stroke="#FFF8E6" strokeWidth="1.3" />
      <path d="M14 7.5 L15.4 9.8 L14 11.4 L12.6 9.8 Z" fill="#F6DF9C" />
      <line x1="4" y1="22.5" x2="24" y2="22.5" stroke="#D9B258" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Royal Reception Icon — Grand Baroque crystal chandelier.
 */
export function VersaillesChandelierIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <line x1="14" y1="4" x2="14" y2="20" stroke="#D9B258" strokeWidth="1.3" />
      <path d="M6.5 13 C6.5 17 10 19 14 19 C18 19 21.5 17 21.5 13" stroke="#F6DF9C" strokeWidth="1.3" />
      <path d="M9.5 10.5 C9.5 13.5 11.6 15 14 15 C16.4 15 18.5 13.5 18.5 10.5" stroke="#D9B258" strokeWidth="1.15" />
      <circle cx="6.5" cy="11.5" r="1.4" fill="#FFF8E6" />
      <circle cx="21.5" cy="11.5" r="1.4" fill="#FFF8E6" />
      <circle cx="14" cy="22" r="2" fill="#F6DF9C" />
    </svg>
  );
}

/**
 * Bespoke Royal Crest Map Pin Icon.
 */
export function VersaillesMapPinSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M11 3 C7.4 3 4.8 5.8 4.8 9.2 C4.8 13.6 11 19 11 19 C11 19 17.2 13.6 17.2 9.2 C17.2 5.8 14.6 3 11 3 Z"
        stroke="#141518"
        strokeWidth="1.45"
        fill="rgba(255,248,224,0.45)"
      />
      <path d="M11 6.5 L12.6 9.2 L11 11.8 L9.4 9.2 Z" fill="#141518" />
    </svg>
  );
}
