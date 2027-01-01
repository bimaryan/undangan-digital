"use client";

import React from "react";

/**
 * Botanical woodland inner liner for folkloric accents & VIP badge flourishes.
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
      <g transform="translate(152 24)">
        <ellipse cx="0" cy="-12" rx="7" ry="11" fill="#F4C745" />
        <ellipse cx="11" cy="-4" rx="7" ry="11" transform="rotate(72 11 -4)" fill="#F4C745" />
        <ellipse cx="7" cy="10" rx="7" ry="11" transform="rotate(144 7 10)" fill="#F4C745" />
        <ellipse cx="-7" cy="10" rx="7" ry="11" transform="rotate(216 -7 10)" fill="#F4C745" />
        <ellipse cx="-11" cy="-4" rx="7" ry="11" transform="rotate(288 -11 -4)" fill="#F4C745" />
        <circle cx="0" cy="0" r="5" fill="#C92A76" />
      </g>
      <g transform="translate(88 42) rotate(-28)">
        <path d="M0 0C6 18 14 36 22 52" stroke="#C92A76" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="-2" cy="14" rx="4.5" ry="9" transform="rotate(-38 -2 14)" fill="#DF4C93" />
        <ellipse cx="14" cy="12" rx="4.5" ry="9" transform="rotate(35 14 12)" fill="#C92A76" />
        <ellipse cx="4" cy="30" rx="4.5" ry="9" transform="rotate(-35 4 30)" fill="#C92A76" />
        <ellipse cx="20" cy="28" rx="4.5" ry="9" transform="rotate(35 20 28)" fill="#E669A6" />
        <ellipse cx="11" cy="46" rx="4.5" ry="9" transform="rotate(-35 11 46)" fill="#DF4C93" />
      </g>
      <g transform="translate(178 96) rotate(24)">
        <path d="M0 0C-4 22 -8 42 -12 62" stroke="#8C5A34" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="-10" cy="14" rx="5" ry="11" transform="rotate(-30 -10 14)" fill="#C92A76" />
        <ellipse cx="8" cy="16" rx="5" ry="11" transform="rotate(32 8 16)" fill="#F0C140" />
        <ellipse cx="-14" cy="34" rx="5" ry="11" transform="rotate(-32 -14 34)" fill="#4D734E" />
        <ellipse cx="4" cy="36" rx="5" ry="11" transform="rotate(30 4 36)" fill="#D63B85" />
        <ellipse cx="-16" cy="52" rx="5" ry="10" transform="rotate(-28 -16 52)" fill="#F0C140" />
      </g>
      <circle cx="132" cy="64" r="4" fill="#E6B23A" />
      <circle cx="164" cy="70" r="3.2" fill="#C92A76" />
      <circle cx="198" cy="54" r="4.2" fill="#E6B23A" />
      <circle cx="152" cy="148" r="4" fill="#F4C745" />
      <circle cx="110" cy="168" r="3.5" fill="#4D734E" />
    </svg>
  );
}

/**
 * Folkloric berry-pink geometric ribbon band used on top & bottom of the VIP Woodland Pass badge.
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
      <line x1="0" y1="2" x2="160" y2="2" stroke="#F6C844" strokeWidth="1" opacity="0.88" />
      <line x1="0" y1="10" x2="160" y2="10" stroke="#F6C844" strokeWidth="1" opacity="0.88" />
      {[8, 24, 40, 56, 72, 88, 104, 120, 136, 152].map((cx) => (
        <g key={cx}>
          <path d={`M${cx} 3.2L${cx + 4} 6L${cx} 8.8L${cx - 4} 6Z`} fill="#FFF8E8" opacity="0.94" />
          <circle cx={cx + 8} cy="6" r="1.2" fill="#F6C844" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Crisp 3D-look raspberry-magenta mini bow for VIP Pass & badges.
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
 * Slim carved honey-oak timber pillar molding for left/right edges of the stage body.
 */
