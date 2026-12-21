import React from "react";

/**
 * Extracts dynamic monogram initial + birthday age from celebrant name & event label.
 * Example: ("Raymond Aditya", "40TH BIRTHDAY") -> { initial: "R", age: "40" }
 * Example: ("Bpk. Hendra Wijaya", "Ulang Tahun ke-50") -> { initial: "H", age: "50" }
 */
export function extractHeritageMonogram(
  celebrantName?: string,
  labelAcara?: string
): { initial: string; age: string } {
  const cleanName = (celebrantName || "Raymond Aditya")
    .replace(/^(bpk\.?|bapak|bp\.?|mr\.?|dr\.?|ir\.?|prof\.?|h\.?|hj\.?)\s+/i, "")
    .trim();
  const initialMatch = cleanName.match(/[A-Za-z]/);
  const initial = (initialMatch ? initialMatch[0] : "R").toUpperCase();

  // Prefer explicit age number in labelAcara (e.g. "40TH BIRTHDAY", "Ulang Tahun ke-35"), then celebrantName
  const ageFromLabel = (labelAcara || "").match(/\b(\d{1,3})\b/);
  const ageFromName = (celebrantName || "").match(/\b(\d{1,3})\b/);
  const age = ageFromLabel?.[1] || ageFromName?.[1] || "40";

  return { initial, age };
}

/**
 * Dynamic Oak Leaf & Shield Monogram Crest ([INITIAL] / [AGE]) with Copper Sunburst Rays.
 * Matches the reference Gentlemen's Heritage emblem 1:1 and adapts dynamically to any name & age!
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

      {/* Copper Sunburst Rays behind top of shield */}
      <g stroke={strokeMain} strokeWidth="1.5" strokeLinecap="round" opacity={isSeal ? 0.72 : 0.88}>
        <line x1="110" y1="7" x2="110" y2="21" />
        <line x1="94" y1="11" x2="98" y2="23" />
        <line x1="126" y1="11" x2="122" y2="23" />
        <line x1="79" y1="18" x2="86" y2="28" />
        <line x1="141" y1="18" x2="134" y2="28" />
        <line x1="66" y1="29" x2="75" y2="37" />
        <line x1="154" y1="29" x2="145" y2="37" />
      </g>

      {/* Left Sculpted Oak Leaf Cluster */}
      <g fill={leafFill} stroke={isSeal ? "#6E3E22" : "#15211D"} strokeWidth="0.9">
        <path d="M68 108 C54 106, 44 98, 48 88 C41 85, 39 74, 48 69 C45 60, 54 52, 62 58 C65 51, 74 52, 74 62 C78 72, 76 92, 68 108 Z" />
        <path d="M58 114 C44 114, 34 106, 39 96 C32 94, 30 85, 39 81 C44 85, 52 98, 58 114 Z" opacity="0.88" />
        <path d="M77 116 L54 100" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* Right Sculpted Oak Leaf Cluster (mirrored) */}
      <g fill={leafFill} stroke={isSeal ? "#6E3E22" : "#15211D"} strokeWidth="0.9">
        <path d="M152 108 C166 106, 176 98, 172 88 C179 85, 181 74, 172 69 C175 60, 166 52, 158 58 C155 51, 146 52, 146 62 C142 72, 144 92, 152 108 Z" />
        <path d="M162 114 C176 114, 186 106, 181 96 C188 94, 190 85, 181 81 C176 85, 168 98, 162 114 Z" opacity="0.88" />
        <path d="M143 116 L166 100" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* Tiny 4-point Copper Stars flanking the crest */}
      <g fill={leafFill} opacity="0.9">
        <path d="M54 44 L55.5 47.5 L59 49 L55.5 50.5 L54 54 L52.5 50.5 L49 49 L52.5 47.5 Z" />
        <path d="M166 44 L167.5 47.5 L171 49 L167.5 50.5 L166 54 L164.5 50.5 L161 49 L164.5 47.5 Z" />
      </g>

      {/* Outer Geometric Heritage Shield */}
      <path
        d="M110 22 L147 38 L147 90 L110 124 L73 90 L73 38 Z"
        fill={shieldBg}
        stroke={strokeMain}
        strokeWidth="2.4"
        strokeLinejoin="miter"
      />
      {/* Inner Double Shield Hairline */}
      <path
        d="M110 28 L141 42 L141 87 L110 116 L79 87 L79 42 Z"
        fill="none"
        stroke={strokeMain}
        strokeWidth="1.15"
        opacity="0.82"
      />

      {/* Diagonal Copper Monogram Slash */}
      <line
        x1="130"
        y1="49"
        x2="89"
        y2="92"
        stroke={strokeMain}
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Dynamic Initial Letter (Top-Left inside shield) */}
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

      {/* Dynamic Age Number (Bottom-Right inside shield) */}
      <text
        x="121"
        y="97"
        textAnchor="middle"
        fill={textFill}
        fontFamily='"Cinzel", "Cormorant Garamond", Georgia, serif'
        fontSize={age.length > 2 ? "18" : "22"}
        fontWeight="700"
      >
        {age}
      </text>
    </svg>
  );
}

