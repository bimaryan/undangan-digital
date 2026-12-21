"use client";

import React from "react";

/**
 * Misty golden mountain ridge & topographic gold contour inner liner for the
 * Deep Forest Green matte open envelope and Section 2 panoramic ridge header.
 */
export function HighlandMistLinerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hpmGoldSky" x1="15%" y1="0%" x2="85%" y2="55%">
          <stop offset="0%" stopColor="#B89352" />
          <stop offset="48%" stopColor="#E1C78C" />
          <stop offset="100%" stopColor="#A98448" />
        </linearGradient>
        <linearGradient id="hpmRidge1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94A19C" />
          <stop offset="100%" stopColor="#C8D0CC" />
        </linearGradient>
        <linearGradient id="hpmRidge2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#657570" />
          <stop offset="100%" stopColor="#9BA7A2" />
        </linearGradient>
        <linearGradient id="hpmRidge3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#43544F" />
          <stop offset="100%" stopColor="#5D6E68" />
        </linearGradient>
      </defs>

      {/* Sunlit Antique Gold Mountain Sky */}
      <rect width="280" height="260" fill="url(#hpmGoldSky)" />

      {/* Distant Misty Mountain Ridge 1 */}
      <path
        d="M-10 112 L38 82 L88 104 L144 74 L208 98 L256 78 L292 106 L292 260 L-10 260 Z"
        fill="url(#hpmRidge1)"
        opacity="0.92"
      />

      {/* Mid Mountain Ridge 2 with drifting highland mist */}
      <g className="hpm-liner-mist-a">
        <path
          d="M-16 132 L42 98 L108 124 L172 90 L238 118 L296 96 L296 260 L-16 260 Z"
          fill="url(#hpmRidge2)"
          opacity="0.94"
        />
      </g>

      {/* Foreground Deep Pine Mountain Ridge 3 */}
      <g className="hpm-liner-mist-b">
        <path
          d="M-14 166 L54 134 L126 154 L198 122 L288 150 L288 260 L-14 260 Z"
          fill="url(#hpmRidge3)"
        />
      </g>

      {/* Fine Antique Bronze Topographic Elevation Contours across lower mountain slope */}
      <g stroke="#CFAF78" strokeWidth="1.05" opacity="0.72" fill="none">
        <path d="M-8 176 C48 158, 92 184, 152 162 C202 144, 242 166, 288 154" />
        <path d="M-8 190 C54 170, 98 198, 160 176 C210 158, 246 180, 288 168" />
        <path d="M-8 205 C60 184, 108 212, 168 190 C216 172, 250 194, 288 182" />
        <path d="M-8 220 C66 198, 114 226, 176 204 C222 186, 254 208, 288 196" />
        <path d="M-8 236 C72 214, 122 242, 184 220 C228 202, 258 224, 288 212" />
        <path d="M-8 250 C78 230, 128 254, 192 234 C236 218, 264 236, 288 228" />
      </g>
    </svg>
  );
}

/**
 * Fine Antique Bronze topographic contour map curves printed across the
 * translucent Frosted Vellum Belly Band.
 */
export function VellumTopoBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 260 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 14 C36 24, 68 4, 112 18 C154 31, 192 8, 260 22"
        stroke="#B7935B"
        strokeWidth="1.15"
        opacity="0.82"
      />
      <path
        d="M0 24 C42 36, 76 14, 122 28 C164 41, 200 17, 260 32"
        stroke="#A47F47"
        strokeWidth="1.2"
        opacity="0.88"
      />
      <path
        d="M0 36 C46 47, 84 24, 130 38 C172 50, 208 26, 260 42"
        stroke="#B7935B"
        strokeWidth="1.15"
        opacity="0.84"
      />
      <path
        d="M0 48 C50 58, 92 34, 138 48 C180 60, 214 38, 260 52"
        stroke="#A47F47"
        strokeWidth="1.05"
        opacity="0.74"
      />
      <path
        d="M0 58 C56 66, 98 44, 146 58 C188 68, 222 48, 260 61"
        stroke="#B7935B"
        strokeWidth="0.95"
        opacity="0.6"
      />
    </svg>
  );
}

