import React from "react";

/**
 * Frosted Vellum Belly Band Artwork for Marrakech Mosaic:
 * Translucent vellum band featuring polished-gold Moroccan lanterns, 8-point Zellige stars,
 * and delicate Arabic calligraphy "بَارَكَ اللَّهُ فِيكُمْ" flanking the central wax seal zone.
 */
export function VellumMarrakechBarakallahuBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <line x1="0" y1="5" x2="360" y2="5" stroke="#C59638" strokeWidth="0.72" strokeOpacity="0.65" />
      <line x1="0" y1="61" x2="360" y2="61" stroke="#C59638" strokeWidth="0.72" strokeOpacity="0.65" />

      {/* Left Hanging Moroccan Lantern + 8-Point Zellige Star */}
      <g stroke="#B5852A" strokeWidth="0.9" strokeLinejoin="round">
        <line x1="34" y1="5" x2="34" y2="17" />
        <path d="M26 24C27 19 30 17 34 17C38 17 41 19 42 24H26Z" fill="rgba(232,188,82,0.22)" />
        <path d="M25 24H43L41 44H27L25 24Z" fill="rgba(24,140,154,0.12)" />
        <path d="M34 29C35.8 32 36.8 34.4 36.8 36.2C36.8 38 35.6 39.2 34 39.2C32.4 39.2 31.2 38 31.2 36.2C31.2 34.4 32.2 32 34 29Z" fill="rgba(223,122,59,0.45)" stroke="none" />
        <path d="M27 44L34 52L41 44H27Z" fill="rgba(232,188,82,0.2)" />
      </g>

      {/* Left Zellige 8-point star + Arabic Barakallahu */}
      <g transform="translate(68, 33)" stroke="#188C9A" strokeWidth="0.78" strokeOpacity="0.78">
        <rect x="-6" y="-6" width="12" height="12" fill="rgba(24,140,154,0.12)" />
        <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" stroke="#C59638" fill="rgba(232,188,82,0.15)" />
      </g>
      <text
        x="114"
        y="36"
        textAnchor="middle"
        fill="#155A66"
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
        fill="#B5852A"
        fontSize="7.2"
        fontWeight="600"
        letterSpacing="1.1"
        fontFamily='"Cormorant Garamond", Georgia, serif'
      >
        Barakallahu
      </text>

      {/* Right Arabic Fiikum + Zellige 8-point star */}
      <text
        x="246"
        y="36"
        textAnchor="middle"
        fill="#155A66"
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
        fill="#B5852A"
        fontSize="7.2"
        fontWeight="600"
        letterSpacing="1.1"
        fontFamily='"Cormorant Garamond", Georgia, serif'
      >
        Fiikum
      </text>
      <g transform="translate(292, 33)" stroke="#188C9A" strokeWidth="0.78" strokeOpacity="0.78">
        <rect x="-6" y="-6" width="12" height="12" fill="rgba(24,140,154,0.12)" />
        <rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" stroke="#C59638" fill="rgba(232,188,82,0.15)" />
      </g>

      {/* Right Hanging Moroccan Lantern */}
      <g stroke="#B5852A" strokeWidth="0.9" strokeLinejoin="round">
        <line x1="326" y1="5" x2="326" y2="17" />
        <path d="M318 24C319 19 322 17 326 17C330 17 333 19 334 24H318Z" fill="rgba(232,188,82,0.22)" />
        <path d="M317 24H335L333 44H319L317 24Z" fill="rgba(24,140,154,0.12)" />
        <path d="M326 29C327.8 32 328.8 34.4 328.8 36.2C328.8 38 327.6 39.2 326 39.2C324.4 39.2 323.2 38 323.2 36.2C323.2 34.4 324.2 32 326 29Z" fill="rgba(223,122,59,0.45)" stroke="none" />
        <path d="M319 44L326 52L333 44H319Z" fill="rgba(232,188,82,0.2)" />
      </g>
    </svg>
  );
}

/**
 * Polished Gold & Colorful Zellige 8-Point Star + Mint Leaf Hairline Divider
 */
