"use client";

import React from "react";

/**
 * Brushed-silver architectural perspective sketch of a modern glass office building
 * printed across the translucent Frosted Vellum Belly Band — echoing the reference Agenda & RSVP band.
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

      {/* Left Architectural Perspective Glass Office Sketch */}
      <g stroke="#7C8C95" strokeWidth="0.95" opacity="0.84" strokeLinejoin="miter">
        <path d="M10 62V30L94 12L124 26V62" />
        <line x1="94" y1="12" x2="94" y2="62" />
        {/* Converging curtain-wall mullions */}
        <line x1="10" y1="42" x2="94" y2="28" strokeWidth="0.7" />
        <line x1="10" y1="52" x2="94" y2="44" strokeWidth="0.7" />
        <line x1="30" y1="26" x2="30" y2="62" strokeWidth="0.7" />
        <line x1="52" y1="21" x2="52" y2="62" strokeWidth="0.7" />
        <line x1="74" y1="16" x2="74" y2="62" strokeWidth="0.7" />
        {/* Side wing */}
        <line x1="94" y1="28" x2="124" y2="38" strokeWidth="0.7" />
        <line x1="94" y1="44" x2="124" y2="50" strokeWidth="0.7" />
        <line x1="109" y1="19" x2="109" y2="62" strokeWidth="0.7" />
      </g>

      {/* Right Architectural Perspective Glass Office Sketch */}
      <g stroke="#7C8C95" strokeWidth="0.95" opacity="0.84" strokeLinejoin="miter">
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
      {/* Architectural Isometric Silver Cube Emblem */}
      <path
        d="M90 3L98 7.5V15.5L90 20L82 15.5V7.5L90 3Z"
        stroke="#627B86"
        strokeWidth="1.2"
        fill="rgba(198, 210, 216, 0.28)"
      />
      <path d="M90 3V20M82 7.5L90 12L98 7.5" stroke="#8B9CA5" strokeWidth="0.95" />
    </svg>
  );
}
