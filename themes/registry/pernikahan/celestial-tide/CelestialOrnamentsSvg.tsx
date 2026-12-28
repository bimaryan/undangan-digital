import React, { useId } from "react";

/**
 * 24K Celestial Gold Astrolabe, Crescent Moon & North Star Wax Seal Emblem —
 * Central signature seal for Cover, 4-Stage Star-Chart Opening, & Section 2 Gratitude Card.
 */
export function CelestialAstrolabeSealSvg({
  className,
  monogram = "A&A",
}: {
  className?: string;
  monogram?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const gGold = `ct-seal-gold-${uid}`;
  const gNavy = `ct-seal-navy-${uid}`;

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
          <stop offset="0%" stopColor="#FAF0C8" />
          <stop offset="50%" stopColor="#D8B262" />
          <stop offset="100%" stopColor="#94712B" />
        </linearGradient>
        <radialGradient id={gNavy} cx="48%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#203D64" />
          <stop offset="68%" stopColor="#102138" />
          <stop offset="100%" stopColor="#081222" />
        </radialGradient>
      </defs>

      {/* Outer Astrolabe Compass Meridian Ring */}
      <circle cx="62" cy="62" r="53" stroke={`url(#${gGold})`} strokeWidth="1.15" strokeDasharray="3 4" strokeOpacity="0.82" />
      {[0, 90, 180, 270].map((deg) => (
        <path
          key={deg}
          d="M62 4 L64.5 13 L62 17 L59.5 13 Z"
          fill={`url(#${gGold})`}
          transform={`rotate(${deg} 62 62)`}
        />
      ))}

      {/* Main Midnight-Navy Medallion */}
      <circle cx="62" cy="62" r="43" fill={`url(#${gNavy})`} stroke={`url(#${gGold})`} strokeWidth="2.4" />
      <circle cx="62" cy="62" r="36.5" stroke={`url(#${gGold})`} strokeWidth="0.9" strokeOpacity="0.72" />

      {/* Top Crescent Moon & North Star */}
      <path
        d="M65 25 A6.5 6.5 0 1 0 65 36 A5 5 0 1 1 65 25 Z"
        fill="#FAF0C8"
      />
      <circle cx="62" cy="94" r="2.2" fill="#FAF0C8" />
      <circle cx="54" cy="92.5" r="1.3" fill="#D8B262" />
      <circle cx="70" cy="92.5" r="1.3" fill="#D8B262" />

      {/* Monogram */}
      <text
        x="62"
        y="67.5"
        textAnchor="middle"
        fill="#FAF0C8"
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
 * Hanging Antique Brass Maritime Star-Lantern Pendant.
 */
export function CelestialLanternPendantSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `ct-lan-gold-${uid}`;
  const gGlow = `ct-lan-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 112 152"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FAF0C8" />
          <stop offset="50%" stopColor="#D8B262" />
          <stop offset="100%" stopColor="#8E6A25" />
        </linearGradient>
        <radialGradient id={gGlow} cx="50%" cy="54%" r="50%">
          <stop offset="0%" stopColor="#FFF6D6" stopOpacity="0.92" />
          <stop offset="52%" stopColor="#D8B262" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#D8B262" stopOpacity="0" />
        </radialGradient>
      </defs>

      <line x1="56" y1="0" x2="56" y2="38" stroke={`url(#${gGold})`} strokeWidth="2" />
      <circle cx="56" cy="14" r="3" fill={`url(#${gGold})`} />
      <circle cx="56" cy="28" r="2.6" fill={`url(#${gGold})`} />

      {/* Warm Candlelight Halo */}
      <circle cx="56" cy="84" r="44" fill={`url(#${gGlow})`} />

      {/* Lantern Star Crown & Roof */}
      <path d="M40 52 Q56 34 72 52 Z" fill={`url(#${gGold})`} />
      <circle cx="56" cy="36" r="4.5" stroke={`url(#${gGold})`} strokeWidth="1.6" />

      {/* Hexagonal Glass Lantern Body */}
      <path
        d="M41 52 L71 52 L67 104 L45 104 Z"
        fill="rgba(255, 246, 214, 0.24)"
        stroke={`url(#${gGold})`}
        strokeWidth="2"
      />
      <line x1="56" y1="52" x2="56" y2="104" stroke={`url(#${gGold})`} strokeWidth="1.1" strokeOpacity="0.7" />

      {/* Glowing Pillar Candle Inside */}
      <rect x="51" y="76" width="10" height="24" rx="2" fill="#FFF8E6" />
      <ellipse cx="56" cy="70" rx="3.4" ry="6" fill="#FFE696" />
      <ellipse cx="56" cy="71" rx="1.5" ry="3" fill="#FFFFFF" />

      {/* Bottom Compass Finial */}
      <path d="M44 104 L68 104 L56 128 Z" fill={`url(#${gGold})`} />
      <path d="M56 128 L59 136 L56 144 L53 136 Z" fill="#FAF0C8" />
    </svg>
  );
}

/**
 * Midnight-Navy & Celestial Gold Observatory Pilaster framing stage sides.
 */
export function CelestialObservatoryPillarSvg({
  className,
  side = "left",
}: {
  className?: string;
  side?: "left" | "right";
}) {
  const uid = useId().replace(/:/g, "");
  const gBody = `ct-pil-body-${uid}`;
  const gGold = `ct-pil-gold-${uid}`;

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
        <linearGradient id={gBody} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#07101E" />
          <stop offset="48%" stopColor="#142742" />
          <stop offset="84%" stopColor="#1E395D" />
          <stop offset="100%" stopColor="#0B1729" />
        </linearGradient>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#94712B" />
          <stop offset="50%" stopColor="#F3D997" />
          <stop offset="100%" stopColor="#94712B" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="42" height="640" fill={`url(#${gBody})`} />
      <line x1="11" y1="24" x2="11" y2="616" stroke={`url(#${gGold})`} strokeWidth="1.1" strokeOpacity="0.44" />
      <line x1="21" y1="24" x2="21" y2="616" stroke={`url(#${gGold})`} strokeWidth="1.3" strokeOpacity="0.62" />
      <line x1="31" y1="24" x2="31" y2="616" stroke={`url(#${gGold})`} strokeWidth="1.1" strokeOpacity="0.44" />
      <rect x="38" y="0" width="4.5" height="640" fill={`url(#${gGold})`} />

      {/* Compass Star Medallions */}
      {[120, 320, 520].map((cy) => (
        <g key={cy}>
          <circle cx="21" cy={cy} r="7.5" fill="#0B1729" stroke={`url(#${gGold})`} strokeWidth="1.25" />
          <path d={`M21 ${cy - 5} L23.5 ${cy} L21 ${cy + 5} L18.5 ${cy} Z`} fill="#FAF0C8" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Celestial Compass Star & Ocean Wave Gold Horizontal Divider.
 */
export function CelestialCompassDividerSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `ct-div-gold-${uid}`;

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
          <stop offset="0%" stopColor="#D8B262" stopOpacity="0" />
          <stop offset="28%" stopColor="#D8B262" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#FAF0C8" stopOpacity="1" />
          <stop offset="72%" stopColor="#D8B262" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#D8B262" stopOpacity="0" />
        </linearGradient>
      </defs>

      <line x1="12" y1="15" x2="124" y2="15" stroke={`url(#${gGold})`} strokeWidth="1.15" />
      <line x1="196" y1="15" x2="308" y2="15" stroke={`url(#${gGold})`} strokeWidth="1.15" />

      {/* Center 8-Point North Star & Astrolabe Circle */}
      <circle cx="160" cy="15" r="10.5" fill="rgba(216, 178, 98, 0.14)" stroke={`url(#${gGold})`} strokeWidth="1.2" />
      <path d="M160 5 L162.5 12.5 L170 15 L162.5 17.5 L160 25 L157.5 17.5 L150 15 L157.5 12.5 Z" fill="#FAF0C8" />
      <circle cx="116" cy="15" r="2" fill="#D8B262" />
      <circle cx="204" cy="15" r="2" fill="#D8B262" />
    </svg>
  );
}

/**
 * Celestial Observatory Crescent Moon & Starburst Crest for Hero & Closing Headers.
 */
export function CelestialObservatoryCrestSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `ct-crest-gold-${uid}`;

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
          <stop offset="0%" stopColor="#94712B" stopOpacity="0.25" />
          <stop offset="50%" stopColor="#FAF0C8" stopOpacity="1" />
          <stop offset="100%" stopColor="#94712B" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <path d="M16 30 C54 20 82 36 112 26" stroke={`url(#${gGold})`} strokeWidth="1.05" />
      <path d="M168 26 C198 36 226 20 264 30" stroke={`url(#${gGold})`} strokeWidth="1.05" />
      {/* Crescent Moon & North Star */}
      <circle cx="140" cy="23" r="14" stroke={`url(#${gGold})`} strokeWidth="1.25" fill="rgba(216, 178, 98, 0.14)" />
      <path d="M144 14 A8.5 8.5 0 1 0 144 32 A6.8 6.8 0 1 1 144 14 Z" fill="#FAF0C8" />
      <path d="M146 18 L147.6 21.4 L151 23 L147.6 24.6 L146 28 L144.4 24.6 L141 23 L144.4 21.4 Z" fill="#D8B262" />
    </svg>
  );
}

/**
 * Corner Celestial Filigree for Cover Plaque ONLY.
 */
export function CelestialCornerSvg({
  className,
  corner = "tl",
}: {
  className?: string;
  corner?: "tl" | "tr" | "bl" | "br";
}) {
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
      <path
        d="M3 36 V13 C3 7.5 7.5 3 13 3 H36"
        stroke="#D8B262"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8 26 C8 16 12 11 19 9 M26 8 C16 8 11 12 9 19"
        stroke="#8BA6CE"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <path d="M8 5 L9.5 8 L12.5 9.5 L9.5 11 L8 14 L6.5 11 L3.5 9.5 L6.5 8 Z" fill="#FAF0C8" />
    </svg>
  );
}

