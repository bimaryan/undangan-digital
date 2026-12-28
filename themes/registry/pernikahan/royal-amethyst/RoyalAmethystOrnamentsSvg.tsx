"use client";

import React, { useId } from "react";

/**
 * Hanging Antique Gold & Faceted Amethyst Crystal Château Chandelier Pendant
 * with subtle warm candlelight flicker for the Royal Amethyst gate cover & closing stage.
 */
export function ChateauChandelierLampSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 160 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-g`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF2C8" />
          <stop offset="45%" stopColor="#C8A055" />
          <stop offset="100%" stopColor="#7C5920" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="54%" r="50%">
          <stop offset="0%" stopColor="#FFFBEF" stopOpacity="0.95" />
          <stop offset="38%" stopColor="#E6CFF5" stopOpacity="0.58" />
          <stop offset="72%" stopColor="#C8A055" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#C8A055" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-gem`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D7B2F4" />
          <stop offset="50%" stopColor="#76359E" />
          <stop offset="100%" stopColor="#351149" />
        </linearGradient>
      </defs>

      {/* Soft crystal radiance */}
      <circle cx="80" cy="68" r="44" fill={`url(#${uid}-glow)`} className="ra-lamp-halo" />

      {/* Hanging chain & rosette */}
      <line x1="80" y1="0" x2="80" y2="28" stroke="#A6803E" strokeWidth="1.8" strokeDasharray="3 2" />
      <circle cx="80" cy="30" r="4.5" fill={`url(#${uid}-g)`} stroke="#4C2E11" strokeWidth="1" />

      {/* Twin scrolled gilded French candelabra arms */}
      <path
        d="M80 34 C66 44 52 54 42 54 C36 54 34 60 39 64 C50 70 68 72 80 72 C92 72 110 70 121 64 C126 60 124 54 118 54 C108 54 94 44 80 34 Z"
        stroke={`url(#${uid}-g)`}
        strokeWidth="2.2"
        fill="rgba(255, 249, 236, 0.2)"
      />
      <path
        d="M52 56 Q80 80 108 56"
        stroke="#D8BE88"
        strokeWidth="1.3"
        strokeDasharray="2 2.5"
      />

      {/* Three glowing French taper candle flames */}
      {[42, 80, 118].map((x, idx) => {
        const yTop = idx === 1 ? 36 : 44;
        return (
          <g key={x}>
            <rect x={x - 2.4} y={yTop + 8} width="4.8" height="12" rx="1.5" fill="#FFFDF7" stroke="#C8A055" strokeWidth="0.8" />
            <path
              d={`M${x} ${yTop} C${x + 3.4} ${yTop + 5} ${x + 4} ${yTop + 8.5} ${x} ${yTop + 10.5} C${x - 4} ${yTop + 8.5} ${x - 3.4} ${yTop + 5} ${x} ${yTop} Z`}
              fill="#FFF9DA"
              stroke="#E6B24F"
              strokeWidth="0.9"
              className="ra-lamp-flame"
            />
          </g>
        );
      })}

      {/* Hanging faceted Amethyst teardrop prisms */}
      <path d="M56 70 L56 86 M80 72 L80 94 M104 70 L104 86" stroke="#C8A055" strokeWidth="1.1" />
      <polygon points="56,84 60,92 56,99 52,92" fill={`url(#${uid}-gem)`} stroke="#F5E1A8" strokeWidth="0.7" />
      <polygon points="80,91 86,102 80,113 74,102" fill={`url(#${uid}-gem)`} stroke="#F5E1A8" strokeWidth="0.9" />
      <polygon points="104,84 108,92 104,99 100,92" fill={`url(#${uid}-gem)`} stroke="#F5E1A8" strokeWidth="0.7" />
    </svg>
  );
}

/**
 * Cascading lilac-amethyst Wisteria blossom vines draped along the left & right gate pillars.
 */
