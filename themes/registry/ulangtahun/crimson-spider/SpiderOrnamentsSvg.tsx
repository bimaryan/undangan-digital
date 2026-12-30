"use client";

import React from "react";

/**
 * Brushed dark gunmetal-steel & deep royal-navy vertical molding with crimson trim
 * for left/right edges of the stage body directly beneath cs-web-arch.png.
 */
export function GunmetalStagePillarSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 240"
      fill="none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="csGunmetal" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#141D30" />
          <stop offset="22%" stopColor="#4F5E76" />
          <stop offset="50%" stopColor="#8A99B0" />
          <stop offset="78%" stopColor="#46546A" />
          <stop offset="100%" stopColor="#111929" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="28" height="240" fill="url(#csGunmetal)" />
      <rect x="11" y="0" width="6" height="240" fill="#202D48" />
      <line x1="14" y1="0" x2="14" y2="240" stroke="#C81E2B" strokeWidth="2" />
      <line x1="5" y1="0" x2="5" y2="240" stroke="#D5DCE6" strokeWidth="1" opacity="0.7" />
      <line x1="23" y1="0" x2="23" y2="240" stroke="#D5DCE6" strokeWidth="1" opacity="0.7" />
      {[36, 96, 156, 216].map((cy) => (
        <circle key={cy} cx="14" cy={cy} r="2.4" fill="#E6ECF5" />
      ))}
    </svg>
  );
}

/**
 * Deep royal-navy, crimson-red & silver geometric web ribbon band for Spider Hero VIP Pass.
 */
export function SilverWebBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 14"
      fill="none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="180" height="14" fill="#202D48" />
      <rect y="0" width="180" height="2.4" fill="#C81E2B" />
      <rect y="11.6" width="180" height="2.4" fill="#C81E2B" />
      {[12, 36, 60, 84, 108, 132, 156, 174].map((cx) => (
        <g key={cx} stroke="#D5DCE6" strokeWidth="0.95" opacity="0.88">
          <path d={`M${cx - 8} 7L${cx} 3.2L${cx + 8} 7L${cx} 10.8Z`} />
          <circle cx={cx} cy="7" r="1.4" fill="#E6ECF5" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Horizontal metallic silver & crimson geometric spiderweb shield divider between folio bands.
 */
export function CrimsonWebDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M16 14H122" stroke="#A6B4C8" strokeWidth="1.2" strokeLinecap="round" opacity="0.78" />
      <path d="M198 14H304" stroke="#A6B4C8" strokeWidth="1.2" strokeLinecap="round" opacity="0.78" />
      {/* Geometric silver web chevrons */}
      <path d="M128 10L138 14L128 18" stroke="#202D48" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M192 10L182 14L192 18" stroke="#202D48" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Center crimson & silver spider shield */}
      <polygon
        points="160,4 172,10 168,23 160,26 152,23 148,10"
        fill="#C81E2B"
        stroke="#202D48"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="160" cy="14" r="3" fill="#FAFBFD" />
      <path d="M155 11L165 17M165 11L155 17" stroke="#FAFBFD" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Clean urban superhero birthday icons.
 */
export function SpiderPartyIconSvg({
  name,
  className,
}: {
  name: "calendar" | "clock" | "pin" | "gift" | "ticket" | "cake" | "heart" | "spider";
  className?: string;
}) {
  if (name === "calendar") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.9" />
        <path d="M3 10H21M8 3V6M16 3V6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="12" cy="15" r="2" fill="currentColor" />
      </svg>
    );
  }
  if (name === "clock") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.9" />
        <path d="M12 7.5V12L15.4 14" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "pin") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 21C12 21 18.5 14.9 18.5 10A6.5 6.5 0 1 0 5.5 10C5.5 14.9 12 21 12 21Z" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="12" cy="10" r="2.3" fill="currentColor" />
      </svg>
    );
  }
  if (name === "gift") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="10" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.9" />
        <rect x="3" y="6.5" width="18" height="3.5" rx="1.2" stroke="currentColor" strokeWidth="1.9" />
        <path d="M12 6.5V20M12 6.5C10.5 3.5 7 3.5 7.5 6.5M12 6.5C13.5 3.5 17 3.5 16.5 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "ticket") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 8A2 2 0 0 1 6 6H18A2 2 0 0 1 20 8V10.2A1.8 1.8 0 0 0 20 13.8V16A2 2 0 0 1 18 18H6A2 2 0 0 1 4 16V13.8A1.8 1.8 0 0 0 4 10.2V8Z" stroke="currentColor" strokeWidth="1.9" />
        <path d="M12 9L13 11L15 11.3L13.5 12.7L13.8 14.7L12 13.7L10.2 14.7L10.5 12.7L9 11.3L11 11L12 9Z" fill="currentColor" />
      </svg>
    );
  }
  if (name === "cake") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="12" width="16" height="8" rx="2" stroke="currentColor" strokeWidth="1.9" />
        <path d="M4 15.2C6 16.8 8 14 10 15.2C12 16.8 14 14 16 15.2C18 16.8 19.5 15 20 15.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M9 12V9M15 12V9M12 12V8.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="9" cy="6.6" r="1.2" fill="currentColor" />
        <circle cx="12" cy="6" r="1.2" fill="currentColor" />
        <circle cx="15" cy="6.6" r="1.2" fill="currentColor" />
      </svg>
    );
  }
  if (name === "spider") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="9.5" r="2.6" fill="currentColor" />
        <ellipse cx="12" cy="15" rx="3.4" ry="4" fill="currentColor" />
        <path
          d="M9.5 10L5 6M9 12.5L4 12M9.5 15L5 19M14.5 10L19 6M15 12.5L20 12M14.5 15L19 19"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20C12 20 4.5 14.8 4.5 9.4A4.4 4.4 0 0 1 12 6.8A4.4 4.4 0 0 1 19.5 9.4C19.5 14.8 12 20 12 20Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Extracts clean birthday celebrant name & age ordinal from InvitationData.
 */
