import React from "react";

/**
 * Frosted Vellum Belly Band Artwork:
 * Translucent vellum band featuring antique-brass Arabic calligraphy
 * "بَارَكَ اللَّهُ فِيكُمْ" (Barakallahu Fiikum), subtle olive sprigs & miniature fanoos accents.
 */
export function VellumBarakallahuBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <line x1="0" y1="5" x2="360" y2="5" stroke="#B38A42" strokeWidth="0.72" strokeOpacity="0.6" />
      <line x1="0" y1="61" x2="360" y2="61" stroke="#B38A42" strokeWidth="0.72" strokeOpacity="0.6" />

      {/* Left olive sprig with tiny olives & 8-point Islamic star */}
      <g stroke="#7C8E69" strokeWidth="0.9" strokeLinecap="round" strokeOpacity="0.82">
        <path d="M18 46C34 38 50 28 68 20" />
        <path d="M32 38C28 32 28 27 31 24C35 27 36 33 32 38Z" fill="rgba(124,142,105,0.22)" />
        <path d="M48 30C45 24 46 19 50 17C53 20 53 26 48 30Z" fill="rgba(124,142,105,0.22)" />
        <path d="M40 36C46 37 51 39 54 43C48 44 43 41 40 36Z" fill="rgba(124,142,105,0.22)" />
        <ellipse cx="58" cy="30" rx="2.4" ry="3.2" transform="rotate(-18 58 30)" fill="#8F9E74" stroke="#6E7F5A" />
      </g>
      <g transform="translate(86, 33)" stroke="#B38A42" strokeWidth="0.78" strokeOpacity="0.72">
        <rect x="-5.5" y="-5.5" width="11" height="11" />
        <rect x="-5.5" y="-5.5" width="11" height="11" transform="rotate(45)" />
      </g>

      {/* Center Arabic Calligraphy: بَارَكَ اللَّهُ فِيكُمْ & transliteration */}
      <text
        x="180"
        y="34"
        textAnchor="middle"
        fill="#314434"
        fontSize="19"
        fontWeight="600"
        fontFamily='"Amiri", "Scheherazade New", Georgia, serif'
      >
        بَارَكَ اللَّهُ فِيكُمْ
      </text>
      <text
        x="180"
        y="50"
        textAnchor="middle"
        fill="#9A7431"
        fontSize="8.8"
        fontWeight="600"
        letterSpacing="1.2"
        fontFamily='"Cormorant Garamond", Georgia, serif'
      >
        Barakallahu Fiikum
      </text>

      {/* Right 8-point Islamic star & olive sprig */}
      <g transform="translate(274, 33)" stroke="#B38A42" strokeWidth="0.78" strokeOpacity="0.72">
        <rect x="-5.5" y="-5.5" width="11" height="11" />
        <rect x="-5.5" y="-5.5" width="11" height="11" transform="rotate(45)" />
      </g>
      <g stroke="#7C8E69" strokeWidth="0.9" strokeLinecap="round" strokeOpacity="0.82">
        <path d="M342 46C326 38 310 28 292 20" />
        <path d="M328 38C332 32 332 27 329 24C325 27 324 33 328 38Z" fill="rgba(124,142,105,0.22)" />
        <path d="M312 30C315 24 314 19 310 17C307 20 307 26 312 30Z" fill="rgba(124,142,105,0.22)" />
        <path d="M320 36C314 37 309 39 306 43C312 44 317 41 320 36Z" fill="rgba(124,142,105,0.22)" />
        <ellipse cx="302" cy="30" rx="2.4" ry="3.2" transform="rotate(18 302 30)" fill="#8F9E74" stroke="#6E7F5A" />
      </g>
    </svg>
  );
}

/**
 * Antique Brass Fanoos Lantern, 8-Point Star & Olive Sprig Hairline Divider
 */
export function OliveLanternDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 188 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="6" y1="13" x2="72" y2="13" stroke="#B38A42" strokeWidth="0.95" strokeOpacity="0.72" />
      <line x1="116" y1="13" x2="182" y2="13" stroke="#B38A42" strokeWidth="0.95" strokeOpacity="0.72" />
      {/* Twin sage olive leaves */}
      <path d="M56 13C60 9.5 65 8.5 70 9.8C66 13 61 14.5 56 13Z" fill="#71845F" fillOpacity="0.78" />
      <path d="M132 13C128 9.5 123 8.5 118 9.8C122 13 127 14.5 132 13Z" fill="#71845F" fillOpacity="0.78" />
      {/* Center delicate Islamic 8-point star (Rub el Hizb) */}
      <g transform="translate(94, 13)">
        <rect
          x="-6.2"
          y="-6.2"
          width="12.4"
          height="12.4"
          stroke="#A67E36"
          strokeWidth="1.05"
          fill="rgba(208, 172, 98, 0.2)"
        />
        <rect
          x="-6.2"
          y="-6.2"
          width="12.4"
          height="12.4"
          transform="rotate(45)"
          stroke="#A67E36"
          strokeWidth="1.05"
          fill="rgba(208, 172, 98, 0.2)"
        />
        <circle cx="0" cy="0" r="1.8" fill="#5F724E" />
      </g>
    </svg>
  );
}

