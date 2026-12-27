import React from "react";

/**
 * Frosted Vellum Belly Band Artwork for Harvest & Hearth:
 * Translucent vellum sash with golden honey-wheat stalks, delicate 8-point stars,
 * and Arabic gratitude calligraphy "الْحَمْدُ لِلَّهِ" (Alhamdulillah) flanking the
 * central Antique-Gold Wheat & Crescent Wax Seal zone.
 */
export function VellumAlhamdulillahWheatBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <line x1="0" y1="5" x2="360" y2="5" stroke="#B88435" strokeWidth="0.78" strokeOpacity="0.68" />
      <line x1="0" y1="61" x2="360" y2="61" stroke="#B88435" strokeWidth="0.78" strokeOpacity="0.68" />

      {/* Left Golden Honey-Wheat Stalk Sprig */}
      <g stroke="#A67428" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 52 C32 40 42 29 54 15" />
        <ellipse cx="36" cy="36" rx="4.2" ry="2.1" transform="rotate(-48 36 36)" fill="rgba(214,162,72,0.34)" />
        <ellipse cx="42" cy="30" rx="4.2" ry="2.1" transform="rotate(-48 42 30)" fill="rgba(214,162,72,0.34)" />
        <ellipse cx="48" cy="24" rx="4" ry="2" transform="rotate(-48 48 24)" fill="rgba(214,162,72,0.34)" />
        <ellipse cx="41" cy="40" rx="4.2" ry="2.1" transform="rotate(-12 41 40)" fill="rgba(214,162,72,0.28)" />
        <ellipse cx="47" cy="34" rx="4.2" ry="2.1" transform="rotate(-12 47 34)" fill="rgba(214,162,72,0.28)" />
        <ellipse cx="52" cy="28" rx="3.8" ry="1.9" transform="rotate(-12 52 28)" fill="rgba(214,162,72,0.28)" />
      </g>

      {/* Left 8-Point Star Accent */}
      <g transform="translate(72, 33)" stroke="#354F39" strokeWidth="0.78" strokeOpacity="0.72">
        <rect x="-5" y="-5" width="10" height="10" fill="rgba(53,79,57,0.1)" />
        <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" stroke="#B88435" fill="rgba(214,162,72,0.16)" />
      </g>

      {/* Left Arabic Alhamdulillah */}
      <text
        x="116"
        y="36"
        textAnchor="middle"
        fill="#233928"
        fontSize="14.2"
        fontWeight="700"
        fontFamily='"Amiri", "Scheherazade New", Georgia, serif'
      >
        الْحَمْدُ لِلَّهِ
      </text>
      <text
        x="116"
        y="50"
        textAnchor="middle"
        fill="#9C6E24"
        fontSize="7.2"
        fontWeight="600"
        letterSpacing="1.15"
        fontFamily='"Cormorant Garamond", Georgia, serif'
      >
        Alhamdulillah
      </text>

      {/* Right Gratitude Phrase */}
      <text
        x="244"
        y="36"
        textAnchor="middle"
        fill="#233928"
        fontSize="13.5"
        fontWeight="700"
        fontFamily='"Amiri", "Scheherazade New", Georgia, serif'
      >
        رَبِّ الْعَالَمِينَ
      </text>
      <text
        x="244"
        y="50"
        textAnchor="middle"
        fill="#9C6E24"
        fontSize="7.1"
        fontWeight="600"
        letterSpacing="1.05"
        fontFamily='"Cormorant Garamond", Georgia, serif'
      >
        Rasa Syukur
      </text>

      {/* Right 8-Point Star Accent */}
      <g transform="translate(288, 33)" stroke="#354F39" strokeWidth="0.78" strokeOpacity="0.72">
        <rect x="-5" y="-5" width="10" height="10" fill="rgba(53,79,57,0.1)" />
        <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" stroke="#B88435" fill="rgba(214,162,72,0.16)" />
      </g>

      {/* Right Golden Honey-Wheat Stalk Sprig */}
      <g stroke="#A67428" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round">
        <path d="M338 52 C328 40 318 29 306 15" />
        <ellipse cx="324" cy="36" rx="4.2" ry="2.1" transform="rotate(48 324 36)" fill="rgba(214,162,72,0.34)" />
        <ellipse cx="318" cy="30" rx="4.2" ry="2.1" transform="rotate(48 318 30)" fill="rgba(214,162,72,0.34)" />
        <ellipse cx="312" cy="24" rx="4" ry="2" transform="rotate(48 312 24)" fill="rgba(214,162,72,0.34)" />
        <ellipse cx="319" cy="40" rx="4.2" ry="2.1" transform="rotate(12 319 40)" fill="rgba(214,162,72,0.28)" />
        <ellipse cx="313" cy="34" rx="4.2" ry="2.1" transform="rotate(12 313 34)" fill="rgba(214,162,72,0.28)" />
        <ellipse cx="308" cy="28" rx="3.8" ry="1.9" transform="rotate(12 308 28)" fill="rgba(214,162,72,0.28)" />
      </g>
    </svg>
  );
}

