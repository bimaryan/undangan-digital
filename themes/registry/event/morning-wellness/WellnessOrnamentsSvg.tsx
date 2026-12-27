import React from "react";

type SvgProps = {
  className?: string;
};

/**
 * Eucalyptus Sprig, Arched Studio Window & Morning Sunrise Crest (exact 220x38 Event ratio)
 */
export function WellnessSunriseCrestSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 38"
      className={className}
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mwl-mg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBF3E4" />
          <stop offset="52%" stopColor="#DFC498" />
          <stop offset="100%" stopColor="#B08D55" />
        </linearGradient>
      </defs>
      {/* Left Eucalyptus Sprig */}
      <path d="M16 21 Q48 18 82 21" stroke="url(#mwl-mg)" strokeWidth="1.05" strokeOpacity="0.82" />
      <ellipse cx="38" cy="16" rx="7" ry="4" transform="rotate(-22 38 16)" stroke="url(#mwl-mg)" strokeWidth="0.95" fill="#FBF3E4" fillOpacity="0.18" />
      <ellipse cx="56" cy="24" rx="7" ry="4" transform="rotate(18 56 24)" stroke="url(#mwl-mg)" strokeWidth="0.95" fill="#FBF3E4" fillOpacity="0.18" />
      <ellipse cx="70" cy="16.5" rx="6" ry="3.5" transform="rotate(-16 70 16.5)" stroke="url(#mwl-mg)" strokeWidth="0.95" fill="#FBF3E4" fillOpacity="0.18" />

      {/* Right Eucalyptus Sprig */}
      <path d="M138 21 Q172 18 204 21" stroke="url(#mwl-mg)" strokeWidth="1.05" strokeOpacity="0.82" />
      <ellipse cx="182" cy="16" rx="7" ry="4" transform="rotate(22 182 16)" stroke="url(#mwl-mg)" strokeWidth="0.95" fill="#FBF3E4" fillOpacity="0.18" />
      <ellipse cx="164" cy="24" rx="7" ry="4" transform="rotate(-18 164 24)" stroke="url(#mwl-mg)" strokeWidth="0.95" fill="#FBF3E4" fillOpacity="0.18" />
      <ellipse cx="150" cy="16.5" rx="6" ry="3.5" transform="rotate(16 150 16.5)" stroke="url(#mwl-mg)" strokeWidth="0.95" fill="#FBF3E4" fillOpacity="0.18" />

      {/* Center Rising Morning Sun Medallion */}
      <g transform="translate(110 19)">
        <circle r="15" stroke="url(#mwl-mg)" strokeWidth="1.2" fill="#52695A" fillOpacity="0.92" />
        <line x1="-10" y1="4" x2="10" y2="4" stroke="#FBF3E4" strokeWidth="1.15" strokeLinecap="round" />
        <path d="M-6 4 A6 6 0 0 1 6 4" fill="#DFC498" fillOpacity="0.45" stroke="#FBF3E4" strokeWidth="1.15" />
        <path
          d="M0 -8.5 V-5 M-6.5 -5.5 L-4.4 -3.2 M6.5 -5.5 L4.4 -3.2 M-9.5 -0.5 L-7 0.5 M9.5 -0.5 L7 0.5"
          stroke="#FBF3E4"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Arched Studio Window & Eucalyptus Leaf Divider (exact 220x24 ratio)
 */
export function WellnessLeafDividerSvg({ className }: SvgProps) {
  return (
    <svg
      viewBox="0 0 220 24"
      className={className}
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <line x1="12" y1="14" x2="86" y2="14" stroke="#B8955E" strokeOpacity="0.65" strokeWidth="1" />
      <line x1="134" y1="14" x2="208" y2="14" stroke="#B8955E" strokeOpacity="0.65" strokeWidth="1" />
      <path d="M97 19 V12 A13 13 0 0 1 123 12 V19" stroke="#5F7767" strokeWidth="1.25" />
      <path d="M103 19 A7 7 0 0 1 117 19" fill="#DFC498" fillOpacity="0.42" stroke="#B8955E" strokeWidth="1.05" />
      <circle cx="91" cy="14" r="1.7" fill="#6E8575" />
      <circle cx="129" cy="14" r="1.7" fill="#6E8575" />
    </svg>
  );
}