export function WisteriaSideCascadeSvg({ className }: { className?: string }) {
  const clusters = Array.from({ length: 16 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 64 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top antique gold fleur-de-lis tie clasp */}
      <circle cx="32" cy="12" r="8" fill="#C8A055" stroke="#3B1A49" strokeWidth="1.4" />
      <circle cx="32" cy="12" r="3.8" fill="#8A4AB3" />

      {/* Graceful trailing vine stems */}
      <path d="M22 18 Q16 125 22 256 M32 20 Q34 150 30 304 M44 18 Q48 110 42 232" stroke="#6E8058" strokeWidth="1.35" />

      {clusters.map((i) => {
        const y = 26 + i * 16.5;
        const taper = Math.max(0.42, 1 - i * 0.045);
        return (
          <g key={i} opacity={Math.max(0.65, 1 - i * 0.02)}>
            {i < 13 ? (
              <>
                <ellipse cx="19" cy={y} rx={6.4 * taper} ry={5 * taper} fill="#B392CE" stroke="#E8DAF5" strokeWidth="0.6" />
                <ellipse cx="44" cy={y + 4} rx={6 * taper} ry={4.6 * taper} fill="#9C73BF" stroke="#E8DAF5" strokeWidth="0.6" />
              </>
            ) : null}
            <ellipse cx="31" cy={y + 6} rx={7.2 * taper} ry={5.4 * taper} fill={i % 2 === 0 ? "#8B5EB0" : "#C4A7DF"} stroke="#F8F1FF" strokeWidth="0.65" />
            {i % 3 === 0 ? (
              <ellipse cx="26" cy={y - 2} rx="4.2" ry="2.2" transform={`rotate(-26 26 ${y - 2})`} fill="#7A8D63" />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Delicate horizontal scalloped Wisteria & crystal dewdrop valance below the iron gate arch.
 */
export function WisteriaValanceSvg({ className }: { className?: string }) {
  const drops = Array.from({ length: 17 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 380 54"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M0 4 Q95 22 190 8 Q285 22 380 4" stroke="#C8A055" strokeWidth="1.8" opacity="0.85" />
      {drops.map((i) => {
        const x = 14 + i * 22;
        const arc = Math.sin((i / 16) * Math.PI) * 16;
        const len = 24 + arc;
        return (
          <g key={i}>
            <line x1={x} y1="6" x2={x} y2={len} stroke="#B89352" strokeWidth="0.9" opacity="0.75" />
            <ellipse cx={x} cy={len * 0.45} rx="4.2" ry="3.4" fill="#C9B0E2" stroke="#F8F1FF" strokeWidth="0.5" />
            <ellipse cx={x} cy={len * 0.78} rx="3.6" ry="3.2" fill="#9A70BD" stroke="#F8F1FF" strokeWidth="0.5" />
            <polygon points={`${x},${len} ${x + 3},${len + 5} ${x},${len + 9} ${x - 3},${len + 5}`} fill="#F5DE9B" />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Overhead Wisteria & Eucalyptus Festoon Garland crowning Section 1 & Section 2.
 */
export function TopWisteriaGarlandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 8 Q105 42 210 14 Q315 42 412 8" stroke="#788A62" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
      <path d="M8 12 Q105 48 210 18 Q315 48 412 12" stroke="#C8A055" strokeWidth="1" strokeDasharray="3 4" opacity="0.65" />
      {[30, 62, 96, 130, 166, 210, 254, 290, 324, 358, 390].map((x, idx) => {
        const t = idx <= 5 ? idx / 5 : (10 - idx) / 5;
        const y = idx === 5 ? 18 : 14 + Math.sin(t * Math.PI) * 24;
        return (
          <g key={x}>
            <ellipse cx={x - 5} cy={y} rx="5.2" ry="3.4" fill="#C7ADE1" stroke="#FBF7EE" strokeWidth="0.7" />
            <ellipse cx={x + 4} cy={y + 2} rx="4.8" ry="3.2" fill="#8E60B2" stroke="#FBF7EE" strokeWidth="0.7" />
            <circle cx={x} cy={y} r="1.5" fill="#F3DC9B" />
            {idx % 2 === 0 ? (
              <>
                <line x1={x} y1={y + 5} x2={x} y2={y + 18} stroke="#B89352" strokeWidth="0.85" />
                <polygon points={`${x},${y + 16} ${x + 3},${y + 21} ${x},${y + 26} ${x - 3},${y + 21}`} fill="#9B6AC2" stroke="#F3DC9B" strokeWidth="0.6" />
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Sculpted Royal Amethyst Crystal & Gold Fleur-de-Lis Crest Medallion.
 */
export function RoyalAmethystSealSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-g`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF1C2" />
          <stop offset="48%" stopColor="#C8A055" />
          <stop offset="100%" stopColor="#7C591E" />
        </linearGradient>
        <radialGradient id={`${uid}-wax`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#7D41A4" />
          <stop offset="56%" stopColor="#481D63" />
          <stop offset="100%" stopColor="#260C36" />
        </radialGradient>
      </defs>
      {/* Ornate scalloped outer gold ring */}
      <circle cx="60" cy="60" r="54" fill={`url(#${uid}-wax)`} stroke={`url(#${uid}-g)`} strokeWidth="2.8" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="#F3DC9B" strokeOpacity="0.6" strokeWidth="1" strokeDasharray="3 3" />
      {/* Fleur-de-lis crest */}
      <path
        d="M60 22 C65 34 67 45 63 58 L57 58 C53 45 55 34 60 22 Z"
        fill={`url(#${uid}-g)`}
      />
      <path
        d="M57 56 C44 46 34 50 36 60 C38 68 48 68 56 62 M63 56 C76 46 86 50 84 60 C82 68 72 68 64 62"
        fill="none"
        stroke={`url(#${uid}-g)`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <rect x="44" y="61" width="32" height="5.5" rx="2.7" fill={`url(#${uid}-g)`} />
      <path d="M56 67 L64 67 L60 92 Z" fill={`url(#${uid}-g)`} />
      {/* Center faceted amethyst gem */}
      <polygon points="60,44 66,53 60,62 54,53" fill="#B57AE0" stroke="#FFF4CE" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Swaying Antique Brass French Château Wall Lantern Sconce.
 */
export function ChateauSconceSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 64 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-s`} cx="50%" cy="52%" r="50%">
          <stop offset="0%" stopColor="#FFF8DE" />
          <stop offset="52%" stopColor="#E6CAF8" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#B89352" stopOpacity="0" />
        </radialGradient>
      </defs>
      <line x1="32" y1="0" x2="32" y2="24" stroke="#9B7534" strokeWidth="1.5" />
      <circle cx="32" cy="58" r="26" fill={`url(#${uid}-s)`} />
      <path d="M20 34 Q32 22 44 34 Z" fill="#5A2E72" stroke="#C8A055" strokeWidth="1.3" />
      <path d="M21 36 L43 36 L39 78 L25 78 Z" fill="rgba(255, 250, 236, 0.8)" stroke="#9B7534" strokeWidth="1.8" />
      <line x1="32" y1="36" x2="32" y2="78" stroke="#B89352" strokeWidth="1.1" />
      <path d="M23 78 L41 78 L35 88 L29 88 Z" fill="#5A2E72" stroke="#C8A055" strokeWidth="1.1" />
      <polygon points="32,92 36,100 32,108 28,100" fill="#8C53B5" stroke="#F3DC9B" strokeWidth="0.8" />
    </svg>
  );
}

/**
 * Delicate Fluttering Lavender-Gold Château Butterfly Ornament.
 */
export function ChateauButterflySvg({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 60 46"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <path
        d="M30 22 C24 8 10 4 6 14 C3 22 14 28 28 25 C16 29 10 38 18 41 C24 43 29 35 30 27 Z"
        fill="#B693D4"
        fillOpacity="0.68"
        stroke="#6B4284"
        strokeWidth="1.1"
      />
      <path
        d="M30 22 C36 8 50 4 54 14 C57 22 46 28 32 25 C44 29 50 38 42 41 C36 43 31 35 30 27 Z"
        fill="#CEB3E5"
        fillOpacity="0.62"
        stroke="#6B4284"
        strokeWidth="1.1"
      />
      <line x1="30" y1="12" x2="30" y2="34" stroke="#5A2E72" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="17" cy="16" r="2.2" fill="#F3DC9B" />
      <circle cx="43" cy="16" r="2.2" fill="#F3DC9B" />
    </svg>
  );
}

/**
 * Wisteria Blossom Branch & Ribbon Divider for Kisah Kami story cards.
 */
export function WisteriaBranchDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 32 Q94 18 140 28 Q186 38 266 22" stroke="#7A8A62" strokeWidth="1.6" strokeLinecap="round" />
      {[46, 86, 140, 194, 234].map((x, idx) => (
        <g key={x}>
          <ellipse cx={x} cy={idx === 2 ? 28 : 26} rx="7" ry="4.5" fill={idx % 2 === 0 ? "#B390CE" : "#8F5FB3"} stroke="#FBF7EE" strokeWidth="0.8" />
          <circle cx={x} cy={idx === 2 ? 28 : 26} r="1.8" fill="#F3DC9B" />
        </g>
      ))}
      <path d="M128 28 L140 16 L152 28 L140 40 Z" fill="none" stroke="#B89352" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * Ornate Antique Gold French Fleur-de-Lis & Amethyst Crown Arch
 * crowning Countdown, Event Cards, and Royal Guestbook RSVP.
 */
export function FrenchCrestArchSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 280 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-fc`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5DE9B" />
          <stop offset="50%" stopColor="#C8A055" />
          <stop offset="100%" stopColor="#7C591E" />
        </linearGradient>
      </defs>
      <path
        d="M16 48 C72 48 100 32 140 24 C180 32 208 48 264 48"
        stroke={`url(#${uid}-fc)`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M52 46 C94 42 114 32 140 14 C166 32 186 42 228 46"
        fill="rgba(158, 124, 184, 0.16)"
        stroke={`url(#${uid}-fc)`}
        strokeWidth="1.4"
      />
      {/* Central Fleur-de-lis & amethyst gem */}
      <path d="M140 4 C145 14 146 21 143 30 L137 30 C134 21 135 14 140 4 Z" fill={`url(#${uid}-fc)`} />
      <path
        d="M136 28 C126 20 116 24 119 32 C121 37 129 36 135 32 M144 28 C154 20 164 24 161 32 C159 37 151 36 145 32"
        fill="none"
        stroke={`url(#${uid}-fc)`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <polygon points="140,18 145,25 140,32 135,25" fill="#7D41A4" stroke="#FFF4CE" strokeWidth="1" />
      <circle cx="76" cy="41" r="2.5" fill="#B89352" />
      <circle cx="204" cy="41" r="2.5" fill="#B89352" />
    </svg>
  );
}

/**
 * Continuous Vertical Lavender Silk & Fleur-de-Lis Border Rail for Kisah Kami.
 */
export function LavenderSilkRailSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 240"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="0" width="24" height="240" fill="#F1E8F7" stroke="#B89352" strokeWidth="1.2" />
      <line x1="6" y1="0" x2="6" y2="240" stroke="#5A2E72" strokeWidth="0.9" opacity="0.45" />
      <line x1="22" y1="0" x2="22" y2="240" stroke="#5A2E72" strokeWidth="0.9" opacity="0.45" />
      {[20, 60, 100, 140, 180, 220].map((y) => (
        <g key={y}>
          <path d={`M14 ${y - 9} L19 ${y} L14 ${y + 9} L9 ${y} Z`} fill="#6E3B8C" fillOpacity="0.82" stroke="#D8BE88" strokeWidth="0.9" />
          <circle cx="14" cy={y} r="2" fill="#FFF4CE" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Subtle French Wrought-Iron Scroll Filigree Flanking the Gallery Section.
 */
export function IronScrollEdgeSvg({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 46 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <path
        d="M14 14 L14 266 M14 44 C34 40 36 68 18 76 M14 114 C36 106 38 142 18 152 M14 190 C36 184 36 218 18 228"
        stroke="#5A2E72"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="28" cy="58" r="3" fill="#B89352" />
      <circle cx="28" cy="132" r="3" fill="#B89352" />
      <circle cx="28" cy="206" r="3" fill="#B89352" />
    </svg>
  );
}

/**
 * Sculpted Blackened Wrought-Iron & Antique Gold Side Gate Pilaster for Royal Amethyst Stage.
 */
export function ChateauIronPillar({ side }: { side: "left" | "right" }) {
  return (
    <div className={`ra-stage-pillar is-${side}`} aria-hidden="true">
      <div className="ra-pillar-cap" />
      <div className="ra-pillar-shaft" />
      <div className="ra-pillar-base" />
    </div>
  );
}
