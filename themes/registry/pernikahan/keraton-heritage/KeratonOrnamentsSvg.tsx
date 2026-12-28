import React, { useId } from "react";

/**
 * 24K Prada Gold Royal Keraton Mustaka & Kawung Wax Seal Emblem —
 * Central signature seal for Cover, 4-Stage Gebyok Door Opening, & Section 2 Gratitude Card.
 */
export function KeratonRoyalSealSvg({
  className,
  monogram = "R&S",
}: {
  className?: string;
  monogram?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const gGold = `kh-seal-gold-${uid}`;
  const gTeak = `kh-seal-teak-${uid}`;

  return (
    <svg
      viewBox="0 0 124 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDF0C2" />
          <stop offset="50%" stopColor="#D9AE56" />
          <stop offset="100%" stopColor="#8E6320" />
        </linearGradient>
        <radialGradient id={gTeak} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#3F2212" />
          <stop offset="68%" stopColor="#211007" />
          <stop offset="100%" stopColor="#120702" />
        </radialGradient>
      </defs>

      {/* Outer Javanese Padma / Kawung Scalloped Halo */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <path
          key={deg}
          d="M62 6 C66 13 68 18 62 22 C56 18 58 13 62 6 Z"
          fill={`url(#${gGold})`}
          fillOpacity="0.82"
          transform={`rotate(${deg} 62 62)`}
        />
      ))}

      {/* Main Carved Medallion Disc */}
      <circle cx="62" cy="62" r="42" fill={`url(#${gTeak})`} stroke={`url(#${gGold})`} strokeWidth="2.4" />
      <circle cx="62" cy="62" r="36.5" stroke={`url(#${gGold})`} strokeWidth="0.95" strokeDasharray="3 3" strokeOpacity="0.8" />
      <circle cx="62" cy="62" r="31.5" stroke={`url(#${gGold})`} strokeWidth="1.15" strokeOpacity="0.65" />

      {/* Top Javanese Mustaka Finial */}
      <path
        d="M62 23 C65 27 68 29 70 32 L62 35 L54 32 C56 29 59 27 62 23 Z"
        fill={`url(#${gGold})`}
      />

      {/* Bottom Kawung Diamond */}
      <path d="M62 89 L66 94 L62 99 L58 94 Z" fill={`url(#${gGold})`} />

      {/* Monogram */}
      <text
        x="62"
        y="67.5"
        textAnchor="middle"
        fill="#F8E7B6"
        fontFamily="'Cinzel', Georgia, serif"
        fontSize={monogram.length > 3 ? "14.5" : "18"}
        fontWeight="600"
        letterSpacing="1.6"
      >
        {monogram}
      </text>
    </svg>
  );
}

/**
 * Antique Javanese Brass Lampu Robyong (Pendopo Agung Hanging Oil/Candle Chandelier).
 */
export function KeratonRobyongLampSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gBrass = `kh-rob-brass-${uid}`;
  const gGlow = `kh-rob-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 120 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gBrass} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDF0C2" />
          <stop offset="50%" stopColor="#D9AE56" />
          <stop offset="100%" stopColor="#845A1A" />
        </linearGradient>
        <radialGradient id={gGlow} cx="50%" cy="54%" r="50%">
          <stop offset="0%" stopColor="#FFE9A3" stopOpacity="0.92" />
          <stop offset="52%" stopColor="#D99B38" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#D99B38" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Hanging Chain */}
      <line x1="60" y1="0" x2="60" y2="38" stroke={`url(#${gBrass})`} strokeWidth="2.2" />
      <circle cx="60" cy="14" r="3.2" fill={`url(#${gBrass})`} />
      <circle cx="60" cy="27" r="2.8" fill={`url(#${gBrass})`} />

      {/* Warm Amber Pendopo Aura */}
      <circle cx="60" cy="88" r="46" fill={`url(#${gGlow})`} />

      {/* Tiered Joglo Brass Canopy */}
      <path d="M40 48 Q60 32 80 48 Z" fill={`url(#${gBrass})`} />
      <path d="M48 48 L72 48 L67 60 L53 60 Z" fill={`url(#${gBrass})`} fillOpacity="0.88" />

      {/* Central Frosted Glass Dome */}
      <ellipse cx="60" cy="84" rx="17" ry="21" fill="#FFF2C8" fillOpacity="0.86" stroke={`url(#${gBrass})`} strokeWidth="1.8" />
      <ellipse cx="60" cy="82" rx="9" ry="12" fill="#FFFFFF" fillOpacity="0.65" />

      {/* Sweeping Javanese Brass Robyong Arms */}
      <path
        d="M44 74 C26 74 18 82 14 68 M76 74 C94 74 102 82 106 68"
        stroke={`url(#${gBrass})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M45 92 C28 96 24 104 22 94 M75 92 C92 96 96 104 98 94"
        stroke={`url(#${gBrass})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Side Glass Tulip Lamps */}
      {[14, 106].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="62" rx="5.5" ry="7.5" fill="#FFF3CE" stroke={`url(#${gBrass})`} strokeWidth="1.1" />
          <circle cx={cx} cy="62" r="2.6" fill="#FFFFFF" />
        </g>
      ))}

      {/* Bottom Brass Finial Tassel */}
      <path d="M52 105 Q60 114 68 105 L60 132 Z" fill={`url(#${gBrass})`} />
      <circle cx="60" cy="136" r="3" fill="#FDF0C2" />
    </svg>
  );
}

