"use client";

import React from "react";

/**
 * Extract dynamic Royal Monogram (initial + age) from celebrant name & event label.
 * Example: ("ELSA", "6th Royal Birthday") -> { initial: "E", age: "6" }
 */
export function extractRoyalMonogram(
  name?: string,
  labelAcara?: string
): { initial: string; age: string } {
  const cleanName = (name || "ELSA").trim();
  const initialMatch = cleanName.match(/[A-Za-z]/);
  const initial = (initialMatch ? initialMatch[0] : "E").toUpperCase();

  const label = (labelAcara || "").trim();
  const ageMatch = label.match(/\b(\d{1,2})\b/) || cleanName.match(/\b(\d{1,2})\b/);
  const age = ageMatch ? ageMatch[1] : "";

  return { initial, age };
}

/**
 * Sculpted Glacier-Blue Ice & Metallic Silver Vertical Pilaster (joins flush beneath pe-ice-arch.png)
 */
export function IceCrystalPillarSvg({
  side = "left",
  className = "",
}: {
  side?: "left" | "right";
  className?: string;
}) {
  const gradId = `peIcePillar-${side}`;
  const silverId = `peSilverTrim-${side}`;
  return (
    <svg
      className={className}
      viewBox="0 0 26 520"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6D97BC" />
          <stop offset="28%" stopColor="#B8D9EE" />
          <stop offset="52%" stopColor="#EEF7FC" />
          <stop offset="78%" stopColor="#9BC4E2" />
          <stop offset="100%" stopColor="#5F88AE" />
        </linearGradient>
        <linearGradient id={silverId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8AA3BC" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#7B96B2" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="26" height="520" fill={`url(#${gradId})`} />
      <rect x={side === "left" ? "21" : "2"} y="0" width="3" height="520" fill={`url(#${silverId})`} />
      <rect
        x="6"
        y="20"
        width="14"
        height="480"
        rx="4"
        fill="rgba(255, 255, 255, 0.32)"
        stroke="rgba(127, 174, 210, 0.65)"
        strokeWidth="0.9"
      />
      <line x1="10.5" y1="28" x2="10.5" y2="492" stroke="rgba(255, 255, 255, 0.7)" strokeWidth="0.9" />
      <line x1="15.5" y1="28" x2="15.5" y2="492" stroke="rgba(127, 174, 210, 0.45)" strokeWidth="0.9" />

      {/* Top & Bottom Silver Frost Collars */}
      <rect x="0" y="0" width="26" height="12" fill={`url(#${silverId})`} opacity="0.92" />
      <rect x="0" y="506" width="26" height="14" fill={`url(#${silverId})`} opacity="0.92" />
    </svg>
  );
}

/**
 * Hanging Sparkling Snowflake Crystal Chandelier
 */
export function SnowflakeChandelierSvg({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 110 132" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="peFrostHalo" cx="50%" cy="62%" r="46%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="46%" stopColor="#CFE6F5" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#D7D2EE" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="peSilverMetal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#B8CEE3" />
          <stop offset="100%" stopColor="#6D8CA9" />
        </linearGradient>
      </defs>

      <circle cx="55" cy="78" r="44" fill="url(#peFrostHalo)" />
      <line x1="55" y1="0" x2="55" y2="42" stroke="url(#peSilverMetal)" strokeWidth="2" />
      <circle cx="55" cy="14" r="3" fill="#FFFFFF" stroke="#8FAFD0" strokeWidth="1" />
      <circle cx="55" cy="28" r="2.4" fill="#D7D2EE" />

      {/* Crystal Snowflake Pendant */}
      <g transform="translate(55 74)" stroke="url(#peSilverMetal)" strokeWidth="2" strokeLinecap="round">
        <line x1="0" y1="-26" x2="0" y2="26" />
        <line x1="-22.5" y1="-13" x2="22.5" y2="13" />
        <line x1="22.5" y1="-13" x2="-22.5" y2="13" />
        <path d="M-5 -19 L0 -14 L5 -19" />
        <path d="M-5 19 L0 14 L5 19" />
        <path d="M-19 -6 L-13 -8 L-15 -14" />
        <path d="M19 6 L13 8 L15 14" />
        <path d="M19 -6 L13 -8 L15 -14" />
        <path d="M-19 6 L-13 8 L-15 14" />
      </g>
      <circle cx="55" cy="74" r="7.5" fill="#FAFDFE" stroke="#8FAFD0" strokeWidth="1.6" />
      <circle cx="55" cy="74" r="3.2" fill="#A7CDE8" />
      <path d="M51 102 L55 116 L59 102 Z" fill="url(#peSilverMetal)" />
    </svg>
  );
}

/**
 * Sparkling Glacier-Blue & Silver Crystal Seal with Dynamic Child Initial / Age
 */
export function CrystalSealSvg({
  className = "",
  initial = "E",
  age = "6",
}: {
  className?: string;
  initial?: string;
  age?: string;
}) {
  const monogramText = age ? `${initial}·${age}` : initial;
  return (
    <svg className={className} viewBox="0 0 112 112" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="peCrystalSeal" cx="38%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="46%" stopColor="#B8DAF0" />
          <stop offset="100%" stopColor="#6C9AC2" />
        </radialGradient>
        <linearGradient id="peCrystalRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#9DB7D0" />
          <stop offset="100%" stopColor="#4F7091" />
        </linearGradient>
      </defs>

      {/* Faceted Crystal Octagonal Medallion */}
      <polygon
        points="56,6 91,20 106,56 91,92 56,106 21,92 6,56 21,20"
        fill="url(#peCrystalSeal)"
        stroke="url(#peCrystalRim)"
        strokeWidth="2.4"
      />
      <circle cx="56" cy="56" r="38" fill="rgba(255, 255, 255, 0.42)" stroke="#FFFFFF" strokeWidth="1.4" />
      <circle
        cx="56"
        cy="56"
        r="32.5"
        fill="none"
        stroke="#6B93BA"
        strokeWidth="0.9"
        strokeDasharray="2.5 2.5"
      />

      {/* Top Mini Crown */}
      <path d="M46 27 L49 20 L53 24 L56 18 L59 24 L63 20 L66 27 Z" fill="#FFFFFF" stroke="#5E85AA" strokeWidth="1" />

      <text
        x="56"
        y="65"
        textAnchor="middle"
        fill="#243850"
        fontFamily="Cinzel, Georgia, serif"
        fontSize={age ? "24" : "28"}
        fontWeight="700"
        letterSpacing="1"
      >
        {monogramText}
      </text>
    </svg>
  );
}

export function FrostDividerSvg({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 280 28" fill="none" aria-hidden="true">
      <line x1="12" y1="14" x2="112" y2="14" stroke="#9EB9D6" strokeWidth="1.1" opacity="0.78" />
      <line x1="168" y1="14" x2="268" y2="14" stroke="#9EB9D6" strokeWidth="1.1" opacity="0.78" />
      <circle cx="122" cy="14" r="2.2" fill="#B8D4EA" />
      <circle cx="158" cy="14" r="2.2" fill="#B8D4EA" />
      <g transform="translate(140 14)" stroke="#6B96BE" strokeWidth="1.3" strokeLinecap="round">
        <line x1="0" y1="-9" x2="0" y2="9" />
        <line x1="-8" y1="-4.5" x2="8" y2="4.5" />
        <line x1="8" y1="-4.5" x2="-8" y2="4.5" />
      </g>
      <circle cx="140" cy="14" r="2.8" fill="#FAFDFE" stroke="#7FAED2" strokeWidth="1.2" />
    </svg>
  );
}

export function IceTiaraCrestSvg({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 220 56" fill="none" aria-hidden="true">
      <path
        d="M28 36 C58 34 78 18 110 12 C142 18 162 34 192 36"
        stroke="#8FAFD0"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M90 32 L96 18 L104 26 L110 10 L116 26 L124 18 L130 32 Z"
        fill="rgba(207, 230, 245, 0.72)"
        stroke="#5E85AA"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="110" cy="24" r="3.4" fill="#FFFFFF" stroke="#6D97BC" strokeWidth="1" />
      <circle cx="84" cy="27" r="2.2" fill="#B8D4EA" />
      <circle cx="136" cy="27" r="2.2" fill="#B8D4EA" />
      <circle cx="24" cy="36" r="2.2" fill="#8FAFD0" />
      <circle cx="196" cy="36" r="2.2" fill="#8FAFD0" />
    </svg>
  );
}

export function WinterPartyIconSvg({
  kind = "cake",
  className = "",
}: {
  kind?: "cake" | "sparkles" | "pass";
  className?: string;
}) {
  if (kind === "sparkles") {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M18 5 L20.8 14.2 L30 17 L20.8 19.8 L18 29 L15.2 19.8 L6 17 L15.2 14.2 Z"
          fill="rgba(207, 230, 245, 0.7)"
          stroke="#4F7499"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="27.5" cy="9.5" r="2" fill="#9EB9D6" />
        <circle cx="8.5" cy="26.5" r="1.6" fill="#C4BCE6" />
      </svg>
    );
  }
  if (kind === "pass") {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect
          x="7"
          y="10"
          width="22"
          height="17"
          rx="4"
          fill="rgba(207, 230, 245, 0.55)"
          stroke="#4F7499"
          strokeWidth="1.5"
        />
        <path d="M13 10 L18 5 L23 10" stroke="#7FAED2" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="18" cy="18.5" r="3.2" fill="#FFFFFF" stroke="#4F7499" strokeWidth="1.3" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect
        x="8"
        y="19"
        width="20"
        height="10"
        rx="2.5"
        fill="rgba(207, 230, 245, 0.7)"
        stroke="#4F7499"
        strokeWidth="1.5"
      />
      <rect
        x="11.5"
        y="13"
        width="13"
        height="6"
        rx="2"
        fill="#FFFFFF"
        stroke="#4F7499"
        strokeWidth="1.4"
      />
      <line x1="18" y1="8.5" x2="18" y2="13" stroke="#7FAED2" strokeWidth="1.6" />
      <path d="M18 4.5 Q20 7 18 8.8 Q16 7 18 4.5 Z" fill="#F6D58E" stroke="#C59842" strokeWidth="0.8" />
    </svg>
  );
}
