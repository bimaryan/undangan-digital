"use client";

import React from "react";

/**
 * Delicate Parisian Haute Couture rose-gold oval monogram crest displaying the milestone age (e.g., 17).
 */
export function AtelierMonogramCrestSvg({
  age,
  initial,
  className,
}: {
  age: string;
  initial: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 110 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mcGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E9C797" />
          <stop offset="48%" stopColor="#C69E5B" />
          <stop offset="100%" stopColor="#9A6C48" />
        </linearGradient>
      </defs>
      <circle cx="55" cy="55" r="48" fill="rgba(255,252,248,0.88)" stroke="url(#mcGoldRing)" strokeWidth="1.4" />
      <circle cx="55" cy="55" r="42" fill="none" stroke="#D8AEB8" strokeWidth="0.9" strokeDasharray="3 4" />
      {/* Top & bottom delicate pearl dots */}
      <circle cx="55" cy="7" r="2.6" fill="#FFFDF9" stroke="#C69E5B" strokeWidth="0.9" />
      <circle cx="55" cy="103" r="2.6" fill="#FFFDF9" stroke="#C69E5B" strokeWidth="0.9" />
      <circle cx="7" cy="55" r="2.2" fill="#E6BEC5" />
      <circle cx="103" cy="55" r="2.2" fill="#E6BEC5" />
      <text
        x="55"
        y="47"
        textAnchor="middle"
        fill="#9E4A6E"
        fontFamily='"Cinzel", Georgia, serif'
        fontSize="11"
        fontWeight="600"
        letterSpacing="2.5"
      >
        {initial}
      </text>
      <line x1="36" y1="53" x2="74" y2="53" stroke="#C69E5B" strokeWidth="0.9" opacity="0.7" />
      <text
        x="55"
        y="76"
        textAnchor="middle"
        fill="#443A36"
        fontFamily='"Cormorant Garamond", Georgia, serif'
        fontSize="26"
        fontWeight="600"
        fontStyle="italic"
      >
        {age}
      </text>
    </svg>
  );
}

/**
 * Hairline rose-gold & pearl editorial divider between seamless couture folio bands.
 */
export function CoutureDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M18 13H126" stroke="#C69E5B" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
      <path d="M194 13H302" stroke="#C69E5B" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
      {/* Tiny pearl droplets */}
      <circle cx="136" cy="13" r="2.2" fill="#FFFDF9" stroke="#C69E5B" strokeWidth="0.8" />
      <circle cx="184" cy="13" r="2.2" fill="#FFFDF9" stroke="#C69E5B" strokeWidth="0.8" />
      <circle cx="146" cy="13" r="1.5" fill="#E6BEC5" />
      <circle cx="174" cy="13" r="1.5" fill="#E6BEC5" />
      {/* Delicate miniature rose-gold butterfly silhouette */}
      <path
        d="M160 13C156 7 149 6 149 11C149 14.5 154 15.5 158 14.5C154 16.5 152 20 155 21C158 21.5 159.5 18 160 15.2Z"
        fill="#D799AE"
        stroke="#C69E5B"
        strokeWidth="0.8"
      />
      <path
        d="M160 13C164 7 171 6 171 11C171 14.5 166 15.5 162 14.5C166 16.5 168 20 165 21C162 21.5 160.5 18 160 15.2Z"
        fill="#D799AE"
        stroke="#C69E5B"
        strokeWidth="0.8"
      />
      <ellipse cx="160" cy="14" rx="1" ry="3.6" fill="#9E4A6E" />
    </svg>
  );
}

/**
 * Refined thin-stroke haute couture editorial icons.
 */
export function CoutureIconSvg({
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
 * Extracts refined teen/Sweet Seventeen celebrant identity (name, initial, milestone age & subtitle).
 */
export function extractCoutureIdentity(
  nameRaw?: string,
  labelRaw?: string
): {
  displayName: string;
  initial: string;
  ageNumber: string;
  occasionLabel: string;
} {
  const title = (nameRaw || "").trim();
  const subtitle = (labelRaw || "").trim();
  const combined = `${title} ${subtitle}`;

  const ageMatch =
    combined.match(/(?:sweet\s*|ke[-\s]*|ulang\s*tahun\s*(?:ke[-\s]*)?)(\d{1,2})\b/i) ||
    combined.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/i) ||
    combined.match(/\b(\d{1,2})\b/);

  const ageNumber = ageMatch ? ageMatch[1] : "17";

  let cleanName = title
    .replace(/\b(ulang\s*tahun|happy\s*birthday|sweet\s*seventeen|sweet\s*17|birthday\s*soiree|birthday\s*party|birthday|celebration)\b/gi, "")
    .replace(/\bke[-\s]*\d{1,2}\b/gi, "")
    .replace(/\b\d{1,2}(?:st|nd|rd|th)?\b/gi, "")
    .replace(/['’]s\b/gi, "")
    .replace(/[-–—·:,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanName) cleanName = "Clara";

  const initial = cleanName.charAt(0).toUpperCase() || "C";
  const occasionLabel =
    subtitle || (ageNumber === "17" ? "Sweet Seventeen Soirée" : `${ageNumber}th Birthday Soirée`);

  return {
    displayName: cleanName,
    initial,
    ageNumber,
    occasionLabel,
  };
}
