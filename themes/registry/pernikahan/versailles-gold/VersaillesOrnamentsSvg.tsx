import React, { useId } from "react";

/**
 * 24K Gold Sun King (Le Roi Soleil) Royal Wax Seal Emblem —
 * Central signature seal for Cover, 4-Stage Velvet Opening, & Section 2 Gratitude Card.
 */
export function VersaillesSunKingSealSvg({
  className,
  monogram = "A&A",
}: {
  className?: string;
  monogram?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const gGold = `vg-seal-gold-${uid}`;
  const gVelvet = `vg-seal-vel-${uid}`;
  const rays = Array.from({ length: 16 }, (_, i) => i * 22.5);

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDF0BE" />
          <stop offset="48%" stopColor="#D9B258" />
          <stop offset="100%" stopColor="#8F6A23" />
        </linearGradient>
        <radialGradient id={gVelvet} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#262831" />
          <stop offset="68%" stopColor="#131419" />
          <stop offset="100%" stopColor="#090A0D" />
        </radialGradient>
      </defs>

      {/* Outer Sunburst Rays */}
      <g stroke={`url(#${gGold})`} strokeLinecap="round">
        {rays.map((deg, idx) => (
          <line
            key={deg}
            x1="60"
            y1={idx % 2 === 0 ? "5" : "10"}
            x2="60"
            y2="18"
            strokeWidth={idx % 2 === 0 ? "1.8" : "1.1"}
            strokeOpacity={idx % 2 === 0 ? "0.9" : "0.62"}
            transform={`rotate(${deg} 60 60)`}
          />
        ))}
      </g>

      {/* Beveled 24K Gold Medallion Rim */}
      <circle cx="60" cy="60" r="42" fill={`url(#${gVelvet})`} stroke={`url(#${gGold})`} strokeWidth="2.4" />
      <circle cx="60" cy="60" r="36.5" stroke={`url(#${gGold})`} strokeWidth="0.95" strokeDasharray="3 3" strokeOpacity="0.78" />
      <circle cx="60" cy="60" r="32" stroke={`url(#${gGold})`} strokeWidth="1.2" strokeOpacity="0.65" />

      {/* Top Fleur-de-lis Crown Accent */}
      <path
        d="M60 22 C61.5 25.5 64 27 66 28.5 C63.4 29 61.8 30.2 60 32 C58.2 30.2 56.6 29 54 28.5 C56 27 58.5 25.5 60 22 Z"
        fill={`url(#${gGold})`}
      />

      {/* Bottom Diamond Jewel */}
      <path d="M60 89 L63.5 93.5 L60 98 L56.5 93.5 Z" fill={`url(#${gGold})`} />

      {/* Monogram */}
      <text
        x="60"
        y="65.5"
        textAnchor="middle"
        fill="#F8E7B0"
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
 * Ornate Baroque Crystal Chandelier Silhouette hanging from the proscenium arch.
 */
export function VersaillesChandelierPendantSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `vg-chand-gold-${uid}`;
  const gGlow = `vg-chand-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 120 154"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDF0BE" />
          <stop offset="50%" stopColor="#D9B258" />
          <stop offset="100%" stopColor="#8F6A23" />
        </linearGradient>
        <radialGradient id={gGlow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF4CC" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#E6BE67" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#D9B258" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Chain & Canopy */}
      <line x1="60" y1="0" x2="60" y2="42" stroke={`url(#${gGold})`} strokeWidth="2" />
      <circle cx="60" cy="14" r="3" fill={`url(#${gGold})`} />
      <circle cx="60" cy="28" r="2.6" fill={`url(#${gGold})`} />
      <path d="M46 42 Q60 34 74 42 L68 50 L52 50 Z" fill={`url(#${gGold})`} />

      {/* Warm Ambient Halo */}
      <circle cx="60" cy="86" r="46" fill={`url(#${gGlow})`} />

      {/* Central Stem */}
      <path d="M57 50 L63 50 L65 112 L55 112 Z" fill={`url(#${gGold})`} fillOpacity="0.85" />

      {/* Upper Baroque Scroll Arms */}
      <path
        d="M57 68 C40 68 32 76 26 66 M63 68 C80 68 88 76 94 66"
        stroke={`url(#${gGold})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Lower Sweeping Scroll Arms */}
      <path
        d="M56 90 C32 90 18 98 12 82 M64 90 C88 90 102 98 108 82"
        stroke={`url(#${gGold})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Crystal Bead Swags */}
      <path
        d="M26 70 Q43 86 60 76 Q77 86 94 70"
        stroke="#F9F4E8"
        strokeWidth="1.2"
        strokeDasharray="2 3"
        strokeOpacity="0.88"
      />
      <path
        d="M12 86 Q36 112 60 104 Q84 112 108 86"
        stroke="#F9F4E8"
        strokeWidth="1.35"
        strokeDasharray="2.2 3.2"
        strokeOpacity="0.92"
      />

      {/* Glowing Taper Candles */}
      {[
        { x: 12, y: 70 },
        { x: 26, y: 56 },
        { x: 94, y: 56 },
        { x: 108, y: 70 },
      ].map((c, i) => (
        <g key={i}>
          <rect x={c.x - 2} y={c.y} width="4" height="12" rx="1" fill="#FFF9EA" />
          <ellipse cx={c.x} cy={c.y - 4} rx="2.4" ry="4.4" fill="#FFE694" />
          <ellipse cx={c.x} cy={c.y - 3.2} rx="1.1" ry="2.2" fill="#FFFFFF" />
        </g>
      ))}

      {/* Hanging Crystal Finial Teardrops */}
      <path d="M60 112 L65 126 L60 138 L55 126 Z" fill="#FFF8E8" fillOpacity="0.9" stroke={`url(#${gGold})`} strokeWidth="1" />
      <path d="M34 103 L37 112 L34 119 L31 112 Z" fill="#FFF8E8" fillOpacity="0.8" />
      <path d="M86 103 L89 112 L86 119 L83 112 Z" fill="#FFF8E8" fillOpacity="0.8" />
    </svg>
  );
}

/**
 * Fluted Obsidian-and-24K-Gold Architectural Palace Pilaster framing the stage sides.
 */
export function VersaillesGildedPillarSvg({
  className,
  side = "left",
}: {
  className?: string;
  side?: "left" | "right";
}) {
  const uid = useId().replace(/:/g, "");
  const gBody = `vg-pil-body-${uid}`;
  const gGold = `vg-pil-gold-${uid}`;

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
          <stop offset="0%" stopColor="#090A0D" />
          <stop offset="45%" stopColor="#1A1B22" />
          <stop offset="82%" stopColor="#2A2316" />
          <stop offset="100%" stopColor="#0C0D11" />
        </linearGradient>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8F6A23" />
          <stop offset="50%" stopColor="#F5DE9B" />
          <stop offset="100%" stopColor="#A67E32" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="42" height="640" fill={`url(#${gBody})`} />
      {/* Vertical 24K Gold Fluting Lines */}
      <line x1="10" y1="24" x2="10" y2="616" stroke={`url(#${gGold})`} strokeWidth="1.2" strokeOpacity="0.45" />
      <line x1="20" y1="24" x2="20" y2="616" stroke={`url(#${gGold})`} strokeWidth="1.4" strokeOpacity="0.62" />
      <line x1="30" y1="24" x2="30" y2="616" stroke={`url(#${gGold})`} strokeWidth="1.2" strokeOpacity="0.45" />
      {/* Inner Mirror Edge Gold Moulding */}
      <rect x="38" y="0" width="4.5" height="640" fill={`url(#${gGold})`} />
      <rect x="35" y="0" width="1.2" height="640" fill="#F8E7B0" fillOpacity="0.55" />

      {/* Decorative Gilded Rosette Medallions */}
      {[120, 320, 520].map((cy) => (
        <g key={cy}>
          <circle cx="20" cy={cy} r="7.5" fill="#121318" stroke={`url(#${gGold})`} strokeWidth="1.3" />
          <path d={`M20 ${cy - 4.5} L23.5 ${cy} L20 ${cy + 4.5} L16.5 ${cy} Z`} fill={`url(#${gGold})`} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Baroque 24K Gold Fleur-de-lis & Acanthus Horizontal Divider.
 */
export function VersaillesBaroqueDividerSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `vg-div-gold-${uid}`;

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
          <stop offset="0%" stopColor="#D9B258" stopOpacity="0" />
          <stop offset="28%" stopColor="#D9B258" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#FDF0BE" stopOpacity="1" />
          <stop offset="72%" stopColor="#D9B258" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#D9B258" stopOpacity="0" />
        </linearGradient>
      </defs>

      <line x1="12" y1="15" x2="122" y2="15" stroke={`url(#${gGold})`} strokeWidth="1.15" />
      <line x1="198" y1="15" x2="308" y2="15" stroke={`url(#${gGold})`} strokeWidth="1.15" />

      {/* Center Baroque Cartouche Diamond */}
      <path
        d="M126 15 C136 8 148 8 160 3 C172 8 184 8 194 15 C184 22 172 22 160 27 C148 22 136 22 126 15 Z"
        fill="rgba(217, 178, 88, 0.14)"
        stroke={`url(#${gGold})`}
        strokeWidth="1.25"
      />
      <path d="M160 7 L165.5 15 L160 23 L154.5 15 Z" fill="#F6E2A0" />
      <circle cx="114" cy="15" r="2" fill="#D9B258" />
      <circle cx="206" cy="15" r="2" fill="#D9B258" />
    </svg>
  );
}

/**
 * Royal Versailles Palace Crown & Sunburst Crest for Section Headers.
 */
export function VersaillesPalaceCrestSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `vg-crest-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 280 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9E782E" />
          <stop offset="50%" stopColor="#FDF0BE" />
          <stop offset="100%" stopColor="#9E782E" />
        </linearGradient>
      </defs>
      <path d="M16 28 C52 17 80 34 108 24" stroke={`url(#${gGold})`} strokeWidth="1.05" strokeOpacity="0.82" />
      <path d="M172 24 C200 34 228 17 264 28" stroke={`url(#${gGold})`} strokeWidth="1.05" strokeOpacity="0.82" />
      {/* Louis XIV Royal Crown */}
      <path
        d="M117 31 L113 15 L127 22 L140 8 L153 22 L167 15 L163 31 Z"
        stroke={`url(#${gGold})`}
        strokeWidth="1.4"
        fill="rgba(217, 178, 88, 0.22)"
      />
      <line x1="114" y1="35" x2="166" y2="35" stroke={`url(#${gGold})`} strokeWidth="1.35" />
      <circle cx="140" cy="5.5" r="2.2" fill="#FDF0BE" />
      <circle cx="113" cy="13" r="1.7" fill="#FDF0BE" />
      <circle cx="167" cy="13" r="1.7" fill="#FDF0BE" />
    </svg>
  );
}

/**
 * Corner 24K Gold Baroque Filigree for Luxury Dark Velvet Cards.
 */
export function VersaillesCornerFiligreeSvg({
  className,
  corner = "tl",
}: {
  className?: string;
  corner?: "tl" | "tr" | "bl" | "br";
}) {
  const uid = useId().replace(/:/g, "");
  const gGold = `vg-cor-gold-${uid}`;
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
          <stop offset="0%" stopColor="#FDF0BE" />
          <stop offset="55%" stopColor="#D9B258" />
          <stop offset="100%" stopColor="#8F6A23" />
        </linearGradient>
      </defs>
      <path
        d="M3 36 V14 C3 7.5 7.5 3 14 3 H36"
        stroke={`url(#${gGold})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8 29 C8 18 11 13 18 10 C13 10 10 7.5 10 3 M29 8 C18 8 13 11 10 18"
        stroke={`url(#${gGold})`}
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <circle cx="8" cy="8" r="2.2" fill="#FDF0BE" />
    </svg>
  );
}

/**
 * Bespoke Akad Nikah Royal Icon — Gilded Baroque Palace Arch & Twin Rings.
 */
export function VersaillesAkadIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M5.5 22.5 V12 C5.5 7.6 9.3 4.8 14 4.8 C18.7 4.8 22.5 7.6 22.5 12 V22.5"
        stroke="#D9B258"
        strokeWidth="1.35"
        fill="rgba(217,178,88,0.14)"
      />
      <circle cx="12" cy="15.8" r="3.3" stroke="#F6DF9C" strokeWidth="1.3" />
      <circle cx="16" cy="15.8" r="3.3" stroke="#FFF8E6" strokeWidth="1.3" />
      <path d="M14 7.5 L15.4 9.8 L14 11.4 L12.6 9.8 Z" fill="#F6DF9C" />
      <line x1="4" y1="22.5" x2="24" y2="22.5" stroke="#D9B258" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Royal Reception Icon — Grand Baroque Crystal Chandelier.
 */
export function VersaillesChandelierIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <line x1="14" y1="4" x2="14" y2="20" stroke="#D9B258" strokeWidth="1.3" />
      <path d="M6.5 13 C6.5 17 10 19 14 19 C18 19 21.5 17 21.5 13" stroke="#F6DF9C" strokeWidth="1.3" />
      <path d="M9.5 10.5 C9.5 13.5 11.6 15 14 15 C16.4 15 18.5 13.5 18.5 10.5" stroke="#D9B258" strokeWidth="1.15" />
      <circle cx="6.5" cy="11.5" r="1.4" fill="#FFF8E6" />
      <circle cx="21.5" cy="11.5" r="1.4" fill="#FFF8E6" />
      <circle cx="14" cy="22" r="2" fill="#F6DF9C" />
    </svg>
  );
}
