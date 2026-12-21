"use client";

import React from "react";
import type { OrnamentVariant } from "./customThemeTypes";

export function OrnamentSvg({
  variant = "floral-corner",
  color = "#a44b5c",
}: {
  variant?: OrnamentVariant;
  color?: string;
}) {
  switch (variant) {
    case "velvet-heart-seal":
      return (
        <svg viewBox="0 0 96 96" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <defs>
            <radialGradient id="vhsGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor="#3B050B" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="48" r="44" fill="url(#vhsGrad)" stroke="#F7EFE3" strokeWidth="1.6" strokeOpacity="0.72" />
          <circle cx="48" cy="48" r="38" fill="none" stroke="#F7EFE3" strokeWidth="0.9" strokeOpacity="0.32" />
          <path
            d="M48 69 C28 55 24 35 36 30 C42 27.5 46.5 32.5 48 36.5 C49.5 32.5 54 27.5 60 30 C72 35 68 55 48 69 Z"
            fill="#F7EFE3"
            opacity="0.94"
          />
          <path
            d="M48 61 C35 51 32 39 40 35.5 C44 34 46.8 37.2 48 40 C49.2 37.2 52 34 56 35.5 C64 39 61 51 48 61 Z"
            fill={color}
          />
        </svg>
      );

    case "royal-monogram":
      return (
        <svg viewBox="0 0 120 120" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <circle cx="60" cy="60" r="48" fill="rgba(252,248,240,0.86)" stroke={color} strokeWidth="1.5" strokeOpacity="0.7" />
          <circle cx="60" cy="60" r="42" fill="none" stroke={color} strokeWidth="0.9" strokeDasharray="3 3" strokeOpacity="0.55" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 60 60)`}>
              <ellipse cx="60" cy="11" rx="5.5" ry="2.2" fill={color} opacity="0.65" />
            </g>
          ))}
          <text
            x="60"
            y="67"
            textAnchor="middle"
            fontFamily='"Pinyon Script", Georgia, serif'
            fontSize="28"
            fill="#4E2A61"
          >
            R &amp; N
          </text>
        </svg>
      );

    case "heart-locket":
      return (
        <svg viewBox="0 0 240 84" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path
            d="M 8 2 Q 52 28 98 22 M 136 2 Q 130 20 134 26 M 142 2 Q 174 28 232 12"
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeDasharray="2 3.5"
            strokeLinecap="round"
            opacity="0.88"
          />
          <g transform="translate(96, 46) rotate(-8)">
            <path
              d="M0 22 C-25 6 -26 -16 -11 -17 C-3 -17 0 -9 0 -6 C0 -9 3 -17 11 -17 C26 -16 25 6 0 22 Z"
              fill={color}
              stroke="#F7EDE0"
              strokeWidth="1.4"
            />
            <circle cx="0" cy="-1" r="9.5" fill="#F6EBDC" stroke={color} strokeWidth="0.9" opacity="0.95" />
            <circle cx="0" cy="-3.2" r="3" fill={color} opacity="0.55" />
            <path d="M-5.5 6 C-4.2 1.5 4.2 1.5 5.5 6" fill={color} opacity="0.55" />
          </g>
          <g transform="translate(138, 49) rotate(9)">
            <path
              d="M0 22 C-25 6 -26 -16 -11 -17 C-3 -17 0 -9 0 -6 C0 -9 3 -17 11 -17 C26 -16 25 6 0 22 Z"
              fill={color}
              stroke="#F7EDE0"
              strokeWidth="1.4"
            />
            <circle cx="0" cy="-1" r="9.5" fill="#F6EBDC" stroke={color} strokeWidth="0.9" opacity="0.95" />
            <circle cx="0" cy="-3.2" r="3" fill={color} opacity="0.55" />
            <path d="M-5.5 6 C-4.2 1.5 4.2 1.5 5.5 6" fill={color} opacity="0.55" />
          </g>
        </svg>
      );

    case "floral-divider":
      return (
        <svg viewBox="0 0 200 36" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <line x1="8" y1="18" x2="74" y2="18" stroke={color} strokeWidth="1.2" opacity="0.6" />
          <line x1="126" y1="18" x2="192" y2="18" stroke={color} strokeWidth="1.2" opacity="0.6" />
          <path
            d="M100 6 C105 14 114 14 118 18 C114 22 105 22 100 30 C95 22 86 22 82 18 C86 14 95 14 100 6 Z"
            fill="none"
            stroke={color}
            strokeWidth="1.5"
          />
          <circle cx="100" cy="18" r="3" fill={color} />
          <circle cx="78" cy="18" r="1.8" fill={color} opacity="0.7" />
          <circle cx="122" cy="18" r="1.8" fill={color} opacity="0.7" />
        </svg>
      );

    case "gold-frame":
      return (
        <svg viewBox="0 0 120 120" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path d="M10 92 L10 22 C10 14 14 10 22 10 L92 10" fill="none" stroke={color} strokeWidth="2" />
          <path d="M18 82 L18 26 C18 20 20 18 26 18 L82 18" fill="none" stroke={color} strokeWidth="1" opacity="0.75" />
          <polygon points="26,26 34,22 30,30 22,34" fill={color} opacity="0.85" />
          <circle cx="10" cy="100" r="2.5" fill={color} />
          <circle cx="100" cy="10" r="2.5" fill={color} />
        </svg>
      );

    case "sparkle-crest":
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path d="M50 8 Q54 44 92 50 Q54 56 50 92 Q46 56 8 50 Q46 44 50 8 Z" fill={color} opacity="0.88" />
          <circle cx="24" cy="24" r="3.5" fill={color} opacity="0.55" />
          <circle cx="76" cy="76" r="3.5" fill={color} opacity="0.55" />
          <path d="M76 18 Q77 24 83 25 Q77 26 76 32 Q75 26 69 25 Q75 24 76 18 Z" fill={color} opacity="0.65" />
        </svg>
      );

    case "botanical-leaf":
      return (
        <svg viewBox="0 0 120 120" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path d="M14 106 C24 68 50 38 102 18" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M36 74 C22 64 20 48 34 40 C42 52 44 64 36 74 Z" fill={color} opacity="0.25" stroke={color} strokeWidth="1.2" />
          <path d="M58 54 C46 42 46 28 60 22 C66 34 66 44 58 54 Z" fill={color} opacity="0.3" stroke={color} strokeWidth="1.2" />
          <path d="M48 68 C62 76 76 72 82 58 C68 56 58 60 48 68 Z" fill={color} opacity="0.22" stroke={color} strokeWidth="1.2" />
          <path d="M72 44 C84 50 96 46 102 34 C90 32 80 36 72 44 Z" fill={color} opacity="0.28" stroke={color} strokeWidth="1.2" />
        </svg>
      );

    case "islamic-arch":
      return (
        <svg viewBox="0 0 180 220" width="100%" height="100%" preserveAspectRatio="none">
          <path d="M12 212 L12 96 C12 46 54 28 90 10 C126 28 168 46 168 96 L168 212 Z" fill="none" stroke={color} strokeWidth="2" />
          <path d="M22 204 L22 98 C22 54 58 38 90 22 C122 38 158 54 158 98 L158 204 Z" fill="none" stroke={color} strokeWidth="1" opacity="0.6" />
        </svg>
      );

    case "rose-wreath":
      return (
        <svg viewBox="0 0 180 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <circle cx="90" cy="90" r="74" fill="none" stroke={color} strokeWidth="1.3" opacity="0.65" />
          <circle cx="90" cy="90" r="68" fill="none" stroke={color} strokeWidth="1" strokeDasharray="4 4" opacity="0.55" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 90 90)`}>
              <ellipse cx="90" cy="16" rx="10" ry="5" fill={color} opacity="0.26" stroke={color} strokeWidth="0.9" />
              <circle cx="90" cy="16" r="2.5" fill={color} opacity="0.8" />
            </g>
          ))}
        </svg>
      );

    case "crescent-lantern":
      return (
        <svg viewBox="0 0 100 140" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <line x1="50" y1="2" x2="50" y2="30" stroke={color} strokeWidth="1.6" />
          <path d="M40 32 Q50 24 60 32 Z" fill={color} />
          <path d="M34 38 L66 38 L72 78 L50 96 L28 78 Z" fill={color} opacity="0.16" stroke={color} strokeWidth="1.8" />
          <path d="M42 46 L58 46 L61 74 L50 85 L39 74 Z" fill={color} opacity="0.28" />
          <circle cx="50" cy="64" r="5" fill={color} />
          <line x1="50" y1="96" x2="50" y2="112" stroke={color} strokeWidth="1.5" />
          <path d="M56 114 A10 10 0 1 1 44 114 A7.5 7.5 0 1 0 56 114 Z" fill={color} opacity="0.85" />
        </svg>
      );

    case "gunungan-wayang":
      return (
        <svg viewBox="0 0 140 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path
            d="M70 8 C96 42 126 78 122 132 C120 152 104 166 70 170 C36 166 20 152 18 132 C14 78 44 42 70 8 Z"
            fill={color}
            opacity="0.14"
            stroke={color}
            strokeWidth="2"
          />
          <path
            d="M70 24 C90 54 110 84 108 128 C106 144 94 154 70 158 C46 154 34 144 32 128 C30 84 50 54 70 24 Z"
            fill="none"
            stroke={color}
            strokeWidth="1.1"
            opacity="0.7"
          />
          <line x1="70" y1="26" x2="70" y2="156" stroke={color} strokeWidth="1.4" opacity="0.7" />
          <path d="M70 68 C54 62 46 74 54 84 M70 68 C86 62 94 74 86 84" fill="none" stroke={color} strokeWidth="1.4" />
          <path d="M70 102 C48 96 40 112 52 122 M70 102 C92 96 100 112 88 122" fill="none" stroke={color} strokeWidth="1.4" />
          <rect x="56" y="132" width="28" height="22" rx="4" fill={color} opacity="0.3" stroke={color} strokeWidth="1.2" />
        </svg>
      );

    case "mandala-medallion":
      return (
        <svg viewBox="0 0 140 140" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <circle cx="70" cy="70" r="60" fill="none" stroke={color} strokeWidth="1.2" opacity="0.5" />
          <circle cx="70" cy="70" r="42" fill="none" stroke={color} strokeWidth="1.2" opacity="0.7" />
          {[0, 30, 60, 90, 120, 150].map((deg) => (
            <ellipse
              key={deg}
              cx="70"
              cy="70"
              rx="54"
              ry="16"
              fill="none"
              stroke={color}
              strokeWidth="1"
              opacity="0.65"
              transform={`rotate(${deg} 70 70)`}
            />
          ))}
          <circle cx="70" cy="70" r="10" fill={color} opacity="0.35" stroke={color} strokeWidth="1.4" />
          <circle cx="70" cy="70" r="4" fill={color} />
        </svg>
      );

    case "bismillah-crest":
      return (
        <svg viewBox="0 0 240 60" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path d="M16 30 Q40 12 64 30 Q40 48 16 30 Z" fill="none" stroke={color} strokeWidth="1.2" opacity="0.55" />
          <path d="M224 30 Q200 12 176 30 Q200 48 224 30 Z" fill="none" stroke={color} strokeWidth="1.2" opacity="0.55" />
          <text
            x="120"
            y="38"
            textAnchor="middle"
            fontSize="24"
            fontFamily="Georgia, serif"
            fill={color}
          >
            بِسْمِ اللّٰهِ
          </text>
        </svg>
      );

    case "double-rings":
      return (
        <svg viewBox="0 0 120 84" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <circle cx="44" cy="46" r="24" fill="none" stroke={color} strokeWidth="3.2" />
          <circle cx="76" cy="46" r="24" fill="none" stroke={color} strokeWidth="3.2" opacity="0.82" />
          <polygon points="44,12 52,20 44,26 36,20" fill={color} opacity="0.9" />
          <circle cx="76" cy="22" r="3" fill={color} />
        </svg>
      );

    case "heart-flourish":
      return (
        <svg viewBox="0 0 180 54" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path d="M12 28 C32 14 54 14 70 28" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M168 28 C148 14 126 14 110 28" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M90 42 C90 42 74 30 74 21 C74 15 79 12 84 15 C87 17 89 19 90 21 C91 19 93 17 96 15 C101 12 106 15 106 21 C106 30 90 42 90 42 Z"
            fill={color}
            opacity="0.85"
          />
        </svg>
      );

    case "butterfly-pair":
      return (
        <svg viewBox="0 0 120 90" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <g transform="translate(8,8)">
            <path d="M36 32 C20 6 2 14 8 34 C14 48 28 42 36 32 Z" fill={color} opacity="0.32" stroke={color} strokeWidth="1.3" />
            <path d="M36 32 C52 6 70 14 64 34 C58 48 44 42 36 32 Z" fill={color} opacity="0.32" stroke={color} strokeWidth="1.3" />
            <path d="M36 34 C24 44 18 58 28 58 C34 58 36 46 36 34 Z" fill={color} opacity="0.22" stroke={color} strokeWidth="1.1" />
            <path d="M36 34 C48 44 54 58 44 58 C38 58 36 46 36 34 Z" fill={color} opacity="0.22" stroke={color} strokeWidth="1.1" />
            <line x1="36" y1="22" x2="36" y2="54" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <g transform="translate(66,46) scale(0.58) rotate(18)">
            <path d="M36 32 C20 6 2 14 8 34 C14 48 28 42 36 32 Z" fill={color} opacity="0.32" stroke={color} strokeWidth="1.6" />
            <path d="M36 32 C52 6 70 14 64 34 C58 48 44 42 36 32 Z" fill={color} opacity="0.32" stroke={color} strokeWidth="1.6" />
          </g>
        </svg>
      );

    case "wax-seal":
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path
            d="M50 8 C62 7 74 13 82 22 C91 32 94 46 90 59 C87 72 78 84 65 89 C52 94 37 92 26 84 C14 76 7 62 10 47 C12 33 21 20 34 13 C39 10 44 8 50 8 Z"
            fill={color}
            opacity="0.88"
          />
          <circle cx="50" cy="50" r="28" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.65" />
          <path d="M50 36 L55 46 L65 48 L57 55 L59 65 L50 60 L41 65 L43 55 L35 48 L45 46 Z" fill="#ffffff" opacity="0.85" />
        </svg>
      );

    case "ornate-border":
      return (
        <svg viewBox="0 0 360 640" width="100%" height="100%" preserveAspectRatio="none">
          <rect x="8" y="8" width="344" height="624" rx="18" fill="none" stroke={color} strokeWidth="1.8" opacity="0.7" />
          <rect x="16" y="16" width="328" height="608" rx="12" fill="none" stroke={color} strokeWidth="1" opacity="0.45" />
          <circle cx="24" cy="24" r="4" fill={color} opacity="0.75" />
          <circle cx="336" cy="24" r="4" fill={color} opacity="0.75" />
          <circle cx="24" cy="616" r="4" fill={color} opacity="0.75" />
          <circle cx="336" cy="616" r="4" fill={color} opacity="0.75" />
        </svg>
      );

    case "olive-branch":
      return (
        <svg viewBox="0 0 200 56" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path d="M14 40 Q100 12 186 40" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          {[36, 62, 88, 112, 138, 164].map((x, i) => (
            <g key={x}>
              <ellipse
                cx={x}
                cy={i % 2 === 0 ? 22 : 34}
                rx="9"
                ry="4.2"
                transform={`rotate(${i < 3 ? -22 : 22} ${x} ${i % 2 === 0 ? 22 : 34})`}
                fill={color}
                opacity="0.32"
                stroke={color}
                strokeWidth="1"
              />
            </g>
          ))}
        </svg>
      );

    case "batik-kawung":
      return (
        <svg viewBox="0 0 160 160" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {[
            [40, 40],
            [120, 40],
            [40, 120],
            [120, 120],
            [80, 80],
          ].map(([cx, cy], idx) => (
            <g key={idx} transform={`translate(${cx},${cy})`}>
              {[0, 90, 180, 270].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-18"
                  rx="11"
                  ry="18"
                  fill={color}
                  opacity="0.2"
                  stroke={color}
                  strokeWidth="1.4"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="4.5" fill={color} opacity="0.85" />
            </g>
          ))}
        </svg>
      );

    case "batik-parang":
      return (
        <svg viewBox="0 0 240 56" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <line x1="6" y1="6" x2="234" y2="6" stroke={color} strokeWidth="1.4" opacity="0.65" />
          <line x1="6" y1="50" x2="234" y2="50" stroke={color} strokeWidth="1.4" opacity="0.65" />
          {[18, 54, 90, 126, 162, 198].map((x) => (
            <g key={x}>
              <path
                d={`M${x} 44 C${x + 4} 26 ${x + 18} 24 ${x + 26} 12 C${x + 22} 28 ${x + 12} 34 ${x + 14} 44 Z`}
                fill={color}
                opacity="0.28"
                stroke={color}
                strokeWidth="1.4"
              />
              <polygon
                points={`${x + 30},24 ${x + 35},28 ${x + 30},32 ${x + 25},28`}
                fill={color}
                opacity="0.8"
              />
            </g>
          ))}
        </svg>
      );

    case "mega-mendung":
      return (
        <svg viewBox="0 0 220 96" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path
            d="M16 74 C10 56 26 42 46 46 C50 28 74 20 94 30 C106 14 134 14 146 30 C166 20 190 28 194 46 C210 46 214 66 200 74 Z"
            fill={color}
            opacity="0.16"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M34 68 C32 56 44 48 58 50 C62 36 80 30 96 38 C108 26 128 26 138 38 C154 30 172 36 176 50 C188 50 192 62 182 68 Z"
            fill={color}
            opacity="0.22"
            stroke={color}
            strokeWidth="1.5"
          />
          <path
            d="M58 64 C60 54 72 50 84 52 C92 42 114 40 124 48 C136 42 152 48 156 64 Z"
            fill="none"
            stroke={color}
            strokeWidth="1.3"
          />
        </svg>
      );

    case "rumah-gadang":
      return (
        <svg viewBox="0 0 220 132" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {/* Atap Gonjong khas Minangkabau */}
          <path
            d="M14 22 Q54 68 88 46 L110 14 L132 46 Q166 68 206 22 Q186 78 164 82 L56 82 Q34 78 14 22 Z"
            fill={color}
            opacity="0.24"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M46 40 Q76 72 110 38 Q144 72 174 40"
            fill="none"
            stroke={color}
            strokeWidth="1.4"
          />
          {/* Badan & Tiang Rumah Gadang */}
          <polygon
            points="58,82 162,82 156,112 64,112"
            fill={color}
            opacity="0.14"
            stroke={color}
            strokeWidth="1.6"
          />
          <rect x="98" y="90" width="24" height="22" rx="3" fill={color} opacity="0.35" />
          <line x1="72" y1="112" x2="72" y2="124" stroke={color} strokeWidth="2.2" />
          <line x1="96" y1="112" x2="96" y2="124" stroke={color} strokeWidth="2.2" />
          <line x1="124" y1="112" x2="124" y2="124" stroke={color} strokeWidth="2.2" />
          <line x1="148" y1="112" x2="148" y2="124" stroke={color} strokeWidth="2.2" />
          <line x1="48" y1="124" x2="172" y2="124" stroke={color} strokeWidth="1.5" opacity="0.6" />
        </svg>
      );

    case "gapura-bali":
      return (
        <svg viewBox="0 0 180 156" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {/* Candi Bentar Kiri */}
          <path
            d="M22 144 L22 126 L30 126 L30 108 L38 108 L38 88 L46 88 L46 68 L54 68 L54 48 L64 48 L64 26 L74 14 L74 144 Z"
            fill={color}
            opacity="0.24"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Candi Bentar Kanan */}
          <path
            d="M158 144 L158 126 L150 126 L150 108 L142 108 L142 88 L134 88 L134 68 L126 68 L126 48 L116 48 L116 26 L106 14 L106 144 Z"
            fill={color}
            opacity="0.24"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Tangga & Ukiran */}
          <rect x="64" y="136" width="52" height="8" rx="2" fill={color} opacity="0.4" />
          <line x1="14" y1="146" x2="166" y2="146" stroke={color} strokeWidth="2" />
          <circle cx="90" cy="40" r="5" fill={color} opacity="0.7" />
        </svg>
      );

    case "ulos-gorga":
      return (
        <svg viewBox="0 0 220 68" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <rect x="6" y="8" width="208" height="52" rx="6" fill={color} opacity="0.1" stroke={color} strokeWidth="1.6" />
          <line x1="6" y1="16" x2="214" y2="16" stroke={color} strokeWidth="1.2" opacity="0.7" />
          <line x1="6" y1="52" x2="214" y2="52" stroke={color} strokeWidth="1.2" opacity="0.7" />
          {[28, 62, 96, 130, 164, 192].map((x) => (
            <g key={x}>
              <polygon
                points={`${x},20 ${x + 14},34 ${x},48 ${x - 14},34`}
                fill="none"
                stroke={color}
                strokeWidth="1.5"
              />
              <circle cx={x} cy="34" r="3.5" fill={color} opacity="0.8" />
            </g>
          ))}
        </svg>
      );

    case "tongkonan-toraja":
      return (
        <svg viewBox="0 0 200 144" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {/* Atap Melengkung Perahu Tongkonan */}
          <path
            d="M16 28 Q100 76 184 28 Q166 74 148 82 L52 82 Q34 74 16 28 Z"
            fill={color}
            opacity="0.25"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="62" y="82" width="76" height="32" fill={color} opacity="0.16" stroke={color} strokeWidth="1.6" />
          {/* Pa'barre Allo (Matahari Toraja) */}
          <circle cx="100" cy="98" r="9" fill={color} opacity="0.35" stroke={color} strokeWidth="1.4" />
          <circle cx="100" cy="98" r="3.5" fill={color} />
          <line x1="72" y1="114" x2="72" y2="132" stroke={color} strokeWidth="2.4" />
          <line x1="100" y1="114" x2="100" y2="132" stroke={color} strokeWidth="2.4" />
          <line x1="128" y1="114" x2="128" y2="132" stroke={color} strokeWidth="2.4" />
          <line x1="48" y1="132" x2="152" y2="132" stroke={color} strokeWidth="1.6" />
        </svg>
      );

    case "tameng-dayak":
      return (
        <svg viewBox="0 0 130 184" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {/* Perisai Talawang */}
          <path
            d="M65 8 L108 32 L108 152 L65 176 L22 152 L22 32 Z"
            fill={color}
            opacity="0.16"
            stroke={color}
            strokeWidth="2.2"
          />
          <path
            d="M65 18 L98 38 L98 146 L65 166 L32 146 L32 38 Z"
            fill="none"
            stroke={color}
            strokeWidth="1.2"
            opacity="0.7"
          />
          {/* Ukiran Sulur Dayak */}
          <circle cx="65" cy="92" r="20" fill={color} opacity="0.22" stroke={color} strokeWidth="1.6" />
          <circle cx="65" cy="92" r="7" fill={color} />
          <path d="M65 28 C48 44 48 60 65 70 C82 60 82 44 65 28 Z" fill="none" stroke={color} strokeWidth="1.5" />
          <path d="M65 156 C48 140 48 124 65 114 C82 124 82 140 65 156 Z" fill="none" stroke={color} strokeWidth="1.5" />
        </svg>
      );

    case "siger-lampung":
      return (
        <svg viewBox="0 0 200 110" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path
            d="M16 86 Q28 42 46 58 L62 28 L80 50 L100 14 L120 50 L138 28 L154 58 Q172 42 184 86 Q142 74 100 78 Q58 74 16 86 Z"
            fill={color}
            opacity="0.26"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M28 84 Q100 66 172 84" fill="none" stroke={color} strokeWidth="1.6" />
          {[62, 100, 138].map((x, idx) => (
            <circle key={x} cx={x} cy={idx === 1 ? 46 : 58} r="4" fill={color} opacity="0.85" />
          ))}
        </svg>
      );

    case "gigi-balang-betawi":
      return (
        <svg viewBox="0 0 240 56" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <line x1="4" y1="8" x2="236" y2="8" stroke={color} strokeWidth="2.2" />
          <line x1="4" y1="15" x2="236" y2="15" stroke={color} strokeWidth="1.2" opacity="0.7" />
          {[16, 48, 80, 112, 144, 176, 208].map((x) => (
            <g key={x}>
              <polygon
                points={`${x},16 ${x + 16},48 ${x + 32},16`}
                fill={color}
                opacity="0.22"
                stroke={color}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx={x + 16} cy="27" r="3.5" fill={color} opacity="0.8" />
            </g>
          ))}
        </svg>
      );

    case "pinisi-bugis":
      return (
        <svg viewBox="0 0 200 144" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {/* Layar Perahu Pinisi */}
          <path d="M74 92 L74 20 L114 84 Z" fill={color} opacity="0.24" stroke={color} strokeWidth="1.6" />
          <path d="M122 92 L122 30 L156 86 Z" fill={color} opacity="0.2" stroke={color} strokeWidth="1.6" />
          <path d="M70 86 L40 82 L68 38 Z" fill={color} opacity="0.16" stroke={color} strokeWidth="1.4" />
          {/* Lambung Perahu */}
          <path
            d="M28 96 Q100 104 176 92 L160 116 Q100 124 44 116 Z"
            fill={color}
            opacity="0.32"
            stroke={color}
            strokeWidth="2"
          />
          {/* Gelombang Laut */}
          <path
            d="M16 128 Q40 120 64 128 T112 128 T160 128 T188 128"
            fill="none"
            stroke={color}
            strokeWidth="1.5"
            opacity="0.65"
          />
        </svg>
      );

    case "pinto-aceh":
      return (
        <svg viewBox="0 0 150 164" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path
            d="M28 148 L28 74 C28 40 52 22 75 12 C98 22 122 40 122 74 L122 148 Z"
            fill={color}
            opacity="0.16"
            stroke={color}
            strokeWidth="2.2"
          />
          <path
            d="M42 138 L42 78 C42 52 58 38 75 30 C92 38 108 52 108 78 L108 138 Z"
            fill="none"
            stroke={color}
            strokeWidth="1.4"
          />
          {/* Sulur Pinto Aceh */}
          <circle cx="75" cy="76" r="16" fill={color} opacity="0.24" stroke={color} strokeWidth="1.4" />
          <path d="M75 60 L75 138 M52 96 Q75 112 98 96" fill="none" stroke={color} strokeWidth="1.4" />
          <circle cx="75" cy="76" r="5" fill={color} />
        </svg>
      );

    case "honai-papua":
      return (
        <svg viewBox="0 0 176 136" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {/* Rumah Honai */}
          <path
            d="M24 72 C24 30 56 14 88 14 C120 14 152 30 152 72 Z"
            fill={color}
            opacity="0.26"
            stroke={color}
            strokeWidth="2"
          />
          <path d="M52 24 L42 72 M88 14 L88 72 M124 24 L134 72" stroke={color} strokeWidth="1.1" opacity="0.55" />
          <rect x="44" y="72" width="88" height="46" rx="4" fill={color} opacity="0.15" stroke={color} strokeWidth="1.8" />
          <path d="M74 118 L74 92 C74 84 102 84 102 92 L102 118 Z" fill={color} opacity="0.4" />
          <line x1="18" y1="120" x2="158" y2="120" stroke={color} strokeWidth="2" />
        </svg>
      );

    case "starburst-halo":
      return (
        <svg viewBox="0 0 160 160" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          {Array.from({ length: 16 }).map((_, i) => {
            const deg = i * 22.5;
            const len = i % 2 === 0 ? 70 : 48;
            return (
              <line
                key={deg}
                x1="80"
                y1="80"
                x2="80"
                y2={80 - len}
                stroke={color}
                strokeWidth={i % 2 === 0 ? "1.6" : "1"}
                opacity={i % 2 === 0 ? "0.7" : "0.4"}
                transform={`rotate(${deg} 80 80)`}
              />
            );
          })}
          <circle cx="80" cy="80" r="14" fill={color} opacity="0.2" stroke={color} strokeWidth="1.2" />
        </svg>
      );

    case "floral-corner":
    default:
      return (
        <svg viewBox="0 0 120 120" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <path d="M12 104 C12 52 38 14 104 14" fill="none" stroke={color} strokeWidth="1.5" opacity="0.7" />
          <circle cx="32" cy="32" r="11" fill={color} opacity="0.18" stroke={color} strokeWidth="1.2" />
          <circle cx="32" cy="32" r="4" fill={color} opacity="0.75" />
          <ellipse cx="56" cy="22" rx="10" ry="5" transform="rotate(-14 56 22)" fill={color} opacity="0.28" />
          <ellipse cx="22" cy="56" rx="5" ry="10" transform="rotate(-14 22 56)" fill={color} opacity="0.28" />
          <circle cx="76" cy="18" r="3" fill={color} opacity="0.55" />
          <circle cx="18" cy="76" r="3" fill={color} opacity="0.55" />
        </svg>
      );
  }
}