/**
 * Carved Dark Teakwood & Prada Gold Soko Guru Palace Pilaster framing stage sides.
 */
export function KeratonSokoGuruPillarSvg({
  className,
  side = "left",
}: {
  className?: string;
  side?: "left" | "right";
}) {
  const uid = useId().replace(/:/g, "");
  const gWood = `kh-soko-wood-${uid}`;
  const gGold = `kh-soko-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 46 640"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={side === "right" ? { transform: "scaleX(-1)" } : undefined}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gWood} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#120702" />
          <stop offset="46%" stopColor="#2E160A" />
          <stop offset="82%" stopColor="#462412" />
          <stop offset="100%" stopColor="#160903" />
        </linearGradient>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8E6320" />
          <stop offset="50%" stopColor="#F5DE9B" />
          <stop offset="100%" stopColor="#9C722C" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="42" height="640" fill={`url(#${gWood})`} />
      <line x1="11" y1="22" x2="11" y2="618" stroke={`url(#${gGold})`} strokeWidth="1.2" strokeOpacity="0.45" />
      <line x1="21" y1="22" x2="21" y2="618" stroke={`url(#${gGold})`} strokeWidth="1.35" strokeOpacity="0.62" />
      <line x1="31" y1="22" x2="31" y2="618" stroke={`url(#${gGold})`} strokeWidth="1.2" strokeOpacity="0.45" />
      {/* Inner Prada Gold Edge Bevel */}
      <rect x="38" y="0" width="4.5" height="640" fill={`url(#${gGold})`} />
      <rect x="35" y="0" width="1.1" height="640" fill="#FDF0C2" fillOpacity="0.55" />

      {/* Javanese Kawung Prada Diamond Medallions */}
      {[120, 320, 520].map((cy) => (
        <g key={cy}>
          <path
            d={`M21 ${cy - 14} L30 ${cy} L21 ${cy + 14} L12 ${cy} Z`}
            fill="#1D0E07"
            stroke={`url(#${gGold})`}
            strokeWidth="1.35"
          />
          <circle cx="21" cy={cy} r="3.4" fill={`url(#${gGold})`} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Javanese Kawung & Lung-Lungan Prada Gold Horizontal Divider.
 */
export function KeratonKawungDividerSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `kh-div-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 320 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D9AE56" stopOpacity="0" />
          <stop offset="28%" stopColor="#D9AE56" stopOpacity="0.86" />
          <stop offset="50%" stopColor="#FDF0C2" stopOpacity="1" />
          <stop offset="72%" stopColor="#D9AE56" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#D9AE56" stopOpacity="0" />
        </linearGradient>
      </defs>

      <line x1="12" y1="15" x2="122" y2="15" stroke={`url(#${gGold})`} strokeWidth="1.15" />
      <line x1="198" y1="15" x2="308" y2="15" stroke={`url(#${gGold})`} strokeWidth="1.15" />

      {/* Center Kawung Four-Petal Diamond */}
      <path
        d="M128 15 C140 8 150 8 160 3 C170 8 180 8 192 15 C180 22 170 22 160 27 C150 22 140 22 128 15 Z"
        fill="rgba(217, 174, 86, 0.16)"
        stroke={`url(#${gGold})`}
        strokeWidth="1.25"
      />
      <circle cx="155" cy="15" r="2.8" fill="#F4D999" fillOpacity="0.85" />
      <circle cx="165" cy="15" r="2.8" fill="#F4D999" fillOpacity="0.85" />
      <circle cx="160" cy="10.5" r="2.5" fill="#FDF0C2" />
      <circle cx="160" cy="19.5" r="2.5" fill="#FDF0C2" />
      <circle cx="114" cy="15" r="2" fill="#D9AE56" />
      <circle cx="206" cy="15" r="2" fill="#D9AE56" />
    </svg>
  );
}

/**
 * Javanese Royal Mustaka & Joglo Roofline Crest for Section Headers.
 */
export function KeratonMustakaCrestSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `kh-mustaka-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 280 46"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9C722C" />
          <stop offset="50%" stopColor="#FDF0C2" />
          <stop offset="100%" stopColor="#9C722C" />
        </linearGradient>
      </defs>
      <path d="M18 32 C54 20 82 36 110 26" stroke={`url(#${gGold})`} strokeWidth="1.05" strokeOpacity="0.82" />
      <path d="M170 26 C198 36 226 20 262 32" stroke={`url(#${gGold})`} strokeWidth="1.05" strokeOpacity="0.82" />
      {/* Sculpted Mustaka & Joglo Apex */}
      <path
        d="M114 34 L126 20 L140 7 L154 20 L166 34 Z"
        stroke={`url(#${gGold})`}
        strokeWidth="1.4"
        fill="rgba(217, 174, 86, 0.2)"
      />
      <path d="M126 34 L140 16 L154 34" stroke="#FDF0C2" strokeWidth="1.15" />
      <line x1="110" y1="38" x2="170" y2="38" stroke={`url(#${gGold})`} strokeWidth="1.3" />
      <circle cx="140" cy="5.5" r="2.2" fill="#FDF0C2" />
    </svg>
  );
}

/**
 * Corner Prada Gold Javanese Lung-Lungan Filigree for Dark Sogan Cards.
 */
export function KeratonCornerUkiranSvg({
  className,
  corner = "tl",
}: {
  className?: string;
  corner?: "tl" | "tr" | "bl" | "br";
}) {
  const uid = useId().replace(/:/g, "");
  const gGold = `kh-cor-gold-${uid}`;
  const flip =
    corner === "tr"
      ? "scale(-1, 1)"
      : corner === "bl"
        ? "scale(1, -1)"
        : corner === "br"
          ? "scale(-1, -1)"
          : undefined;

  return (
    <svg
      viewBox="0 0 42 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={flip ? { transform: flip } : undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDF0C2" />
          <stop offset="55%" stopColor="#D9AE56" />
          <stop offset="100%" stopColor="#8E6320" />
        </linearGradient>
      </defs>
      <path
        d="M3 37 V13 C3 7.2 7.2 3 13 3 H37"
        stroke={`url(#${gGold})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8 29 C8 19 12 14 19 11 C13.5 11 10.5 8 10.5 3 M29 8 C19 8 14 12 11 19"
        stroke={`url(#${gGold})`}
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <path d="M8 5.5 L10.5 8 L8 10.5 L5.5 8 Z" fill="#FDF0C2" />
    </svg>
  );
}

/**
 * Bespoke Akad Nikah Javanese Icon — Twin Rings beneath Joglo Mustaka Arch.
 */
export function KeratonAkadIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M4.5 22 V13 L14 5 L23.5 13 V22"
        stroke="#D9AE56"
        strokeWidth="1.35"
        fill="rgba(217,174,86,0.14)"
      />
      <circle cx="11.8" cy="16" r="3.2" stroke="#F4D999" strokeWidth="1.3" />
      <circle cx="16.2" cy="16" r="3.2" stroke="#FFF6DF" strokeWidth="1.3" />
      <line x1="3.5" y1="22" x2="24.5" y2="22" stroke="#D9AE56" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Pahargyan / Resepsi Icon — Traditional Pendopo Joglo Pavilion Silhouette.
 */
export function KeratonPendopoIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M14 4 L19 11 L25 14 H3 L9 11 L14 4 Z"
        stroke="#F4D999"
        strokeWidth="1.3"
        fill="rgba(217,174,86,0.18)"
      />
      <line x1="7.5" y1="14" x2="7.5" y2="22" stroke="#D9AE56" strokeWidth="1.35" />
      <line x1="14" y1="14" x2="14" y2="22" stroke="#D9AE56" strokeWidth="1.35" />
      <line x1="20.5" y1="14" x2="20.5" y2="22" stroke="#D9AE56" strokeWidth="1.35" />
      <line x1="4" y1="22.5" x2="24" y2="22.5" stroke="#F4D999" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}
