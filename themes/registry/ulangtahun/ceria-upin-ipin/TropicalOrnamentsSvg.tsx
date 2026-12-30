"use client";

import React from "react";

/**
 * Sky-Blue Envelope Inner Liner patterned with Tropical Banana, Monstera & Fern Leaves.
 */
export function TropicalSkyLinerSvg() {
  return (
    <svg
      viewBox="0 0 300 190"
      fill="none"
      style={{ width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
    >
      <rect width="300" height="190" fill="#A9DCF8" />
      <circle cx="150" cy="110" r="76" fill="#C4E9FD" opacity="0.55" />
      <g fill="#499E5E">
        <path d="M22 185 C30 120, 72 86, 128 92 C98 128, 72 158, 22 185 Z" />
        <path d="M44 130 C56 76, 98 40, 148 52 C116 86, 86 112, 44 130 Z" fill="#5CB46E" />
        <path d="M80 186 C100 140, 132 120, 168 134 C144 162, 118 178, 80 186 Z" fill="#37854B" />
      </g>
      <g fill="#499E5E">
        <path d="M278 185 C268 122, 228 84, 172 90 C204 128, 230 158, 278 185 Z" />
        <path d="M254 132 C240 76, 200 38, 152 50 C184 86, 212 114, 254 132 Z" fill="#5CB46E" />
        <path d="M218 186 C202 142, 168 122, 134 136 C160 162, 184 178, 218 186 Z" fill="#37854B" />
      </g>
      <path d="M150 18 C136 46, 124 68, 118 86 C138 72, 148 52, 150 18 Z" fill="#3F9154" />
      <path d="M150 18 C164 46, 176 68, 182 86 C162 72, 152 52, 150 18 Z" fill="#58B06A" />
    </svg>
  );
}

/**
 * Crisp Vector Tropical Leaf + Coral/Yellow Hibiscus Corner Garland.
 */
export function TropicalCornerGarlandSvg({
  hibiscusColor = "coral",
  className,
}: {
  hibiscusColor?: "coral" | "yellow";
  className?: string;
}) {
  const petalMain = hibiscusColor === "yellow" ? "#F7C927" : "#EB5E4B";
  const petalCenter = hibiscusColor === "yellow" ? "#E85D4A" : "#B82A1E";
  const stamenCol = hibiscusColor === "yellow" ? "#FFF2B2" : "#FFD447";

  return (
    <svg viewBox="0 0 130 130" fill="none" className={className} aria-hidden="true">
      <path
        d="M22 20 C56 6, 98 10, 124 26 C94 36, 56 38, 22 20 Z"
        fill="#4EA85E"
        stroke="#2E7D41"
        strokeWidth="1.2"
      />
      <path
        d="M24 30 C8 60, 10 98, 26 122 C44 102, 50 66, 36 34 Z"
        fill="#398F4F"
        stroke="#226835"
        strokeWidth="1.2"
      />
      <path
        d="M32 34 C58 46, 78 68, 86 90 C64 78, 44 58, 32 34 Z"
        fill="#66BC6D"
        opacity="0.92"
      />
      <g transform="translate(38, 38)">
        <circle cx="0" cy="-16" r="13" fill={petalMain} />
        <circle cx="15" cy="-5" r="13" fill={petalMain} />
        <circle cx="9.5" cy="13" r="13" fill={petalMain} />
        <circle cx="-9.5" cy="13" r="13" fill={petalMain} />
        <circle cx="-15" cy="-5" r="13" fill={petalMain} />
        <circle cx="0" cy="0" r="8.5" fill={petalCenter} opacity="0.78" />
        <line x1="0" y1="0" x2="11" y2="-13" stroke={stamenCol} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="12" cy="-14" r="3" fill={stamenCol} />
      </g>
    </svg>
  );
}

/**
 * Vertical natural bamboo cane side pillar molding for the stage body directly beneath cui-tropical-arch.png.
 */
export function BambooStagePillarSvg({ className }: { className?: string }) {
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
        <linearGradient id="cuiBambooBody" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7A5026" />
          <stop offset="28%" stopColor="#C89852" />
          <stop offset="56%" stopColor="#E4BA72" />
          <stop offset="82%" stopColor="#B58340" />
          <stop offset="100%" stopColor="#65401C" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="28" height="240" fill="url(#cuiBambooBody)" />
      <line x1="9" y1="0" x2="9" y2="240" stroke="#F8DEA2" strokeWidth="1.2" opacity="0.6" />
      <line x1="21" y1="0" x2="21" y2="240" stroke="#5B3918" strokeWidth="1.2" opacity="0.55" />
      {/* Bamboo horizontal nodes */}
      {[48, 120, 192].map((y) => (
        <g key={y}>
          <rect x="0" y={y - 2} width="28" height="4" fill="#6E4720" opacity="0.72" />
          <line x1="2" y1={y - 2.5} x2="26" y2={y - 2.5} stroke="#F6DC9B" strokeWidth="1.1" opacity="0.85" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Cheerful sunny-yellow & sky-blue bunting ribbon band for Kampung Durian VIP Pass.
 */
export function KampungBuntingBandSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 14"
      fill="none"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="180" height="14" fill="#2E8B57" />
      <line x1="0" y1="2" x2="180" y2="2" stroke="#F7C927" strokeWidth="1.2" />
      <line x1="0" y1="12" x2="180" y2="12" stroke="#F7C927" strokeWidth="1.2" />
      {[10, 30, 50, 70, 90, 110, 130, 150, 170].map((cx, i) => (
        <polygon
          key={cx}
          points={`${cx - 7},3 ${cx + 7},3 ${cx},11`}
          fill={i % 3 === 0 ? "#F7C927" : i % 3 === 1 ? "#4FA9E3" : "#E85D4A"}
        />
      ))}
    </svg>
  );
}

/**
 * Horizontal tropical hibiscus & sunny star divider between seamless folio bands.
 */
export function TropicalDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M16 14H122" stroke="#D3A85A" strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
      <path d="M198 14H304" stroke="#D3A85A" strokeWidth="1.2" strokeLinecap="round" opacity="0.72" />
      {/* Tropical leaves */}
      <ellipse cx="134" cy="11" rx="7" ry="3" transform="rotate(-20 134 11)" fill="#2E8B57" />
      <ellipse cx="134" cy="17" rx="7" ry="3" transform="rotate(20 134 17)" fill="#4EA85E" />
      <ellipse cx="186" cy="11" rx="7" ry="3" transform="rotate(20 186 11)" fill="#2E8B57" />
      <ellipse cx="186" cy="17" rx="7" ry="3" transform="rotate(-20 186 17)" fill="#4EA85E" />
      {/* Sky-blue & coral party dots */}
      <circle cx="147" cy="14" r="3" fill="#4FA9E3" />
      <circle cx="173" cy="14" r="3" fill="#E85D4A" />
      {/* Center sunny golden star */}
      <path
        d="M160 4.5L162.6 10.2L168.8 11L164.2 15.2L165.4 21.3L160 18.2L154.6 21.3L155.8 15.2L151.2 11L157.4 10.2Z"
        fill="#F7C927"
        stroke="#D48E10"
        strokeWidth="1"
      />
    </svg>
  );
}

/**
 * Clean cheerful tropical party icons.
 */
export function KampungPartyIconSvg({
  name,
  className,
}: {
  name: "calendar" | "clock" | "pin" | "gift" | "ticket" | "cake" | "heart";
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
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20C12 20 4.5 14.8 4.5 9.4A4.4 4.4 0 0 1 12 6.8A4.4 4.4 0 0 1 19.5 9.4C19.5 14.8 12 20 12 20Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Extracts clean birthday celebrant name & age ordinal from InvitationData fields.
 */
export function extractUpinIpinIdentity(
  nameRaw?: string,
  labelRaw?: string
): {
  displayName: string;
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
    .replace(/\b(ulang\s*tahun|happy\s*birthday|birthday\s*party|birthday|celebration|pesta|sweet)\b/gi, "")
    .replace(/\bke[-\s]*\d{1,2}\b/gi, "")
    .replace(/\b\d{1,2}(?:st|nd|rd|th)?\b/gi, "")
    .replace(/['’]s\b/gi, "")
    .replace(/[-–—·:,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanName) cleanName = "Kenzo";

  return {
    displayName: cleanName,
    ageOrdinal: `${ageNum}${suffix}`,
    ageNumber: ageNum,
  };
}