/**
 * Custom Olive Grove Date Icon (Hari & Tanggal):
 * Islamic 8-point star & crescent calendar tablet with miniature olive leaves.
 */
export function OliveDateIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect
        x="4.5"
        y="6.8"
        width="19"
        height="16.4"
        rx="2.8"
        stroke="#E6C782"
        strokeWidth="1.35"
        fill="rgba(230, 199, 130, 0.08)"
      />
      <path d="M4.5 11.4H23.5" stroke="#E6C782" strokeWidth="1.1" />
      <path d="M9.5 4.4V8.2M18.5 4.4V8.2" stroke="#E6C782" strokeWidth="1.4" strokeLinecap="round" />
      {/* Center 8-point Rub el Hizb star */}
      <g transform="translate(14, 17.2)" stroke="#F6E3B4" strokeWidth="0.95">
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" fill="rgba(246, 227, 180, 0.2)" />
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" transform="rotate(45)" fill="rgba(246, 227, 180, 0.2)" />
      </g>
      <circle cx="14" cy="17.2" r="1.05" fill="#F6E3B4" />
      <circle cx="8.2" cy="17.2" r="0.9" fill="#A9BE96" />
      <circle cx="19.8" cy="17.2" r="0.9" fill="#A9BE96" />
    </svg>
  );
}

/**
 * Custom Olive Grove Time Icon (Waktu Pelaksanaan):
 * Glowing brass fanoos hanging lantern radiating warm sanctuary light.
 */
export function OliveTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Hanging ring & dome top */}
      <circle cx="14" cy="4.6" r="1.3" stroke="#E6C782" strokeWidth="1.15" />
      <path
        d="M10.2 9.4C10.8 7.2 12.2 6.2 14 6.2C15.8 6.2 17.2 7.2 17.8 9.4H10.2Z"
        stroke="#E6C782"
        strokeWidth="1.2"
        fill="rgba(230, 199, 130, 0.22)"
      />
      {/* Lantern body with pointed window */}
      <path
        d="M9.2 9.6H18.8L18 19.2H10L9.2 9.6Z"
        stroke="#E6C782"
        strokeWidth="1.3"
        strokeLinejoin="round"
        fill="rgba(248, 225, 162, 0.14)"
      />
      {/* Warm glowing candle flame inside fanoos */}
      <path
        d="M14 12.2C15 13.6 15.6 14.8 15.6 15.8C15.6 16.8 14.9 17.5 14 17.5C13.1 17.5 12.4 16.8 12.4 15.8C12.4 14.8 13 13.6 14 12.2Z"
        fill="#FFF1C2"
      />
      {/* Tapered bottom finial */}
      <path
        d="M10 19.2L14 23.2L18 19.2H10Z"
        stroke="#E6C782"
        strokeWidth="1.2"
        strokeLinejoin="round"
        fill="rgba(230, 199, 130, 0.2)"
      />
      {/* Subtle golden glow rays */}
      <path
        d="M5.4 14.4H7.2M20.8 14.4H22.6M6.6 10.6L8 11.4M21.4 10.6L20 11.4"
        stroke="#F5DFAA"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Custom Olive Grove Location Icon (Tempat Acara):
 * Sanctuary mosque dome, slender minaret & pointed archway framed by olive leaves.
 */
export function OliveLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Slender minaret on left */}
      <path d="M6.8 22.4V10.6L8.2 8.2L9.6 10.6V22.4" stroke="#E6C782" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M6.4 12.4H10" stroke="#E6C782" strokeWidth="1.0" />
      {/* Crescent finial on main dome */}
      <path d="M16.2 5.4V7.2" stroke="#F6E3B4" strokeWidth="1.15" strokeLinecap="round" />
      {/* Mosque dome */}
      <path
        d="M11.2 13.4C11.2 10 13.4 7.6 16.2 7.6C19 7.6 21.2 10 21.2 13.4H11.2Z"
        stroke="#E6C782"
        strokeWidth="1.25"
        fill="rgba(246, 227, 180, 0.18)"
      />
      {/* Sanctuary walls & pointed mihrab doorway */}
      <path d="M10.4 13.4H22V22.4H10.4V13.4Z" stroke="#E6C782" strokeWidth="1.2" />
      <path
        d="M14.2 22.4V18.2C14.2 16.8 15.2 15.8 16.2 15.2C17.2 15.8 18.2 16.8 18.2 18.2V22.4"
        stroke="#FAF5E8"
        strokeWidth="1.15"
        fill="rgba(255, 244, 214, 0.22)"
      />
      {/* Base line */}
      <path d="M4.6 22.6H23.4" stroke="#A9BE96" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}
