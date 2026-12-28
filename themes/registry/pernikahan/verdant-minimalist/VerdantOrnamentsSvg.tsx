"use client";

import React, { useId } from "react";

/**
 * Minimalist Brushed-Brass & Clear-Glass Conservatory Pendant Lantern
 * with warm sunlit glow for the Verdant Minimalist Glasshouse stage.
 */
export function ConservatoryGlassLampSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 150 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-br`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F2DFB4" />
          <stop offset="50%" stopColor="#B89B67" />
          <stop offset="100%" stopColor="#7C6338" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="56%" r="50%">
          <stop offset="0%" stopColor="#FFFDF2" stopOpacity="0.96" />
          <stop offset="40%" stopColor="#E4EFE8" stopOpacity="0.52" />
          <stop offset="72%" stopColor="#D7C093" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#D7C093" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="75" cy="68" r="42" fill={`url(#${uid}-glow)`} className="vm-lamp-halo" />

      {/* Minimalist brass downrod */}
      <line x1="75" y1="0" x2="75" y2="32" stroke={`url(#${uid}-br)`} strokeWidth="2" />
      <circle cx="75" cy="34" r="4" fill={`url(#${uid}-br)`} />

      {/* Geometric glasshouse lantern cage */}
      <path d="M56 44 L75 34 L94 44 Z" fill="#1E3E36" stroke={`url(#${uid}-br)`} strokeWidth="1.5" />
      <rect
        x="56"
        y="44"
        width="38"
        height="46"
        rx="3"
        fill="rgba(255, 253, 245, 0.56)"
        stroke={`url(#${uid}-br)`}
        strokeWidth="1.8"
      />
      <line x1="75" y1="44" x2="75" y2="90" stroke={`url(#${uid}-br)`} strokeWidth="1" opacity="0.65" />
      <path d="M56 90 L75 99 L94 90 Z" fill="#1E3E36" stroke={`url(#${uid}-br)`} strokeWidth="1.3" />

      {/* Warm inner pillar candle flame */}
      <rect x="71" y="66" width="8" height="22" rx="1.5" fill="#FAF7F0" stroke="#D7C093" strokeWidth="0.9" />
      <path
        d="M75 54 C79 60 80 64 75 67 C70 64 71 60 75 54 Z"
        fill="#FFF9DA"
        stroke="#E6B24F"
        strokeWidth="1"
        className="vm-lamp-flame"
      />
    </svg>
  );
}

/**
 * Cascading Silver Eucalyptus & Maidenhair Fern Vines framing the left & right emerald steel mullions.
 */
