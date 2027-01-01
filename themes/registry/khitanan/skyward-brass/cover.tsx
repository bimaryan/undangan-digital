import React from "react";

/**
 * Skyward & Brass Catalog Card — 7-Asset Miniature Vintage Aviation Hangar Portal:
 * - Sunlit golden cloud terrace framed by the riveted antique brass & cognac leather
 *   hangar arch portal with open brass trusses.
 * - Hero classic slate-blue & brass biplane soaring inside the arch, flanked at the base
 *   by stacked cognac leather aviator trunks and antique brass globe & compass.
 * - Single-line "Skyward & Brass" footer plaque; top-right corner kept 100% clear
 *   for catalog highlight / DEMO AKTIF badges.
 */
export default function SkywardBrassCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#2C4256",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
      }}
    >
      {/* Layer 1: Sunlit Mountain Clouds & Aviation Terrace */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/skyward-brass/sb-skyward-world.jpg"
        alt="Skyward & Brass Aviation Horizon"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 46%",
          display: "block",
          zIndex: 1,
        }}
      />

      {/* Soft Skyward Contrast Gradient */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(30,46,62,0.16) 0%, rgba(30,46,62,0.08) 44%, rgba(22,34,46,0.78) 100%)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Layer 2: Riveted Antique Brass & Cognac Leather Hangar Portal Arch (Proportional, zero stretch) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/skyward-brass/sb-hangar-portal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 4,
          left: "50%",
          transform: "translateX(-50%)",
          width: "103%",
          maxWidth: "none",
          height: "auto",
          minHeight: "100%",
          objectFit: "cover",
          objectPosition: "center top",
          pointerEvents: "none",
          zIndex: 3,
          filter: "drop-shadow(0 6px 14px rgba(16,24,34,0.42))",
        }}
      />

      {/* Layer 3: Hero Classic Slate-Blue & Brass Biplane Soaring Across the Arch */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "18%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "64%",
          maxWidth: 164,
          pointerEvents: "none",
          zIndex: 4,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "52%",
            width: "125%",
            aspectRatio: "1.8 / 1",
            transform: "translate(-50%, -50%)",
            borderRadius: "999px",
            background:
              "radial-gradient(ellipse, rgba(255,244,212,0.6) 0%, rgba(164,198,224,0.24) 48%, transparent 74%)",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/skyward-brass/sb-vintage-biplane.png"
          alt=""
          style={{
            position: "relative",
            width: "100%",
            height: "auto",
            display: "block",
            filter: "drop-shadow(0 8px 14px rgba(18,28,38,0.48))",
          }}
        />
      </div>

      {/* Layer 4: Foreground Left (Cognac Leather Trunks) & Right (Brass Globe & Compass) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/skyward-brass/sb-leather-trunk-left.png"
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
          filter: "drop-shadow(0 8px 14px rgba(16,24,34,0.46))",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/skyward-brass/sb-brass-globe-right.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          right: "-4%",
          bottom: "15%",
          width: "37%",
          maxWidth: 102,
          height: "auto",
          pointerEvents: "none",
          zIndex: 5,
          filter: "drop-shadow(0 8px 14px rgba(16,24,34,0.46))",
        }}
      />

      {/* Layer 5: Vintage Slate-Blue & Burnished Brass Single-Line Footer Plaque */}
      <div
        style={{
          position: "relative",
          zIndex: 6,
          margin: "0 10px 10px",
          padding: "9px 10px 8px",
          borderRadius: 12,
          background:
            "linear-gradient(150deg, rgba(44,66,86,0.95) 0%, rgba(28,43,58,0.97) 100%)",
          border: "1.2px solid rgba(237,208,140,0.84)",
          boxShadow:
            "0 8px 20px rgba(16,24,34,0.46), inset 0 0 0 1.5px rgba(130,83,53,0.34)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: "0.52rem",
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#E8C97A",
            marginBottom: 2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          WALIMATUL KHITAN · AVIATION
        </div>
        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: "clamp(0.96rem, 3.8vw, 1.18rem)",
            fontWeight: 700,
            lineHeight: 1.12,
            color: "#FFF9EC",
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
          }}
        >
          Skyward &amp; Brass
        </div>
        <div
          style={{
            width: 46,
            height: 1.5,
            margin: "4px auto 0",
            background: "linear-gradient(90deg, transparent, #EDD08C, #825335, #EDD08C, transparent)",
          }}
        />
      </div>
    </div>
  );
}