/**
 * Subtle highland topographic contour divider with twin mountain peak emblem.
 */
export function TopoDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 10 C24 5, 44 14, 68 9"
        stroke="#B7935B"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M112 9 C136 14, 156 5, 176 10"
        stroke="#B7935B"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M80 14 L87 5 L90 9 L94 3.5 L100 14 Z"
        stroke="#B7935B"
        strokeWidth="1.2"
        fill="rgba(183, 147, 91, 0.2)"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Bespoke Alpine Date Icon — Calendar tablet etched with twin highland peaks & pine spire.
 */
export function HighlandDateIconSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="6.5"
        width="20"
        height="17.5"
        rx="2.5"
        stroke="#DFC18A"
        strokeWidth="1.45"
        fill="rgba(223, 193, 138, 0.08)"
      />
      <path d="M4 11.5 H24" stroke="#DFC18A" strokeWidth="1.3" />
      <path d="M9.5 4 V8.2 M18.5 4 V8.2" stroke="#DFC18A" strokeWidth="1.5" strokeLinecap="round" />
      {/* Mini Alpine Peaks inside date frame */}
      <path
        d="M7.5 21 L12 14.8 L15 18.2 L17.6 15.6 L20.8 21 Z"
        stroke="#FAF7F0"
        strokeWidth="1.2"
        fill="rgba(223, 193, 138, 0.34)"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="14" r="1.05" fill="#DFC18A" />
    </svg>
  );
}

/**
 * Bespoke Alpine Time Icon — Vintage mountain compass-watch dial with pine-needle hands.
 */
export function HighlandTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M11.5 3.5 H16.5" stroke="#DFC18A" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 3.5 V6" stroke="#DFC18A" strokeWidth="1.35" />
      <circle
        cx="14"
        cy="15.5"
        r="9"
        stroke="#DFC18A"
        strokeWidth="1.45"
        fill="rgba(223, 193, 138, 0.08)"
      />
      <circle cx="14" cy="15.5" r="6.4" stroke="rgba(250, 247, 240, 0.32)" strokeWidth="0.8" strokeDasharray="1.8 2.2" />
      {/* Clock hands */}
      <path
        d="M14 10.8 V15.5 L17.6 17.5"
        stroke="#FAF7F0"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="15.5" r="1.2" fill="#DFC18A" />
    </svg>
  );
}

/**
 * Bespoke Alpine Location Icon — Timber A-frame pine lodge nestled below twin mountain summits.
 */
export function HighlandLocationIconSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Distant summit silhouette */}
      <path
        d="M3.5 21.5 L9.5 11.2 L13.2 15.8 L18 8.8 L24.5 21.5"
        stroke="rgba(223, 193, 138, 0.55)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Foreground A-Frame Mountain Lodge */}
      <path
        d="M8.5 22.5 L14 12.2 L19.5 22.5 Z"
        stroke="#FAF7F0"
        strokeWidth="1.45"
        fill="rgba(223, 193, 138, 0.24)"
        strokeLinejoin="round"
      />
      <path d="M12.3 22.5 V18.8 H15.7 V22.5" stroke="#DFC18A" strokeWidth="1.25" />
      <path d="M5 22.5 H23" stroke="#DFC18A" strokeWidth="1.35" strokeLinecap="round" />
      {/* Mini pine trees left & right */}
      <path d="M5.8 22.5 V17.8 M4.4 19.6 L5.8 17.2 L7.2 19.6" stroke="#DFC18A" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22.2 22.5 V17.8 M20.8 19.6 L22.2 17.2 L23.6 19.6" stroke="#DFC18A" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Bespoke Elevation Trail Waypoint Icons for the Rundown itinerary:
 *  - "coffee": Warm mountain brew mug
 *  - "peaks": Summit panorama & pine gathering
 *  - "bonfire": Evening acoustic campfire flames
 */