export function OakTimberPillarSvg({ className }: { className?: string }) {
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
        <linearGradient id="mfgOakBody" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#5C361A" />
          <stop offset="22%" stopColor="#9A663B" />
          <stop offset="50%" stopColor="#B8814D" />
          <stop offset="78%" stopColor="#8A572E" />
          <stop offset="100%" stopColor="#4A2B14" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="28" height="240" fill="url(#mfgOakBody)" />
      <line x1="6" y1="0" x2="6" y2="240" stroke="#DFB382" strokeWidth="1.1" opacity="0.55" />
      <line x1="22" y1="0" x2="22" y2="240" stroke="#3E220E" strokeWidth="1.2" opacity="0.65" />
      <line x1="14" y1="12" x2="14" y2="228" stroke="#6E4221" strokeWidth="1.4" strokeDasharray="8 6" opacity="0.45" />
      {[32, 92, 152, 212].map((cy) => (
        <circle key={cy} cx="14" cy={cy} r="2.6" fill="#F2C96B" opacity="0.72" />
      ))}
    </svg>
  );
}

/**
 * Carved antique brass keyhole crest medallion with magenta bow for opening animation & seals.
 */
export function WoodlandKeyholeMedallionSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="mfgGoldDisc" cx="38%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="48%" stopColor="#DCA23F" />
          <stop offset="100%" stopColor="#8A5A1B" />
        </radialGradient>
        <linearGradient id="mfgWoodRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A96E3C" />
          <stop offset="50%" stopColor="#6D411F" />
          <stop offset="100%" stopColor="#42240E" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="64" r="46" fill="url(#mfgWoodRim)" stroke="#F6C844" strokeWidth="2.4" />
      <circle cx="60" cy="64" r="38" fill="url(#mfgGoldDisc)" stroke="#6B4214" strokeWidth="1.6" />
      <circle cx="60" cy="64" r="32" fill="none" stroke="#FFF6D6" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.85" />
      {/* Keyhole silhouette */}
      <circle cx="60" cy="57" r="9.5" fill="#3D220E" stroke="#FFF2C2" strokeWidth="1.5" />
      <path d="M55 64L52.5 82H67.5L65 64Z" fill="#3D220E" stroke="#FFF2C2" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Crown raspberry-magenta bow at top */}
      <path d="M56 22C42 10 26 13 28 24C30 33 45 32 56 26Z" fill="#C92A76" stroke="#7A1144" strokeWidth="1.2" />
      <path d="M64 22C78 10 94 13 92 24C90 33 75 32 64 26Z" fill="#C92A76" stroke="#7A1144" strokeWidth="1.2" />
      <rect x="54" y="17" width="12" height="12" rx="4.5" fill="#DF428D" stroke="#7A1144" strokeWidth="1.2" />
      {/* Tiny sage leaf sprigs */}
      <ellipse cx="32" cy="34" rx="6" ry="3" transform="rotate(-28 32 34)" fill="#4D734E" />
      <ellipse cx="88" cy="34" rx="6" ry="3" transform="rotate(28 88 34)" fill="#4D734E" />
    </svg>
  );
}

/**
 * Horizontal woodland floral & berry divider between folio sections (keeps canvas seamless).
 */
export function WoodlandDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M18 13H126" stroke="#C59C68" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
      <path d="M194 13H302" stroke="#C59C68" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
      {/* Left leaf sprig */}
      <ellipse cx="136" cy="10" rx="6.5" ry="2.8" transform="rotate(-22 136 10)" fill="#4D734E" />
      <ellipse cx="136" cy="16" rx="6.5" ry="2.8" transform="rotate(22 136 16)" fill="#6B9467" />
      {/* Right leaf sprig */}
      <ellipse cx="184" cy="10" rx="6.5" ry="2.8" transform="rotate(22 184 10)" fill="#4D734E" />
      <ellipse cx="184" cy="16" rx="6.5" ry="2.8" transform="rotate(-22 184 16)" fill="#6B9467" />
      {/* Center raspberry blossom & gold berries */}
      <circle cx="149" cy="13" r="2.6" fill="#F2BE42" />
      <circle cx="171" cy="13" r="2.6" fill="#F2BE42" />
      <circle cx="160" cy="8.5" r="3.4" fill="#DF428D" />
      <circle cx="164.5" cy="12" r="3.4" fill="#C92A76" />
      <circle cx="162.5" cy="16.8" r="3.4" fill="#DF428D" />
      <circle cx="157.5" cy="16.8" r="3.4" fill="#C92A76" />
      <circle cx="155.5" cy="12" r="3.4" fill="#DF428D" />
      <circle cx="160" cy="13" r="2.5" fill="#F6C844" />
    </svg>
  );
}

