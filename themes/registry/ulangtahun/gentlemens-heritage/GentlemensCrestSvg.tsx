import React from "react";

/**
 * Extracts dynamic monogram initial + birthday age from celebrant name & event label.
 * Tailored for young gentleman / remaja pria defaults (17th milestone):
 * Example: ("Rafael Aditya", "17TH BIRTHDAY") -> { initial: "R", age: "17" }
 * Example: ("Dimas Pratama", "Ulang Tahun ke-18") -> { initial: "D", age: "18" }
 */
export function extractHeritageMonogram(
  celebrantName?: string,
  labelAcara?: string
): { initial: string; age: string } {
  const cleanName = (celebrantName || "Rafael Aditya")
    .replace(/^(bpk\.?|bapak|bp\.?|mr\.?|dr\.?|ir\.?|prof\.?|h\.?|hj\.?|ananda|sdr\.?)\s+/i, "")
    .trim();
  const initialMatch = cleanName.match(/[A-Za-z]/);
  const initial = (initialMatch ? initialMatch[0] : "R").toUpperCase();

  // Prefer explicit age number in labelAcara (e.g. "17TH BIRTHDAY", "Ulang Tahun ke-18"), then celebrantName
  const ageFromLabel = (labelAcara || "").match(/\b(\d{1,3})\b/);
  const ageFromName = (celebrantName || "").match(/\b(\d{1,3})\b/);
  const age = ageFromLabel?.[1] || ageFromName?.[1] || "17";

  return { initial, age };
}

/**
 * Photorealistic 3D Burnished Copper & Dark Emerald Enamel Shield Crest
 * with dynamic engraved copper monogram ([INITIAL] / [AGE]) centered on the enamel shield.
 */