export function HighlandWaypointIconSvg({
  variant,
  className,
}: {
  variant: "coffee" | "peaks" | "bonfire";
  className?: string;
}) {
  if (variant === "coffee") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M5.5 10.5 H15.5 V16.2 C15.5 18.2 13.9 19.5 11.8 19.5 H9.2 C7.1 19.5 5.5 18.2 5.5 16.2 Z" stroke="#DFC18A" strokeWidth="1.4" fill="rgba(223,193,138,0.16)" />
        <path d="M15.5 11.8 H17.4 C18.5 11.8 19.3 12.6 19.3 13.7 C19.3 14.8 18.5 15.6 17.4 15.6 H15.5" stroke="#DFC18A" strokeWidth="1.35" strokeLinecap="round" />
        <path d="M8.5 7.8 C8.5 6.4, 9.6 6.1, 9.6 4.8 M12.2 7.8 C12.2 6.4, 13.3 6.1, 13.3 4.8" stroke="#FAF7F0" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant === "bonfire") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path
          d="M12 4.4 C14.8 7.4, 16.4 9.7, 16.4 12.4 C16.4 14.9, 14.5 16.8, 12 16.8 C9.5 16.8, 7.6 14.9, 7.6 12.4 C7.6 10.6, 8.6 9.1, 9.6 8 C9.8 9.6, 10.6 10.2, 11.1 10.2 C10.8 8.2, 11.4 6.2, 12 4.4 Z"
          stroke="#DFC18A"
          strokeWidth="1.35"
          fill="rgba(223,193,138,0.22)"
          strokeLinejoin="round"
        />
        <path d="M6.2 19.8 L17.8 17.6 M6.2 17.6 L17.8 19.8" stroke="#FAF7F0" strokeWidth="1.45" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M3.5 18.5 L9.4 8.5 L13.2 13.8 L16.2 9.8 L20.5 18.5 Z"
        stroke="#DFC18A"
        strokeWidth="1.4"
        fill="rgba(223,193,138,0.18)"
        strokeLinejoin="round"
      />
      <path d="M7.6 11.6 L9.4 12.8 L11.1 11.4" stroke="#FAF7F0" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="17.2" cy="6.6" r="1.4" fill="#FAF7F0" />
    </svg>
  );
}

/**
 * Alpine Pine & Bonfire Marker Bullet for the dark Lodge Timber Signpost panel.
 */
export function HighlandPineBulletSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M10 2.6 L14.4 8.8 H11.8 L15.6 14.2 H4.4 L8.2 8.8 H5.6 Z"
        stroke="#DFC18A"
        strokeWidth="1.25"
        fill="rgba(223, 193, 138, 0.24)"
        strokeLinejoin="round"
      />
      <path d="M10 14.2 V17.5" stroke="#DFC18A" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Horizontal Topographic Elevation Crest for the Mountain Lodge Check-In RSVP Header.
 */
export function HighlandElevationCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M8 26 C46 18, 78 32, 118 24" stroke="#CFAF78" strokeWidth="1" opacity="0.65" />
      <path d="M14 33 C52 25, 84 37, 122 30" stroke="#CFAF78" strokeWidth="0.85" opacity="0.45" />
      <path d="M202 24 C242 32, 274 18, 312 26" stroke="#CFAF78" strokeWidth="1" opacity="0.65" />
      <path d="M198 30 C236 37, 268 25, 306 33" stroke="#CFAF78" strokeWidth="0.85" opacity="0.45" />
      {/* Center twin alpine summit crest */}
      <path
        d="M132 34 L150 11 L160 22 L171 7 L188 34 Z"
        stroke="#DFC18A"
        strokeWidth="1.35"
        fill="rgba(223, 193, 138, 0.16)"
        strokeLinejoin="round"
      />
      <path d="M144 19 L150 22 L155 18 M165 16 L171 19 L176 15" stroke="#FAF7F0" strokeWidth="1" opacity="0.7" />
      <circle cx="160" cy="4.5" r="1.5" fill="#DFC18A" />
    </svg>
  );
}