/**
 * Storybook raspberry-magenta & honey-gold Bear Paw Wax Seal crest.
 */
export function BearPawWaxSealSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="mfgWaxGrad" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#E44792" />
          <stop offset="55%" stopColor="#B81F68" />
          <stop offset="100%" stopColor="#7C1044" />
        </radialGradient>
      </defs>
      <circle cx="44" cy="44" r="39" fill="url(#mfgWaxGrad)" />
      <circle cx="44" cy="44" r="32" fill="none" stroke="#F8D26E" strokeWidth="1.5" opacity="0.85" />
      <circle cx="44" cy="44" r="28" fill="none" stroke="#FFF4D4" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.6" />
      {/* Bear paw emblem */}
      <ellipse cx="44" cy="52" rx="12" ry="9.5" fill="#FCE094" />
      <ellipse cx="30" cy="39" rx="4.2" ry="5.5" transform="rotate(-18 30 39)" fill="#FCE094" />
      <ellipse cx="39" cy="32.5" rx="4.2" ry="5.6" transform="rotate(-6 39 32.5)" fill="#FCE094" />
      <ellipse cx="49" cy="32.5" rx="4.2" ry="5.6" transform="rotate(6 49 32.5)" fill="#FCE094" />
      <ellipse cx="58" cy="39" rx="4.2" ry="5.5" transform="rotate(18 58 39)" fill="#FCE094" />
    </svg>
  );
}

/**
 * Clean thematic woodland party icons (calendar, clock, pin, gift, ticket, cake, heart).
 */
export function WoodlandPartyIconSvg({
  name,
  className,
}: {
  name: "calendar" | "clock" | "pin" | "gift" | "ticket" | "cake" | "heart";
  className?: string;
}) {
  if (name === "calendar") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3 10H21M8 3V6M16 3V6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="12" cy="15" r="1.8" fill="currentColor" />
      </svg>
    );
  }
  if (name === "clock") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 7.5V12L15.2 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "pin") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 21C12 21 18.5 14.9 18.5 10A6.5 6.5 0 1 0 5.5 10C5.5 14.9 12 21 12 21Z" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="10" r="2.3" fill="currentColor" />
      </svg>
    );
  }
  if (name === "gift") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="10" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <rect x="3" y="6.5" width="18" height="3.5" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 6.5V20M12 6.5C10.5 3.5 7 3.5 7.5 6.5M12 6.5C13.5 3.5 17 3.5 16.5 6.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "ticket") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 8A2 2 0 0 1 6 6H18A2 2 0 0 1 20 8V10.2A1.8 1.8 0 0 0 20 13.8V16A2 2 0 0 1 18 18H6A2 2 0 0 1 4 16V13.8A1.8 1.8 0 0 0 4 10.2V8Z" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 9.2L12.9 11L14.8 11.3L13.4 12.6L13.7 14.5L12 13.6L10.3 14.5L10.6 12.6L9.2 11.3L11.1 11L12 9.2Z" fill="currentColor" />
      </svg>
    );
  }
  if (name === "cake") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="12" width="16" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M4 15.2C6 16.8 8 14 10 15.2C12 16.8 14 14 16 15.2C18 16.8 19.5 15 20 15.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M9 12V9M15 12V9M12 12V8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="9" cy="6.6" r="1.1" fill="currentColor" />
        <circle cx="12" cy="6" r="1.2" fill="currentColor" />
        <circle cx="15" cy="6.6" r="1.1" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20C12 20 4.5 14.8 4.5 9.4A4.4 4.4 0 0 1 12 6.8A4.4 4.4 0 0 1 19.5 9.4C19.5 14.8 12 20 12 20Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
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

  let cleanName = title
    .replace(/\b(ulang\s*tahun|happy\s*birthday|birthday\s*party|birthday|celebration|pesta|sweet)\b/gi, "")
    .replace(/\bke[-\s]*\d{1,2}\b/gi, "")
    .replace(/\b\d{1,2}(?:st|nd|rd|th)?\b/gi, "")
    .replace(/['’]s\b/gi, "")
    .replace(/[-–—·:,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanName) cleanName = "Amira";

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
