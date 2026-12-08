"use client";

import React from "react";

/**
 * Gold bistro storefront line-art sketch (striped awning, glass door & patio tables)
 * printed across the translucent Frosted Vellum Belly Band — echoing the reference arch card.
 */
export function VellumBistroBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <line x1="0" y1="6" x2="320" y2="6" stroke="#D5AE6B" strokeWidth="0.85" opacity="0.65" />
      <line x1="0" y1="62" x2="320" y2="62" stroke="#D5AE6B" strokeWidth="0.95" opacity="0.78" />

      {/* Left Bistro Facade Sketch */}
      <g stroke="#D5AE6B" strokeWidth="1" opacity="0.88" strokeLinecap="round" strokeLinejoin="round">
        {/* Striped awning canopy */}
        <path d="M12 24L22 13H114L124 24" />
        <path d="M12 24C12 28 22 28 22 24C22 28 32 28 32 24C32 28 42 28 42 24C42 28 52 28 52 24C52 28 62 28 62 24C62 28 72 28 72 24C72 28 82 28 82 24C82 28 92 28 92 24C92 28 102 28 102 24C102 28 112 28 112 24C112 28 124 28 124 24" />
        <line x1="34" y1="13" x2="30" y2="24" />
        <line x1="50" y1="13" x2="48" y2="24" />
        <line x1="68" y1="13" x2="68" y2="24" />
        <line x1="86" y1="13" x2="88" y2="24" />
        <line x1="102" y1="13" x2="106" y2="24" />
        {/* Bistro windows & doorway */}
        <rect x="20" y="30" width="28" height="28" />
        <line x1="34" y1="30" x2="34" y2="58" strokeWidth="0.75" />
        <line x1="20" y1="44" x2="48" y2="44" strokeWidth="0.75" />
        <rect x="56" y="30" width="24" height="32" />
        <rect x="88" y="30" width="28" height="28" />
        <line x1="102" y1="30" x2="102" y2="58" strokeWidth="0.75" />
        <line x1="88" y1="44" x2="116" y2="44" strokeWidth="0.75" />
      </g>

      {/* Right Bistro Facade Sketch */}
      <g stroke="#D5AE6B" strokeWidth="1" opacity="0.88" strokeLinecap="round" strokeLinejoin="round">
        <path d="M196 24L206 13H298L308 24" />
        <path d="M196 24C196 28 206 28 206 24C206 28 216 28 216 24C216 28 226 28 226 24C226 28 236 28 236 24C236 28 246 28 246 24C246 28 256 28 256 24C256 28 266 28 266 24C266 28 276 28 276 24C276 28 286 28 286 24C286 28 296 28 296 24C296 28 308 28 308 24" />
        <line x1="218" y1="13" x2="214" y2="24" />
        <line x1="234" y1="13" x2="232" y2="24" />
        <line x1="252" y1="13" x2="252" y2="24" />
        <line x1="270" y1="13" x2="272" y2="24" />
        <line x1="286" y1="13" x2="290" y2="24" />
        <rect x="204" y="30" width="28" height="28" />
        <line x1="218" y1="30" x2="218" y2="58" strokeWidth="0.75" />
        <line x1="204" y1="44" x2="232" y2="44" strokeWidth="0.75" />
        <rect x="240" y="30" width="24" height="32" />
        <rect x="272" y="30" width="28" height="28" />
        <line x1="286" y1="30" x2="286" y2="58" strokeWidth="0.75" />
        <line x1="272" y1="44" x2="300" y2="44" strokeWidth="0.75" />
      </g>
    </svg>
  );
}

/**
 * Refined steaming espresso cup & antique gold hairline divider for section headers.
 */
export function BistroDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="8" y1="12" x2="68" y2="12" stroke="#DFC28B" strokeWidth="0.95" opacity="0.78" />
      <line x1="112" y1="12" x2="172" y2="12" stroke="#DFC28B" strokeWidth="0.95" opacity="0.78" />
      <line x1="28" y1="15" x2="64" y2="15" stroke="#DFC28B" strokeWidth="0.6" opacity="0.45" />
      <line x1="116" y1="15" x2="152" y2="15" stroke="#DFC28B" strokeWidth="0.6" opacity="0.45" />
      {/* Mini steaming bistro coffee cup */}
      <path
        d="M83 10H97V13.5C97 16.5 94 18.2 90 18.2C86 18.2 83 16.5 83 13.5V10Z"
        stroke="#E5BE78"
        strokeWidth="1.2"
      />
      <path d="M97 11H99.2C100.3 11 101 11.7 101 12.7C101 13.8 100.3 14.5 99.2 14.5H97" stroke="#E5BE78" strokeWidth="1.1" />
      <line x1="81" y1="19.5" x2="99" y2="19.5" stroke="#E5BE78" strokeWidth="1.05" strokeLinecap="round" />
      <path d="M88 7.6C88 6.4 89.2 6.0 89.2 4.8" stroke="#F0C778" strokeWidth="1" strokeLinecap="round" />
      <path d="M92 7.6C92 6.4 93.2 6.0 93.2 4.8" stroke="#F0C778" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
