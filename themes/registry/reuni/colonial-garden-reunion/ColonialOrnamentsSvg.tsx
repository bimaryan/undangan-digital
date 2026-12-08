import React from "react";

/**
 * Frosted Vellum Belly Band Artwork:
 * Antique-brass architectural line drawing of colonial villa triple-arch pillars
 * flanked by delicate olive sprigs and potted heritage ferns.
 */
export function VellumColonialArchBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Subtle architectural brass top & bottom framing hairlines */}
      <line x1="0" y1="6" x2="420" y2="6" stroke="#A68247" strokeWidth="0.7" strokeOpacity="0.58" />
      <line x1="0" y1="52" x2="420" y2="52" stroke="#A68247" strokeWidth="0.7" strokeOpacity="0.58" />

      {/* Left olive sprig & terracotta fern pot */}
      <g stroke="#9A763D" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.78">
        <path d="M22 50C28 36 36 26 48 16" />
        <path d="M29 38C22 36 18 32 16 28C22 28 27 32 29 38Z" />
        <path d="M35 30C38 23 44 20 49 20C45 25 41 29 35 30Z" />
        <path d="M40 24C34 21 31 16 31 12C36 14 39 18 40 24Z" />
        {/* Potted fern accent */}
        <path d="M62 42H78L75 51H65L62 42Z" />
        <path d="M70 42C66 34 62 28 57 25M70 42C69 32 70 24 72 19M70 42C75 34 79 29 84 26" />
      </g>

      {/* Left-side & Center-left Colonial Pillar Colonnade */}
      <g stroke="#9E7A40" strokeWidth="1" strokeOpacity="0.82">
        <path d="M104 51V26C104 16 116 10 128 10C140 10 152 16 152 26V51" />
        <path d="M109 51V27C109 20 118 15 128 15C138 15 147 20 147 27V51" strokeOpacity="0.62" />
        <rect x="100" y="25" width="12" height="3" />
        <rect x="144" y="25" width="12" height="3" />
        <line x1="94" y1="51" x2="162" y2="51" />
      </g>

      {/* Center Grand Colonial Archway (frames the antique brass key seal) */}
      <g stroke="#9E7A40" strokeWidth="1.05" strokeOpacity="0.72">
        <path d="M174 51V26C174 12 190 7 210 7C230 7 246 12 246 26V51" />
        <path d="M180 51V27C180 17 193 12 210 12C227 12 240 17 240 27V51" strokeOpacity="0.54" />
      </g>

      {/* Right-side Colonial Pillar Colonnade */}
      <g stroke="#9E7A40" strokeWidth="1" strokeOpacity="0.82">
        <path d="M268 51V26C268 16 280 10 292 10C304 10 316 16 316 26V51" />
        <path d="M273 51V27C273 20 282 15 292 15C302 15 311 20 311 27V51" strokeOpacity="0.62" />
        <rect x="264" y="25" width="12" height="3" />
        <rect x="308" y="25" width="12" height="3" />
        <line x1="258" y1="51" x2="326" y2="51" />
      </g>

      {/* Right potted fern & olive sprig */}
      <g stroke="#9A763D" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.78">
        <path d="M342 42H358L355 51H345L342 42Z" />
        <path d="M350 42C346 34 342 28 337 25M350 42C349 32 350 24 352 19M350 42C355 34 359 29 364 26" />
        <path d="M398 50C392 36 384 26 372 16" />
        <path d="M391 38C398 36 402 32 404 28C398 28 393 32 391 38Z" />
        <path d="M385 30C382 23 376 20 371 20C375 25 379 29 385 30Z" />
        <path d="M380 24C386 21 389 16 389 12C384 14 381 18 380 24Z" />
      </g>
    </svg>
  );
}

/**
 * Heritage Antique Brass Key & Olive Sprig Hairline Divider
 */
export function ColonialKeyDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="8" y1="12" x2="66" y2="12" stroke="#B08B4F" strokeWidth="0.95" strokeOpacity="0.72" />
      <line x1="114" y1="12" x2="172" y2="12" stroke="#B08B4F" strokeWidth="0.95" strokeOpacity="0.72" />
      {/* Left olive leaf accent */}
      <path
        d="M54 12C57 8 61 7 65 8C62 11 58 13 54 12Z"
        fill="#6D8262"
        fillOpacity="0.62"
      />
      {/* Right olive leaf accent */}
      <path
        d="M126 12C123 8 119 7 115 8C118 11 122 13 126 12Z"
        fill="#6D8262"
        fillOpacity="0.62"
      />
      {/* Center classic antique key silhouette */}
      <circle cx="80" cy="12" r="4.2" stroke="#9F7A3F" strokeWidth="1.25" />
      <circle cx="80" cy="12" r="1.4" fill="#B66B4F" />
      <path
        d="M84.4 12H103M97.5 12V16M101.2 12V15.2"
        stroke="#9F7A3F"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}