export function MarrakechZelligeDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 188 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="6" y1="13" x2="70" y2="13" stroke="#C59638" strokeWidth="0.95" strokeOpacity="0.72" />
      <line x1="118" y1="13" x2="182" y2="13" stroke="#C59638" strokeWidth="0.95" strokeOpacity="0.72" />
      {/* Twin Mint-Sage & Turquoise Zellige Diamonds */}
      <polygon points="56,13 62,9 68,13 62,17" fill="#5D9A7C" fillOpacity="0.82" />
      <polygon points="132,13 126,9 120,13 126,17" fill="#5D9A7C" fillOpacity="0.82" />
      {/* Center Zellige 8-Point Moroccan Star */}
      <g transform="translate(94, 13)">
        <rect
          x="-6.5"
          y="-6.5"
          width="13"
          height="13"
          stroke="#188C9A"
          strokeWidth="1.1"
          fill="rgba(24, 140, 154, 0.22)"
        />
        <rect
          x="-6.5"
          y="-6.5"
          width="13"
          height="13"
          transform="rotate(45)"
          stroke="#C59638"
          strokeWidth="1.1"
          fill="rgba(232, 194, 98, 0.25)"
        />
        <circle cx="0" cy="0" r="2.2" fill="#DF7A3B" />
      </g>
    </svg>
  );
}

/**
 * Custom Marrakech Mosaic Date Icon (Hari & Tanggal):
 * Colorful Zellige 8-point star calendar tablet with warm tangerine center & saffron accents.
 */
export function MarrakechDateIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect
        x="4.5"
        y="6.8"
        width="19"
        height="16.4"
        rx="2.8"
        stroke="#F4D37E"
        strokeWidth="1.35"
        fill="rgba(244, 211, 126, 0.1)"
      />
      <path d="M4.5 11.4H23.5" stroke="#F4D37E" strokeWidth="1.1" />
      <path d="M9.5 4.4V8.2M18.5 4.4V8.2" stroke="#F4D37E" strokeWidth="1.4" strokeLinecap="round" />
      {/* Center Zellige 8-point geometric star */}
      <g transform="translate(14, 17.2)" stroke="#FFF1C2" strokeWidth="0.95">
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" fill="rgba(244, 211, 126, 0.24)" />
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" transform="rotate(45)" fill="rgba(223, 122, 59, 0.36)" />
      </g>
      <circle cx="14" cy="17.2" r="1.25" fill="#FF9852" />
      <circle cx="8.2" cy="17.2" r="0.95" fill="#8CDCB5" />
      <circle cx="19.8" cy="17.2" r="0.95" fill="#8CDCB5" />
    </svg>
  );
}

/**
 * Custom Marrakech Mosaic Time Icon (Waktu Pelaksanaan):
 * Glowing Moroccan stained-glass lantern radiating warm saffron & tangerine light.
 */
export function MarrakechTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <circle cx="14" cy="4.5" r="1.3" stroke="#F4D37E" strokeWidth="1.15" />
      <path
        d="M9.8 9.2C10.5 7 12 6 14 6C16 6 17.5 7 18.2 9.2H9.8Z"
        stroke="#F4D37E"
        strokeWidth="1.2"
        fill="rgba(244, 211, 126, 0.25)"
      />
      {/* Stained-glass Moroccan lantern body */}
      <path
        d="M8.8 9.4H19.2L18.2 19.4H9.8L8.8 9.4Z"
        stroke="#F4D37E"
        strokeWidth="1.3"
        strokeLinejoin="round"
        fill="rgba(255, 166, 92, 0.24)"
      />
      {/* Pointed stained glass window glowing saffron */}
      <path
        d="M11.6 18.8V13.8C11.6 12.2 12.6 11.2 14 10.6C15.4 11.2 16.4 12.2 16.4 13.8V18.8H11.6Z"
        fill="#FFE69B"
        fillOpacity="0.88"
      />
      <path
        d="M9.8 19.4L14 23.4L18.2 19.4H9.8Z"
        stroke="#F4D37E"
        strokeWidth="1.2"
        strokeLinejoin="round"
        fill="rgba(140, 220, 181, 0.35)"
      />
      <path
        d="M5 14.4H6.8M21.2 14.4H23M6.2 10.4L7.6 11.2M21.8 10.4L20.4 11.2"
        stroke="#FFBA72"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Custom Marrakech Mosaic Location Icon (Tempat Acara):
 * Moorish horseshoe Riad courtyard archway with tiered Zellige fountain & hanging lantern.
 */
