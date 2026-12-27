import React from "react";

/**
 * Authentic Syukuran Catalog Card Silhouette — Baked Terracotta, Fig Plum & Aged Bronze:
 * Consistent with the Syukuran Keepsake Folio family (completing all 8 Syukuran themes),
 * deeply personalized to Fig & Hearth Suite:
 * - Full-bleed Baked Terracotta & Fig-Plum Botanical Geometric Star backdrop
 * - Left Velvet Fig-Plum Stitched Leather Spine (#69304E -> #3E1A2D) with antique-bronze stitch
 * - Top-Left Velvet Plum & Aged-Bronze tag ("WALIMATUL SYUKUR", top-right clear for DEMO AKTIF)
 * - Upper Aged-Bronze framed Terracotta Brick Fig Archway & Lantern-Lit Family Banquet Courtyard
 * - Overlapping embossed Aged-Bronze Fig Leaf & Crescent Wax Seal on the top-right seam
 * - Lower Ivory Cotton gratitude plaque with "الْحَمْدُ لِلَّهِ", single-line headline,
 *   family subtitle, and Velvet Plum & Terracotta-dot date pill.
 */
export default function FigHearthSuiteCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#9B4E36",
        backgroundImage: 'url("/images/fig-hearth-velvet-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 10px 10px 18px",
      }}
    >
      {/* Left Fig-Purple Velvet Stitched Spine (Authentic Syukuran Keepsake Family) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 11,
          background: "linear-gradient(180deg, #6E3352 0%, #52233C 52%, #381628 100%)",
          borderRight: "1px dashed rgba(244, 223, 180, 0.84)",
          boxShadow: "2px 0 8px rgba(42, 16, 28, 0.48)",
          zIndex: 4,
        }}
      />

      {/* Subtle Terracotta-Plum Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(56,22,38,0.18) 0%, rgba(56,22,38,0.04) 46%, rgba(44,18,28,0.42) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Top-Left Velvet Plum & Aged Bronze Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "2.5px 8px",
            borderRadius: 4,
            background: "rgba(74, 30, 54, 0.94)",
            border: "0.8px solid rgba(224, 186, 120, 0.82)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.1,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#FBF3E2",
            boxShadow: "0 3px 8px rgba(42, 16, 28, 0.4)",
          }}
        >
          <span style={{ color: "#E0BA78" }}>✦</span>
          <span>WALIMATUL SYUKUR</span>
        </span>
      </div>

      {/* Upper Aged-Bronze Framed Brick Fig Archway & Family Banquet Courtyard Photo */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "100%",
          flex: "1 1 auto",
          minHeight: 0,
          margin: "6px 0 -8px",
          padding: 4,
          borderRadius: "16px 16px 4px 4px",
          background: "linear-gradient(155deg, #D5AA64 0%, #9E7238 56%, #5B2843 100%)",
          border: "1.3px solid rgba(251, 243, 226, 0.86)",
          boxShadow: "0 10px 20px rgba(42, 16, 28, 0.44)",
          display: "flex",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: "12px 12px 2px 2px",
            overflow: "hidden",
            background: "#3C2119",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/fig-hearth-editorial-cover.jpg"
            alt="Fig & Hearth Suite — Gerbang Bata Berbuah Ara & Meja Jamuan Keluarga Senja"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 52%",
              display: "block",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(44,18,28,0.08) 0%, transparent 50%, rgba(44,18,28,0.28) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Lower Ivory Cotton Plaque + Overlapping Aged-Bronze Fig Leaf Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "6px 6px 10px 10px",
          background: "linear-gradient(180deg, #FDFBF6 0%, #F4EEE3 100%)",
          border: "1.3px solid rgba(180, 134, 72, 0.84)",
          boxShadow:
            "0 8px 18px rgba(42, 16, 28, 0.4), inset 0 0 0 2px rgba(255, 253, 249, 0.92)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2,
        }}
      >
        {/* Embossed Aged-Bronze Fig Leaf & Crescent Wax Seal Anchored on Top-Right Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/fig-hearth-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 8,
            top: -17,
            width: 34,
            height: 34,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(46, 20, 28, 0.46))",
          }}
        />

        {/* Arabic Alhamdulillah Line */}
        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9.8,
            fontWeight: 700,
            color: "#A85639",
            lineHeight: 1.08,
          }}
        >
          الْحَمْدُ لِلَّهِ
        </div>

        {/* Crisp Single-Line Syukuran Theme Title */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 8.9,
            fontWeight: 700,
            letterSpacing: "0.025em",
            color: "#4B2037",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          FIG &amp; HEARTH SUITE
        </div>

        {/* Subtitle & Velvet Plum / Terracotta-Dot Date Strip */}
        <div
          style={{
            width: "100%",
            marginTop: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
          }}
        >
          <span
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 6.9,
              fontWeight: 600,
              color: "#6E5245",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Kel. H. Ahmad Dahlan &amp; Hj. Fatimah
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2px 7px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #5A2843 0%, #3E192D 100%)",
              border: "0.7px solid rgba(224, 186, 120, 0.82)",
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#FBF3E2",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 3.5,
                height: 3.5,
                borderRadius: "50%",
                background: "#D67A56",
                display: "inline-block",
              }}
            />
            <span>18 SEP 2027</span>
          </span>
        </div>
      </div>
    </div>
  );
}