/**
 * Bespoke Akad Nikah Celestial Icon — Twin Rings beneath Crescent Star Arch.
 */
export function CelestialAkadIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M5.5 22 V12 C5.5 7.6 9.3 4.8 14 4.8 C18.7 4.8 22.5 7.6 22.5 12 V22"
        stroke="#D8B262"
        strokeWidth="1.35"
        fill="rgba(216,178,98,0.14)"
      />
      <circle cx="11.8" cy="15.8" r="3.2" stroke="#F3D997" strokeWidth="1.3" />
      <circle cx="16.2" cy="15.8" r="3.2" stroke="#FAF9F5" strokeWidth="1.3" />
      <line x1="4" y1="22" x2="24" y2="22" stroke="#D8B262" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Resepsi Celestial Icon — Compass Rose & Crescent Starlight.
 */
export function CelestialResepsiIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="14" cy="14" r="8.5" stroke="#D8B262" strokeWidth="1.25" fill="rgba(139,166,206,0.14)" />
      <path d="M14 6.5 L15.8 12.2 L21.5 14 L15.8 15.8 L14 21.5 L12.2 15.8 L6.5 14 L12.2 12.2 Z" fill="#F3D997" />
      <circle cx="14" cy="14" r="1.6" fill="#0B182A" />
    </svg>
  );
}
