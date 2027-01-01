"use client";

import React from "react";

/**
 * Brushed silver-steel & royal-blue Art-Deco vertical side pillar molding for the stage body.
 */
export function SteelStagePillarSvg({ className }: { className?: string }) {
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
        <linearGradient id="mosSteelBody" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#12397A" />
          <stop offset="22%" stopColor="#8AA7C9" />
          <stop offset="50%" stopColor="#DCE8F6" />
          <stop offset="78%" stopColor="#7A99BF" />
          <stop offset="100%" stopColor="#0E2E64" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="28" height="240" fill="url(#mosSteelBody)" />
      <rect x="11" y="0" width="6" height="240" fill="#1459B6" />
      <line x1="14" y1="0" x2="14" y2="240" stroke="#7AE0FF" strokeWidth="1.6" opacity="0.88" />
      <line x1="5" y1="0" x2="5" y2="240" stroke="#FFD13B" strokeWidth="1.1" opacity="0.8" />
      <line x1="23" y1="0" x2="23" y2="240" stroke="#FFD13B" strokeWidth="1.1" opacity="0.8" />
      {[36, 96, 156, 216].map((cy) => (
        <polygon
          key={cy}
          points={`14,${cy - 4} 17.5,${cy} 14,${cy + 4} 10.5,${cy}`}
          fill="#FFD13B"
        />
      ))}
    </svg>
  );
}

/**
 * Dynamic crimson-red, royal-blue & golden star ribbon band for the Hero Mission Pass.
 */
export function HeroComicBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 14"
      fill="none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="180" height="14" fill="#1459B6" />
      <rect y="0" width="180" height="2.4" fill="#D9202B" />
      <rect y="11.6" width="180" height="2.4" fill="#D9202B" />
      {[12, 36, 60, 84, 108, 132, 156, 174].map((cx) => (
        <polygon
          key={cx}
          points={`${cx},3.4 ${cx + 4},7 ${cx},10.6 ${cx - 4},7`}
          fill="#FFD13B"
        />
      ))}
    </svg>
  );
}

/**
 * Sleek Art-Deco golden wings & faceted diamond-shield horizontal divider between folio bands.
 */
export function MetropolisDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M16 14H118" stroke="#8EB3DE" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
      <path d="M202 14H304" stroke="#8EB3DE" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
      {/* Sleek golden Art-Deco wings */}
      <path d="M124 11H145L141 14H128Z" fill="#EBB424" />
      <path d="M130 16H145L142 18.5H133Z" fill="#1459B6" />
      <path d="M196 11H175L179 14H192Z" fill="#EBB424" />
      <path d="M190 16H175L178 18.5H187Z" fill="#1459B6" />
      {/* Center faceted superhero diamond shield */}
      <polygon
        points="151,8 169,8 174,13 160,23 146,13"
        fill="#D9202B"
        stroke="#FFD13B"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <polygon points="154,10.5 166,10.5 160,18.5" fill="#FFD13B" opacity="0.92" />
    </svg>
  );
}

/**
 * Crisp superhero birthday icons.
 */
export function HeroPartyIconSvg({
  name,
  className,
}: {
  name: "calendar" | "clock" | "pin" | "gift" | "ticket" | "cake" | "heart" | "shield";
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
  if (name === "shield") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <polygon
          points="6,4 18,4 21,9.5 12,20.5 3,9.5"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M12 8.2L13.2 10.6L15.8 11L13.9 12.8L14.4 15.4L12 14.1L9.6 15.4L10.1 12.8L8.2 11L10.8 10.6Z" fill="currentColor" />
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
 * Extracts clean superhero celebrant name & age ordinal from InvitationData.
 */
export function extractHeroIdentity(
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
    .replace(/\b(ulang\s*tahun|happy\s*birthday|birthday\s*party|birthday|celebration|pesta|super)\b/gi, "")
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