export function EucalyptusSideCascadeSvg({ className }: { className?: string }) {
  const nodes = Array.from({ length: 15 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 64 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="12" r="7" fill="#B89B67" stroke="#152E28" strokeWidth="1.4" />
      <circle cx="32" cy="12" r="3" fill="#FAF7F0" />
      <path d="M24 18 Q18 128 24 268 M34 20 Q38 152 32 314" stroke="#4E7363" strokeWidth="1.4" />
      {nodes.map((i) => {
        const y = 26 + i * 18.5;
        const scale = Math.max(0.5, 1 - i * 0.036);
        return (
          <g key={i} opacity={Math.max(0.7, 1 - i * 0.018)}>
            <ellipse
              cx="18"
              cy={y}
              rx={7.2 * scale}
              ry={5.6 * scale}
              transform={`rotate(-24 18 ${y})`}
              fill={i % 2 === 0 ? "#7E9E8B" : "#5F8371"}
              stroke="#FAF7F0"
              strokeWidth="0.65"
            />
            <ellipse
              cx="42"
              cy={y + 7}
              rx={6.8 * scale}
              ry={5.2 * scale}
              transform={`rotate(26 42 ${y + 7})`}
              fill={i % 2 === 0 ? "#6A8F7C" : "#96B3A1"}
              stroke="#FAF7F0"
              strokeWidth="0.65"
            />
            {i % 3 === 1 ? <circle cx="30" cy={y + 4} r="2.2" fill="#FFFDF7" stroke="#B89B67" strokeWidth="0.6" /> : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Clean Architectural Botanical Valance (Eucalyptus Sprigs & Brass Hairlines) under the Glasshouse Arch.
 */
export function BotanicalValanceSvg({ className }: { className?: string }) {
  const nodes = Array.from({ length: 15 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 380 48"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="0" y1="3" x2="380" y2="3" stroke="#B89B67" strokeWidth="1.5" opacity="0.85" />
      <path d="M12 4 Q190 28 368 4" stroke="#6E917E" strokeWidth="1.3" opacity="0.72" />
      {nodes.map((i) => {
        const x = 18 + i * 24.5;
        const arc = Math.sin((i / 14) * Math.PI) * 16;
        const y = 8 + arc;
        return (
          <g key={i}>
            <ellipse cx={x - 5} cy={y} rx="5.2" ry="3.4" transform={`rotate(-18 ${x - 5} ${y})`} fill="#88A695" stroke="#FAF7F0" strokeWidth="0.5" />
            <ellipse cx={x + 5} cy={y + 2} rx="4.8" ry="3.2" transform={`rotate(18 ${x + 5} ${y + 2})`} fill="#5B8070" stroke="#FAF7F0" strokeWidth="0.5" />
            {i % 2 === 0 ? <circle cx={x} cy={y + 1} r="2.1" fill="#FFFDF7" stroke="#B89B67" strokeWidth="0.55" /> : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Overhead Minimalist Eucalyptus & Olive Garland for Section 1 & Section 2.
 */
export function TopEucalyptusGarlandSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 8 Q110 40 210 14 Q310 40 410 8" stroke="#5A7F6E" strokeWidth="1.5" strokeLinecap="round" opacity="0.78" />
      <path d="M10 12 Q110 44 210 18 Q310 44 410 12" stroke="#B89B67" strokeWidth="0.95" strokeDasharray="3 4" opacity="0.68" />
      {[34, 68, 102, 138, 174, 210, 246, 282, 318, 352, 386].map((x, idx) => {
        const t = idx <= 5 ? idx / 5 : (10 - idx) / 5;
        const y = idx === 5 ? 17 : 13 + Math.sin(t * Math.PI) * 22;
        return (
          <g key={x}>
            <ellipse cx={x - 5} cy={y} rx="5.5" ry="3.2" transform={`rotate(-16 ${x - 5} ${y})`} fill="#86A391" stroke="#FAF7F0" strokeWidth="0.6" />
            <ellipse cx={x + 5} cy={y + 2} rx="5.2" ry="3" transform={`rotate(16 ${x + 5} ${y + 2})`} fill="#4E7565" stroke="#FAF7F0" strokeWidth="0.6" />
            {idx % 2 === 0 ? <circle cx={x} cy={y + 1} r="2.2" fill="#FFFDF7" stroke="#B89B67" strokeWidth="0.65" /> : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Sculpted Emerald-Sage Wax Seal embossed with Brushed-Brass Olive Wreath.
 */
export function VerdantOliveSealSvg({ className }: { className?: string }) {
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
          <stop offset="0%" stopColor="#F5E4BC" />
          <stop offset="50%" stopColor="#B89B67" />
          <stop offset="100%" stopColor="#7C6236" />
        </linearGradient>
        <radialGradient id={`${uid}-w`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#3B6C5E" />
          <stop offset="56%" stopColor="#1E3E36" />
          <stop offset="100%" stopColor="#112420" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill={`url(#${uid}-w)`} stroke={`url(#${uid}-g)`} strokeWidth="2.6" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="#E8D4A4" strokeOpacity="0.58" strokeWidth="1" strokeDasharray="3 3" />
      {/* Olive wreath branches */}
      <path d="M58 88 C32 76 28 46 44 26 M62 88 C88 76 92 46 76 26" stroke={`url(#${uid}-g)`} strokeWidth="2.2" strokeLinecap="round" />
      {[
        [37, 68, -32],
        [33, 52, -16],
        [38, 36, 12],
        [83, 68, 32],
        [87, 52, 16],
        [82, 36, -12],
      ].map(([cx, cy, rot], idx) => (
        <ellipse
          key={idx}
          cx={cx}
          cy={cy}
          rx="7.5"
          ry="3.6"
          transform={`rotate(${rot} ${cx} ${cy})`}
          fill={`url(#${uid}-g)`}
        />
      ))}
      <polygon points="60,46 67,58 60,70 53,58" fill="none" stroke="#F5E4BC" strokeWidth="1.5" />
      <circle cx="60" cy="58" r="3" fill="#F5E4BC" />
    </svg>
  );
}

/**
 * Minimalist Brass Conservatory Wall Sconce flanking the Couple Portraits.
 */
export function ConservatorySconceSvg({ className }: { className?: string }) {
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
          <stop offset="0%" stopColor="#FFFDF2" />
          <stop offset="52%" stopColor="#DCEAE3" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#B89B67" stopOpacity="0" />
        </radialGradient>
      </defs>
      <line x1="32" y1="0" x2="32" y2="26" stroke="#8F7345" strokeWidth="1.5" />
      <circle cx="32" cy="58" r="24" fill={`url(#${uid}-s)`} />
      <path d="M22 36 L32 27 L42 36 Z" fill="#1E3E36" stroke="#B89B67" strokeWidth="1.2" />
      <rect x="22" y="36" width="20" height="40" rx="2" fill="rgba(255, 253, 245, 0.78)" stroke="#9C7E4D" strokeWidth="1.6" />
      <path d="M22 76 L32 85 L42 76 Z" fill="#1E3E36" stroke="#B89B67" strokeWidth="1.1" />
      <line x1="32" y1="85" x2="32" y2="100" stroke="#B89B67" strokeWidth="1.2" />
      <circle cx="32" cy="102" r="2.6" fill="#B89B67" />
    </svg>
  );
}

/**
 * Delicate Botanical Dragonfly / Olive Leaf Motifs flanking Kisah Kami & Countdown.
 */
export function BotanicalOliveSprigSvg({
  className,
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 60 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <path d="M6 34 Q24 22 52 14" stroke="#567067" strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx="22" cy="20" rx="7" ry="3.2" transform="rotate(-32 22 20)" fill="#86A391" />
      <ellipse cx="34" cy="16" rx="6.8" ry="3" transform="rotate(-24 34 16)" fill="#4E8074" />
      <ellipse cx="28" cy="30" rx="6.5" ry="3" transform="rotate(14 28 30)" fill="#86A391" />
      <ellipse cx="44" cy="22" rx="6" ry="2.8" transform="rotate(16 44 22)" fill="#6E9281" />
      <circle cx="48" cy="13" r="2.2" fill="#B89B67" />
    </svg>
  );
}

/**
 * Clean Architectural Botanical Branch Divider for Kisah Kami Story Cards.
 */
export function OliveBranchDividerSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 28 Q94 18 140 24 Q186 30 264 20" stroke="#567067" strokeWidth="1.4" strokeLinecap="round" />
      {[52, 92, 140, 188, 228].map((x, idx) => (
        <g key={x}>
          <ellipse cx={x} cy={24} rx="7.2" ry="3.6" transform={`rotate(${idx % 2 === 0 ? -18 : 18} ${x} 24)`} fill={idx % 2 === 0 ? "#86A391" : "#4E8074"} />
          {idx === 2 ? <circle cx={x} cy={24} r="2.4" fill="#B89B67" /> : null}
        </g>
      ))}
    </svg>
  );
}

/**
 * Architectural Emerald-Steel & Champagne Brass Radial Glasshouse Crown Arch
 * crowning Countdown, Event Cards, and Conservatory Guestbook RSVP.
 */
export function GlasshouseArchCrestSvg({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 280 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-g`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EBD6A7" />
          <stop offset="50%" stopColor="#B89B67" />
          <stop offset="100%" stopColor="#7C6236" />
        </linearGradient>
      </defs>
      <path d="M18 46 C76 46 102 26 140 16 C178 26 204 46 262 46" stroke={`url(#${uid}-g)`} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M62 46 C96 42 114 28 140 10 C166 28 184 42 218 46" fill="rgba(134, 163, 145, 0.14)" stroke="#2F5B50" strokeWidth="1.2" />
      <line x1="140" y1="10" x2="140" y2="46" stroke={`url(#${uid}-g)`} strokeWidth="1.2" />
      <line x1="112" y1="24" x2="100" y2="46" stroke={`url(#${uid}-g)`} strokeWidth="0.9" opacity="0.7" />
      <line x1="168" y1="24" x2="180" y2="46" stroke={`url(#${uid}-g)`} strokeWidth="0.9" opacity="0.7" />
      <circle cx="140" cy="24" r="4" fill="#1E3E36" stroke="#EBD6A7" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Continuous Vertical Architectural Brass & Sage Botanical Rail for Kisah Kami.
 */
export function BotanicalDraftRailSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 240"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="0" width="24" height="240" fill="#EBF2EE" stroke="#B89B67" strokeWidth="1.2" />
      <line x1="6" y1="0" x2="6" y2="240" stroke="#1E3E36" strokeWidth="0.85" opacity="0.45" />
      <line x1="22" y1="0" x2="22" y2="240" stroke="#1E3E36" strokeWidth="0.85" opacity="0.45" />
      {[20, 60, 100, 140, 180, 220].map((y) => (
        <g key={y}>
          <path d={`M14 ${y - 9} L19 ${y} L14 ${y + 9} L9 ${y} Z`} fill="#2F5B50" fillOpacity="0.84" stroke="#D7C093" strokeWidth="0.85" />
          <circle cx="14" cy={y} r="1.9" fill="#FAF7F0" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Clean Architectural Emerald Mullion Line Filigree Flanking the Gallery Section.
 */
export function ConservatoryMullionEdgeSvg({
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
      <path d="M14 14 L14 266 M22 24 L22 256" stroke="#1E3E36" strokeWidth="1.4" />
      <path d="M14 68 L34 68 M14 140 L34 140 M14 212 L34 212" stroke="#B89B67" strokeWidth="1.2" />
      <circle cx="34" cy="68" r="2.6" fill="#4E8074" />
      <circle cx="34" cy="140" r="2.6" fill="#4E8074" />
      <circle cx="34" cy="212" r="2.6" fill="#4E8074" />
    </svg>
  );
}

/**
 * Architectural Matte Emerald-Steel & Champagne Brass Conservatory Side Pillar.
 */
export function ConservatorySteelPillar({ side }: { side: "left" | "right" }) {
  return (
    <div className={`vm-stage-pillar is-${side}`} aria-hidden="true">
      <div className="vm-pillar-cap" />
      <div className="vm-pillar-shaft" />
      <div className="vm-pillar-base" />
    </div>
  );
}
