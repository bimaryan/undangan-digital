import React from "react";

/**
 * Frosted Vellum Belly Band Artwork for the Arched Flight Plan Card:
 * Antique-brass compass rose, dashed flight-route arc, soft cloud puffs,
 * and miniature vintage biplane silhouette echoing the reference vellum sash.
 */
export function VellumBiplaneCompassBandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <line x1="0" y1="5" x2="360" y2="5" stroke="#B0853B" strokeWidth="0.7" strokeOpacity="0.56" />
      <line x1="0" y1="61" x2="360" y2="61" stroke="#B0853B" strokeWidth="0.7" strokeOpacity="0.56" />

      {/* Dashed golden flight-route curve sweeping across the vellum band */}
      <path
        d="M12 42C58 24 102 48 148 34C198 18 238 44 282 28C304 20 326 22 346 28"
        stroke="#B0853B"
        strokeWidth="0.95"
        strokeDasharray="3.2 3.2"
        strokeOpacity="0.72"
      />

      {/* Left delicate paper clouds */}
      <g stroke="#B38A42" strokeWidth="0.85" strokeOpacity="0.72" fill="rgba(255,253,248,0.45)">
        <path d="M24 25H68C72 25 75 22.5 75 19.5C75 16.8 72.8 14.8 70 14.5C68.8 10.6 65 8 60.5 8C56.8 8 53.6 9.9 52 12.8C50.9 12.3 49.7 12 48.4 12C44.8 12 41.8 14.7 41.5 18.2C38.6 18.7 36.5 21 36.5 23.6C36.5 24.4 30 25 24 25Z" />
        <path d="M28 53H78C81.5 53 84 50.8 84 48C84 45.4 82 43.4 79.4 43.2C78.2 40 75 37.8 71.2 37.8C68 37.8 65.2 39.4 63.8 41.8C61 40.6 57.5 42 56.5 45C53 45.2 50 47.5 50 50.5C50 52 38 53 28 53Z" />
      </g>

      {/* Center Antique Brass Compass Rose */}
      <g transform="translate(180, 33)" stroke="#9B722E" strokeWidth="0.95">
        <circle cx="0" cy="0" r="16" strokeOpacity="0.78" />
        <circle cx="0" cy="0" r="12.5" strokeOpacity="0.48" strokeDasharray="1.5 2" />
        <path d="M0 -19L3.2 -3.2L19 0L3.2 3.2L0 19L-3.2 3.2L-19 0L-3.2 -3.2Z" fill="rgba(198,158,84,0.28)" />
        <path d="M-11 -11L-2 -2M11 -11L2 -2M11 11L2 2M-11 11L-2 2" strokeOpacity="0.7" />
        <circle cx="0" cy="0" r="2.2" fill="#B0853B" />
      </g>

      {/* Right vintage biplane sketch & cloud puff */}
      <g transform="translate(274, 24) rotate(-8)" stroke="#9B722E" strokeWidth="0.95" strokeLinecap="round" strokeLinejoin="round">
        {/* Upper & lower wings */}
        <path d="M-24 -6L20 -10L24 -6L-20 -2Z" fill="rgba(248,242,230,0.65)" />
        <path d="M-16 6L22 2L24 5L-14 9Z" fill="rgba(248,242,230,0.55)" />
        {/* Fuselage & propeller */}
        <path d="M-28 2L14 -2C19 -2 22 0 22 2C22 4 18 6 12 6L-24 6Z" fill="rgba(218,186,120,0.28)" />
        <path d="M-26 2L-30 -6L-23 -4L-21 2" />
        <line x1="23" y1="-5" x2="23" y2="9" />
        {/* Struts & wheels */}
        <line x1="-8" y1="-4" x2="-8" y2="6" />
        <line x1="8" y1="-6" x2="8" y2="4" />
        <circle cx="6" cy="11" r="2.2" />
      </g>
      <path
        d="M276 54H338C341.5 54 344 51.8 344 49C344 46.5 342 44.6 339.4 44.3C338.2 41 335 38.8 331.2 38.8C327.8 38.8 324.8 40.6 323.5 43.2C320.6 42.2 317.4 43.8 316.5 46.8C313.2 47.2 310.5 49.5 310.5 52C310.5 53.2 292 54 276 54Z"
        stroke="#B38A42"
        strokeWidth="0.85"
        strokeOpacity="0.68"
        fill="rgba(255,253,248,0.45)"
      />
    </svg>
  );
}

