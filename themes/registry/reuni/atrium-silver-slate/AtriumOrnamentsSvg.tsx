"use client";

import React from "react";

/**
 * Brushed-silver architectural perspective sketch of a modern glass office building
 * printed across the translucent Frosted Vellum Belly Band.
 */
export function VellumOfficeSketchBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <line x1="0" y1="6" x2="320" y2="6" stroke="#9AA6AD" strokeWidth="0.85" opacity="0.6" />
      <line x1="0" y1="62" x2="320" y2="62" stroke="#89969E" strokeWidth="0.95" opacity="0.78" />

      <g stroke="#6F828C" strokeWidth="0.95" opacity="0.84" strokeLinejoin="miter">
        <path d="M10 62V30L94 12L124 26V62" />
        <line x1="94" y1="12" x2="94" y2="62" />
        <line x1="10" y1="42" x2="94" y2="28" strokeWidth="0.7" />
        <line x1="10" y1="52" x2="94" y2="44" strokeWidth="0.7" />
        <line x1="30" y1="26" x2="30" y2="62" strokeWidth="0.7" />
        <line x1="52" y1="21" x2="52" y2="62" strokeWidth="0.7" />
        <line x1="74" y1="16" x2="74" y2="62" strokeWidth="0.7" />
        <line x1="94" y1="28" x2="124" y2="38" strokeWidth="0.7" />
        <line x1="94" y1="44" x2="124" y2="50" strokeWidth="0.7" />
        <line x1="109" y1="19" x2="109" y2="62" strokeWidth="0.7" />
      </g>

      <g stroke="#6F828C" strokeWidth="0.95" opacity="0.84" strokeLinejoin="miter">
        <path d="M196 62V26L226 12L310 30V62" />
        <line x1="226" y1="12" x2="226" y2="62" />
        <line x1="226" y1="28" x2="310" y2="42" strokeWidth="0.7" />
        <line x1="226" y1="44" x2="310" y2="52" strokeWidth="0.7" />
        <line x1="246" y1="16" x2="246" y2="62" strokeWidth="0.7" />
        <line x1="268" y1="21" x2="268" y2="62" strokeWidth="0.7" />
        <line x1="290" y1="26" x2="290" y2="62" strokeWidth="0.7" />
        <line x1="196" y1="38" x2="226" y2="28" strokeWidth="0.7" />
        <line x1="196" y1="50" x2="226" y2="44" strokeWidth="0.7" />
        <line x1="211" y1="19" x2="211" y2="62" strokeWidth="0.7" />
      </g>
    </svg>
  );
}

/**
 * Refined brushed-silver geometric architectural cube & platinum rule divider.
 */
export function AtriumCubeDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="8" y1="11" x2="68" y2="11" stroke="#9AA7AF" strokeWidth="0.95" opacity="0.82" />
      <line x1="112" y1="11" x2="172" y2="11" stroke="#9AA7AF" strokeWidth="0.95" opacity="0.82" />
      <line x1="28" y1="14" x2="64" y2="14" stroke="#B6C0C6" strokeWidth="0.6" opacity="0.58" />
      <line x1="116" y1="14" x2="152" y2="14" stroke="#B6C0C6" strokeWidth="0.6" opacity="0.58" />
      <path
        d="M90 3L98 7.5V15.5L90 20L82 15.5V7.5L90 3Z"
        stroke="#4A6572"
        strokeWidth="1.2"
        fill="rgba(198, 210, 216, 0.28)"
      />
      <path d="M90 3V20M82 7.5L90 12L98 7.5" stroke="#8B9CA5" strokeWidth="0.95" />
    </svg>
  );
}

/**
 * Geometric Brushed-Silver Glass Atrium Skylight Truss Crest for Masthead & RSVP headers.
 */
export function AtriumTrussCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="12" y1="30" x2="104" y2="30" stroke="#CBD5DA" strokeWidth="0.95" opacity="0.65" />
      <line x1="176" y1="30" x2="268" y2="30" stroke="#CBD5DA" strokeWidth="0.95" opacity="0.65" />
      {/* Glass skylight truss diamond frame */}
      <path
        d="M110 30 L140 8 L170 30 Z"
        stroke="#E4ECEF"
        strokeWidth="1.25"
        fill="rgba(228, 236, 239, 0.12)"
      />
      <path d="M125 19 H155 M140 8 V30 M125 19 L140 30 L155 19" stroke="#CBD5DA" strokeWidth="0.95" opacity="0.82" />
      <circle cx="140" cy="8" r="1.8" fill="#E4ECEF" />
    </svg>
  );
}

