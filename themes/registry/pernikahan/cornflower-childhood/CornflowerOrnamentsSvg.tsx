"use client";

import React from "react";

/**
 * Silvery Cornflower-Blue Wax Seal embossed with Twin Swans forming a gentle heart.
 */
export function TwinSwanWaxSealSvg({
  size = 56,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="cc-wax-bg" cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#B8CEE4" />
          <stop offset="52%" stopColor="#81A3C7" />
          <stop offset="100%" stopColor="#587A9F" />
        </radialGradient>
      </defs>
      <path
        d="M41 5C53 4 65 11 71 22C77 33 76 49 69 60C62 71 49 76 37 75C24 74 12 67 7 55C2 43 4 28 12 18C20 8 30 6 41 5Z"
        fill="url(#cc-wax-bg)"
        stroke="#527295"
        strokeWidth="1.5"
      />
      <circle
        cx="40"
        cy="40"
        r="27"
        fill="none"
        stroke="rgba(255,255,255,0.42)"
        strokeWidth="1.4"
      />
      <circle
        cx="40"
        cy="40"
        r="24"
        fill="none"
        stroke="rgba(38,56,78,0.28)"
        strokeWidth="0.9"
      />
      {/* Left Swan */}
      <path
        d="M39.5 34.5C38.5 29.5 33.8 26.8 30.8 29.4C28.3 31.6 30.6 35.8 31.8 39.2C27.5 39.4 23.2 41.2 21.5 45.2C25.5 47.2 33.5 47.6 38.4 45.2"
        stroke="#EDF4FB"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(237,244,251,0.18)"
      />
      {/* Right Swan */}
      <path
        d="M40.5 34.5C41.5 29.5 46.2 26.8 49.2 29.4C51.7 31.6 49.4 35.8 48.2 39.2C52.5 39.4 56.8 41.2 58.5 45.2C54.5 47.2 46.5 47.6 41.6 45.2"
        stroke="#EDF4FB"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(237,244,251,0.18)"
      />
      {/* Subtle Lake Ripples */}
      <path
        d="M25 50.5C30 48.8 35 51.8 40 50.5C45 49.2 50 51.8 55 50.5"
        stroke="rgba(237,244,251,0.75)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M30 54.5C34 53.5 37 55.3 40 54.5C43 53.7 46 55.3 50 54.5"
        stroke="rgba(237,244,251,0.55)"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Vintage Muted-Brass Music-Box Key & Wildflower Botanical Divider.
 */
export function MusicBoxKeyDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 28"
      fill="none"
      className={className}
      style={{ width: "min(240px, 82%)", height: "auto", display: "block", margin: "0 auto" }}
      aria-hidden="true"
    >
      <line x1="10" y1="14" x2="108" y2="14" stroke="#C5B289" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="172" y1="14" x2="270" y2="14" stroke="#C5B289" strokeWidth="1" strokeDasharray="2 3" />
      {/* Small cornflower petals left & right */}
      <circle cx="114" cy="14" r="3" fill="#6F95BF" opacity="0.72" />
      <circle cx="166" cy="14" r="3" fill="#6F95BF" opacity="0.72" />
      <circle cx="122" cy="14" r="2" fill="#E6C973" />
      <circle cx="158" cy="14" r="2" fill="#E6C973" />
      {/* Miniature horizontal brass music-box key */}
      <g stroke="#9A7E4B" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="132.5" cy="11.5" r="2.7" />
        <circle cx="132.5" cy="16.5" r="2.7" />
        <circle cx="129.5" cy="14" r="2.3" />
        <line x1="135.5" y1="14" x2="150.5" y2="14" />
        <line x1="146.5" y1="14" x2="146.5" y2="18.2" />
        <line x1="149.8" y1="14" x2="149.8" y2="17.5" />
      </g>
    </svg>
  );
}

/**
 * Miniature Twin Swan Vellum Motif for section headers & closing medallion.
 */
export function TwinSwanVellumMotifSvg({ size = 56 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.54)}
      viewBox="0 0 92 50"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M45.2 21.5C43.6 13.5 36.2 9.4 31.8 13.6C28.4 16.8 32 22.8 33.8 27.8C27.2 28.2 20.6 31.2 18 36.8C24.5 39.8 36.8 40.2 44.2 36.6"
        stroke="#6B91BC"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(111,149,191,0.1)"
      />
      <path
        d="M46.8 21.5C48.4 13.5 55.8 9.4 60.2 13.6C63.6 16.8 60 22.8 58.2 27.8C64.8 28.2 71.4 31.2 74 36.8C67.5 39.8 55.2 40.2 47.8 36.6"
        stroke="#6B91BC"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(111,149,191,0.1)"
      />
      <path
        d="M14 42.5C24 40 34 44.5 46 42.5C58 40.5 68 44.5 78 42.5"
        stroke="#C8A858"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="11" cy="24" r="2.2" fill="#E6C973" />
      <circle cx="81" cy="24" r="2.2" fill="#E6C973" />
    </svg>
  );
}

/**
 * Minimalist Akad Nikah brass rings & cornflower icon.
 */
export function CornflowerAkadIconSvg({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="14.5" cy="20" r="8.2" stroke="#9A7E4B" strokeWidth="1.6" />
      <circle cx="22.5" cy="20" r="8.2" stroke="#6B91BC" strokeWidth="1.6" />
      <path
        d="M18.5 7.2L19.8 10L22.8 10.4L20.5 12.2L21.1 15L18.5 13.6L15.9 15L16.5 12.2L14.2 10.4L17.2 10L18.5 7.2Z"
        fill="#E6C973"
        stroke="#9A7E4B"
        strokeWidth="0.8"
      />
    </svg>
  );
}

/**
 * Minimalist Resepsi vintage bell/lantern & lake blossom icon.
 */
export function CornflowerResepsiIconSvg({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path
        d="M8 26.5H28M10 26.5V19C10 14.58 13.58 11 18 11C22.42 11 26 14.58 26 19V26.5"
        stroke="#6B91BC"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="8.5" r="2.2" fill="#E6C973" stroke="#9A7E4B" strokeWidth="1.1" />
      <path d="M13 21.5H23" stroke="#C8A858" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M6.5 29.5H29.5" stroke="#9A7E4B" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Vintage Brass Music-Box Key small icon for CTA buttons.
 */
export function BrassKeyIconSvg({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="8" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="8" cy="12" r="1.4" fill="currentColor" />
      <path
        d="M12.2 12H21M18 12V15.5M20.5 12V14.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