export function HeritageCrestMedallion({
  initial,
  age,
  size = 112,
  className = "",
}: {
  initial: string;
  age: string;
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={`gh-crest-medallion ${className}`.trim()}
      style={{ width: size, height: Math.round(size * 1.06) }}
      aria-label={`Monogram ${initial} / ${age}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/gentlemens-heritage/gh-crest-shield.png"
        alt=""
        aria-hidden="true"
        className="gh-crest-medallion-img"
      />
      <svg
        viewBox="0 0 120 128"
        fill="none"
        className="gh-crest-medallion-mono"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ghMonoCopper" x1="25" y1="36" x2="95" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5CFA8" />
            <stop offset="50%" stopColor="#D69463" />
            <stop offset="100%" stopColor="#A6653A" />
          </linearGradient>
        </defs>
        <line
          x1="74"
          y1="52"
          x2="46"
          y2="84"
          stroke="url(#ghMonoCopper)"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.9"
        />
        <text
          x="48"
          y="67"
          textAnchor="middle"
          fill="#F7EBD9"
          fontFamily='"Cinzel", "Cormorant Garamond", Georgia, serif'
          fontSize="22"
          fontWeight="700"
        >
          {initial}
        </text>
        <text
          x="70"
          y="88"
          textAnchor="middle"
          fill="#E8AF82"
          fontFamily='"Cinzel", "Cormorant Garamond", Georgia, serif'
          fontSize={age.length > 2 ? "15" : "19"}
          fontWeight="700"
        >
          {age}
        </text>
      </svg>
    </div>
  );
}

/**
 * Architectural Compass-Diamond Copper Divider Rule
 */
export function HeritageCompassRuleSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 20"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ width: "100%", maxWidth: 196, height: 18, display: "block", margin: "8px auto 0" }}
    >
      <defs>
        <linearGradient id="ghRuleCopper" x1="0" y1="10" x2="220" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8764C" stopOpacity="0" />
          <stop offset="28%" stopColor="#D99464" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#F0C298" stopOpacity="1" />
          <stop offset="72%" stopColor="#D99464" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#B8764C" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1="8" y1="10" x2="88" y2="10" stroke="url(#ghRuleCopper)" strokeWidth="1" />
      <line x1="132" y1="10" x2="212" y2="10" stroke="url(#ghRuleCopper)" strokeWidth="1" />
      <polygon
        points="110,2 117,10 110,18 103,10"
        stroke="#E4A777"
        strokeWidth="1.2"
        fill="rgba(184,118,76,0.22)"
      />
      <circle cx="110" cy="10" r="2" fill="#F0C298" />
      <circle cx="94" cy="10" r="1.4" fill="#C9885A" />
      <circle cx="126" cy="10" r="1.4" fill="#C9885A" />
    </svg>
  );
}

/**
 * Crisp Thin-Stroke Copper Icons for Young Gentleman Editorial Sections
 */
export function HeritageIconSvg({
  name,
  size = 16,
}: {
  name: "calendar" | "clock" | "pin" | "compass" | "gift" | "sparkles" | "users" | "copy" | "check";
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "calendar":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14" />
        </svg>
      );
    case "pin":
      return (
        <svg {...common}>
          <path d="M12 21s-6.5-5.2-6.5-11a6.5 6.5 0 1 1 13 0c0 5.8-6.5 11-6.5 11z" />
          <circle cx="12" cy="10" r="2.3" />
        </svg>
      );
    case "compass":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2" />
        </svg>
      );
    case "gift":
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" />
          <line x1="12" y1="8" x2="12" y2="21" />
          <path d="M12 8H8.5a2.5 2.5 0 1 1 0-5C11 3 12 8 12 8z" />
          <path d="M12 8h3.5a2.5 2.5 0 1 0 0-5C13 3 12 8 12 8z" />
        </svg>
      );
    case "users":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="3.5" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.85" />
          <path d="M16.5 3.6a3.5 3.5 0 0 1 0 6.8" />
        </svg>
      );
    case "copy":
      return (
        <svg {...common}>
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "sparkles":
    default:
      return (
        <svg {...common}>
          <path d="M12 2l2.1 6.2L20 10.3l-5.9 2.1L12 18.6l-2.1-6.2L4 10.3l5.9-2.1L12 2z" />
        </svg>
      );
  }
}

/**
 * Legacy SVG Oak Shield Crest kept exported for any external imports.
 */
export function OakShieldCrestSvg({
  initial,
  age,
  variant = "card",
  uid = "main",
  className,
}: {
  initial: string;
  age: string;
  variant?: "card" | "seal";
  uid?: string;
  className?: string;
}) {
  const isSeal = variant === "seal";
  const gradId = `ghCopperGrad-${uid}`;
  const textFill = isSeal ? "#D99F72" : "#F2E9D8";
  const strokeMain = isSeal ? "#C88C60" : `url(#${gradId})`;
  const leafFill = isSeal ? "#B5794E" : `url(#${gradId})`;
  const shieldBg = isSeal ? "rgba(62, 34, 20, 0.52)" : "#192723";

  return (
    <svg
      viewBox="0 0 220 138"
      fill="none"
      className={className}
      aria-label={`Monogram ${initial} / ${age}`}
    >
      <defs>
        <linearGradient id={gradId} x1="20" y1="10" x2="200" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6A979" />
          <stop offset="48%" stopColor="#C17D50" />
          <stop offset="100%" stopColor="#8E5330" />
        </linearGradient>
      </defs>
      <g stroke={strokeMain} strokeWidth="1.5" strokeLinecap="round" opacity={isSeal ? 0.72 : 0.88}>
        <line x1="110" y1="7" x2="110" y2="21" />
        <line x1="94" y1="11" x2="98" y2="23" />
        <line x1="126" y1="11" x2="122" y2="23" />
      </g>
      <path
        d="M110 22 L147 38 L147 90 L110 124 L73 90 L73 38 Z"
        fill={shieldBg}
        stroke={strokeMain}
        strokeWidth="2.4"
      />
      <line x1="130" y1="49" x2="89" y2="92" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" />
      <text
        x="96"
        y="68"
        textAnchor="middle"
        fill={textFill}
        fontFamily='"Cinzel", "Cormorant Garamond", Georgia, serif'
        fontSize="26"
        fontWeight="700"
      >
        {initial}
      </text>
      <text
        x="121"
        y="97"
        textAnchor="middle"
        fill={leafFill}
        fontFamily='"Cinzel", "Cormorant Garamond", Georgia, serif'
        fontSize={age.length > 2 ? "18" : "22"}
        fontWeight="700"
      >
        {age}
      </text>
    </svg>
  );
}

export function CopperOakLinerSvg() {
  return (
    <svg
      viewBox="0 0 300 200"
      fill="none"
      style={{ width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ghLinerCopper" x1="0" y1="0" x2="300" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4A777" />
          <stop offset="50%" stopColor="#B8764C" />
          <stop offset="100%" stopColor="#854E2D" />
        </linearGradient>
      </defs>
      <polygon
        points="150,12 284,188 16,188"
        fill="none"
        stroke="url(#ghLinerCopper)"
        strokeWidth="1.4"
        opacity="0.82"
      />
    </svg>
  );
}
