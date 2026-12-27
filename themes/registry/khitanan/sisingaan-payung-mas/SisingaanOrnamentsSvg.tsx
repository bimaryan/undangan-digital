import React from "react";

/**
 * Frosted Vellum Belly Band Artwork for Sisingaan & Payung Mas:
 * Translucent vellum sash with miniature golden Payung Kebesaran silhouettes,
 * Batik Parang gold line accents, and Arabic calligraphy "بَارَكَ اللَّهُ فِيكُمْ"
 * flanking the central Gold Gunungan & Payung Wax Seal zone.
 */
export function VellumSisingaanBarakallahuBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <line x1="0" y1="5" x2="360" y2="5" stroke="#C68616" strokeWidth="0.8" strokeOpacity="0.68" />
      <line x1="0" y1="61" x2="360" y2="61" stroke="#C68616" strokeWidth="0.8" strokeOpacity="0.68" />

      {/* Left Miniature Royal Payung Mas Silhouette */}
      <g stroke="#B87910" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round">
        <line x1="34" y1="12" x2="34" y2="52" />
        <path d="M22 26 C24 19 28.5 16 34 16 C39.5 16 44 19 46 26 Z" fill="rgba(232,168,36,0.28)" />
        <path d="M18 35 C21 28 27 25 34 25 C41 25 47 28 50 35 Z" fill="rgba(214,92,59,0.22)" />
        <path d="M20 35 L20 38 M27 35 L27 38 M34 35 L34 38 M41 35 L41 38 M48 35 L48 38" stroke="#C68616" strokeWidth="0.8" />
      </g>

      {/* Left Jasmine Flower & Emerald Leaf Sprig */}
      <g transform="translate(68, 33)" stroke="#236640" strokeWidth="0.85">
        <circle cx="0" cy="-4.5" r="2.6" fill="rgba(255,253,247,0.9)" />
        <circle cx="4.5" cy="0" r="2.6" fill="rgba(255,253,247,0.9)" />
        <circle cx="0" cy="4.5" r="2.6" fill="rgba(255,253,247,0.9)" />
        <circle cx="-4.5" cy="0" r="2.6" fill="rgba(255,253,247,0.9)" />
        <circle cx="0" cy="0" r="1.9" fill="#E09F1F" stroke="none" />
      </g>

      {/* Left Arabic Barakallahu */}
      <text
        x="114"
        y="36"
        textAnchor="middle"
        fill="#1B4D31"
        fontSize="13.5"
        fontWeight="700"
        fontFamily='"Amiri", "Scheherazade New", Georgia, serif'
      >
        بَارَكَ اللَّهُ
      </text>
      <text
        x="114"
        y="50"
        textAnchor="middle"
        fill="#B67810"
        fontSize="7.2"
        fontWeight="600"
        letterSpacing="1.1"
        fontFamily='"Cormorant Garamond", Georgia, serif'
      >
        Barakallahu
      </text>

      {/* Right Arabic Fiikum */}
      <text
        x="246"
        y="36"
        textAnchor="middle"
        fill="#1B4D31"
        fontSize="13.5"
        fontWeight="700"
        fontFamily='"Amiri", "Scheherazade New", Georgia, serif'
      >
        فِيكُمْ
      </text>
      <text
        x="246"
        y="50"
        textAnchor="middle"
        fill="#B67810"
        fontSize="7.2"
        fontWeight="600"
        letterSpacing="1.1"
        fontFamily='"Cormorant Garamond", Georgia, serif'
      >
        Fiikum
      </text>

      {/* Right Jasmine Blossom */}
      <g transform="translate(292, 33)" stroke="#236640" strokeWidth="0.85">
        <circle cx="0" cy="-4.5" r="2.6" fill="rgba(255,253,247,0.9)" />
        <circle cx="4.5" cy="0" r="2.6" fill="rgba(255,253,247,0.9)" />
        <circle cx="0" cy="4.5" r="2.6" fill="rgba(255,253,247,0.9)" />
        <circle cx="-4.5" cy="0" r="2.6" fill="rgba(255,253,247,0.9)" />
        <circle cx="0" cy="0" r="1.9" fill="#E09F1F" stroke="none" />
      </g>

      {/* Right Miniature Royal Payung Mas Silhouette */}
      <g stroke="#B87910" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round">
        <line x1="326" y1="12" x2="326" y2="52" />
        <path d="M314 26 C316 19 320.5 16 326 16 C331.5 16 336 19 338 26 Z" fill="rgba(232,168,36,0.28)" />
        <path d="M310 35 C313 28 319 25 326 25 C333 25 339 28 342 35 Z" fill="rgba(214,92,59,0.22)" />
        <path d="M312 35 L312 38 M319 35 L319 38 M326 35 L326 38 M333 35 L333 38 M340 35 L340 38" stroke="#C68616" strokeWidth="0.8" />
      </g>
    </svg>
  );
}

