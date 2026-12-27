import React from "react";

/**
 * Frosted Vellum Botanical Buttercup & Wildflower Sash Artwork:
 * Delicate sage-green meadow vines and golden buttercup blossoms flanking the
 * Sage-Green Leaf Wax Seal on the cover.
 */
export function ButtercupWildflowerBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <line x1="0" y1="6" x2="420" y2="6" stroke="#82967A" strokeWidth="0.75" strokeOpacity="0.58" />
      <line x1="0" y1="52" x2="420" y2="52" stroke="#82967A" strokeWidth="0.75" strokeOpacity="0.58" />

      {/* Left wildflower vine & buttercup blossoms */}
      <g stroke="#6D8364" strokeWidth="0.95" strokeLinecap="round" strokeOpacity="0.82">
        <path d="M16 42 Q52 18 96 32 T162 24" />
        <ellipse cx="42" cy="24" rx="6" ry="2.6" transform="rotate(-24 42 24)" fill="rgba(130,150,122,0.28)" />
        <ellipse cx="82" cy="36" rx="6.2" ry="2.6" transform="rotate(18 82 36)" fill="rgba(130,150,122,0.28)" />
        <ellipse cx="128" cy="22" rx="5.8" ry="2.5" transform="rotate(-18 128 22)" fill="rgba(130,150,122,0.28)" />
      </g>
      <g>
        <circle cx="58" cy="25" r="4" fill="#F6DF96" stroke="#C7A552" strokeWidth="0.8" />
        <circle cx="58" cy="25" r="1.4" fill="#9C7E35" />
        <circle cx="108" cy="32" r="3.6" fill="#F3D67D" stroke="#C7A552" strokeWidth="0.8" />
        <circle cx="108" cy="32" r="1.3" fill="#9C7E35" />
        <circle cx="148" cy="27" r="3.2" fill="#FFF8DC" stroke="#C7A552" strokeWidth="0.7" />
      </g>

      {/* Center botanical oval wreath framing the sage wax seal */}
      <ellipse cx="210" cy="29" rx="28" ry="22" stroke="#82967A" strokeWidth="0.9" strokeDasharray="3 3" strokeOpacity="0.6" />

      {/* Right wildflower vine & buttercup blossoms */}
      <g stroke="#6D8364" strokeWidth="0.95" strokeLinecap="round" strokeOpacity="0.82">
        <path d="M258 24 Q296 38 338 26 T404 42" />
        <ellipse cx="292" cy="22" rx="5.8" ry="2.5" transform="rotate(18 292 22)" fill="rgba(130,150,122,0.28)" />
        <ellipse cx="338" cy="36" rx="6.2" ry="2.6" transform="rotate(-18 338 36)" fill="rgba(130,150,122,0.28)" />
        <ellipse cx="378" cy="24" rx="6" ry="2.6" transform="rotate(24 378 24)" fill="rgba(130,150,122,0.28)" />
      </g>
      <g>
        <circle cx="272" cy="27" r="3.2" fill="#FFF8DC" stroke="#C7A552" strokeWidth="0.7" />
        <circle cx="312" cy="32" r="3.6" fill="#F3D67D" stroke="#C7A552" strokeWidth="0.8" />
        <circle cx="312" cy="32" r="1.3" fill="#9C7E35" />
        <circle cx="362" cy="25" r="4" fill="#F6DF96" stroke="#C7A552" strokeWidth="0.8" />
        <circle cx="362" cy="25" r="1.4" fill="#9C7E35" />
      </g>
    </svg>
  );
}

/**
 * Conservatory Orangery Glasshouse & Buttercup Sprig Crest for Hero & Section 3 Header.
 */
export function ButtercupConservatoryCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 28 Q56 20 96 28" stroke="#82967A" strokeWidth="0.95" strokeOpacity="0.7" />
      <path d="M184 28 Q224 20 262 28" stroke="#82967A" strokeWidth="0.95" strokeOpacity="0.7" />
      {/* Victorian glasshouse pavilion pediment */}
      <path d="M108 34 V20 L140 8 L172 20 V34" stroke="#6D8364" strokeWidth="1.2" fill="rgba(246,223,150,0.2)" />
      <path d="M122 34 V21 C122 15.5 130 12.5 140 12.5 C150 12.5 158 15.5 158 21 V34" stroke="#C4A455" strokeWidth="1.1" />
      <line x1="140" y1="8" x2="140" y2="34" stroke="#82967A" strokeWidth="0.85" strokeOpacity="0.65" />
      <line x1="100" y1="34" x2="180" y2="34" stroke="#6D8364" strokeWidth="1.2" />
      {/* Tiny golden buttercup bloom at apex */}
      <circle cx="140" cy="7" r="3.2" fill="#F3D67D" stroke="#B5923F" strokeWidth="0.8" />
      <circle cx="140" cy="7" r="1.1" fill="#7D6224" />
    </svg>
  );
}

/**
 * Bespoke Akad Nikah Botanical Icon — Buttercup floral ring arch.
 */
export function ButtercupAkadIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M5.5 22.5 V12.5 C5.5 7.8 9.3 4.8 14 4.8 C18.7 4.8 22.5 7.8 22.5 12.5 V22.5"
        stroke="#F6DF96"
        strokeWidth="1.35"
        fill="rgba(246,223,150,0.14)"
      />
      <circle cx="12" cy="15.8" r="3.3" stroke="#FCF9F1" strokeWidth="1.3" />
      <circle cx="16" cy="15.8" r="3.3" stroke="#F6DF96" strokeWidth="1.3" />
      <circle cx="14" cy="9.2" r="2.2" fill="#F6DF96" />
      <line x1="4" y1="22.5" x2="24" y2="22.5" stroke="#F6DF96" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Garden Reception Icon — Sunlit glasshouse conservatory roof & buttercup bloom.
 */
export function ButtercupReceptionIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5.5 22.5 V13 L14 6.5 L22.5 13 V22.5" stroke="#F6DF96" strokeWidth="1.35" fill="rgba(246,223,150,0.14)" />
      <path d="M10.5 22.5 V15.5 C10.5 13.5 12 12.2 14 12.2 C16 12.2 17.5 13.5 17.5 15.5 V22.5" stroke="#FCF9F1" strokeWidth="1.25" />
      <circle cx="14" cy="6.5" r="2" fill="#F6DF96" />
      <line x1="4" y1="22.5" x2="24" y2="22.5" stroke="#F6DF96" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Botanical Garden Map Pin Icon.
 */
export function ButtercupMapPinSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M11 3 C7.4 3 4.8 5.8 4.8 9.2 C4.8 13.6 11 19 11 19 C11 19 17.2 13.6 17.2 9.2 C17.2 5.8 14.6 3 11 3 Z"
        stroke="#6D8364"
        strokeWidth="1.4"
        fill="rgba(246,223,150,0.36)"
      />
      <circle cx="11" cy="9.2" r="2.4" fill="#6D8364" />
    </svg>
  );
}
