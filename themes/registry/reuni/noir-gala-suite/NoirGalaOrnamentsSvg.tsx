"use client";

import React from "react";

/**
 * Art Deco geometric gold crisscross pattern printed across the translucent
 * Frosted Vellum Belly Band — echoing the Noir Gala Playbill & Schedule band.
 */
export function VellumArtDecoBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g stroke="#CFA968" strokeWidth="1.1" opacity="0.86">
        <line x1="-10" y1="66" x2="66" y2="0" />
        <line x1="8" y1="66" x2="84" y2="0" />
        <line x1="26" y1="66" x2="102" y2="0" />
        <line x1="-10" y1="0" x2="66" y2="66" />
        <line x1="8" y1="0" x2="84" y2="66" />

        <line x1="178" y1="66" x2="254" y2="0" />
        <line x1="196" y1="66" x2="272" y2="0" />
        <line x1="214" y1="66" x2="290" y2="0" />
        <line x1="178" y1="0" x2="254" y2="66" />
        <line x1="196" y1="0" x2="272" y2="66" />
      </g>
      <line x1="0" y1="6" x2="280" y2="6" stroke="#CFA968" strokeWidth="0.9" opacity="0.58" />
      <line x1="0" y1="60" x2="280" y2="60" stroke="#CFA968" strokeWidth="0.9" opacity="0.58" />
    </svg>
  );
}

/**
 * Refined Art Deco stepped arch & diamond divider for Noir Gala Suite section headers.
 */
export function ArtDecoDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="6" y1="9" x2="68" y2="9" stroke="#CFA968" strokeWidth="1.05" opacity="0.85" />
      <line x1="112" y1="9" x2="174" y2="9" stroke="#CFA968" strokeWidth="1.05" opacity="0.85" />
      <line x1="24" y1="12" x2="64" y2="12" stroke="#CFA968" strokeWidth="0.7" opacity="0.55" />
      <line x1="116" y1="12" x2="156" y2="12" stroke="#CFA968" strokeWidth="0.7" opacity="0.55" />
      <path
        d="M90 2 L97 9 L90 16 L83 9 Z"
        stroke="#CFA968"
        strokeWidth="1.2"
        fill="rgba(207, 169, 104, 0.22)"
      />
      <circle cx="90" cy="9" r="2" fill="#CFA968" />
    </svg>
  );
}

/**
 * 1920s Art Deco Radiating Sunburst & Stepped Grand Marquee Crest.
 */
export function NoirSunburstCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 260 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Horizontal stepped Deco wings */}
      <path d="M8 32 H96 M24 37 H92" stroke="#CFA968" strokeWidth="1" opacity="0.65" />
      <path d="M164 32 H252 M168 37 H236" stroke="#CFA968" strokeWidth="1" opacity="0.65" />
      {/* Radiating golden Art Deco fan rays */}
      <g stroke="#E3C48A" strokeWidth="1.05" strokeLinecap="round" opacity="0.82">
        <line x1="130" y1="34" x2="130" y2="5" />
        <line x1="130" y1="34" x2="115" y2="8" />
        <line x1="130" y1="34" x2="145" y2="8" />
        <line x1="130" y1="34" x2="102" y2="16" />
        <line x1="130" y1="34" x2="158" y2="16" />
        <line x1="130" y1="34" x2="94" y2="26" />
        <line x1="130" y1="34" x2="166" y2="26" />
      </g>
      {/* Stepped central Deco chevron arch */}
      <path
        d="M104 34 V26 H112 V19 H121 V13 H139 V19 H148 V26 H156 V34"
        stroke="#CFA968"
        strokeWidth="1.35"
        fill="rgba(13, 15, 20, 0.72)"
      />
      <path d="M130 18 L136 25 L130 32 L124 25 Z" fill="#E3C48A" />
    </svg>
  );
}

/**
 * Bespoke Art Deco Date Icon — Stepped obsidian & gold gala calendar tablet.
 */
export function NoirDateIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M6.5 6.5 H21.5 L23.5 8.5 V22 L21.5 24 H6.5 L4.5 22 V8.5 Z"
        stroke="#E3C48A"
        strokeWidth="1.35"
        fill="rgba(227, 196, 138, 0.08)"
      />
      <path d="M4.5 11.5 H23.5" stroke="#E3C48A" strokeWidth="1.2" />
      <path d="M9.5 4 V8 M18.5 4 V8" stroke="#E3C48A" strokeWidth="1.45" strokeLinecap="round" />
      {/* Art Deco diamond emblem inside date box */}
      <path d="M14 13.8 L17.6 17.6 L14 21.4 L10.4 17.6 Z" stroke="#FAF7F2" strokeWidth="1.2" fill="rgba(227, 196, 138, 0.28)" />
      <circle cx="14" cy="17.6" r="1.15" fill="#E3C48A" />
    </svg>
  );
}

