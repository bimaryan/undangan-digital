import React from "react";

/**
 * Extracts dynamic royal monogram initial + birthday age from celebrant name & event label.
 * Example: ("Elsa", "6th Birthday") -> { initial: "E", age: "6" }
 * Example: ("Putri Alisa", "Ulang Tahun ke-7") -> { initial: "A", age: "7" }
 */
export function extractRoyalMonogram(
  celebrantName?: string,
  labelAcara?: string
): { initial: string; age: string } {
  const cleanName = (celebrantName || "Elsa")
    .replace(/^(princess|putri|adik|ananda|queen)\s+/i, "")
    .trim();
  const initialMatch = cleanName.match(/[A-Za-z]/);
  const initial = (initialMatch ? initialMatch[0] : "E").toUpperCase();

  const ageFromLabel = (labelAcara || "").match(/\b(\d{1,2})\b/);
  const ageFromName = (celebrantName || "").match(/\b(\d{1,2})\b/);
  const age = ageFromLabel?.[1] || ageFromName?.[1] || "6";

  return { initial, age };
}

/**
 * Symmetrical Ice-Palace Crystal Crown + Dynamic Platinum Silver Monogram ([INITIAL] / [AGE])
 */
export function CrystalCrownMonogramSvg({
  initial,
  age,
  uid = "main",
  className,
}: {
  initial: string;
  age: string;
  uid?: string;
  className?: string;
}) {
  const gradId = `pePlatGrad-${uid}`;
  return (
    <svg
      viewBox="0 0 210 92"
      fill="none"
      className={className}
      aria-label={`Monogram ${initial} / ${age}`}
    >
      <defs>
        <linearGradient id={gradId} x1="20" y1="6" x2="190" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8AA3BE" />
          <stop offset="45%" stopColor="#C8D6E6" />
          <stop offset="72%" stopColor="#9DB2CC" />
          <stop offset="100%" stopColor="#7C94B2" />
        </linearGradient>
      </defs>

      {/* Symmetrical Frosted Ice Crown Spire above Monogram */}
      <g stroke={`url(#${gradId})`} strokeWidth="1.5" strokeLinejoin="round">
        <path d="M105 6 L112 20 L105 28 L98 20 Z" fill="#EDF6FC" />
        <path d="M84 18 L92 26 L88 34 L76 28 Z" fill="#F4F1FC" />
        <path d="M126 18 L118 26 L122 34 L134 28 Z" fill="#F4F1FC" />
        <path d="M54 44 C70 30, 86 24, 105 24 C124 24, 140 30, 156 44" strokeWidth="1.2" />
      </g>

      {/* Swirling Silver Frosted Scrollwork Left & Right */}
      <g stroke={`url(#${gradId})`} strokeWidth="1.15" strokeLinecap="round" opacity="0.82">
        <path d="M24 58 C38 46, 56 46, 68 58 C62 66, 48 68, 42 60" />
        <path d="M186 58 C172 46, 154 46, 142 58 C148 66, 162 68, 168 60" />
        <circle cx="34" cy="50" r="2.2" fill="#FFFFFF" />
        <circle cx="176" cy="50" r="2.2" fill="#FFFFFF" />
      </g>

      {/* Central Faceted Crystal Shield holding [INITIAL] / [AGE] */}
      <path
        d="M105 28 L134 41 L134 69 L105 86 L76 69 L76 41 Z"
        fill="#FAFDFE"
        stroke={`url(#${gradId})`}
        strokeWidth="1.8"
      />
      <path
        d="M105 33 L129 44 L129 66 L105 80 L81 66 L81 44 Z"
        fill="none"
        stroke="#CFE6F5"
        strokeWidth="1"
      />

      {/* Diagonal Silver Slash */}
      <line x1="118" y1="45" x2="91" y2="69" stroke={`url(#${gradId})`} strokeWidth="1.4" strokeLinecap="round" />

      {/* Initial */}
      <text
        x="95"
        y="57"
        textAnchor="middle"
        fill="#39526D"
        fontFamily='"Cinzel", "Cormorant Garamond", Georgia, serif'
        fontSize="18"
        fontWeight="700"
      >
        {initial}
      </text>

      {/* Age */}
      <text
        x="114"
        y="71"
        textAnchor="middle"
        fill="#5F7C9B"
        fontFamily='"Cinzel", "Cormorant Garamond", Georgia, serif'
        fontSize={age.length > 1 ? "15" : "17"}
        fontWeight="700"
      >
        {age}
      </text>
    </svg>
  );
}

