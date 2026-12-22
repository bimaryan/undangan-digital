import React from "react";

/**
 * Unique Ottoman Courtyard Catalog Card Silhouette — Imperial Iznik Porcelain Ceramic Plaque:
 * - Full-bleed hand-painted Iznik ceramic tile frame (cobalt, turquoise, ivory & coral tulips)
 *   bordered by fine polished-gold double fillet trim (bright & vivid, zero flat dark block).
 * - Inset porcelain-white Ottoman pointed arch window displaying the crisp Blue Mosque
 *   Courtyard, tiered cobalt domes, minarets & coral tulips.
 * - Sculpted Imperial Cobalt-Blue & Gold footer banner anchored by the gold dome wax seal
 *   on the left shoulder, keeping top-right 100% clear for the DEMO AKTIF badge.
 */
export default function OttomanCourtyardCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#EFE9DC",
        backgroundImage: 'url("/images/ottoman-courtyard-iznik-tile.jpg")',
        backgroundSize: "138px 138px",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "11px 11px 10px",
      }}
    >
      {/* Soft Bosphorus Porcelain Edge Depth Vignette (keeps Iznik tiles vivid & crisp) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(255,253,248,0.06) 25%, rgba(20,42,70,0.34) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Fine Polished-Gold Double Inner Fillet Border */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 6,
          borderRadius: 12,
          border: "1.2px solid rgba(224, 188, 108, 0.88)",
          boxShadow: "inset 0 0 0 2px rgba(24, 48, 79, 0.28)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Inset Porcelain-White Pointed Ottoman Arch Housing the Blue Mosque Courtyard */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "90%",
          flex: "1 1 auto",
          minHeight: 0,
          marginTop: 2,
          marginBottom: -12,
          padding: 4,
          borderRadius: "48% 48% 10px 10px / 34% 34% 10px 10px",
          background: "linear-gradient(180deg, #FFFDF9 0%, #F4EFE4 100%)",
          border: "1.6px solid #D4A94E",
          boxShadow:
            "0 10px 22px rgba(18, 36, 60, 0.42), inset 0 0 0 1.5px rgba(63, 127, 148, 0.32)",
          display: "flex",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: "46% 46% 7px 7px / 32% 32% 7px 7px",
            overflow: "hidden",
            background: "#203E62",
            border: "1px solid rgba(194, 151, 62, 0.64)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ottoman-courtyard-editorial-cover.jpg"
            alt="Ottoman Courtyard Blue Mosque & Coral Tulips"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 48%",
              display: "block",
            }}
          />
          {/* Subtle Golden Morning Arch Glaze */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(24,48,79,0.12) 0%, transparent 28%, rgba(20,40,66,0.22) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Bottom Imperial Cobalt-Blue & Gold Banner Pedestal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "96%",
          borderRadius: "12px 12px 10px 10px",
          background:
            "linear-gradient(155deg, rgba(29, 58, 94, 0.97) 0%, rgba(20, 42, 70, 0.98) 100%)",
          border: "1.2px solid rgba(232, 202, 126, 0.82)",
          boxShadow:
            "0 8px 18px rgba(15, 30, 50, 0.45), inset 0 1px 0 rgba(255, 246, 218, 0.25)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 2.5,
        }}
      >
        {/* Polished Gold Dome & Tulip Wax Seal Anchored on Top-Left Shoulder */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ottoman-courtyard-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 7,
            top: -15,
            width: 30,
            height: 30,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(12, 24, 42, 0.55))",
          }}
        />

        {/* Delicate Coral Tulip Center Accent Dot at Top Rim */}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -4,
            left: "50%",
            transform: "translateX(-50%) rotate(45deg)",
            width: 7,
            height: 7,
            background: "#D25B47",
            border: "1.2px solid #F2D488",
          }}
        />

        <div
          style={{
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 6.4,
            fontWeight: 700,
            letterSpacing: "0.22em",
            color: "#E8CA7E",
            textTransform: "uppercase",
            lineHeight: 1.1,
          }}
        >
          WALIMATUL KHITAN
        </div>

        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 10.6,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: "#FFFBF0",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "100%",
          }}
        >
          ZAYN AL-FARUQ HAKIM
        </div>

        <div
          style={{
            marginTop: 1,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "2.5px 9px",
            borderRadius: 999,
            background: "rgba(63, 127, 148, 0.34)",
            border: "0.8px solid rgba(232, 202, 126, 0.58)",
            fontSize: 6.2,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#F6E5B8",
            whiteSpace: "nowrap",
          }}
        >
          <span>19 SEP 2026</span>
          <span style={{ color: "#E47A65" }}>✦</span>
          <span>IZNIK PALACE</span>
        </div>
      </div>
    </div>
  );
}
