import React from "react";

export function BiruLavenderCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 46"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Left lavender branch */}
      <path
        d="M82 28 C 62 28, 44 22, 24 14"
        stroke="#6B75A8"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <ellipse cx="64" cy="24" rx="4.5" ry="2.2" transform="rotate(-18 64 24)" fill="#8B7EC8" opacity="0.82" />
      <ellipse cx="52" cy="20" rx="4.5" ry="2.2" transform="rotate(-24 52 20)" fill="#7A8CC2" opacity="0.86" />
      <ellipse cx="40" cy="17" rx="4" ry="2" transform="rotate(-28 40 17)" fill="#9E8ED4" opacity="0.84" />
      <ellipse cx="30" cy="14" rx="3.4" ry="1.8" transform="rotate(-32 30 14)" fill="#B8164F" opacity="0.65" />
      <ellipse cx="58" cy="28" rx="3.8" ry="1.8" transform="rotate(14 58 28)" fill="#93A8BA" opacity="0.72" />
      <ellipse cx="44" cy="24" rx="3.6" ry="1.8" transform="rotate(10 44 24)" fill="#8B7EC8" opacity="0.68" />

      {/* Right lavender branch (mirrored) */}
      <path
        d="M98 28 C 118 28, 136 22, 156 14"
        stroke="#6B75A8"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <ellipse cx="116" cy="24" rx="4.5" ry="2.2" transform="rotate(18 116 24)" fill="#8B7EC8" opacity="0.82" />
      <ellipse cx="128" cy="20" rx="4.5" ry="2.2" transform="rotate(24 128 20)" fill="#7A8CC2" opacity="0.86" />
      <ellipse cx="140" cy="17" rx="4" ry="2" transform="rotate(28 140 17)" fill="#9E8ED4" opacity="0.84" />
      <ellipse cx="150" cy="14" rx="3.4" ry="1.8" transform="rotate(32 150 14)" fill="#B8164F" opacity="0.65" />
      <ellipse cx="122" cy="28" rx="3.8" ry="1.8" transform="rotate(-14 122 28)" fill="#93A8BA" opacity="0.72" />
      <ellipse cx="136" cy="24" rx="3.6" ry="1.8" transform="rotate(-10 136 24)" fill="#8B7EC8" opacity="0.68" />

      {/* Center Botanical Arch Medallion */}
      <circle cx="90" cy="24" r="10.5" fill="#FBF9FD" stroke="#7A8CC2" strokeWidth="1.2" />
      <circle cx="90" cy="24" r="7.2" fill="none" stroke="#B8164F" strokeWidth="0.9" strokeDasharray="2 2" opacity="0.7" />
      <path
        d="M90 18.2 L91.8 22.2 L95.8 24 L91.8 25.8 L90 29.8 L88.2 25.8 L84.2 24 L88.2 22.2 Z"
        fill="#2B2F5E"
      />
    </svg>
  );
}

export function BiruLavenderDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 12 H92" stroke="url(#bl-div-l)" strokeWidth="1" />
      <path d="M148 12 H228" stroke="url(#bl-div-r)" strokeWidth="1" />
      <path d="M98 12 L106 8.5 L112 12 L106 15.5 Z" fill="#8C7BB8" opacity="0.72" />
      <path d="M142 12 L134 8.5 L128 12 L134 15.5 Z" fill="#8C7BB8" opacity="0.72" />
      <path
        d="M120 4.5 L122.4 9.6 L127.5 12 L122.4 14.4 L120 19.5 L117.6 14.4 L112.5 12 L117.6 9.6 Z"
        fill="#B8164F"
      />
      <defs>
        <linearGradient id="bl-div-l" x1="12" y1="12" x2="92" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93A8BA" stopOpacity="0" />
          <stop offset="100%" stopColor="#6B75A8" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="bl-div-r" x1="148" y1="12" x2="228" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6B75A8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#93A8BA" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function BiruLavenderVellumBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 44"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <line x1="0" y1="4" x2="260" y2="4" stroke="#7A8CC2" strokeWidth="0.9" opacity="0.55" />
      <line x1="0" y1="40" x2="260" y2="40" stroke="#7A8CC2" strokeWidth="0.9" opacity="0.55" />
      <path
        d="M8 22 C 42 12, 74 32, 110 22 C 146 12, 184 32, 224 22 C 238 18, 249 20, 256 22"
        stroke="#8C7BB8"
        strokeWidth="1.15"
        opacity="0.58"
      />
      <ellipse cx="36" cy="18" rx="4.5" ry="2" transform="rotate(-18 36 18)" fill="#7A8CC2" opacity="0.45" />
      <ellipse cx="74" cy="26" rx="4.5" ry="2" transform="rotate(16 74 26)" fill="#9E8ED4" opacity="0.48" />
      <ellipse cx="186" cy="26" rx="4.5" ry="2" transform="rotate(-16 186 26)" fill="#9E8ED4" opacity="0.48" />
      <ellipse cx="222" cy="18" rx="4.5" ry="2" transform="rotate(18 222 18)" fill="#7A8CC2" opacity="0.45" />
    </svg>
  );
}

export function BiruLavenderWaxSealSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 88" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="bl-wax-outer" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#5C69A8" />
          <stop offset="48%" stopColor="#353E7A" />
          <stop offset="100%" stopColor="#1D224C" />
        </radialGradient>
        <radialGradient id="bl-wax-inner" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#46508F" />
          <stop offset="72%" stopColor="#262C5D" />
          <stop offset="100%" stopColor="#191D42" />
        </radialGradient>
        <linearGradient id="bl-wax-silver" x1="18" y1="16" x2="70" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#E1D8F6" />
          <stop offset="100%" stopColor="#A9B8DF" />
        </linearGradient>
      </defs>

      {/* Organic hand-pressed wax seal silhouette */}
      <path
        d="M44 5 C54 4 64 9 72 16 C79 23 84 34 83 45 C82 56 77 67 69 74 C60 81 50 84 39 83 C28 82 17 77 11 67 C5 57 4 45 7 34 C10 22 19 12 30 8 C35 6 40 5 44 5 Z"
        fill="url(#bl-wax-outer)"
      />
      {/* Raised wax rim */}
      <circle cx="44" cy="44" r="32" fill="url(#bl-wax-inner)" stroke="rgba(225, 216, 246, 0.52)" strokeWidth="2.2" />
      <circle cx="44" cy="44" r="27" fill="none" stroke="rgba(255, 255, 255, 0.25)" strokeWidth="1" strokeDasharray="2.5 2.5" />

      {/* Embossed Lavender Sprig & Crescent Emblem */}
      <path
        d="M44 61 V29"
        stroke="url(#bl-wax-silver)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <ellipse cx="38.5" cy="45" rx="4.2" ry="2.2" transform="rotate(-32 38.5 45)" fill="url(#bl-wax-silver)" />
      <ellipse cx="49.5" cy="45" rx="4.2" ry="2.2" transform="rotate(32 49.5 45)" fill="url(#bl-wax-silver)" />
      <ellipse cx="39.2" cy="37.5" rx="3.8" ry="2" transform="rotate(-30 39.2 37.5)" fill="url(#bl-wax-silver)" />
      <ellipse cx="48.8" cy="37.5" rx="3.8" ry="2" transform="rotate(30 48.8 37.5)" fill="url(#bl-wax-silver)" />
      <ellipse cx="44" cy="27.5" rx="2.6" ry="4" fill="url(#bl-wax-silver)" />
      {/* Tiny rose-berry jewel dot at stem base */}
      <circle cx="44" cy="54" r="2.6" fill="#E87C9E" />
    </svg>
  );
}

export function BiruLavenderCalendarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="7" width="28" height="24" rx="6" fill="#F2EFFA" stroke="#2B2F5E" strokeWidth="1.5" />
      <path d="M4 14 H32" stroke="#7A8CC2" strokeWidth="1.3" />
      <path d="M12 4.5 V9.5 M24 4.5 V9.5" stroke="#2B2F5E" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="18" cy="22.5" r="4.5" fill="#B8164F" opacity="0.16" />
      <path
        d="M18 18.8 L19.1 21.4 L21.7 22.5 L19.1 23.6 L18 26.2 L16.9 23.6 L14.3 22.5 L16.9 21.4 Z"
        fill="#B8164F"
      />
    </svg>
  );
}

export function BiruLavenderClockIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="19" r="12" fill="#F2EFFA" stroke="#2B2F5E" strokeWidth="1.5" />
      <circle cx="18" cy="19" r="9" fill="none" stroke="#8C7BB8" strokeWidth="0.9" strokeDasharray="2 2.2" />
      <path d="M15 5 H21 M18 5 V7" stroke="#2B2F5E" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M18 13 V19 L22.5 21.5" stroke="#B8164F" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="18" cy="19" r="1.6" fill="#2B2F5E" />
    </svg>
  );
}

export function BiruLavenderLocationIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 4.5 C 11.4 4.5 6.5 9.6 6.5 16 C 6.5 23.8 18 32 18 32 C 18 32 29.5 23.8 29.5 16 C 29.5 9.6 24.6 4.5 18 4.5 Z"
        fill="#F2EFFA"
        stroke="#2B2F5E"
        strokeWidth="1.5"
      />
      <path
        d="M13.5 17.5 C 13.5 13.5 15.6 11 18 10 C 20.4 11 22.5 13.5 22.5 17.5 V20 H13.5 Z"
        fill="#8C7BB8"
        opacity="0.32"
        stroke="#2B2F5E"
        strokeWidth="1.2"
      />
      <circle cx="18" cy="14.6" r="1.8" fill="#B8164F" />
    </svg>
  );
}

export function BiruLavenderEntertainmentIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="12.5" fill="#F2EFFA" stroke="#2B2F5E" strokeWidth="1.4" />
      <circle cx="18" cy="18" r="8.2" fill="none" stroke="#8C7BB8" strokeWidth="1.1" strokeDasharray="2.2 2" />
      <path
        d="M15 22.5 V13.5 L23 11.5 V20.5"
        stroke="#2B2F5E"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="13.2" cy="22.8" r="2.2" fill="#B8164F" />
      <circle cx="21.2" cy="20.8" r="2.2" fill="#8C7BB8" />
    </svg>
  );
}
