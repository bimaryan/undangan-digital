"use client";

import React, { useId } from "react";

/**
 * Traditional Javanese Hanging Brass Bird Oil Lamp (Lampu Blencong)
 * with glowing animated flame wick for the Wayang Kulit Kelir stage.
 */
export function BlencongLampSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 180 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-brass`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5DC93" />
          <stop offset="38%" stopColor="#C89B45" />
          <stop offset="72%" stopColor="#8A5E22" />
          <stop offset="100%" stopColor="#4F3010" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFCE8" stopOpacity="1" />
          <stop offset="32%" stopColor="#FFD977" stopOpacity="0.82" />
          <stop offset="68%" stopColor="#E59735" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E59735" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Hanging chains */}
      <path d="M76 0 L76 34 M96 0 L96 34" stroke="#8F672D" strokeWidth="1.8" strokeDasharray="3 2" />
      <circle cx="86" cy="36" r="4.5" fill={`url(#${uid}-brass)`} stroke="#4C2E11" strokeWidth="1" />

      {/* Warm radiant blencong oil flame halo */}
      <circle cx="136" cy="70" r="36" fill={`url(#${uid}-glow)`} className="wk-blencong-halo" />

      {/* Ornate carved Garuda / Jatayu bird body of the Blencong */}
      <path
        d="M52 54 C36 44 26 52 28 65 C30 78 46 86 64 88 L112 88 C126 88 136 80 139 74 L126 73 C122 65 113 58 102 58 C95 58 90 61 86 65 C82 54 72 48 60 51 C56 52 54 53 52 54 Z"
        fill={`url(#${uid}-brass)`}
        stroke="#4B2C0E"
        strokeWidth="1.5"
      />
      {/* Sweeping Javanese curled tail feathers (left) */}
      <path
        d="M52 58 C34 40 16 44 16 62 C16 78 32 88 48 86 M36 52 C26 54 24 64 32 70 M44 64 C35 66 36 76 46 78"
        stroke={`url(#${uid}-brass)`}
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Upraised winged crest & crown */}
      <path
        d="M72 56 C70 42 79 34 89 38 C96 41 97 50 92 58"
        fill={`url(#${uid}-brass)`}
        stroke="#4B2C0E"
        strokeWidth="1.3"
      />
      <path
        d="M64 60 C55 44 66 30 79 34"
        stroke="#F5DC93"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Hanging decorative brass bells / pendants underneath */}
      <path d="M62 88 L62 98 M76 89 L76 101 M90 89 L90 101 M104 88 L104 98" stroke="#8C6226" strokeWidth="1.4" />
      <circle cx="62" cy="100" r="3" fill={`url(#${uid}-brass)`} />
      <circle cx="76" cy="103" r="3.4" fill={`url(#${uid}-brass)`} />
      <circle cx="90" cy="103" r="3.4" fill={`url(#${uid}-brass)`} />
      <circle cx="104" cy="100" r="3" fill={`url(#${uid}-brass)`} />

      {/* Flickering oil wick flame */}
      <path
        d="M136 56 C141 64 143 70 136 76 C129 70 131 64 136 56 Z"
        fill="#FFF9DA"
        stroke="#F6BA4C"
        strokeWidth="1.2"
        className="wk-blencong-flame"
      />
    </svg>
  );
}

/**
 * Cascading white Roncean Melati (Javanese jasmine garland) hanging along the Gebyok pillars.
 */
export function RonceanMelatiSideSvg({ className }: { className?: string }) {
  const beads = Array.from({ length: 22 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 56 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top golden rosette clasp */}
      <circle cx="28" cy="12" r="9" fill="#D4A857" stroke="#5A2A1E" strokeWidth="1.5" />
      <circle cx="28" cy="12" r="4.5" fill="#FFF4CE" />

      {/* Three braided hanging jasmine strands */}
      <path d="M16 18 Q12 140 16 296 M28 20 Q28 165 28 334 M40 18 Q44 140 40 296" stroke="#D5CEBA" strokeWidth="1.4" />

      {beads.map((i) => {
        const y = 24 + i * 13.5;
        const sideVisible = i < 19;
        return (
          <g key={i}>
            {sideVisible ? (
              <>
                <ellipse cx="14.5" cy={y} rx="5.2" ry="6.2" fill="#FFFDF7" stroke="#E0D3B8" strokeWidth="0.7" />
                <ellipse cx="41.5" cy={y} rx="5.2" ry="6.2" fill="#FFFDF7" stroke="#E0D3B8" strokeWidth="0.7" />
              </>
            ) : null}
            <ellipse cx="28" cy={y + 4} rx="5.8" ry="6.8" fill="#FFFFFF" stroke="#DFD1B4" strokeWidth="0.8" />
            <circle cx="28" cy={y - 1.5} r="1.4" fill="#6F8052" opacity="0.75" />
          </g>
        );
      })}

      {/* Hanging jasmine tassel drop */}
      <path d="M28 332 L34 348 L28 357 L22 348 Z" fill="#FFFDF7" stroke="#D4A857" strokeWidth="1" />
    </svg>
  );
}

