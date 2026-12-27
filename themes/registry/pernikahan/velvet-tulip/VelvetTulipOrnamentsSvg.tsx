import React from "react";

/**
 * Frosted Vellum Parisian Tulip & Champagne-Gold Silk Sash Artwork:
 * Graceful curved tulip stems, delicate buds, and fine champagne-gold rails
 * flanking the Gold Embossed Tulip Wax Seal on the cover.
 */
export function VelvetTulipBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <line x1="0" y1="6" x2="420" y2="6" stroke="#C2A064" strokeWidth="0.8" strokeOpacity="0.62" />
      <line x1="0" y1="52" x2="420" y2="52" stroke="#C2A064" strokeWidth="0.8" strokeOpacity="0.62" />

      {/* Left flowing tulip stem & blush bud */}
      <g stroke="#B89455" strokeWidth="0.95" strokeLinecap="round" strokeOpacity="0.82">
        <path d="M18 42 C46 28 76 22 114 30 C134 34 150 28 164 22" />
        <path d="M56 31 C48 22 44 16 48 12 C56 16 60 22 56 31 Z" fill="rgba(115, 139, 103, 0.22)" stroke="#738B67" />
        <path d="M98 28 C94 18 100 12 108 16 C112 12 118 18 112 28 Z" fill="rgba(223, 180, 188, 0.52)" stroke="#844351" strokeWidth="0.85" />
        <path d="M138 30 C134 38 128 42 122 42 C126 35 132 31 138 30 Z" fill="rgba(115, 139, 103, 0.22)" stroke="#738B67" />
      </g>

      {/* Center oval cameo filigree halo */}
      <ellipse cx="210" cy="29" rx="28" ry="22" stroke="#C2A064" strokeWidth="0.9" strokeDasharray="3 3" strokeOpacity="0.65" />

      {/* Right flowing tulip stem & blush bud */}
      <g stroke="#B89455" strokeWidth="0.95" strokeLinecap="round" strokeOpacity="0.82">
        <path d="M256 22 C270 28 286 34 306 30 C344 22 374 28 402 42" />
        <path d="M282 30 C286 38 292 42 298 42 C294 35 288 31 282 30 Z" fill="rgba(115, 139, 103, 0.22)" stroke="#738B67" />
        <path d="M308 28 C302 18 308 12 312 16 C320 12 326 18 322 28 Z" fill="rgba(223, 180, 188, 0.52)" stroke="#844351" strokeWidth="0.85" />
        <path d="M364 31 C372 22 376 16 372 12 C364 16 360 22 364 31 Z" fill="rgba(115, 139, 103, 0.22)" stroke="#738B67" />
      </g>
    </svg>
  );
}

/**
 * Parisian Tulip Atelier Cameo Crest for Hero & Section 3 Header.
 */
export function VelvetTulipSalonCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 28 C58 18 82 30 112 24" stroke="#C2A064" strokeWidth="0.95" strokeOpacity="0.72" />
      <path d="M168 24 C198 30 222 18 262 28" stroke="#C2A064" strokeWidth="0.95" strokeOpacity="0.72" />
      {/* Center blooming velvet tulip & ribbon bow */}
      <path
        d="M140 31 V19 M140 21 C132 19 129 12 133 7 C136 10 138 13 140 16 C142 13 144 10 147 7 C151 12 148 19 140 21 Z"
        stroke="#844351"
        strokeWidth="1.2"
        fill="rgba(223, 180, 188, 0.45)"
      />
      <path d="M140 28 C132 26 126 22 123 18 M140 28 C148 26 154 22 157 18" stroke="#738B67" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="140" cy="34" r="2" fill="#C2A064" />
    </svg>
  );
}

/**
 * Bespoke Akad Nikah Rose-Gold Icon — Oval cameo ring sanctuary.
 */
export function VelvetTulipAkadIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="14" cy="14" rx="8.8" ry="10.2" stroke="#F6E5C6" strokeWidth="1.3" fill="rgba(246,229,198,0.1)" />
      <circle cx="12" cy="15.2" r="3.2" stroke="#FFFBF4" strokeWidth="1.3" />
      <circle cx="16" cy="15.2" r="3.2" stroke="#F6E5C6" strokeWidth="1.3" />
      <path d="M14 9.5 C12.4 9 12 7 12.8 5.8 C13.4 6.5 13.8 7.2 14 7.8 C14.2 7.2 14.6 6.5 15.2 5.8 C16 7 15.6 9 14 9.5 Z" fill="#F6E5C6" />
    </svg>
  );
}

/**
 * Bespoke Walimatul Ursy / Salon Reception Icon — Blooming velvet tulip in champagne goblet.
 */
export function VelvetTulipReceptionIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M14 16 C10.2 15.4 8.8 11.2 10.2 7.8 C11.8 9.2 13 10.8 14 12.6 C15 10.8 16.2 9.2 17.8 7.8 C19.2 11.2 17.8 15.4 14 16 Z"
        stroke="#F6E5C6"
        strokeWidth="1.3"
        fill="rgba(255,251,244,0.22)"
      />
      <path d="M14 16 V22.5 M10 22.5 H18" stroke="#F6E5C6" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M14 20 C11 19 9.2 17.6 8.2 16 M14 20 C17 19 18.8 17.6 19.8 16" stroke="#DFB4BC" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Champagne-Gold Rose Map Pin Icon.
 */
export function VelvetTulipMapPinSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M11 3 C7.4 3 4.8 5.8 4.8 9.2 C4.8 13.6 11 19 11 19 C11 19 17.2 13.6 17.2 9.2 C17.2 5.8 14.6 3 11 3 Z"
        stroke="#FFFBF4"
        strokeWidth="1.4"
        fill="rgba(223,180,188,0.34)"
      />
      <circle cx="11" cy="9.2" r="2.3" fill="#FFFBF4" />
    </svg>
  );
}