/**
 * Antique-Brass Compass Rose & Winged Latitude Hairline Divider
 */
export function SkywardCompassDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 188 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="6" y1="13" x2="72" y2="13" stroke="#B0853B" strokeWidth="0.95" strokeOpacity="0.72" />
      <line x1="116" y1="13" x2="182" y2="13" stroke="#B0853B" strokeWidth="0.95" strokeOpacity="0.72" />
      {/* Aviation wing chevrons in Sky Slate Blue */}
      <path d="M58 10L66 13L58 16" stroke="#4D6880" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M130 10L122 13L130 16" stroke="#4D6880" strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" />
      {/* Center delicate brass compass rose */}
      <g transform="translate(94, 13)">
        <circle cx="0" cy="0" r="8.5" stroke="#B0853B" strokeWidth="0.95" strokeOpacity="0.75" />
        <path
          d="M0 -11L2.2 -2.2L11 0L2.2 2.2L0 11L-2.2 2.2L-11 0L-2.2 -2.2Z"
          fill="rgba(205,166,92,0.28)"
          stroke="#9E742F"
          strokeWidth="1.05"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="0" r="1.5" fill="#4D6880" />
      </g>
    </svg>
  );
}

/**
 * Custom Skyward Date Icon (Hari & Tanggal):
 * Vintage expedition flight logbook calendar with brass corner rivets & tiny biplane emblem.
 */
export function SkywardDateIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect
        x="4.8"
        y="6.8"
        width="18.4"
        height="16.4"
        rx="2.6"
        stroke="#E9CA86"
        strokeWidth="1.35"
        fill="rgba(233, 202, 134, 0.08)"
      />
      <path d="M4.8 11.4H23.2" stroke="#E9CA86" strokeWidth="1.1" />
      <path d="M9.6 4.6V8.2M18.4 4.6V8.2" stroke="#E9CA86" strokeWidth="1.45" strokeLinecap="round" />
      {/* Tiny vintage aircraft silhouette soaring across date panel */}
      <path
        d="M8.8 18.2L19.4 14.6L16.2 19.6L14.5 17.8L11.8 19.4L12.5 17.1L8.8 18.2Z"
        fill="#F6E3B4"
        stroke="#E9CA86"
        strokeWidth="0.5"
        strokeLinejoin="round"
      />
      {/* Brass corner rivets */}
      <circle cx="7.4" cy="20.6" r="0.8" fill="#E9CA86" />
      <circle cx="20.6" cy="20.6" r="0.8" fill="#E9CA86" />
    </svg>
  );
}

/**
 * Custom Skyward Time Icon (Waktu Pelaksanaan):
 * Classic aviator brass pocket chronometer with winding crown, bezel ticks & needle hands.
 */
export function SkywardTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      {/* Pocket watch winding crown & bow ring */}
      <path d="M12.2 4.2H15.8M14 4.2V6.2" stroke="#E9CA86" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M19.8 7.4L21.3 5.9" stroke="#E9CA86" strokeWidth="1.35" strokeLinecap="round" />
      {/* Chronometer bezel */}
      <circle
        cx="14"
        cy="15.2"
        r="8.8"
        stroke="#E9CA86"
        strokeWidth="1.35"
        fill="rgba(233, 202, 134, 0.08)"
      />
      {/* Precision instrument ticks */}
      <path
        d="M14 8.2V9.6M14 20.8V22.2M7 15.2H8.4M19.6 15.2H21"
        stroke="#FAF5E8"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Aviator hands */}
      <path d="M14 15.2V10.8" stroke="#FAF5E8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 15.2L17.6 13.4" stroke="#E9CA86" strokeWidth="1.35" strokeLinecap="round" />
      <circle cx="14" cy="15.2" r="1.45" fill="#F4DC9E" />
    </svg>
  );
}

