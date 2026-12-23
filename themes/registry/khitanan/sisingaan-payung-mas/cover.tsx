import React from "react";

/**
 * Unique Sisingaan & Payung Mas Catalog Card Silhouette — Royal Sundanese Ceremonial Canopy:
 * - Full-bleed luminous Royal Marigold & Turmeric Tenun Songket silk brocade backdrop
 *   bordered by fine emerald-and-gold woven trims (bright, festive, 100% distinct from all 7 others).
 * - Top scalloped golden Payung Kebesaran valance trim & festive triangular bunting accents
 *   on the upper-left (keeping top-right completely calm & clear for the DEMO AKTIF pill).
 * - Center rounded Sundanese ceremonial arch framing the razor-sharp HD Sisingaan & 3-Tier
 *   Payung Mas courtyard photograph.
 * - Bottom Terracotta-Coral & Warm Ivory Ceremonial Banner anchored by the embossed Gold
 *   Gunungan & Payung Wax Seal on the left shoulder, crisp single-line name, and emerald date pill.
 */
export default function SisingaanPayungMasCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#C88212",
        backgroundImage: 'url("/images/sisingaan-songket-tile.jpg")',
        backgroundSize: "172px 172px",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 10px 9px",
      }}
    >
      {/* Warm Sunlit Marigold Depth Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(255,248,218,0.08) 20%, rgba(112,52,12,0.44) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Emerald & Polished Gold Double Woven Frame */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 12,
          border: "1.4px solid rgba(255, 232, 154, 0.86)",
          boxShadow: "inset 0 0 0 2.5px rgba(26, 78, 51, 0.56)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Top-Left Mini Royal Payung Mas & Jasmine Accent (Top-Right stays 100% clear for DEMO AKTIF) */}
      <div
        aria-hidden="true"
        style={{
          position: "relative",
          zIndex: 4,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          paddingLeft: 4,
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "2.5px 8px",
            borderRadius: 999,
            background: "rgba(26, 78, 51, 0.9)",
            border: "0.8px solid rgba(255, 230, 150, 0.8)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.4,
            fontWeight: 700,
            letterSpacing: "0.16em",
            color: "#FFF4CE",
            boxShadow: "0 3px 8px rgba(40, 22, 6, 0.35)",
          }}
        >
          <span style={{ color: "#F6C84C" }}>✦</span>
          <span>SUNDA HERITAGE</span>
        </span>
      </div>

      {/* Center Warm-Ivory & Emerald Beveled Sundanese Ceremonial Arch Window */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "91%",
          flex: "1 1 auto",
          minHeight: 0,
          margin: "5px 0 -11px",
          padding: 4,
          borderRadius: "42% 42% 12px 12px / 24% 24% 12px 12px",
          background: "linear-gradient(180deg, #FFFDF6 0%, #F7E8C2 100%)",
          border: "1.6px solid #FFE28C",
          boxShadow:
            "0 12px 24px rgba(56, 26, 6, 0.45), inset 0 0 0 1.5px rgba(34, 102, 66, 0.44)",
          display: "flex",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: "40% 40% 9px 9px / 22% 22% 9px 9px",
            overflow: "hidden",
            background: "#6A3B12",
            border: "1px solid rgba(214, 92, 59, 0.56)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/sisingaan-editorial-cover.jpg"
            alt="Sisingaan & Payung Mas Sunda"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 44%",
              display: "block",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(64,30,6,0.12) 0%, transparent 28%, rgba(56,24,6,0.22) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Bottom Terracotta-Coral & Warm Ivory Ceremonial Banner Pedestal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "96%",
          borderRadius: 12,
          background:
            "linear-gradient(155deg, rgba(255, 252, 243, 0.98) 0%, rgba(250, 240, 214, 0.98) 100%)",
          border: "1.4px solid #D65C3B",
          boxShadow:
            "0 10px 20px rgba(56, 24, 6, 0.42), inset 0 0 0 1.5px rgba(232, 168, 36, 0.52)",
          padding: "8px 10px 7px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 2,
        }}
      >
        {/* Embossed Gold Gunungan & Payung Wax Seal on Top-Left Shoulder */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sisingaan-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 6,
            top: -15,
            width: 31,
            height: 31,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(56, 24, 6, 0.45))",
          }}
        />

        {/* Delicate Jasmine White Blossom Dot at Top Center Rim */}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -4.5,
            left: "50%",
            transform: "translateX(-50%) rotate(45deg)",
            width: 8,
            height: 8,
            background: "#266945",
            border: "1.3px solid #FFE28C",
          }}
        />

        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9,
            fontWeight: 700,
            color: "#D65C3B",
            lineHeight: 1.05,
          }}
        >
          بَارَكَ اللَّهُ فِيكُمْ
        </div>

        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 10.1,
            fontWeight: 700,
            letterSpacing: "0.03em",
            color: "#1B4D31",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "100%",
          }}
        >
          PRABU RAYYAN AL-FARIZY
        </div>

        <div
          style={{
            marginTop: 1.5,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "2.5px 9px",
            borderRadius: 999,
            background: "linear-gradient(135deg, #276E47 0%, #194E31 100%)",
            border: "0.8px solid rgba(255, 226, 140, 0.72)",
            fontSize: 6.1,
            fontWeight: 700,
            letterSpacing: "0.13em",
            color: "#FFF7DF",
            whiteSpace: "nowrap",
          }}
        >
          <span>19 SEP 2026</span>
          <span style={{ color: "#F6C84C" }}>✦</span>
          <span>PAYUNG MAS</span>
        </div>
      </div>
    </div>
  );
}
