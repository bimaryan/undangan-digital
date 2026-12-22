import React from "react";

/**
 * Unique Marrakech Mosaic Catalog Card Silhouette — Sunlit Moroccan Riad Keyhole Pavilion:
 * - Top genuine colorful glazed Zellige mosaic cornice strip (turquoise, saffron, tangerine, mint).
 * - Rich Vibrant Turquoise Teal Riad facade framing a genuine SVG Moorish Horseshoe Keyhole
 *   Arch cutout showcasing the sunlit Riad courtyard, stained-glass lanterns & orange kumquat trees.
 * - Sunlit Sandy-Ivory Tadelakt lower pedestal accented with a warm Tangerine-Apricot band,
 *   polished gold Moroccan lantern wax seal on the right shoulder, Arabic Barakallahu Fiikum,
 *   and single-line name. Top-right kept completely clear for the DEMO AKTIF badge.
 */
export default function MarrakechMosaicCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background:
          "linear-gradient(175deg, #1E96A5 0%, #147482 54%, #0F5864 100%)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Top Genuine Colorful Glazed Zellige Mosaic Cornice Strip */}
      <div
        aria-hidden="true"
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          height: 22,
          flexShrink: 0,
          backgroundImage: 'url("/images/marrakech-mosaic-zellige-tile.jpg")',
          backgroundSize: "96px 96px",
          backgroundPosition: "center",
          borderBottom: "2px solid #EBC66C",
          boxShadow: "0 4px 10px rgba(8, 44, 50, 0.35)",
        }}
      />

      {/* Subtle Turquoise Riad Facade Zellige Watermark Overlay */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "22px 0 0 0",
          backgroundImage: 'url("/images/marrakech-mosaic-zellige-tile.jpg")',
          backgroundSize: "140px 140px",
          opacity: 0.14,
          mixBlendMode: "overlay",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Hanging Stained-Glass Mini Lantern Accent on Upper-Left (Top-Right clear for DEMO AKTIF) */}
      <svg
        viewBox="0 0 42 74"
        fill="none"
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 20,
          left: 8,
          width: 22,
          height: "auto",
          zIndex: 5,
          filter: "drop-shadow(0 4px 6px rgba(8, 40, 46, 0.45))",
          pointerEvents: "none",
        }}
      >
        <line x1="21" y1="0" x2="21" y2="16" stroke="#F4D37E" strokeWidth="1.6" />
        <path d="M12 28 C14 20 17 17 21 17 C25 17 28 20 30 28 Z" fill="#C48D2E" stroke="#F6DC92" strokeWidth="1" />
        <path d="M10 28 H32 L29 54 H13 L10 28 Z" fill="#E37C3A" stroke="#F6DC92" strokeWidth="1.3" />
        <ellipse cx="21" cy="41" rx="4.5" ry="7.5" fill="#FFF7D6" fillOpacity="0.92" />
        <path d="M13 54 L21 64 L29 54 Z" fill="#C48D2E" stroke="#F6DC92" strokeWidth="1" />
      </svg>

      {/* Center Sculpted Moorish Horseshoe Keyhole Arch Window */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "84%",
          flex: "1 1 auto",
          minHeight: 0,
          margin: "8px auto -10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          viewBox="0 0 220 228"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          style={{
            display: "block",
            overflow: "visible",
            filter: "drop-shadow(0 10px 18px rgba(8, 42, 48, 0.44))",
          }}
        >
          <defs>
            {/* Iconic Moorish Horseshoe Keyhole Arch Path */}
            <clipPath id="mrmCardKeyholeClip">
              <path d="M30 222 L30 138 C16 116 18 76 42 50 C64 26 90 16 110 8 C130 16 156 26 178 50 C202 76 204 116 190 138 L190 222 Z" />
            </clipPath>
          </defs>

          {/* Outer Warm Sandy-Ivory & Gold Keyhole Arch Molding */}
          <path
            d="M23 226 L23 140 C7 116 10 72 36 44 C60 18 88 8 110 0 C132 8 160 18 184 44 C210 72 213 116 197 140 L197 226 Z"
            fill="#FBF6EC"
            stroke="#EBC66C"
            strokeWidth="2.4"
          />

          {/* Warm Apricot Inner Arch Accent Trim */}
          <path
            d="M27 224 L27 139 C12 116 14 74 39 47 C62 22 89 12 110 4 C131 12 158 22 181 47 C206 74 208 116 193 139 L193 224 Z"
            fill="none"
            stroke="#DF7A3B"
            strokeWidth="1.4"
          />

          {/* Crisp Sunlit Moroccan Riad Courtyard Photo Inside Keyhole Arch */}
          <image
            href="/images/marrakech-mosaic-editorial-cover.jpg"
            x="10"
            y="4"
            width="200"
            height="222"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#mrmCardKeyholeClip)"
          />
        </svg>
      </div>

      {/* Bottom Sunlit Sandy-Ivory Tadelakt Pedestal + Warm Tangerine Ribbon Accent */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          margin: "0 10px 9px",
          borderRadius: 12,
          background: "linear-gradient(180deg, #FFFDF8 0%, #F7F0E1 100%)",
          border: "1.3px solid #E5B958",
          boxShadow: "0 10px 20px rgba(8, 42, 48, 0.36)",
          padding: "8px 10px 7px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 2,
        }}
      >
        {/* Polished Gold Moroccan Lantern Wax Seal on Top-Right Shoulder */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/marrakech-mosaic-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 6,
            top: -15,
            width: 30,
            height: 30,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(10, 44, 50, 0.45))",
          }}
        />

        {/* Delicate Arabic Barakallahu Fiikum Blessing */}
        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9.2,
            fontWeight: 700,
            color: "#D97032",
            lineHeight: 1.05,
          }}
        >
          بَارَكَ اللَّهُ فِيكُمْ
        </div>

        {/* Single-Line Crisp Child Name */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 10.2,
            fontWeight: 700,
            letterSpacing: "0.03em",
            color: "#0E4E58",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "100%",
          }}
        >
          MALIK ZAYDAN AL-GHIFARI
        </div>

        {/* Joyful Warm Tangerine-Apricot Date & Riad Pill */}
        <div
          style={{
            marginTop: 1.5,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "2.5px 9px",
            borderRadius: 999,
            background: "linear-gradient(135deg, #E58644 0%, #C86026 100%)",
            border: "0.8px solid rgba(255, 241, 206, 0.72)",
            fontSize: 6.1,
            fontWeight: 700,
            letterSpacing: "0.13em",
            color: "#FFFBF2",
            whiteSpace: "nowrap",
          }}
        >
          <span>19 SEP 2026</span>
          <span style={{ color: "#FFE394" }}>✦</span>
          <span>MARRAKECH RIAD</span>
        </div>
      </div>
    </div>
  );
}
