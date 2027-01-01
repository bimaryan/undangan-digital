"use client";

import React from "react";

/**
 * Warm antique copper hairline divider with Tuscan sun-diamond & olive leaf sprigs.
 */
export function TuscanGalleryRuleSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M18 13H124" stroke="#C99A4E" strokeWidth="1" strokeLinecap="round" opacity="0.72" />
      <path d="M196 13H302" stroke="#C99A4E" strokeWidth="1" strokeLinecap="round" opacity="0.72" />
      {/* Olive leaf sprigs */}
      <ellipse cx="136" cy="10" rx="6.5" ry="2.4" transform="rotate(-18 136 10)" fill="#737D5A" />
      <ellipse cx="136" cy="16" rx="6.5" ry="2.4" transform="rotate(18 136 16)" fill="#8B9670" />
      <ellipse cx="184" cy="10" rx="6.5" ry="2.4" transform="rotate(18 184 10)" fill="#737D5A" />
      <ellipse cx="184" cy="16" rx="6.5" ry="2.4" transform="rotate(-18 184 16)" fill="#8B9670" />
      {/* Center terracotta sunburst diamond */}
      <polygon
        points="160,5 167,13 160,21 153,13"
        fill="#B5481C"
        stroke="#C99A4E"
        strokeWidth="1.2"
      />
      <circle cx="160" cy="13" r="2.2" fill="#F6EFE4" />
      <circle cx="147" cy="13" r="1.8" fill="#C99A4E" />
      <circle cx="173" cy="13" r="1.8" fill="#C99A4E" />
    </svg>
  );
}

/**
 * Refined thin-stroke Mediterranean editorial icons.
 */
export function TerracottaIconSvg({
  name,
  className,
}: {
  name: "calendar" | "clock" | "pin" | "gift" | "sparkles" | "cake" | "heart";
  className?: string;
}) {
  if (name === "calendar") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3.5 9.8H20.5M8 3.2V6M16 3.2V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="12" cy="15" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (name === "clock") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8.8" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 7.5V12L15 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "pin") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 20.8C12 20.8 18.2 14.8 18.2 10A6.2 6.2 0 1 0 5.8 10C5.8 14.8 12 20.8 12 20.8Z" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="10" r="2.1" fill="currentColor" />
      </svg>
    );
  }
  if (name === "gift") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="10" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <rect x="3" y="6.8" width="18" height="3.2" rx="1" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 6.8V20M12 6.8C10.5 3.6 7 3.6 7.6 6.8M12 6.8C13.5 3.6 17 3.6 16.4 6.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "sparkles") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3L13.8 8.8L19.5 10.5L13.8 12.2L12 18L10.2 12.2L4.5 10.5L10.2 8.8L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M18.5 15.5L19.3 17.7L21.5 18.5L19.3 19.3L18.5 21.5L17.7 19.3L15.5 18.5L17.7 17.7L18.5 15.5Z" fill="currentColor" />
      </svg>
    );
  }
  if (name === "cake") {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4.5" y="12" width="15" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M4.5 15.2C6.5 16.6 8.5 14 10.5 15.2C12.5 16.6 14.5 14 16.5 15.2C18 16.4 19 15.2 19.5 15.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M9.5 12V9M14.5 12V9M12 12V8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 19.8C12 19.8 4.6 14.7 4.6 9.4A4.3 4.3 0 0 1 12 6.8A4.3 4.3 0 0 1 19.4 9.4C19.4 14.7 12 19.8 12 19.8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Extracts warm editorial celebrant identity (name, milestone age & occasion label).
 */
export function extractTerracottaIdentity(
  nameRaw?: string,
  labelRaw?: string
): {
  displayName: string;
  ageNumber: string;
  occasionLabel: string;
} {
  const title = (nameRaw || "").trim();
  const subtitle = (labelRaw || "").trim();
  const combined = `${title} ${subtitle}`;

  const ageMatch =
    combined.match(/(?:ke[-\s]*|ulang\s*tahun\s*(?:ke[-\s]*)?|chapter\s*)(\d{1,2})\b/i) ||
    combined.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/i) ||
    combined.match(/\b(\d{1,2})\b/);

  const ageNumber = ageMatch ? ageMatch[1] : "21";

  let cleanName = title
    .replace(/\b(ulang\s*tahun|happy\s*birthday|birthday\s*soiree|birthday\s*party|birthday|celebration|chapter)\b/gi, "")
    .replace(/\bke[-\s]*\d{1,2}\b/gi, "")
    .replace(/\b\d{1,2}(?:st|nd|rd|th)?\b/gi, "")
    .replace(/['’]s\b/gi, "")
    .replace(/[-–—·:,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanName) cleanName = "Nayla";

  const occasionLabel = subtitle || `Chapter ${ageNumber} · Sunset Soirée`;

  return {
    displayName: cleanName,
    ageNumber,
    occasionLabel,
  };
}