/**
 * Bespoke Architectural Date Icon — Clean Swiss grid calendar with platinum cube.
 */
export function AtriumDateIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4.5" y="6.5" width="19" height="17.5" stroke="#DCE5E9" strokeWidth="1.35" fill="rgba(220,229,233,0.1)" />
      <path d="M4.5 11.5 H23.5" stroke="#DCE5E9" strokeWidth="1.2" />
      <path d="M9.5 4 V8 M18.5 4 V8" stroke="#DCE5E9" strokeWidth="1.45" strokeLinecap="square" />
      {/* Isometric architectural cube inside date frame */}
      <path d="M14 13.6 L18 15.8 V20.2 L14 22.4 L10 20.2 V15.8 Z" stroke="#FFFFFF" strokeWidth="1.15" fill="rgba(220,229,233,0.22)" />
      <path d="M14 13.6 V22.4 M10 15.8 L14 18 L18 15.8" stroke="#CBD5DA" strokeWidth="0.9" />
    </svg>
  );
}

/**
 * Bespoke Architectural Time Icon — Minimalist Swiss precision station clock.
 */
export function AtriumTimeIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="5" y="5" width="18" height="18" rx="9" stroke="#DCE5E9" strokeWidth="1.35" fill="rgba(220,229,233,0.1)" />
      <path d="M14 5 V7 M23 14 H21 M14 23 V21 M5 14 H7" stroke="#CBD5DA" strokeWidth="1.2" />
      <path d="M14 9 V14 L18 15.8" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="square" />
      <circle cx="14" cy="14" r="1.25" fill="#DCE5E9" />
    </svg>
  );
}

/**
 * Bespoke Architectural Building Icon — Stepped glass atrium skylight & curtain wall.
 */
export function AtriumBuildingIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4.5 23 V10.5 L14 5.5 L23.5 10.5 V23" stroke="#DCE5E9" strokeWidth="1.35" fill="rgba(220,229,233,0.12)" />
      <path d="M14 5.5 V23 M9.2 8.2 V23 M18.8 8.2 V23 M4.5 14.5 H23.5 M4.5 18.8 H23.5" stroke="#FFFFFF" strokeWidth="1" opacity="0.85" />
      <path d="M3.5 23 H24.5" stroke="#DCE5E9" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Bespoke Summit Agenda Icons for the Swiss Dossier Rundown:
 *  - "lounge": Atrium check-in & coffee lounge
 *  - "keynote": Architectural podium / presentation screen
 *  - "network": Connected nodes / alumni networking
 */
export function AtriumModuleIconSvg({
  variant,
  className,
}: {
  variant: "lounge" | "keynote" | "network";
  className?: string;
}) {
  if (variant === "lounge") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="4.5" y="10.5" width="15" height="6" rx="1" stroke="#DCE5E9" strokeWidth="1.35" fill="rgba(220,229,233,0.16)" />
        <path d="M6.5 10.5 V7.5 H17.5 V10.5 M6.5 16.5 V19 M17.5 16.5 V19" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="square" />
      </svg>
    );
  }
  if (variant === "network") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="12" cy="6.5" r="2.2" stroke="#FFFFFF" strokeWidth="1.3" fill="rgba(220,229,233,0.24)" />
        <circle cx="6.5" cy="17" r="2.2" stroke="#DCE5E9" strokeWidth="1.3" fill="rgba(220,229,233,0.18)" />
        <circle cx="17.5" cy="17" r="2.2" stroke="#DCE5E9" strokeWidth="1.3" fill="rgba(220,229,233,0.18)" />
        <path d="M10.8 8.4 L7.7 15 M13.2 8.4 L16.3 15 M8.7 17 H15.3" stroke="#CBD5DA" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4.5" y="5.5" width="15" height="10" stroke="#DCE5E9" strokeWidth="1.35" fill="rgba(220,229,233,0.16)" />
      <path d="M12 15.5 V19.5 M8.5 19.5 H15.5 M8 10.5 H16" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="square" />
    </svg>
  );
}

/**
 * Brushed-Silver Isometric Cube Bullet for the Slate-Teal Lounge Programme panel.
 */
export function AtriumCubeBulletSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M10 2.5 L16 6 V14 L10 17.5 L4 14 V6 Z"
        stroke="#E4ECEF"
        strokeWidth="1.2"
        fill="rgba(228, 236, 239, 0.18)"
      />
      <path d="M10 2.5 V17.5 M4 6 L10 9.5 L16 6" stroke="#CBD5DA" strokeWidth="1" />
    </svg>
  );
}