/**
 * Frosted Vellum Belly Band with Eucalyptus Leaves, Arched Window & Morning Sun (exact 420x62 Event ratio)
 */
export function VellumEucalyptusBandSvg({
  className,
  label = "MINDFUL PRACTICE & RSVP",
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
        <linearGradient id="mwl-vfoil" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#637B6B" />
          <stop offset="50%" stopColor="#B8955E" />
          <stop offset="100%" stopColor="#637B6B" />
        </linearGradient>
      </defs>

      {/* Left Mini Arched Window & Eucalyptus Branch */}
      <g transform="translate(52 31)" stroke="url(#mwl-vfoil)" strokeWidth="1.1" fill="none">
        <path d="M-12 16 V-3 A12 12 0 0 1 12 -3 V16 Z" />
        <line x1="0" y1="-15" x2="0" y2="16" strokeOpacity="0.65" />
        <line x1="-12" y1="2" x2="12" y2="2" strokeOpacity="0.65" />
        <ellipse cx="22" cy="-5" rx="6" ry="3.5" transform="rotate(-24 22 -5)" fill="#88A090" fillOpacity="0.28" stroke="#6E8575" />
        <ellipse cx="24" cy="7" rx="5.5" ry="3.2" transform="rotate(20 24 7)" fill="#88A090" fillOpacity="0.28" stroke="#6E8575" />
      </g>

      {/* Right Mini Rising Sun & Eucalyptus Branch */}
      <g transform="translate(368 31)" stroke="url(#mwl-vfoil)" strokeWidth="1.1" fill="none">
        <path d="M-14 8 H14" />
        <path d="M-8 8 A8 8 0 0 1 8 8" fill="#DFC498" fillOpacity="0.34" stroke="#B8955E" />
        <path d="M0 -8 V-3 M-10 -3 L-6.8 0 M10 -3 L6.8 0" stroke="#B8955E" strokeLinecap="round" />
        <ellipse cx="-22" cy="-4" rx="6" ry="3.5" transform="rotate(24 -22 -4)" fill="#88A090" fillOpacity="0.28" stroke="#6E8575" />
        <ellipse cx="-24" cy="8" rx="5.5" ry="3.2" transform="rotate(-20 -24 8)" fill="#88A090" fillOpacity="0.28" stroke="#6E8575" />
      </g>

      {/* Subtle Sunrise Dots */}
      <circle cx="96" cy="23" r="1.8" fill="#B8955E" fillOpacity="0.82" />
      <circle cx="324" cy="23" r="1.8" fill="#B8955E" fillOpacity="0.82" />

      <text
        x="210"
        y="29"
        textAnchor="middle"
        fill="#324337"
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
        fill="#617868"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontStyle="italic"
        fontSize="11.2"
        fontWeight="600"
      >
        Gentle Vinyasa, Breathwork &amp; Herbal Tea
      </text>
    </svg>
  );
}

/** Date Icon — Morning Calendar */
export function WellnessDateIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="8" width="28" height="24" rx="6" fill="#FCF9F3" stroke="#6E8575" strokeWidth="1.45" />
      <path d="M4 15 H32" stroke="#546A5B" strokeOpacity="0.4" strokeWidth="1.3" />
      <path d="M12 5 V10 M24 5 V10" stroke="#546A5B" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="23" r="3.6" fill="#C9A56B" />
    </svg>
  );
}

/** Time Icon — Early Morning Sun Clock */
export function WellnessTimeIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="12" fill="#FCF9F3" stroke="#C9A56B" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="8" stroke="#6E8575" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 18 V12 M18 18 L22.5 19.5" stroke="#4D6354" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="18" cy="18" r="1.9" fill="#6E8575" />
    </svg>
  );
}

/** Location Icon — Arched Sanctuary Studio Window Pin */
export function WellnessLocationIconSvg({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path d="M7 27 H29 M10 27 V16 A8 8 0 0 1 26 16 V27" stroke="#4D6354" strokeWidth="1.5" />
      <path d="M14 27 V19 A4 4 0 0 1 22 19 V27" fill="#88A090" fillOpacity="0.24" stroke="#6E8575" strokeWidth="1.3" />
      <circle cx="18" cy="6.5" r="2.2" fill="#C9A56B" />
    </svg>
  );
}