export function MarrakechLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Outer Riad courtyard portal */}
      <path
        d="M5.5 22.8V8.4L14 4.6L22.5 8.4V22.8H5.5Z"
        stroke="#F4D37E"
        strokeWidth="1.25"
        strokeLinejoin="round"
        fill="rgba(244, 211, 126, 0.1)"
      />
      {/* Moorish pointed horseshoe archway */}
      <path
        d="M9.4 22.8V15.4C9.4 12.2 11.4 10 14 9.2C16.6 10 18.6 12.2 18.6 15.4V22.8"
        stroke="#FFF2C8"
        strokeWidth="1.25"
        fill="rgba(223, 122, 59, 0.24)"
      />
      {/* Miniature Zellige fountain & water plume inside Riad courtyard */}
      <path d="M11.4 20.6H16.6L15.8 22.6H12.2L11.4 20.6Z" fill="#8CDCB5" stroke="#F4D37E" strokeWidth="0.8" />
      <path d="M14 20.4V16.2M14 16.4C12.8 16.4 12.2 17.2 12 18.2M14 16.4C15.2 16.4 15.8 17.2 16 18.2" stroke="#9EE8F5" strokeWidth="1.1" strokeLinecap="round" />
      {/* Tiny hanging lantern at arch peak */}
      <circle cx="14" cy="12.2" r="1.2" fill="#FFE69B" />
    </svg>
  );
}

/**
 * Colorful Zellige 8-Point Star Corner Filigree (Teal, Apricot & Saffron Gold)
 */
export function MarrakechZelligeCornerSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 42 42" fill="none" className={className} aria-hidden="true">
      <path d="M2 38V6C2 3.8 3.8 2 6 2H38" stroke="#C59638" strokeWidth="1.2" strokeOpacity="0.82" />
      <path d="M6.5 34V8.5C6.5 7.4 7.4 6.5 8.5 6.5H34" stroke="#178C9A" strokeWidth="0.8" strokeOpacity="0.56" />
      <g transform="translate(12.5, 12.5)">
        <rect x="-4.8" y="-4.8" width="9.6" height="9.6" stroke="#178C9A" strokeWidth="0.9" fill="rgba(23,140,154,0.18)" />
        <rect x="-4.8" y="-4.8" width="9.6" height="9.6" transform="rotate(45)" stroke="#C59638" strokeWidth="0.9" fill="rgba(230,182,64,0.22)" />
        <circle cx="0" cy="0" r="1.6" fill="#D97736" />
      </g>
    </svg>
  );
}

/**
 * Rotating 8-Point Moroccan Zellige Geometric Prism Ring (Opening Overlay Accent)
 */
export function MarrakechStarHaloSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 220" fill="none" className={className} aria-hidden="true">
      <g transform="translate(110, 110)">
        <circle r="98" stroke="#F4D37E" strokeWidth="1" strokeDasharray="4 5" strokeOpacity="0.72" />
        <rect x="-66" y="-66" width="132" height="132" stroke="#53D2DC" strokeWidth="1.2" strokeOpacity="0.7" />
        <rect
          x="-66"
          y="-66"
          width="132"
          height="132"
          transform="rotate(45)"
          stroke="#F4D37E"
          strokeWidth="1.25"
          strokeOpacity="0.85"
        />
        <rect
          x="-48"
          y="-48"
          width="96"
          height="96"
          transform="rotate(22.5)"
          stroke="#F09454"
          strokeWidth="0.95"
          strokeOpacity="0.72"
        />
        <rect
          x="-48"
          y="-48"
          width="96"
          height="96"
          transform="rotate(67.5)"
          stroke="#8AD8B0"
          strokeWidth="0.95"
          strokeOpacity="0.65"
        />
      </g>
    </svg>
  );
}