/**
 * Custom Skyward Location Icon (Tempat Acara):
 * Antique brass pocket compass rose with cardinal pointers & latitude ring.
 */
export function SkywardLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <circle
        cx="14"
        cy="14"
        r="9.4"
        stroke="#E9CA86"
        strokeWidth="1.35"
        fill="rgba(233, 202, 134, 0.08)"
      />
      <circle
        cx="14"
        cy="14"
        r="6.6"
        stroke="#E9CA86"
        strokeWidth="0.7"
        strokeDasharray="1.8 2"
        strokeOpacity="0.65"
      />
      {/* 4-point Compass Rose Needle (North highlighted in ivory-gold) */}
      <path d="M14 6.2L16.1 14H11.9L14 6.2Z" fill="#FAF5E8" />
      <path d="M14 21.8L16.1 14H11.9L14 21.8Z" fill="#D5AB57" />
      <path d="M6.2 14L14 12.2V15.8L6.2 14Z" fill="#E9CA86" fillOpacity="0.78" />
      <path d="M21.8 14L14 12.2V15.8L21.8 14Z" fill="#E9CA86" fillOpacity="0.78" />
      <circle cx="14" cy="14" r="1.5" fill="#2A3E50" stroke="#FAF5E8" strokeWidth="0.9" />
    </svg>
  );
}

/**
 * Vintage Riveted Brass Corner Bracket for Aviation Cards
 */
export function SkywardCornerRivetSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 42 42" fill="none" className={className} aria-hidden="true">
      <path d="M2 38V6C2 3.8 3.8 2 6 2H38" stroke="#B0853B" strokeWidth="1.4" strokeOpacity="0.86" />
      <path d="M7 33V8.5C7 7.6 7.6 7 8.5 7H33" stroke="#547189" strokeWidth="0.85" strokeOpacity="0.56" />
      <circle cx="7.5" cy="7.5" r="2.1" fill="#C9A255" stroke="#5E3922" strokeWidth="0.65" />
      <circle cx="19" cy="7.5" r="1.2" fill="#B0853B" fillOpacity="0.8" />
      <circle cx="7.5" cy="19" r="1.2" fill="#B0853B" fillOpacity="0.8" />
    </svg>
  );
}

/**
 * Rotating 360° Vintage Brass Aviation Compass Bearing Ring (Opening Overlay)
 */
export function SkywardCompassDialRingSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 240" fill="none" className={className} aria-hidden="true">
      <g transform="translate(120, 120)">
        <circle r="108" stroke="#E9CA86" strokeWidth="1.25" strokeOpacity="0.82" />
        <circle r="96" stroke="#E9CA86" strokeWidth="0.9" strokeDasharray="3 5" strokeOpacity="0.72" />
        <circle r="76" stroke="#9FC3DA" strokeWidth="0.85" strokeDasharray="2 6" strokeOpacity="0.62" />
        {/* Cardinal pointers */}
        <path d="M0 -114L6 -92H-6L0 -114Z" fill="#F9E5B4" />
        <path d="M0 114L6 92H-6L0 114Z" fill="#C89E4A" />
        <path d="M-114 0L-92 -6V6L-114 0Z" fill="#E9CA86" />
        <path d="M114 0L92 -6V6L114 0Z" fill="#E9CA86" />
        {/* Diagonal aviation azimuth rays */}
        <path
          d="M-68 -68L-52 -52M68 -68L52 -52M68 68L52 52M-68 68L-52 52"
          stroke="#F9E5B4"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
