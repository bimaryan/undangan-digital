import React from "react";

/**
 * Coastal Horizon Catalog Cover — Sunlit Bali Beachfront Pavilion Archway & Seaside Postcard.
 * Completely bespoke resort-magazine visual identity (no generic envelope/flat-lay paper stack).
 * Keeps top-right corner clear for the catalog "DEMO AKTIF" badge.
 */
export default function CoastalHorizonCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#F4EFE6",
        padding: 7,
        boxSizing: "border-box",
      }}
    >
      {/* Inner Sunlit Resort Frame */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 10,
          overflow: "hidden",
          border: "1px solid rgba(199, 165, 107, 0.72)",
          background: "#DFD5C5",
        }}
      >
        {/* Full-Bleed Architectural Travertine Beachfront Pavilion Overlooking Turquoise Ocean */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/coastal-horizon-resort-cover.jpg"
          alt="Coastal Horizon Seaside Beachfront Pavilion"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 36%",
            display: "block",
          }}
        />

        {/* Delicate Top-Left Maritime Coordinates Tag (keeps top-right clear for DEMO AKTIF) */}
        <div
          style={{
            position: "absolute",
            top: 9,
            left: 9,
            zIndex: 4,
            background: "rgba(255, 253, 249, 0.86)",
            border: "0.8px solid rgba(199, 165, 107, 0.72)",
            borderRadius: 999,
            padding: "3px 8px",
            fontSize: 5.5,
            fontWeight: 700,
            letterSpacing: "0.16em",
            color: "#2C3E50",
            textTransform: "uppercase",
            boxShadow: "0 3px 8px rgba(32, 42, 52, 0.14)",
          }}
        >
          8°47&apos;S · BALI
        </div>

        {/* Typographic Masthead Framed Naturally Inside the Sunlit Limestone Arch Sky */}
        <div
          style={{
            position: "absolute",
            top: "27%",
            left: "24%",
            right: "24%",
            zIndex: 4,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontSize: 5.2,
              fontWeight: 800,
              letterSpacing: "0.2em",
              color: "#8E6B32",
              textTransform: "uppercase",
              textShadow: "0 1px 6px rgba(255,253,249,0.95)",
            }}
          >
            COASTAL RETREAT
          </span>
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 13.5,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: "0.04em",
              color: "#1E3245",
              textShadow: "0 1px 10px rgba(255,253,249,0.98)",
            }}
          >
            ANNUAL
            <br />
            REUNION
          </div>
          <div
            style={{
              width: 28,
              height: 1,
              marginTop: 2,
              background: "linear-gradient(90deg, transparent, #B99252, transparent)",
            }}
          />
        </div>

        {/* Soft Bottom Coastal Mist Fade to Anchor Postcard Bar */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "38%",
            zIndex: 3,
            background:
              "linear-gradient(180deg, rgba(244,239,230,0) 0%, rgba(28,44,58,0.22) 55%, rgba(28,44,58,0.44) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Floating Bottom Seaside Resort Postcard Strip + Champagne Compass Wax Seal */}
        <div
          style={{
            position: "absolute",
            left: 9,
            right: 9,
            bottom: 9,
            zIndex: 5,
            background: "rgba(255, 253, 249, 0.94)",
            border: "1px solid rgba(199, 165, 107, 0.78)",
            borderRadius: 7,
            padding: "8px 42px 8px 10px",
            boxShadow: "0 10px 20px rgba(24, 34, 44, 0.28)",
          }}
        >
          {/* Decorative top coastal airmail stripe */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 2.5,
              borderRadius: "6px 6px 0 0",
              background:
                "repeating-linear-gradient(90deg, #2C3E50 0px, #2C3E50 8px, transparent 8px, transparent 12px, #C7A56B 12px, #C7A56B 20px, transparent 20px, transparent 24px)",
              opacity: 0.72,
            }}
          />
          <div
            style={{
              fontSize: 5.2,
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: "#5E7866",
              textTransform: "uppercase",
            }}
          >
            SUNSET BEACH PAVILION · BALI
          </div>
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 10.5,
              fontWeight: 700,
              color: "#1E3245",
              lineHeight: 1.18,
              marginTop: 1,
            }}
          >
            Seaside Gathering &amp; Sunset Gala
          </div>
          <div
            style={{
              fontSize: 5.5,
              fontWeight: 600,
              letterSpacing: "0.08em",
              color: "#607382",
              marginTop: 2,
            }}
          >
            Sabtu, 19 Sep 2026 · 16.00 WIB
          </div>

          {/* Champagne-Gold Compass Wax Seal Stamped on Lower-Right Corner */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/coastal-horizon-compass-seal.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              right: 6,
              top: "50%",
              transform: "translateY(-50%)",
              width: 31,
              height: 31,
              objectFit: "contain",
              filter: "drop-shadow(0 3px 6px rgba(42, 32, 18, 0.36))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
