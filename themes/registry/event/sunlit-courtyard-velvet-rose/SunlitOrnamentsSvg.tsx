import React from "react";

type SvgProps = {
  className?: string;
};

/**
 * Sunlit Velvet Rose & Champagne Rose-Gold Botanical Crest (exact 220x38 Event ratio)
 */
export function SunlitRoseCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 38"
      className={className}
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="scv-rg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0E6" />
          <stop offset="52%" stopColor="#E5B69D" />
          <stop offset="100%" stopColor="#B87D64" />
        </linearGradient>
      </defs>
      {/* Left Sunlit Ribbon & Leaf Flourish */}
      <path d="M12 19 H82" stroke="url(#scv-rg)" strokeWidth="1.05" strokeOpacity="0.78" />
      <path d="M34 19 Q50 11 66 19 Q50 27 34 19 Z" stroke="url(#scv-rg)" strokeWidth="1" fill="#FBE5D8" fillOpacity="0.18" />
      <path d="M20 19 L24 15 L28 19 L24 23 Z" fill="#FFF0E6" fillOpacity="0.9" />
      {/* Right Sunlit Ribbon & Leaf Flourish */}
      <path d="M138 19 H208" stroke="url(#scv-rg)" strokeWidth="1.05" strokeOpacity="0.78" />
      <path d="M154 19 Q170 11 186 19 Q170 27 154 19 Z" stroke="url(#scv-rg)" strokeWidth="1" fill="#FBE5D8" fillOpacity="0.18" />
      <path d="M192 19 L196 15 L200 19 L196 23 Z" fill="#FFF0E6" fillOpacity="0.9" />

      {/* Center Velvet Rose & Champagne Rose-Gold Medallion */}
      <g transform="translate(110 19)">
        <circle r="15" stroke="url(#scv-rg)" strokeWidth="1.2" fill="#632E3E" fillOpacity="0.92" />
        <circle r="11.5" stroke="url(#scv-rg)" strokeWidth="0.65" strokeDasharray="2 2.2" />
        <path
          d="M0 -8 C4.5 -7 7.5 -3.2 6.5 1.5 C5.5 5.8 2 7.5 0 7.5 C-2 7.5 -5.5 5.8 -6.5 1.5 C-7.5 -3.2 -4.5 -7 0 -8 Z"
          stroke="url(#scv-rg)"
          strokeWidth="1.15"
          fill="#B66476"
          fillOpacity="0.45"
        />
        <path
          d="M0 -4.8 C2.4 -4.2 3.8 -1.8 3.2 0.8 C2.6 3.2 0.8 4 0 4 C-1.4 4 -3.2 2.6 -3.2 0.4 C-3.2 -1.8 -1.6 -3.5 0 -3.5 C1.1 -3.5 1.8 -2.4 1.6 -1.1"
          stroke="#FFF2E8"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Sunlit Triple Courtyard Arch & Rose Divider (exact 220x24 ratio)
 */
export function SunlitArchDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 24"
      className={className}
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <line x1="12" y1="14" x2="84" y2="14" stroke="#CE9980" strokeOpacity="0.72" strokeWidth="1" />
      <line x1="136" y1="14" x2="208" y2="14" stroke="#CE9980" strokeOpacity="0.72" strokeWidth="1" />
      <path d="M92 19 V13 A6 6 0 0 1 104 13 V19" stroke="#9B5063" strokeWidth="1.15" />
      <path d="M104 19 V11 A6 6 0 0 1 116 11 V19" stroke="#7A2D42" strokeWidth="1.3" />
      <path d="M116 19 V13 A6 6 0 0 1 128 13 V19" stroke="#9B5063" strokeWidth="1.15" />
      <circle cx="110" cy="4.2" r="2" fill="#D49E84" />
    </svg>
  );
}

/**
 * Frosted Vellum Belly Band with Sunlit Rose Garlands & Graduation Subtitle (exact 420x62 Event ratio)
 */
