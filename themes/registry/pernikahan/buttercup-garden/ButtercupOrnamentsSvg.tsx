import React, { useId } from "react";

/**
 * Meadow Gold & English Sage Buttercup Blossom Wax Seal Emblem —
 * Central signature seal for Frosted Cover, 4-Stage Dew-Lift Opening, & Section 2 Gratitude Card.
 */
export function ButtercupWaxSealSvg({
  className,
  monogram = "A&A",
}: {
  className?: string;
  monogram?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const gGold = `bg-seal-gold-${uid}`;
  const gSage = `bg-seal-sage-${uid}`;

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
          <stop offset="0%" stopColor="#FDF2C4" />
          <stop offset="50%" stopColor="#D9B45A" />
          <stop offset="100%" stopColor="#9C7A2B" />
        </linearGradient>
        <radialGradient id={gSage} cx="46%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#7C9472" />
          <stop offset="64%" stopColor="#586E50" />
          <stop offset="100%" stopColor="#3F5139" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="60" r="52" stroke={`url(#${gGold})`} strokeWidth="1.2" strokeDasharray="3 4" strokeOpacity="0.85" />
      <circle cx="60" cy="60" r="44" fill={`url(#${gSage})`} stroke={`url(#${gGold})`} strokeWidth="2.4" />
      <circle cx="60" cy="60" r="37.5" stroke="#FAF1CF" strokeWidth="0.9" strokeOpacity="0.72" />

      {/* Top 5-Petal Buttercup Blossom */}
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="60"
          cy="25"
          rx="2.6"
          ry="4.2"
          fill="#F6DF96"
          transform={`rotate(${deg} 60 28.5)`}
        />
      ))}
      <circle cx="60" cy="28.5" r="2.2" fill="#C89328" />

      {/* Bottom Sage Sprig */}
      <path d="M49 91 Q60 86 71 91" stroke="#FAF1CF" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="60" cy="91.5" r="2.2" fill="#F6DF96" />

      {/* Monogram */}
      <text
        x="60"
        y="66"
        textAnchor="middle"
        fill="#FCF9F1"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontSize={monogram.length > 3 ? "17" : "21"}
        fontWeight="600"
        letterSpacing="1.6"
      >
        {monogram}
      </text>
    </svg>
  );
}

/**
 * Hanging Antique Brass & Glass English Orangery Garden Lantern.
 */
export function ButtercupGardenLampSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gBrass = `bg-lamp-brass-${uid}`;
  const gGlow = `bg-lamp-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 112 148"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gBrass} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8E4A6" />
          <stop offset="50%" stopColor="#C8A24A" />
          <stop offset="100%" stopColor="#856928" />
        </linearGradient>
        <radialGradient id={gGlow} cx="50%" cy="54%" r="50%">
          <stop offset="0%" stopColor="#FFF7D4" stopOpacity="0.95" />
          <stop offset="52%" stopColor="#F6DF96" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#F6DF96" stopOpacity="0" />
        </radialGradient>
      </defs>

      <line x1="56" y1="0" x2="56" y2="38" stroke={`url(#${gBrass})`} strokeWidth="1.9" />
      <circle cx="56" cy="14" r="2.8" fill={`url(#${gBrass})`} />
      <circle cx="56" cy="27" r="2.4" fill={`url(#${gBrass})`} />

      <circle cx="56" cy="84" r="44" fill={`url(#${gGlow})`} />

      {/* English Greenhouse Brass Canopy */}
      <path d="M39 52 Q56 35 73 52 Z" fill={`url(#${gBrass})`} />
      <circle cx="56" cy="36" r="4.2" stroke={`url(#${gBrass})`} strokeWidth="1.5" />

      {/* Glass Lantern Cage */}
      <path
        d="M42 52 L70 52 L66 102 L46 102 Z"
        fill="rgba(255, 250, 224, 0.42)"
        stroke={`url(#${gBrass})`}
        strokeWidth="1.9"
      />
      <line x1="56" y1="52" x2="56" y2="102" stroke={`url(#${gBrass})`} strokeWidth="1.1" strokeOpacity="0.72" />

      {/* Warm Pillar Candle */}
      <rect x="51" y="75" width="10" height="23" rx="2" fill="#FFFDF4" />
      <ellipse cx="56" cy="69" rx="3.2" ry="5.6" fill="#F6D05C" />
      <ellipse cx="56" cy="70" rx="1.4" ry="2.8" fill="#FFFFFF" />

      {/* Bottom Finial */}
      <path d="M46 102 L66 102 L56 122 Z" fill={`url(#${gBrass})`} />
      <circle cx="56" cy="126" r="2.8" fill="#F6DF96" />
    </svg>
  );
}

/**
 * English Sage-Green Painted Timber & Brass Orangery Mullion Pillar framing stage sides.
 */
