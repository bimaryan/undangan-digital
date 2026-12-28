import React, { useId } from "react";

/**
 * Dusty-Rose Velvet & Champagne Gold Oval Tulip Cameo Seal Emblem —
 * Central signature seal for Cover, 4-Stage Silk Salon Opening, & Section 2 Gratitude Card.
 */
export function VelvetTulipSealSvg({
  className,
  monogram = "A&A",
}: {
  className?: string;
  monogram?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const gGold = `vt-seal-gold-${uid}`;
  const gVelvet = `vt-seal-vel-${uid}`;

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
          <stop offset="0%" stopColor="#F5E4B8" />
          <stop offset="50%" stopColor="#C2A064" />
          <stop offset="100%" stopColor="#8E6F3A" />
        </linearGradient>
        <radialGradient id={gVelvet} cx="46%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#A65A6B" />
          <stop offset="62%" stopColor="#7C3B49" />
          <stop offset="100%" stopColor="#582631" />
        </radialGradient>
      </defs>

      {/* Outer Scalloped Couture Medallion Ring */}
      <circle cx="60" cy="60" r="52" stroke={`url(#${gGold})`} strokeWidth="1.2" strokeDasharray="3 4" strokeOpacity="0.82" />
      <circle cx="60" cy="60" r="44" fill={`url(#${gVelvet})`} stroke={`url(#${gGold})`} strokeWidth="2.4" />
      <circle cx="60" cy="60" r="37.5" stroke="#F6E5BE" strokeWidth="0.9" strokeOpacity="0.65" />

      {/* Delicate Tulip Bud Crown at Top */}
      <path
        d="M60 22 C63 26 65 29 64.5 32.5 C62.5 31 61 31 60 32.5 C59 31 57.5 31 55.5 32.5 C55 29 57 26 60 22 Z"
        fill="#F6E5BE"
      />
      {/* Bottom Velvet Ribbon Knot */}
      <path
        d="M52 91 Q60 86 68 91 M56 94 L60 89 L64 94"
        stroke="#F6E5BE"
        strokeWidth="1.35"
        strokeLinecap="round"
      />

      {/* Monogram */}
      <text
        x="60"
        y="66"
        textAnchor="middle"
        fill="#FBF6EC"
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
 * Parisian Couture Crystal & Champagne-Gold Salon Chandelier Pendant.
 */
export function VelvetChandelierSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `vt-chand-gold-${uid}`;
  const gGlow = `vt-chand-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 116 146"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5E4B8" />
          <stop offset="52%" stopColor="#C2A064" />
          <stop offset="100%" stopColor="#94743E" />
        </linearGradient>
        <radialGradient id={gGlow} cx="50%" cy="54%" r="50%">
          <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.9" />
          <stop offset="56%" stopColor="#DFB4BC" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#DFB4BC" stopOpacity="0" />
        </radialGradient>
      </defs>

      <line x1="58" y1="0" x2="58" y2="38" stroke={`url(#${gGold})`} strokeWidth="1.8" />
      <circle cx="58" cy="14" r="2.8" fill={`url(#${gGold})`} />
      <circle cx="58" cy="26" r="2.4" fill={`url(#${gGold})`} />

      <circle cx="58" cy="84" r="44" fill={`url(#${gGlow})`} />

      {/* Central Crystal Column */}
      <path d="M55 38 L61 38 L63 106 L53 106 Z" fill={`url(#${gGold})`} fillOpacity="0.82" />

      {/* Sweeping Parisian Arms */}
      <path
        d="M55 64 C38 64 30 72 24 62 M61 64 C78 64 86 72 92 62"
        stroke={`url(#${gGold})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M54 84 C32 86 20 92 14 78 M62 84 C84 86 96 92 102 78"
        stroke={`url(#${gGold})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Crystal Swags */}
      <path
        d="M24 66 Q41 82 58 72 Q75 82 92 66"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeDasharray="2 3"
        strokeOpacity="0.9"
      />
      <path
        d="M14 82 Q36 104 58 96 Q80 104 102 82"
        stroke="#FFFFFF"
        strokeWidth="1.3"
        strokeDasharray="2.2 3.2"
        strokeOpacity="0.92"
      />

      {/* Blush Taper Candles */}
      {[14, 24, 92, 102].map((cx, i) => {
        const cy = i === 0 || i === 3 ? 66 : 52;
        return (
          <g key={cx}>
            <rect x={cx - 1.8} y={cy} width="3.6" height="11" rx="1" fill="#FBF6EC" />
            <ellipse cx={cx} cy={cy - 3.6} rx="2" ry="3.8" fill="#FFE6A3" />
          </g>
        );
      })}

      {/* Bottom Crystal Teardrop */}
      <path d="M58 106 L63 120 L58 132 L53 120 Z" fill="#FFFDF8" stroke={`url(#${gGold})`} strokeWidth="1" />
    </svg>
  );
}

/**
 * Parisian Cream & Champagne-Gold Boiserie Salon Pilaster framing the stage sides.
 */
export function VelvetBoiseriePillarSvg({
  className,
  side = "left",
}: {
  className?: string;
  side?: "left" | "right";
}) {
  const uid = useId().replace(/:/g, "");
  const gStone = `vt-pil-stone-${uid}`;
  const gGold = `vt-pil-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 44 640"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={side === "right" ? { transform: "scaleX(-1)" } : undefined}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gStone} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#E6DCCE" />
          <stop offset="48%" stopColor="#F8F3E9" />
          <stop offset="86%" stopColor="#ECE3D5" />
          <stop offset="100%" stopColor="#D7CAB9" />
        </linearGradient>
        <linearGradient id={gGold} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#A5844B" />
          <stop offset="50%" stopColor="#EBD6A0" />
          <stop offset="100%" stopColor="#A5844B" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="40" height="640" fill={`url(#${gStone})`} />
      {/* Inner Champagne Gold Boiserie Trim */}
      <rect x="36" y="0" width="4.5" height="640" fill={`url(#${gGold})`} />
      <rect x="10" y="28" width="20" height="584" rx="4" stroke={`url(#${gGold})`} strokeWidth="1.2" strokeOpacity="0.65" />

      {/* Subtle Dusty-Rose Ribbon Rosettes */}
      {[140, 320, 500].map((cy) => (
        <g key={cy}>
          <circle cx="20" cy={cy} r="6.5" fill="#FBF8F1" stroke={`url(#${gGold})`} strokeWidth="1.2" />
          <circle cx="20" cy={cy} r="2.8" fill="#C98D9A" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Parisian Champagne Gold & Tulip Bud Horizontal Divider.
 */
export function VelvetTulipDividerSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `vt-div-gold-${uid}`;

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
          <stop offset="0%" stopColor="#C2A064" stopOpacity="0" />
          <stop offset="28%" stopColor="#C2A064" stopOpacity="0.82" />
          <stop offset="50%" stopColor="#A5844B" stopOpacity="1" />
          <stop offset="72%" stopColor="#C2A064" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#C2A064" stopOpacity="0" />
        </linearGradient>
      </defs>

      <line x1="14" y1="15" x2="124" y2="15" stroke={`url(#${gGold})`} strokeWidth="1.1" />
      <line x1="196" y1="15" x2="306" y2="15" stroke={`url(#${gGold})`} strokeWidth="1.1" />

      {/* Center Tulip Cameo Motif */}
      <ellipse cx="160" cy="15" rx="22" ry="11" fill="rgba(223, 180, 188, 0.22)" stroke={`url(#${gGold})`} strokeWidth="1.15" />
      <path
        d="M160 8 C163 11 164.5 14 164 17.5 C162 16 161 16 160 17.5 C159 16 158 16 156 17.5 C155.5 14 157 11 160 8 Z"
        fill="#844351"
      />
      <circle cx="116" cy="15" r="2" fill="#C2A064" />
      <circle cx="204" cy="15" r="2" fill="#C2A064" />
    </svg>
  );
}

/**
 * Parisian Salon Tulip Cameo Crest for Section Headers.
 */
export function VelvetSalonCrestSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gGold = `vt-crest-gold-${uid}`;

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
          <stop offset="0%" stopColor="#C2A064" stopOpacity="0.25" />
          <stop offset="50%" stopColor="#A5844B" stopOpacity="1" />
          <stop offset="100%" stopColor="#C2A064" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <path d="M18 28 C54 18 82 34 112 24" stroke={`url(#${gGold})`} strokeWidth="1.1" />
      <path d="M168 24 C198 34 226 18 262 28" stroke={`url(#${gGold})`} strokeWidth="1.1" />
      {/* Oval Tulip Cameo Medallion */}
      <ellipse cx="140" cy="22" rx="18" ry="14" fill="rgba(223, 180, 188, 0.25)" stroke="#C2A064" strokeWidth="1.35" />
      <path
        d="M140 12 C143.5 16 145 19.5 144.5 23.5 C142.2 21.8 141 21.8 140 23.5 C139 21.8 137.8 21.8 135.5 23.5 C135 19.5 136.5 16 140 12 Z"
        fill="#844351"
      />
      <line x1="140" y1="23.5" x2="140" y2="30" stroke="#738B67" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Corner Champagne-Gold Parisian Boiserie Filigree for Warm Ivory Cotton Cards.
 */
export function VelvetCornerBoiserieSvg({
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
        stroke="#C2A064"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8 28 C8 18 11.5 13 18 10 C13 10 10 7.5 10 3 M28 8 C18 8 13 11.5 10 18"
        stroke="#D49AA5"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <circle cx="8" cy="8" r="2.2" fill="#C2A064" />
    </svg>
  );
}

/**
 * Bespoke Akad Nikah Parisian Icon — Twin Champagne Rings & Tulip Arch.
 */
export function VelvetAkadIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M5.5 22 V12 C5.5 7.6 9.3 4.8 14 4.8 C18.7 4.8 22.5 7.6 22.5 12 V22"
        stroke="#C2A064"
        strokeWidth="1.35"
        fill="rgba(223, 180, 188, 0.2)"
      />
      <circle cx="11.8" cy="15.8" r="3.2" stroke="#844351" strokeWidth="1.35" />
      <circle cx="16.2" cy="15.8" r="3.2" stroke="#A5844B" strokeWidth="1.35" />
      <line x1="4" y1="22" x2="24" y2="22" stroke="#C2A064" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bespoke Resepsi Parisian Icon — Couture Tulip Bouquet & Champagne Chalice.
 */
export function VelvetReceptionIconSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M14 6 C17 9 18.5 12 18 15.5 C16 14 15 14 14 15.5 C13 14 12 14 10 15.5 C9.5 12 11 9 14 6 Z"
        stroke="#844351"
        strokeWidth="1.3"
        fill="rgba(223, 180, 188, 0.34)"
      />
      <line x1="14" y1="15.5" x2="14" y2="23" stroke="#738B67" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14 21 C10.5 20.5 8.5 18.5 8 16.5 M14 21 C17.5 20.5 19.5 18.5 20 16.5" stroke="#738B67" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}
