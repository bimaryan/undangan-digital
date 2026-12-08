"use client";

import React from "react";

/**
 * Minimalist coastal horizon & calm tide ripple illustration for the warm taupe
 * matte envelope inner liner — crisp ivory paper with Champagne Gold hills/shoreline
 * and Deep Slate Navy ocean ripples matching the reference flat-lay.
 */
export function CoastalHorizonLinerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="280" height="260" fill="#FDFCF9" />
      {/* Soft warm sunlit sky wash */}
      <rect width="280" height="128" fill="url(#chSkyWash)" />
      <defs>
        <linearGradient id="chSkyWash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F5F0E6" />
        </linearGradient>
      </defs>

      {/* Distant coastal hills & headland in Champagne Gold */}
      <path
        d="M12 126 C44 114, 68 106, 98 118 C120 126, 134 116, 162 119 C188 122, 214 112, 248 124 L276 126"
        stroke="#C7A56B"
        strokeWidth="1.25"
        strokeLinecap="round"
        opacity="0.88"
      />
      {/* Horizon line */}
      <line x1="8" y1="128" x2="272" y2="128" stroke="#C7A56B" strokeWidth="1.15" opacity="0.82" />

      {/* Calm Deep Slate Navy ocean reflections & ripples (gently animated) */}
      <g className="ch-liner-waves-a">
        <path
          d="M18 136 C68 134, 128 137, 246 135"
          stroke="#465A6E"
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.76"
        />
        <path
          d="M36 144 C94 142, 162 145, 224 143"
          stroke="#2C3E50"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.68"
        />
        <path
          d="M22 154 C84 150, 140 158, 256 151"
          stroke="#465A6E"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.78"
        />
        <path
          d="M48 164 C104 161, 168 166, 232 162"
          stroke="#2C3E50"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.62"
        />
      </g>

      {/* Flowing Champagne Gold shoreline tide waves */}
      <g className="ch-liner-waves-b">
        <path
          d="M14 178 C66 168, 124 184, 184 176 C222 171, 248 175, 268 180"
          stroke="#C7A56B"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.92"
        />
        <path
          d="M16 194 C78 182, 134 202, 198 190 C230 184, 252 190, 270 196"
          stroke="#B89458"
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.88"
        />
        <path
          d="M20 212 C86 198, 152 218, 224 206 C246 202, 260 206, 272 211"
          stroke="#C7A56B"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.82"
        />
        <path
          d="M28 229 C96 218, 162 234, 238 224"
          stroke="#465A6E"
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.52"
        />
      </g>
    </svg>
  );
}

/**
 * Fine Champagne Gold tide-ripple lines printed across the translucent Frosted Vellum Belly Band
 * wrapping the Itinerary & RSVP arch card.
 */
export function VellumWaveBandSvg({ className }: { className?: string }) {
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
        d="M0 16 C42 6, 86 24, 132 15 C176 7, 218 22, 260 13"
        stroke="#C7A56B"
        strokeWidth="1.2"
        opacity="0.82"
      />
      <path
        d="M0 26 C48 15, 92 34, 138 25 C182 17, 222 32, 260 23"
        stroke="#B99457"
        strokeWidth="1.25"
        opacity="0.88"
      />
      <path
        d="M0 37 C46 26, 94 45, 142 35 C186 27, 224 41, 260 33"
        stroke="#C7A56B"
        strokeWidth="1.2"
        opacity="0.85"
      />
      <path
        d="M0 48 C50 38, 96 55, 146 46 C190 38, 228 52, 260 44"
        stroke="#B99457"
        strokeWidth="1.15"
        opacity="0.78"
      />
      <path
        d="M0 57 C54 48, 102 63, 152 55 C196 48, 232 60, 260 53"
        stroke="#C7A56B"
        strokeWidth="1.0"
        opacity="0.65"
      />
    </svg>
  );
}

/**
 * Subtle coastal wave rule with miniature compass star for section headings.
 */
export function TideDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 9 C24 4, 44 14, 68 9"
        stroke="#C7A56B"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M112 9 C136 4, 156 14, 176 9"
        stroke="#C7A56B"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M90 2 L92 7.2 L97.2 9 L92 10.8 L90 16 L88 10.8 L82.8 9 L88 7.2 Z"
        fill="#C7A56B"
      />
      <circle cx="90" cy="9" r="1.4" fill="#FAF8F3" />
    </svg>
  );
}