export function ButtercupSagePillarSvg({
  className,
  side = "left",
}: {
  className?: string;
  side?: "left" | "right";
}) {
  const uid = useId().replace(/:/g, "");
  const gSage = `bg-pil-sage-${uid}`;
  const gBrass = `bg-pil-brass-${uid}`;

  return (
    <svg
      viewBox="0 0 42 640"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={side === "right" ? { transform: "scaleX(-1)" } : undefined}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gSage} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4F6348" />
          <stop offset="48%" stopColor="#7C9274" />
          <stop offset="86%" stopColor="#6B8263" />
          <stop offset="100%" stopColor="#4A5D44" />
        </linearGradient>
        <linearGradient id={gBrass} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9C7A2B" />
          <stop offset="50%" stopColor="#F6DF96" />
          <stop offset="100%" stopColor="#9C7A2B" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="38" height="640" fill={`url(#${gSage})`} />
      <rect x="35" y="0" width="4" height="640" fill={`url(#${gBrass})`} />
      <rect x="9" y="26" width="18" height="588" rx="3" stroke="#DCE6D6" strokeWidth="1" strokeOpacity="0.48" />

      {/* Subtle Buttercup Medallions */}
      {[140, 320, 500].map((cy) => (
        <g key={cy}>
          <circle cx="18" cy={cy} r="5.5" fill="#5D7355" stroke={`url(#${gBrass})`} strokeWidth="1.2" />
          <circle cx="18" cy={cy} r="2.4" fill="#F6DF96" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Meadow Buttercup & Sage Leaf Horizontal Divider.
 */
export function ButtercupBranchDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="14" y1="15" x2="124" y2="15" stroke="#C4AF7C" strokeWidth="1.1" strokeOpacity="0.78" />
      <line x1="196" y1="15" x2="306" y2="15" stroke="#C4AF7C" strokeWidth="1.1" strokeOpacity="0.78" />

      {/* Left & Right Sage Leaves */}
      <ellipse cx="136" cy="15" rx="9" ry="3.4" fill="#82967A" fillOpacity="0.45" stroke="#5F7557" strokeWidth="0.9" />
      <ellipse cx="184" cy="15" rx="9" ry="3.4" fill="#82967A" fillOpacity="0.45" stroke="#5F7557" strokeWidth="0.9" />

      {/* Center 5-Petal Golden Buttercup */}
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="160"
          cy="10"
          rx="3"
          ry="4.8"
          fill="#F6DF96"
          stroke="#C89E3C"
          strokeWidth="0.7"
          transform={`rotate(${deg} 160 15)`}
        />
      ))}
      <circle cx="160" cy="15" r="2.8" fill="#C89E3C" />
    </svg>
  );
}

/**
 * Sunlit English Orangery Botanical Crest for Hero & Closing Headers.
 */
export function ButtercupConservatoryCrestSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 28 C54 18 82 34 112 24" stroke="#82967A" strokeWidth="1.15" strokeOpacity="0.75" />
      <path d="M168 24 C198 34 226 18 262 28" stroke="#82967A" strokeWidth="1.15" strokeOpacity="0.75" />
      <circle cx="140" cy="22" r="14" fill="rgba(246, 223, 150, 0.34)" stroke="#C8A24A" strokeWidth="1.3" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="140"
          cy="16.5"
          rx="2.6"
          ry="4.6"
          fill="#EBC454"
          transform={`rotate(${deg} 140 22)`}
        />
      ))}
      <circle cx="140" cy="22" r="2.6" fill="#5F7557" />
    </svg>
  );
}

/**
 * Bespoke Akad Nikah Botanical Icon — Twin Meadow Gold Rings & Conservatory Arch.
 */
export function ButtercupAkadIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M5.5 22 V12 C5.5 7.6 9.3 4.8 14 4.8 C18.7 4.8 22.5 7.6 22.5 12 V22"
        stroke="#82967A"
        strokeWidth="1.35"
        fill="rgba(246, 223, 150, 0.28)"
      />
      <circle cx="11.8" cy="15.8" r="3.2" stroke="#5F7557" strokeWidth="1.35" />
      <circle cx="16.2" cy="15.8" r="3.2" stroke="#C89E3C" strokeWidth="1.35" />
      <line x1="4" y1="22" x2="24" y2="22" stroke="#82967A" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Resepsi Botanical Icon — Sunny Buttercup Blossom & Sage Leaves.
 */
export function ButtercupReceptionIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="14"
          cy="8.8"
          rx="2.3"
          ry="3.8"
          fill="#F6DF96"
          stroke="#C89E3C"
          strokeWidth="0.9"
          transform={`rotate(${deg} 14 12.5)`}
        />
      ))}
      <circle cx="14" cy="12.5" r="2.2" fill="#C89E3C" />
      <line x1="14" y1="16" x2="14" y2="23.5" stroke="#5F7557" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14 21.5 C10.5 21 8.5 19.2 8 17.5 M14 21.5 C17.5 21 19.5 19.2 20 17.5" stroke="#5F7557" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}