/**
 * Metallic Copper Oak-Leaf & Starburst Inner Envelope Liner SVG
 * (Matches the open Matte Charcoal Black Envelope in the reference 1:1!)
 */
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

      {/* Geometric copper border echoing the triangular flap */}
      <polygon
        points="150,12 284,188 16,188"
        fill="none"
        stroke="url(#ghLinerCopper)"
        strokeWidth="1.4"
        opacity="0.82"
      />
      <polygon
        points="150,20 274,183 26,183"
        fill="none"
        stroke="url(#ghLinerCopper)"
        strokeWidth="0.8"
        opacity="0.55"
      />

      {/* Radiating Sunburst Arc at lower apex */}
      <g stroke="url(#ghLinerCopper)" strokeWidth="0.9" opacity="0.52">
        <path d="M98 184 A52 52 0 0 1 202 184" />
        <line x1="150" y1="184" x2="150" y2="114" />
        <line x1="150" y1="184" x2="112" y2="124" />
        <line x1="150" y1="184" x2="188" y2="124" />
        <line x1="150" y1="184" x2="88" y2="148" />
        <line x1="150" y1="184" x2="212" y2="148" />
      </g>

      {/* Ornate Copper Oak Leaves arrayed symmetrically along both flap sides */}
      <g fill="url(#ghLinerCopper)" opacity="0.72">
        {/* Top-left leaf */}
        <path d="M138 78 C118 66, 108 50, 122 44 C132 48, 142 62, 138 78 Z" />
        {/* Mid-left leaf */}
        <path d="M110 116 C86 106, 74 90, 88 82 C100 86, 112 100, 110 116 Z" />
        {/* Lower-left leaf */}
        <path d="M84 156 C58 148, 48 134, 62 126 C74 130, 86 142, 84 156 Z" />
        {/* Top-right leaf */}
        <path d="M162 78 C182 66, 192 50, 178 44 C168 48, 158 62, 162 78 Z" />
        {/* Mid-right leaf */}
        <path d="M190 116 C214 106, 226 90, 212 82 C200 86, 188 100, 190 116 Z" />
        {/* Lower-right leaf */}
        <path d="M216 156 C242 148, 252 134, 238 126 C226 130, 214 142, 216 156 Z" />
      </g>

      {/* Copper 8-point & 4-point Stars */}
      <g fill="#E4A777" opacity="0.88">
        <path d="M150 42 L152.2 48.8 L159 51 L152.2 53.2 L150 60 L147.8 53.2 L141 51 L147.8 48.8 Z" />
        <path d="M126 102 L127.6 106.4 L132 108 L127.6 109.6 L126 114 L124.4 109.6 L120 108 L124.4 106.4 Z" />
        <path d="M174 102 L175.6 106.4 L180 108 L175.6 109.6 L174 114 L172.4 109.6 L168 108 L172.4 106.4 Z" />
        <circle cx="150" cy="82" r="2.2" />
        <circle cx="104" cy="144" r="1.8" />
        <circle cx="196" cy="144" r="1.8" />
      </g>
    </svg>
  );
}
