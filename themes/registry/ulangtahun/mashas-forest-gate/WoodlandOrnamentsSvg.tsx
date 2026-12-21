"use client";

import React from "react";

/**
 * Botanical woodland inner liner for the open magenta envelope (top-right of diorama),
 * echoing the sunny yellow petals, berry-magenta twigs, moss-green leaves, and golden dots.
 */
export function BotanicalWoodlandLinerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 260 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="260" height="220" fill="#FFFDF7" />
      {/* Top sunny yellow flower */}
      <g transform="translate(152 24)">
        <ellipse cx="0" cy="-12" rx="7" ry="11" fill="#F4C745" />
        <ellipse cx="11" cy="-4" rx="7" ry="11" transform="rotate(72 11 -4)" fill="#F4C745" />
        <ellipse cx="7" cy="10" rx="7" ry="11" transform="rotate(144 7 10)" fill="#F4C745" />
        <ellipse cx="-7" cy="10" rx="7" ry="11" transform="rotate(216 -7 10)" fill="#F4C745" />
        <ellipse cx="-11" cy="-4" rx="7" ry="11" transform="rotate(288 -11 -4)" fill="#F4C745" />
        <circle cx="0" cy="0" r="5" fill="#C92A76" />
      </g>
      {/* Left magenta-berry leaf branch */}
      <g transform="translate(88 42) rotate(-28)">
        <path d="M0 0C6 18 14 36 22 52" stroke="#C92A76" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="-2" cy="14" rx="4.5" ry="9" transform="rotate(-38 -2 14)" fill="#DF4C93" />
        <ellipse cx="14" cy="12" rx="4.5" ry="9" transform="rotate(35 14 12)" fill="#C92A76" />
        <ellipse cx="4" cy="30" rx="4.5" ry="9" transform="rotate(-35 4 30)" fill="#C92A76" />
        <ellipse cx="20" cy="28" rx="4.5" ry="9" transform="rotate(35 20 28)" fill="#E669A6" />
        <ellipse cx="11" cy="46" rx="4.5" ry="9" transform="rotate(-35 11 46)" fill="#DF4C93" />
      </g>
      {/* Center-right amber & berry leaf spray */}
      <g transform="translate(178 96) rotate(24)">
        <path d="M0 0C-4 22 -8 42 -12 62" stroke="#8C5A34" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="-10" cy="14" rx="5" ry="11" transform="rotate(-30 -10 14)" fill="#C92A76" />
        <ellipse cx="8" cy="16" rx="5" ry="11" transform="rotate(32 8 16)" fill="#F0C140" />
        <ellipse cx="-14" cy="34" rx="5" ry="11" transform="rotate(-32 -14 34)" fill="#4D734E" />
        <ellipse cx="4" cy="36" rx="5" ry="11" transform="rotate(30 4 36)" fill="#D63B85" />
        <ellipse cx="-16" cy="52" rx="5" ry="10" transform="rotate(-28 -16 52)" fill="#F0C140" />
      </g>
      {/* Lower-right pink botanical sprig */}
      <g transform="translate(216 144) rotate(12)">
        <path d="M0 0L-18 46" stroke="#B6286C" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="-11" cy="10" rx="4.5" ry="10" transform="rotate(-32 -11 10)" fill="#C92A76" />
        <ellipse cx="3" cy="16" rx="4.5" ry="10" transform="rotate(35 3 16)" fill="#E45C9D" />
        <ellipse cx="-18" cy="28" rx="4.5" ry="10" transform="rotate(-32 -18 28)" fill="#C92A76" />
        <ellipse cx="-4" cy="34" rx="4.5" ry="10" transform="rotate(35 -4 34)" fill="#4D734E" />
      </g>
      {/* Mid-left berry & chestnut acorn leaf */}
      <g transform="translate(120 112) rotate(36)">
        <path d="M0 0C10 8 16 18 14 30C4 28 -4 18 0 0Z" fill="#B7326D" />
        <path d="M2 3L12 24" stroke="#F8D872" strokeWidth="1.4" strokeLinecap="round" />
      </g>
      {/* Sunny yellow flower bottom left */}
      <g transform="translate(64 134)">
        <circle cx="0" cy="-10" r="6" fill="#F6C844" />
        <circle cx="10" cy="-3" r="6" fill="#F6C844" />
        <circle cx="6" cy="9" r="6" fill="#F6C844" />
        <circle cx="-6" cy="9" r="6" fill="#F6C844" />
        <circle cx="-10" cy="-3" r="6" fill="#F6C844" />
        <circle cx="0" cy="0" r="4.5" fill="#9E1C5A" />
      </g>
      {/* Scattered woodland berries & gold pollen dots */}
      <circle cx="132" cy="64" r="4" fill="#E6B23A" />
      <circle cx="164" cy="70" r="3.2" fill="#C92A76" />
      <circle cx="198" cy="54" r="4.2" fill="#E6B23A" />
      <circle cx="218" cy="86" r="3.5" fill="#C92A76" />
      <circle cx="152" cy="148" r="4" fill="#F4C745" />
      <circle cx="110" cy="168" r="3.5" fill="#4D734E" />
      <circle cx="234" cy="122" r="3.2" fill="#F4C745" />
      <circle cx="72" cy="88" r="3.4" fill="#E6B23A" />
      <circle cx="188" cy="184" r="3.8" fill="#C92A76" />
    </svg>
  );
}

