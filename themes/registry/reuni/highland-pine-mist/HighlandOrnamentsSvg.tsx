"use client";

import React from "react";

/**
 * Misty golden mountain ridge & topographic gold contour inner liner for the
 * Deep Forest Green matte open envelope — echoes the metallic golden sunrise sky,
 * layered foggy mountain peaks, and antique-bronze elevation lines from the reference.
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
 * Subtle highland topographic contour divider with mountain peak emblem.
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