/**
 * Glacier Ice Blue -> Frosty Lavender Envelope Liner patterned with Silver Ice Geometry & Star Constellations
 */
export function IceConstellationLinerSvg({ uid = "env" }: { uid?: string }) {
  return (
    <svg
      viewBox="0 0 300 190"
      fill="none"
      style={{ width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`peLinerBg-${uid}`} x1="0" y1="0" x2="300" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D7D2EE" />
          <stop offset="52%" stopColor="#C4E1F5" />
          <stop offset="100%" stopColor="#E4F1FA" />
        </linearGradient>
      </defs>

      <rect width="300" height="190" fill={`url(#peLinerBg-${uid})`} />

      {/* Geometric Ice Crystal Facets & Constellation Lines */}
      <g stroke="#FFFFFF" strokeWidth="1.1" opacity="0.72">
        <polygon points="150,18 242,168 58,168" fill="none" />
        <polygon points="150,42 216,158 84,158" fill="none" strokeDasharray="3 4" />
        <line x1="150" y1="18" x2="150" y2="178" />
        <line x1="78" y1="112" x2="150" y2="66" />
        <line x1="222" y1="112" x2="150" y2="66" />
        <line x1="102" y1="150" x2="150" y2="108" />
        <line x1="198" y1="150" x2="150" y2="108" />
      </g>

      {/* Silver Constellation Stars & Faceted Snowflakes */}
      <g fill="#FFFFFF" opacity="0.92">
        <path d="M150 54 L152.5 62 L160 64.5 L152.5 67 L150 75 L147.5 67 L140 64.5 L147.5 62 Z" />
        <path d="M108 112 L110 117 L115 119 L110 121 L108 126 L106 121 L101 119 L106 117 Z" />
        <path d="M192 112 L194 117 L199 119 L194 121 L192 126 L190 121 L185 119 L190 117 Z" />
        <circle cx="150" cy="108" r="2.6" />
        <circle cx="78" cy="112" r="2" />
        <circle cx="222" cy="112" r="2" />
        <circle cx="128" cy="84" r="1.8" />
        <circle cx="172" cy="84" r="1.8" />
        <circle cx="150" cy="146" r="2.2" />
      </g>
    </svg>
  );
}

/**
 * Beaded Silver-White Ice Embroidery & Clear Rhinestone/Pearl Corner Ornament
 */
export function BeadedIceCornerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 130 130"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Silver-White Embroidered Winter Twigs */}
      <g stroke="#9EB4CB" strokeWidth="1.5" strokeLinecap="round" opacity="0.88">
        <path d="M12 12 C40 16, 76 16, 114 26" />
        <path d="M12 12 C16 42, 16 78, 26 114" />
        <path d="M22 22 C44 38, 62 56, 76 76" />
        <path d="M46 16 L60 8 M74 19 L90 10 M16 46 L8 60 M19 74 L10 90" />
      </g>

      {/* Beaded Frost Crystal Blossom at Corner */}
      <g transform="translate(28, 28)">
        <g stroke="#8AA4C0" strokeWidth="1.35" strokeLinecap="round">
          <line x1="0" y1="-16" x2="0" y2="16" />
          <line x1="-14" y1="-8" x2="14" y2="8" />
          <line x1="14" y1="-8" x2="-14" y2="8" />
        </g>
        <circle cx="0" cy="0" r="5" fill="#D7D2EE" stroke="#FFFFFF" strokeWidth="1.4" />
      </g>

      {/* Scattered Sparkling Clear Rhinestones & Tiny White Pearls */}
      <g>
        <circle cx="58" cy="18" r="3.4" fill="#FFFFFF" stroke="#B6CBE0" strokeWidth="1" />
        <circle cx="88" cy="22" r="2.6" fill="#E4E0F5" stroke="#9EB4CB" strokeWidth="0.9" />
        <circle cx="18" cy="58" r="3.4" fill="#FFFFFF" stroke="#B6CBE0" strokeWidth="1" />
        <circle cx="22" cy="88" r="2.6" fill="#E4E0F5" stroke="#9EB4CB" strokeWidth="0.9" />
        <circle cx="52" cy="48" r="3" fill="#FFFFFF" stroke="#B6CBE0" strokeWidth="1" />
        <path d="M68 68 L70 73 L75 75 L70 77 L68 82 L66 77 L61 75 L66 73 Z" fill="#C9DBF0" />
      </g>
    </svg>
  );
}