/**
 * Horizontal top valance fringe of hanging white Melati strands below the carved Gebyok lintel.
 */
export function RonceanMelatiValanceSvg({ className }: { className?: string }) {
  const strands = Array.from({ length: 19 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 380 56"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="380" height="5" fill="#D4A857" opacity="0.72" />
      {strands.map((i) => {
        const x = 10 + i * 20;
        const dip = Math.sin((i / 18) * Math.PI) * 14;
        const len = 28 + dip;
        return (
          <g key={i}>
            <line x1={x} y1="4" x2={x} y2={len} stroke="#DDD1B8" strokeWidth="1.2" />
            <ellipse cx={x} cy={len * 0.36} rx="3.4" ry="4.4" fill="#FFFDF7" stroke="#E4D8C1" strokeWidth="0.6" />
            <ellipse cx={x} cy={len * 0.66} rx="3.5" ry="4.5" fill="#FFFFFF" stroke="#E4D8C1" strokeWidth="0.6" />
            <ellipse cx={x} cy={len} rx="3.2" ry="4.8" fill="#FFF9EB" stroke="#D4A857" strokeWidth="0.65" />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Graceful overhead Melati festoon garland for Section 1 (Salam Pembuka).
 */
export function TopMelatiArchSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 6 Q105 42 210 14 Q315 42 412 6"
        stroke="#7E8E62"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M8 10 Q105 48 210 18 Q315 48 412 10"
        stroke="#D4A857"
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0.65"
      />
      {[28, 56, 86, 118, 150, 182, 210, 238, 270, 302, 334, 364, 392].map((x, idx) => {
        const t = idx <= 6 ? idx / 6 : (12 - idx) / 6;
        const y = idx === 6 ? 18 : 14 + Math.sin(t * Math.PI) * 24;
        return (
          <g key={x}>
            <ellipse cx={x} cy={y} rx="5.5" ry="3.8" fill="#FFFDF7" stroke="#D9CBB0" strokeWidth="0.8" />
            <circle cx={x} cy={y} r="1.4" fill="#D4A857" />
            {idx % 3 === 0 ? (
              <>
                <line x1={x} y1={y + 4} x2={x} y2={y + 18} stroke="#C9B99B" strokeWidth="0.9" />
                <ellipse cx={x} cy={y + 19} rx="2.8" ry="4.4" fill="#FFFDF7" stroke="#D4A857" strokeWidth="0.6" />
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Hanging Antique Brass Keraton Lantern flanking the Bride & Groom section.
 */
export function KeratonLanternSvg({ className }: { className?: string }) {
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
        <radialGradient id={`${uid}-l`} cx="50%" cy="54%" r="50%">
          <stop offset="0%" stopColor="#FFF7D4" />
          <stop offset="55%" stopColor="#E8B95B" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#D4A857" stopOpacity="0" />
        </radialGradient>
      </defs>
      <line x1="32" y1="0" x2="32" y2="26" stroke="#8C6226" strokeWidth="1.6" />
      <circle cx="32" cy="60" r="26" fill={`url(#${uid}-l)`} />
      <path d="M22 34 Q32 24 42 34 Z" fill="#7D4F1E" stroke="#D4A857" strokeWidth="1.2" />
      <path
        d="M19 36 L45 36 L41 78 L23 78 Z"
        fill="rgba(255, 242, 198, 0.78)"
        stroke="#8A5E22"
        strokeWidth="2"
      />
      <line x1="32" y1="36" x2="32" y2="78" stroke="#9B6E2A" strokeWidth="1.2" />
      <path d="M21 78 L43 78 L36 88 L28 88 Z" fill="#7D4F1E" stroke="#D4A857" strokeWidth="1.1" />
      <line x1="32" y1="88" x2="32" y2="104" stroke="#A67A34" strokeWidth="1.4" />
      <circle cx="32" cy="106" r="3" fill="#D4A857" />
    </svg>
  );
}

/**
 * Graceful flying Javanese Perkutut Dove ornament.
 */
export function PerkututDoveSvg({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <path
        d="M52 17 C47 16 44 19 41 21 C34 12 24 6 12 4 C16 12 20 18 26 22 C18 21 10 22 4 27 C13 29 21 29 28 27 C31 32 37 35 44 34 C46 28 49 23 56 20 C54 18 53 17 52 17 Z"
        fill="#A4876E"
        fillOpacity="0.62"
        stroke="#6B4A3E"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M25 22 C29 18 35 16 41 18"
        stroke="#F6EFE1"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="49" cy="19.5" r="1.1" fill="#3A1519" />
    </svg>
  );
}

/**
 * Perched Javanese Dove on a blossoming sogan branch (used in Kisah Kami cards).
 */
export function BranchDoveDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 42 Q88 30 156 36 Q216 40 268 24"
        stroke="#7D5A44"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="M58 35 Q46 24 38 26 M192 35 Q204 22 216 24 M232 30 Q242 18 254 20" stroke="#7D5A44" strokeWidth="1.2" strokeLinecap="round" />
      {[42, 74, 188, 214, 246].map((x, idx) => (
        <g key={x}>
          <circle cx={x} cy={idx % 2 === 0 ? 25 : 30} r="4.2" fill="#FFFDF7" stroke="#D4A857" strokeWidth="0.9" />
          <circle cx={x} cy={idx % 2 === 0 ? 25 : 30} r="1.4" fill="#6D2229" />
        </g>
      ))}
      {/* Perched dove */}
      <path
        d="M122 33 C118 23 126 14 137 14 C144 14 149 18 152 24 C158 24 164 26 168 30 C160 32 152 34 142 35 C134 36 126 36 122 33 Z"
        fill="#B59980"
        stroke="#6B4A3E"
        strokeWidth="1.1"
      />
      <path d="M124 32 L111 38 L120 35" stroke="#6B4A3E" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="144" cy="19.5" r="1.2" fill="#2E1614" />
    </svg>
  );
}

/**
 * Ornate Antique Prada Gold Javanese Siger / Kala-Makara Crown Crest
 * crowning Countdown, Akad/Resepsi cards, and Buku Tamu Keraton.
 */
export function SigerCrownCrestSvg({ className }: { className?: string }) {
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
        <linearGradient id={`${uid}-sg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5DC93" />
          <stop offset="50%" stopColor="#C8983E" />
          <stop offset="100%" stopColor="#85581C" />
        </linearGradient>
      </defs>
      {/* Sweeping base arch */}
      <path
        d="M14 48 C68 48 96 34 140 26 C184 34 212 48 266 48"
        stroke={`url(#${uid}-sg)`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M42 46 C86 44 110 34 140 12 C170 34 194 44 238 46"
        fill={`url(#${uid}-sg)`}
        fillOpacity="0.22"
        stroke={`url(#${uid}-sg)`}
        strokeWidth="1.5"
      />
      {/* Central Mustaka / Gunungan crown finial */}
      <path
        d="M140 3 L149 20 L162 28 L149 34 L140 42 L131 34 L118 28 L131 20 Z"
        fill={`url(#${uid}-sg)`}
        stroke="#5A181F"
        strokeWidth="1"
      />
      <circle cx="140" cy="24" r="3.4" fill="#5A181F" stroke="#FFF4CE" strokeWidth="1.1" />
      {/* Symmetric floral scrolls */}
      <path
        d="M116 32 C102 25 88 28 84 37 M164 32 C178 25 192 28 196 37"
        stroke={`url(#${uid}-sg)`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="72" cy="42" r="2.6" fill="#D4A857" />
      <circle cx="208" cy="42" r="2.6" fill="#D4A857" />
    </svg>
  );
}

/**
 * Subtle wavy Javanese Keris Luk 7 blade flanking the Gallery section.
 */
export function KerisBladeEdgeSvg({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 46 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-kr`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7C5E4E" />
          <stop offset="50%" stopColor="#C9AE82" />
          <stop offset="100%" stopColor="#4C332B" />
        </linearGradient>
      </defs>
      {/* Hilt & Mendak */}
      <path d="M16 14 C16 6 28 4 30 14 L27 32 L19 32 Z" fill="#5A181F" stroke="#D4A857" strokeWidth="1.2" />
      <rect x="14" y="32" width="18" height="6" rx="2" fill="#D4A857" />
      {/* Wavy Pamor Luk 7 Keris Blade */}
      <path
        d="M18 38 C28 58 14 78 26 98 C34 118 14 138 26 158 C34 178 16 198 25 220 C29 238 23 258 23 274 C19 256 17 238 19 220 C11 198 26 178 18 158 C9 138 26 118 18 98 C9 78 22 58 14 38 Z"
        fill={`url(#${uid}-kr)`}
        stroke="#3A1519"
        strokeWidth="1"
      />
    </svg>
  );
}

/**
 * Continuous Left-Edge Javanese Batik & Wayang Decorative Rail for Kisah Kami.
 */
export function BatikSoganRailSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 240"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="0" width="24" height="240" fill="#EFE4CE" stroke="#C8A055" strokeWidth="1.2" />
      <line x1="6" y1="0" x2="6" y2="240" stroke="#6D2229" strokeWidth="0.9" opacity="0.55" />
      <line x1="22" y1="0" x2="22" y2="240" stroke="#6D2229" strokeWidth="0.9" opacity="0.55" />
      {[20, 60, 100, 140, 180, 220].map((y) => (
        <g key={y}>
          <path d={`M14 ${y - 10} L19 ${y} L14 ${y + 10} L9 ${y} Z`} fill="#6D2229" fillOpacity="0.82" stroke="#D4A857" strokeWidth="0.9" />
          <circle cx="14" cy={y} r="2.2" fill="#F5DE9B" />
          <circle cx="14" cy={y - 20} r="1.4" fill="#C8983E" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Carved Dark Sogan Teakwood Side Pillar for the Wayang Kulit Stage.
 */
export function GebyokCarvedPillar({ side }: { side: "left" | "right" }) {
  return (
    <div className={`wk-stage-pillar is-${side}`} aria-hidden="true">
      <div className="wk-pillar-cap" />
      <div className="wk-pillar-shaft" />
      <div className="wk-pillar-base" />
    </div>
  );
}