/**
 * Folkloric berry-pink geometric ribbon band used on top & bottom of the VIP Pass badge.
 */
export function FolkloricBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <rect width="160" height="12" fill="#C92A76" />
      <line x1="0" y1="2" x2="160" y2="2" stroke="#F6C844" strokeWidth="1" opacity="0.85" />
      <line x1="0" y1="10" x2="160" y2="10" stroke="#F6C844" strokeWidth="1" opacity="0.85" />
      {[8, 24, 40, 56, 72, 88, 104, 120, 136, 152].map((cx) => (
        <g key={cx}>
          <path d={`M${cx} 3.2L${cx + 4} 6L${cx} 8.8L${cx - 4} 6Z`} fill="#FFF8E8" opacity="0.92" />
          <circle cx={cx + 8} cy="6" r="1.2" fill="#F6C844" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Small crisp 3D-look magenta mini bow for the VIP Pass badge top.
 */
export function MiniMagentaBowSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mfgMiniBowL" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E13F8B" />
          <stop offset="55%" stopColor="#B81D68" />
          <stop offset="100%" stopColor="#821048" />
        </linearGradient>
        <linearGradient id="mfgMiniBowR" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E13F8B" />
          <stop offset="55%" stopColor="#B81D68" />
          <stop offset="100%" stopColor="#821048" />
        </linearGradient>
      </defs>
      <path d="M27 18L14 33L22 30L29 22Z" fill="#9A1655" />
      <path d="M37 18L50 33L42 30L35 22Z" fill="#9A1655" />
      <path d="M30 16C20 4 6 5 5 16C4 26 18 28 30 20Z" fill="url(#mfgMiniBowL)" />
      <path d="M34 16C44 4 58 5 59 16C60 26 46 28 34 20Z" fill="url(#mfgMiniBowR)" />
      <path d="M12 15C18 14 23 16 27 18" stroke="#F9A8D0" strokeWidth="1.2" opacity="0.55" />
      <path d="M52 15C46 14 41 16 37 18" stroke="#F9A8D0" strokeWidth="1.2" opacity="0.55" />
      <rect x="27" y="12" width="10" height="12" rx="4" fill="#D12E7C" stroke="#7E1145" strokeWidth="1" />
    </svg>
  );
}

/**
 * Extracts clean celebrant possessive heading (e.g. "AMIRA'S") and age ordinal (e.g. "5TH")
 * from birthday title/subtitle fields without hardcoding a single child's name.
 */
export function extractForestGateIdentity(
  titleRaw?: string,
  subtitleRaw?: string
): {
  displayName: string;
  possessiveName: string;
  ageOrdinal: string;
  ageNumber: string;
  celebrationLabel: string;
} {
  const title = (titleRaw || "").trim();
  const subtitle = (subtitleRaw || "").trim();
  const combined = `${title} ${subtitle}`;

  const ageMatch =
    combined.match(/(?:ke[-\s]*|ulang\s*tahun\s*(?:ke[-\s]*)?)(\d{1,2})\b/i) ||
    combined.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/i) ||
    combined.match(/\b(\d{1,2})\b/);

  const ageNum = ageMatch ? ageMatch[1] : "5";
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

  // Clean celebrant name: strip "Ulang Tahun", "Birthday", "Ke-5", "'s", etc.
  let cleanName = title
    .replace(/\b(ulang\s*tahun|happy\s*birthday|birthday\s*party|birthday|celebration|pesta|sweet)\b/gi, "")
    .replace(/\bke[-\s]*\d{1,2}\b/gi, "")
    .replace(/\b\d{1,2}(?:st|nd|rd|th)?\b/gi, "")
    .replace(/['’]s\b/gi, "")
    .replace(/[-–—·:,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanName) cleanName = "Amira";

  // Short display possessive for the big deckle-edge flap (first word if long, or full short name)
  const words = cleanName.split(" ").filter(Boolean);
  const heroWord = words.length > 2 ? words.slice(0, 2).join(" ") : cleanName;
  const endsWithS = /s$/i.test(heroWord);
  const possessiveName = `${heroWord.toUpperCase()}${endsWithS ? "'" : "'S"}`;

  return {
    displayName: cleanName,
    possessiveName,
    ageOrdinal: `${ageNum}${suffix}`,
    ageNumber: ageNum,
    celebrationLabel: "BIRTHDAY CELEBRATION",
  };
}
