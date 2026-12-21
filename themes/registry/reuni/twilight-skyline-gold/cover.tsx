import React from "react";

/**
 * Twilight Skyline & Gold Catalog Cover — Metropolitan Sky-Lounge Magazine Edition.
 * Uses the open blue-hour twilight sky at the top for sleek left-aligned editorial
 * typography while showcasing the glowing brass pergolas & skyscraper skyline
 * unobstructed in the center, anchored by a frosted midnight-indigo glass bar.
 * Keeps top-right corner clear for the catalog "DEMO AKTIF" badge.
 */
export default function TwilightSkylineGoldCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#121E32",
        boxSizing: "border-box",
      }}
    >
      {/* Full-Bleed Blue-Hour Rooftop Penthouse Terrace & Golden City Skyline */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/twilight-skyline-rooftop-cover.jpg"
        alt="Twilight Skyline Rooftop Lounge"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 38%",
          display: "block",
        }}
      />

      {/* Sleek Modern Architectural Brushed-Brass Hairline Inner Frame */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 7,
          zIndex: 3,
          borderRadius: 10,
          border: "0.9px solid rgba(228, 185, 106, 0.56)",
          pointerEvents: "none",
        }}
      />

      {/* Top Subtle Twilight Indigo Sky Scrim for Editorial Masthead Legibility */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "40%",
          zIndex: 2,
          background:
            "linear-gradient(180deg, rgba(12, 22, 38, 0.72) 0%, rgba(16, 29, 50, 0.36) 68%, rgba(16, 29, 50, 0) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top-Left Metropolitan Magazine Editorial Masthead (keeps top-right clear for DEMO AKTIF) */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          padding: "14px 66px 0 15px",
          textAlign: "left",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 5.1,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: "#F0CB80",
            textTransform: "uppercase",
          }}
        >
          <span
            style={{
              width: 12,
              height: 1,
              background: "#E4B96A",
              display: "inline-block",
            }}
          />
          ROOFTOP SOIRÉE
        </div>
        <div
          style={{
            marginTop: 4,
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 12.2,
            fontWeight: 600,
            lineHeight: 1.15,
            letterSpacing: "0.06em",
            color: "#FAF6EE",
            textShadow: "0 2px 12px rgba(8, 15, 28, 0.65)",
          }}
        >
          ANNUAL GATHERING
          <br />
          &amp; REUNION
        </div>
      </div>

      {/* Bottom Frosted Midnight-Indigo Glass Penthouse Terrace Strip + Brass Wax Seal */}
      <div
        style={{
          position: "absolute",
          left: 13,
          right: 13,
          bottom: 13,
          zIndex: 5,
          borderRadius: 9,
          padding: "9px 44px 9px 11px",
          background: "linear-gradient(135deg, rgba(16, 28, 48, 0.9) 0%, rgba(11, 19, 34, 0.94) 100%)",
          border: "1px solid rgba(228, 185, 106, 0.62)",
          boxShadow: "0 10px 24px rgba(6, 12, 24, 0.56)",
        }}
      >
        <div
          style={{
            fontSize: 5.2,
            fontWeight: 700,
            letterSpacing: "0.18em",
            color: "#E4B96A",
            textTransform: "uppercase",
          }}
        >
          SKYLINE ROOFTOP LOUNGE · SCBD
        </div>
        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 10,
            fontWeight: 700,
            color: "#FAF6EE",
            lineHeight: 1.2,
            marginTop: 1,
          }}
        >
          Citylight Cocktail &amp; Dinner
        </div>
        <div
          style={{
            fontSize: 5.4,
            fontWeight: 600,
            letterSpacing: "0.09em",
            color: "rgba(250, 246, 238, 0.78)",
            marginTop: 2,
          }}
        >
          Sabtu, 19 Sep 2026 · 18.30 WIB
        </div>

        {/* Warm Brass Skyscraper Wax Seal Stamped on Right Side of Glass Bar */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/twilight-skyline-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 6,
            top: "50%",
            transform: "translateY(-50%)",
            width: 33,
            height: 33,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 8px rgba(4, 10, 20, 0.62))",
          }}
        />
      </div>
    </div>
  );
}