export function VellumSunlitRoseBandSvg({
  className,
  label = "GRADUATION & FAREWELL",
}: SvgProps & { label?: string }) {
  return (
    <svg
      viewBox="0 0 420 62"
      className={className}
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="scv-vfoil" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A66B58" />
          <stop offset="50%" stopColor="#DDA990" />
          <stop offset="100%" stopColor="#A66B58" />
        </linearGradient>
      </defs>

      {/* Left Sunlit Ribbon Swag & Rose Emblem */}
      <g transform="translate(56 27)" stroke="url(#scv-vfoil)" strokeWidth="1.15" fill="none">
        <path d="M-24 -12 Q0 2 24 -12" />
        <circle cx="0" cy="4" r="7.5" fill="#B66476" fillOpacity="0.16" stroke="#A65568" strokeWidth="1.1" />
        <path d="M0 0.5 C2.5 1.5 2.8 5.2 0 6.8 C-2.8 5.2 -2.5 1.5 0 0.5 Z" fill="#C98C74" stroke="none" />
        <path d="M-14 8 Q-8 4 -5 9 M14 8 Q8 4 5 9" stroke="#8A6D5D" strokeWidth="1" strokeLinecap="round" />
      </g>

      {/* Right Sunlit Ribbon Swag & Rose Emblem */}
      <g transform="translate(364 27)" stroke="url(#scv-vfoil)" strokeWidth="1.15" fill="none">
        <path d="M-24 -12 Q0 2 24 -12" />
        <circle cx="0" cy="4" r="7.5" fill="#B66476" fillOpacity="0.16" stroke="#A65568" strokeWidth="1.1" />
        <path d="M0 0.5 C2.5 1.5 2.8 5.2 0 6.8 C-2.8 5.2 -2.5 1.5 0 0.5 Z" fill="#C98C74" stroke="none" />
        <path d="M-14 8 Q-8 4 -5 9 M14 8 Q8 4 5 9" stroke="#8A6D5D" strokeWidth="1" strokeLinecap="round" />
      </g>

      {/* Sunlit Sparkle Accents */}
      <path d="M96 20 L98 16 L100 20 L104 22 L100 24 L98 28 L96 24 L92 22 Z" fill="#CE9980" fillOpacity="0.88" />
      <path d="M322 20 L324 16 L326 20 L330 22 L326 24 L324 28 L322 24 L318 22 Z" fill="#CE9980" fillOpacity="0.88" />

      <text
        x="210"
        y="29"
        textAnchor="middle"
        fill="#4D2333"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="11.2"
        fontWeight="700"
        letterSpacing="1.8"
      >
        {label.toUpperCase().slice(0, 26)}
      </text>
      <text
        x="210"
        y="46"
        textAnchor="middle"
        fill="#924459"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontStyle="italic"
        fontSize="11.2"
        fontWeight="600"
      >
        Agenda Perpisahan, Kenangan &amp; RSVP
      </text>
    </svg>
  );
}

/** Date Icon — Daytime Graduation Calendar */
export function SunlitDateIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#FFFBF8" stroke="#9B4E62" strokeWidth="1.45" />
      <path d="M4 15 H32" stroke="#5F2A3B" strokeOpacity="0.4" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#5F2A3B" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="23" r="3.6" fill="#D49E84" />
    </svg>
  );
}

/** Time Icon — Sunlit Morning Clock */
export function SunlitTimeIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="12" fill="#FFFBF8" stroke="#CE9980" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="8" stroke="#9B4E62" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 18 V12 M18 18 L23 19.5" stroke="#5F2A3B" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="18" cy="18" r="1.9" fill="#9B4E62" />
    </svg>
  );
}

/** Location Icon — Sunlit School Courtyard Triple Arch */
export function SunlitLocationIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path d="M6 27 H30 M9 27 V16 A9 9 0 0 1 27 16 V27" stroke="#5F2A3B" strokeWidth="1.5" />
      <path d="M14 27 V19 A4 4 0 0 1 22 19 V27" fill="#B66476" fillOpacity="0.22" stroke="#9B4E62" strokeWidth="1.3" />
      <circle cx="18" cy="6.5" r="2.2" fill="#DDA990" />
    </svg>
  );
}