/**
 * Royal Marigold, Emerald Leaf & Sundanese Payung Hairline Divider
 */
export function SisingaanDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 188 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="6" y1="13" x2="68" y2="13" stroke="#C98718" strokeWidth="0.95" strokeOpacity="0.78" />
      <line x1="120" y1="13" x2="182" y2="13" stroke="#C98718" strokeWidth="0.95" strokeOpacity="0.78" />
      {/* Twin Emerald Melati Leaves */}
      <path d="M54 13 C58 9.2 63 9.2 67 13 C63 16.8 58 16.8 54 13 Z" fill="#266945" fillOpacity="0.82" />
      <path d="M134 13 C130 9.2 125 9.2 121 13 C125 16.8 130 16.8 134 13 Z" fill="#266945" fillOpacity="0.82" />
      {/* Center Sundanese Gunungan-Payung Diamond Emblem */}
      <g transform="translate(94, 13)">
        <polygon points="0,-10 9,0 0,10 -9,0" fill="rgba(232,168,36,0.22)" stroke="#C98718" strokeWidth="1.1" />
        <polygon points="0,-5.5 5,0 0,5.5 -5,0" fill="#D65C3B" fillOpacity="0.86" />
        <circle cx="0" cy="0" r="1.8" fill="#FFFDF6" />
      </g>
    </svg>
  );
}

/**
 * Custom Sisingaan & Payung Mas Date Icon (Hari & Tanggal):
 * Ceremonial Marigold Songket Calendar Tablet with Emerald Leaf & Gold Rings.
 */
export function SisingaanDateIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect
        x="4.5"
        y="6.8"
        width="19"
        height="16.4"
        rx="3.4"
        fill="rgba(232, 168, 36, 0.16)"
        stroke="#B87910"
        strokeWidth="1.4"
      />
      <path d="M4.5 11.4H23.5" stroke="#B87910" strokeWidth="1.3" />
      <path d="M9.5 4.4V8.4M18.5 4.4V8.4" stroke="#236640" strokeWidth="1.6" strokeLinecap="round" />
      <polygon points="14,13.6 17.5,17.2 14,20.8 10.5,17.2" fill="#D65C3B" fillOpacity="0.88" />
      <circle cx="14" cy="17.2" r="1.4" fill="#FFFDF6" />
    </svg>
  );
}

/**
 * Custom Sisingaan & Payung Mas Time Icon (Waktu Pelaksanaan):
 * Sunlit Marigold Sundial & Ceremonial Canopy Medallion.
 */
export function SisingaanTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <circle
        cx="14"
        cy="14"
        r="9.2"
        fill="rgba(232, 168, 36, 0.16)"
        stroke="#B87910"
        strokeWidth="1.4"
      />
      <circle
        cx="14"
        cy="14"
        r="6.6"
        stroke="#236640"
        strokeWidth="0.9"
        strokeDasharray="2 2.4"
      />
      <path
        d="M14 8.8V14L17.6 16.2"
        stroke="#1E5135"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="14" r="1.6" fill="#D65C3B" />
    </svg>
  );
}

/**
 * Custom Sisingaan & Payung Mas Location Icon (Tempat Acara):
 * Royal Ceremonial Payung Kebesaran Canopy & Pendopo Pin.
 */
export function SisingaanLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 4.2 C10 6.5 6.8 9.2 5.4 13 H22.6 C21.2 9.2 18 6.5 14 4.2 Z"
        fill="rgba(232, 168, 36, 0.34)"
        stroke="#B87910"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path d="M14 3.2 V23.6" stroke="#236640" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M8.5 13 V17.5 C8.5 20.5 14 23.8 14 23.8 C14 23.8 19.5 20.5 19.5 17.5 V13"
        stroke="#D65C3B"
        strokeWidth="1.35"
        fill="rgba(214, 92, 59, 0.14)"
      />
      <circle cx="14" cy="17.2" r="2.1" fill="#1E5135" />
    </svg>
  );
}