/**
 * Bespoke Art Deco Time Icon — 1920s octagonal sunburst evening watch.
 */
export function NoirTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M11.5 3.5 H16.5 M14 3.5 V6" stroke="#E3C48A" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M10 6.5 H18 L22.5 11 V19 L18 23.5 H10 L5.5 19 V11 Z"
        stroke="#E3C48A"
        strokeWidth="1.35"
        fill="rgba(227, 196, 138, 0.08)"
      />
      <circle cx="14" cy="15" r="5.6" stroke="rgba(250, 247, 242, 0.34)" strokeWidth="0.85" />
      <path d="M14 10.6 V15 L17.5 16.8" stroke="#FAF7F2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="15" r="1.2" fill="#E3C48A" />
    </svg>
  );
}

/**
 * Bespoke Art Deco Ballroom Icon — Grand stepped ballroom archway & crystal chandelier.
 */
export function NoirBallroomIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {/* Stepped Art Deco portal frame */}
      <path
        d="M4.5 23.5 V11 H7.5 V7.5 H10.8 V5 H17.2 V7.5 H20.5 V11 H23.5 V23.5"
        stroke="#E3C48A"
        strokeWidth="1.35"
        fill="rgba(227, 196, 138, 0.08)"
      />
      {/* Hanging crystal chandelier */}
      <path d="M14 5 V10.5" stroke="#FAF7F2" strokeWidth="1.2" />
      <path d="M10.2 12.2 H17.8 M11.6 14.8 H16.4 M13 17.2 H15" stroke="#FAF7F2" strokeWidth="1.35" strokeLinecap="round" />
      <circle cx="14" cy="19.2" r="1.1" fill="#E3C48A" />
      <path d="M3.5 23.5 H24.5" stroke="#E3C48A" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Evening Act Icons for the Gala Programme Schedule:
 *  - "champagne": Reception flute glass
 *  - "dining": Formal dinner cloche & star
 *  - "jazz": Ballroom spotlight & awarding star
 */
export function NoirActIconSvg({
  variant,
  className,
}: {
  variant: "champagne" | "dining" | "jazz";
  className?: string;
}) {
  if (variant === "champagne") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M9 4.5 H15 L14.2 11.4 C14 12.8 13.1 13.8 12 13.8 C10.9 13.8 10 12.8 9.8 11.4 Z" stroke="#E3C48A" strokeWidth="1.35" fill="rgba(227, 196, 138, 0.18)" />
        <path d="M12 13.8 V19.5 M9 19.5 H15" stroke="#FAF7F2" strokeWidth="1.35" strokeLinecap="round" />
        <circle cx="11.4" cy="7.6" r="0.8" fill="#FAF7F2" />
        <circle cx="12.9" cy="9.4" r="0.7" fill="#FAF7F2" />
      </svg>
    );
  }
  if (variant === "jazz") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M12 3.8 L14 9.5 L19.8 11.5 L14 13.5 L12 19.2 L10 13.5 L4.2 11.5 L10 9.5 Z" stroke="#E3C48A" strokeWidth="1.3" fill="rgba(227, 196, 138, 0.22)" />
        <circle cx="12" cy="11.5" r="1.6" fill="#FAF7F2" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 16.5 A7 7 0 0 1 19 16.5 Z" stroke="#E3C48A" strokeWidth="1.35" fill="rgba(227, 196, 138, 0.18)" />
      <circle cx="12" cy="8" r="1.4" stroke="#FAF7F2" strokeWidth="1.2" />
      <path d="M3.8 18.8 H20.2" stroke="#FAF7F2" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Radiant Art Deco Diamond Spotlight Bullet for the dark Grand Ballroom Entertainment marquee.
 */
export function NoirSpotlightBulletSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M10 2.5 L13.5 10 L10 17.5 L6.5 10 Z"
        stroke="#E3C48A"
        strokeWidth="1.2"
        fill="rgba(227, 196, 138, 0.24)"
      />
      <path d="M3 10 H17" stroke="#E3C48A" strokeWidth="0.9" opacity="0.65" />
      <circle cx="10" cy="10" r="1.6" fill="#FAF7F2" />
    </svg>
  );
}