/**
 * Honey Wheat, Forest Moss & Crescent Gratitude Divider
 */
export function HarvestWheatDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 188 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="6" y1="13" x2="68" y2="13" stroke="#B88435" strokeWidth="0.95" strokeOpacity="0.72" />
      <line x1="120" y1="13" x2="182" y2="13" stroke="#B88435" strokeWidth="0.95" strokeOpacity="0.72" />
      {/* Twin Honey-Wheat Grains */}
      <ellipse cx="60" cy="13" rx="5.6" ry="2.6" fill="#C9963F" fillOpacity="0.78" />
      <ellipse cx="128" cy="13" rx="5.6" ry="2.6" fill="#C9963F" fillOpacity="0.78" />
      {/* Center Moss & Antique-Gold Geometric Emblem */}
      <g transform="translate(94, 13)">
        <rect x="-6.2" y="-6.2" width="12.4" height="12.4" stroke="#354F39" strokeWidth="1.05" fill="rgba(53,79,57,0.14)" />
        <rect x="-6.2" y="-6.2" width="12.4" height="12.4" transform="rotate(45)" stroke="#B88435" strokeWidth="1.05" fill="rgba(214,162,72,0.2)" />
        <circle cx="0" cy="0" r="2" fill="#9E6234" />
      </g>
    </svg>
  );
}

/**
 * Custom Harvest & Hearth Date Icon (Hari & Tanggal)
 */
export function HarvestDateIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect
        x="4.5"
        y="6.8"
        width="19"
        height="16.4"
        rx="3.4"
        fill="rgba(214, 162, 72, 0.16)"
        stroke="#A67428"
        strokeWidth="1.4"
      />
      <path d="M4.5 11.4H23.5" stroke="#A67428" strokeWidth="1.3" />
      <path d="M9.5 4.4V8.4M18.5 4.4V8.4" stroke="#354F39" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="14" cy="17.2" rx="3.4" ry="2.2" fill="#9E6234" fillOpacity="0.88" />
    </svg>
  );
}

/**
 * Custom Harvest & Hearth Time Icon (Waktu Pelaksanaan)
 */
export function HarvestTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <circle
        cx="14"
        cy="14"
        r="9.2"
        fill="rgba(214, 162, 72, 0.16)"
        stroke="#A67428"
        strokeWidth="1.4"
      />
      <circle cx="14" cy="14" r="6.6" stroke="#354F39" strokeWidth="0.9" strokeDasharray="2 2.4" />
      <path
        d="M14 8.8V14L17.6 16.2"
        stroke="#233928"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="14" r="1.6" fill="#9E6234" />
    </svg>
  );
}

/**
 * Custom Harvest & Hearth Location Icon (Tempat Acara — Hearth Lantern & Roof Pin)
 */
export function HarvestLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 4.2 C9.6 4.2 6.5 7.4 6.5 11.7 C6.5 17 14 23.8 14 23.8 C14 23.8 21.5 17 21.5 11.7 C21.5 7.4 18.4 4.2 14 4.2 Z"
        fill="rgba(53, 79, 57, 0.14)"
        stroke="#354F39"
        strokeWidth="1.4"
      />
      <path
        d="M10.5 11.8 L14 8.6 L17.5 11.8 V15.2 H10.5 V11.8 Z"
        fill="rgba(214, 162, 72, 0.42)"
        stroke="#A67428"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
