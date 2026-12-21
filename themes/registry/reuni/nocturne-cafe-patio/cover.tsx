import React from "react";

/**
 * Nocturne Cafe Patio Catalog Cover — Parisian Espresso Leather-Bound Bistro Menu
 * framing an arched candlelit cafe courtyard window and warm cream parchment menu card.
 * Keeps top-right corner clear for the catalog "DEMO AKTIF" badge.
 */
export default function NocturneCafePatioCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(160deg, #2A1C16 0%, #19100C 100%)",
        padding: 9,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 7,
      }}
    >
      {/* Subtle Brass Stitched Leather Menu Board Inner Border */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 4,
          borderRadius: 8,
          border: "0.8px dashed rgba(229, 190, 120, 0.42)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Four Antique-Brass Leather Menu Corner Rivets */}
      {(
        [
          { top: 7, left: 7 },
          { bottom: 7, left: 7 },
          { bottom: 7, right: 7 },
        ] as const
      ).map((pos, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          style={{
            position: "absolute",
            ...pos,
            zIndex: 6,
            width: 5,
            height: 5,
            borderRadius: 999,
            background: "radial-gradient(circle, #F6DDA6, #9E7339)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.6)",
          }}
        />
      ))}

      {/* Upper Arched European Candlelit Bistro Courtyard Window */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          flex: "1 1 62%",
          borderRadius: "96px 96px 6px 6px",
          overflow: "hidden",
          border: "1.2px solid rgba(229, 190, 120, 0.72)",
          background: "#1B120E",
          boxShadow: "inset 0 0 18px rgba(0, 0, 0, 0.55)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nocturne-cafe-bistro-cover.jpg"
          alt="Nocturne Cafe Patio Courtyard"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 48%",
            display: "block",
          }}
        />

        {/* Top-Left Warm Espresso Menu Pill (keeps top-right clear for DEMO AKTIF) */}
        <div
          style={{
            position: "absolute",
            top: 9,
            left: 11,
            zIndex: 4,
            background: "rgba(28, 18, 13, 0.86)",
            border: "0.8px solid rgba(229, 190, 120, 0.68)",
            borderRadius: 999,
            padding: "2.5px 7px",
            fontSize: 4.8,
            fontWeight: 700,
            letterSpacing: "0.16em",
            color: "#F3D396",
            textTransform: "uppercase",
          }}
        >
          MENU DU SOIR
        </div>

        {/* Soft Warm Amber Vignette Along Window Base */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(24,15,11,0.12) 0%, rgba(24,15,11,0) 55%, rgba(24,15,11,0.44) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Lower Warm Cream Parchment Bistro Menu Plaque + Bronze Coffee Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          flex: "0 0 auto",
          borderRadius: 6,
          padding: "8px 38px 8px 10px",
          background: "linear-gradient(180deg, #FBF5EA 0%, #EFE5D3 100%)",
          border: "1px solid rgba(213, 174, 107, 0.82)",
          boxShadow: "0 6px 14px rgba(0, 0, 0, 0.42)",
          textAlign: "left",
        }}
      >
        <div
          style={{
            fontSize: 4.9,
            fontWeight: 800,
            letterSpacing: "0.18em",
            color: "#8D632C",
            textTransform: "uppercase",
          }}
        >
          EVENING BISTRO PATIO
        </div>
        <div
          style={{
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 9.8,
            fontWeight: 700,
            letterSpacing: "0.05em",
            lineHeight: 1.16,
            color: "#231712",
            marginTop: 2,
          }}
        >
          ANNUAL GATHERING
          <br />
          &amp; REUNION
        </div>
        <div
          style={{
            marginTop: 3,
            paddingTop: 3,
            borderTop: "0.7px solid rgba(173, 128, 66, 0.36)",
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontStyle: "italic",
            fontSize: 7.2,
            fontWeight: 700,
            color: "#523B2E",
          }}
        >
          Le Jardin Bistro · 19 Sep 2026
        </div>

        {/* Antique Bronze Coffee Wax Seal Stamped on Right Side of Menu Plaque */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nocturne-cafe-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 5,
            top: "50%",
            transform: "translateY(-50%)",
            width: 31,
            height: 31,
            objectFit: "contain",
            filter: "drop-shadow(0 3px 6px rgba(14, 8, 5, 0.46))",
          }}
        />
      </div>
    </div>
  );
}