export function extractSpiderIdentity(
  nameRaw?: string,
  labelRaw?: string
): {
  displayName: string;
  possessiveName: string;
  ageOrdinal: string;
  ageNumber: string;
} {
  const title = (nameRaw || "").trim();
  const subtitle = (labelRaw || "").trim();
  const combined = `${title} ${subtitle}`;

  const ageMatch =
    combined.match(/(?:ke[-\s]*|ulang\s*tahun\s*(?:ke[-\s]*)?)(\d{1,2})\b/i) ||
    combined.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/i) ||
    combined.match(/\b(\d{1,2})\b/);

  const ageNum = ageMatch ? ageMatch[1] : "6";
  const n = Number(ageNum);
  const suffix =
    n % 100 >= 11 && n % 100 <= 13
      ? "TH"
      : n % 10 === 1
        ? "ST"
        : n % 10 === 2
          ? "ND"
          : n % 10 === 3
            ? "RD"
            : "TH";

  let cleanName = title
    .replace(/\b(ulang\s*tahun|happy\s*birthday|birthday\s*party|birthday|celebration|pesta|spider)\b/gi, "")
    .replace(/\bke[-\s]*\d{1,2}\b/gi, "")
    .replace(/\b\d{1,2}(?:st|nd|rd|th)?\b/gi, "")
    .replace(/['’]s\b/gi, "")
    .replace(/[-–—·:,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanName) cleanName = "Kenzo";

  const words = cleanName.split(" ").filter(Boolean);
  const heroWord = words.length > 2 ? words.slice(0, 2).join(" ") : cleanName;
  const endsWithS = /s$/i.test(heroWord);
  const possessiveName = `${heroWord.toUpperCase()}${endsWithS ? "'" : "'S"}`;

  return {
    displayName: cleanName,
    possessiveName,
    ageOrdinal: `${ageNum}${suffix}`,
    ageNumber: ageNum,
  };
}
