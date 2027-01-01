import React from "react";

/**
 * Marrakech Mosaic Catalog Card — 7-Asset Miniature Sunlit Moorish Keyhole Riad Portal:
 * - Sunlit Marrakech Riad reflecting pool world framed by the carved Tadelakt & Zellige
 *   Moorish horseshoe keyhole arch portal.
 * - Stained-glass Moroccan lantern hanging at the arch apex, flanked at the base by the
 *   kumquat orange tree in Zellige pot and Moroccan mint tea tray.
 * - Single-line "Marrakech Mosaic" footer plaque in Zellige Teal & Saffron-Apricot gold;
 *   top-right corner kept 100% clear for catalog highlight / DEMO AKTIF badges.
 */
export default function MarrakechMosaicCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#136874",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
      }}
    >
      {/* Layer 1: Sunlit Moroccan Riad Courtyard & Zellige Reflecting Pool */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/marrakech-mosaic/mm-riad-world.jpg"
        alt="Marrakech Mosaic Riad Courtyard & Zellige Pool"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 48%",
          display: "block",
          zIndex: 1,
        }}
      />

      {/* Soft Sunlit Contrast Scrim */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(14,74,84,0.18) 0%, rgba(14,74,84,0.06) 44%, rgba(10,50,58,0.74) 100%)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Layer 2: Carved Tadelakt & Zellige Moorish Horseshoe Keyhole Portal */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/marrakech-mosaic/mm-keyhole-portal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "-3px -6px -4px",
          width: "calc(100% + 12px)",
          height: "calc(100% + 7px)",
          objectFit: "fill",
          pointerEvents: "none",
          zIndex: 3,
          filter: "drop-shadow(0 6px 14px rgba(10,44,52,0.34))",
        }}
      />

      {/* Layer 3: Moroccan Stained-Glass Lantern Hanging at Arch Apex */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "7%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "21%",
          maxWidth: 56,
          pointerEvents: "none",
          zIndex: 4,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "58%",
            width: "165%",
            aspectRatio: "1 / 1",
            transform: "translate(-50%, -50%)",
            borderRadius: "999px",
            background:
              "radial-gradient(circle, rgba(255,240,186,0.76) 0%, rgba(235,146,82,0.34) 48%, transparent 74%)",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/marrakech-mosaic/mm-stained-lantern.png"
          alt=""
          style={{
            position: "relative",
            width: "100%",
            height: "auto",
            display: "block",
            filter: "drop-shadow(0 6px 12px rgba(10,44,52,0.46))",
          }}
        />
      </div>

      {/* Layer 4: Foreground Left (Kumquat Orange Tree) & Right (Moroccan Mint Tea Tray) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/marrakech-mosaic/mm-orange-tree-left.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-5%",
          bottom: "15%",
          width: "33%",
          maxWidth: 90,
          height: "auto",
          pointerEvents: "none",
          zIndex: 5,
          filter: "drop-shadow(0 8px 14px rgba(8,36,44,0.44))",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/marrakech-mosaic/mm-tea-tray-right.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          right: "-4%",
          bottom: "15%",
          width: "36%",
          maxWidth: 100,
          height: "auto",
          pointerEvents: "none",
          zIndex: 5,
          filter: "drop-shadow(0 8px 14px rgba(8,36,44,0.44))",
        }}
      />

      {/* Layer 5: Sculpted Zellige Teal & Saffron-Apricot Single-Line Footer Plaque */}
      <div
        style={{
          position: "relative",
          zIndex: 6,
          margin: "0 10px 10px",
          padding: "9px 10px 8px",
          borderRadius: 12,
          background:
            "linear-gradient(150deg, rgba(19,104,116,0.95) 0%, rgba(12,68,78,0.97) 100%)",
          border: "1.2px solid rgba(244,213,135,0.85)",
          boxShadow:
            "0 8px 20px rgba(8,36,42,0.44), inset 0 0 0 1.5px rgba(217,119,54,0.34)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: "0.52rem",
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#FFD39E",
            marginBottom: 2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          WALIMATUL KHITAN · RIAD MARRAKECH
        </div>
        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: "clamp(0.96rem, 3.8vw, 1.18rem)",
            fontWeight: 700,
            lineHeight: 1.12,
            color: "#FFF9E8",
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
          }}
        >
          Marrakech Mosaic
        </div>
        <div
          style={{
            width: 46,
            height: 1.5,
            margin: "4px auto 0",
            background: "linear-gradient(90deg, transparent, #F4D587, #D97736, #F4D587, transparent)",
          }}
        />
      </div>
    </div>
  );
}
