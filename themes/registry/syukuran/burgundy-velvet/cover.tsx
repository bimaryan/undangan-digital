import React from "react";

/**
 * Authentic Syukuran Catalog Card Silhouette — Deep Burgundy Velvet, Antique Gold & Parchment Cream:
 * Consistent with the Syukuran Keepsake Folio family, deeply personalized to Burgundy Velvet:
 * - Full-bleed Deep Burgundy Wine Velvet & Antique-Gold Damask backdrop
 * - Left Deep Burgundy Stitched Leather Spine (#721F30 -> #3C0D17) with antique-gold stitch
 * - Top-Left Wine Burgundy & Antique-Gold tag ("WALIMATUL SYUKUR", top-right clear for DEMO AKTIF)
 * - Upper Antique-Gold framed Classic Mahogany Reading Study, Wingback Armchair, Brass Lamp
 *   & Arched Sunset Garden Window photograph
 * - Overlapping embossed Antique-Gold Pocket Watch & Laurel Wax Seal on the top-right seam
 * - Lower Parchment Cream cotton gratitude plaque with "الْحَمْدُ لِلَّهِ", single-line headline,
 *   host subtitle, and Wine Burgundy & Antique-Gold date pill.
 */
export default function BurgundyVelvetCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#4A121E",
        backgroundImage: 'url("/images/burgundy-velvet-damask-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 10px 10px 18px",
      }}
    >
      {/* Left Deep Burgundy Stitched Leather Spine (Authentic Syukuran Keepsake Family) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 11,
          background: "linear-gradient(180deg, #731F30 0%, #521422 52%, #340B14 100%)",
          borderRight: "1px dashed rgba(235, 203, 134, 0.82)",
          boxShadow: "2px 0 8px rgba(24, 5, 10, 0.56)",
          zIndex: 4,
        }}
      />

      {/* Subtle Wine Velvet Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(32,7,13,0.22) 0%, rgba(32,7,13,0.06) 46%, rgba(24,5,10,0.48) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Top-Left Deep Burgundy & Antique Gold Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(62, 14, 24, 0.94)",
            border: "0.8px solid rgba(223, 184, 107, 0.82)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.1,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#F9EBC8",
            boxShadow: "0 3px 8px rgba(24, 5, 10, 0.44)",
          }}
        >
          <span style={{ color: "#DFB86B" }}>✦</span>
          <span>WALIMATUL SYUKUR</span>
        </span>
      </div>

      {/* Upper Antique-Gold Framed Classic Mahogany Study & Sunset Garden Window Photo */}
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
          background: "linear-gradient(155deg, #DFB86B 0%, #9E7730 58%, #4A121E 100%)",
          border: "1.3px solid rgba(249, 235, 200, 0.82)",
          boxShadow: "0 10px 22px rgba(24, 5, 10, 0.52)",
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
            background: "#26130D",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/burgundy-velvet-editorial-cover.jpg"
            alt="Burgundy Velvet — Ruang Baca Mahoni Klasik, Lampu Kuningan & Taman Senja"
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
                "linear-gradient(180deg, rgba(28,8,12,0.08) 0%, transparent 50%, rgba(28,8,12,0.3) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Lower Parchment Cream Cotton Plaque + Overlapping Gold Pocket Watch Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "6px 6px 10px 10px",
          background: "linear-gradient(180deg, #FDF9F1 0%, #F3EAD9 100%)",
          border: "1.3px solid rgba(184, 144, 66, 0.84)",
          boxShadow:
            "0 8px 18px rgba(24, 5, 10, 0.46), inset 0 0 0 2px rgba(255, 253, 248, 0.9)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2,
        }}
      >
        {/* Embossed Antique-Gold Pocket Watch & Laurel Wax Seal Anchored on Top-Right Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/burgundy-velvet-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 8,
            top: -17,
            width: 34,
            height: 34,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(32, 8, 12, 0.5))",
          }}
        />

        {/* Arabic Alhamdulillah Line */}
        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9.8,
            fontWeight: 700,
            color: "#9B742C",
            lineHeight: 1.08,
          }}
        >
          الْحَمْدُ لِلَّهِ
        </div>

        {/* Crisp Single-Line Syukuran Theme Title */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 9.2,
            fontWeight: 700,
            letterSpacing: "0.03em",
            color: "#4B1420",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          BURGUNDY VELVET
        </div>

        {/* Subtitle & Wine Burgundy / Antique Gold Date Strip */}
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
              color: "#6A4E3B",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Bapak H. Hendra Wijaya
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2px 7px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #5F1727 0%, #3E0D17 100%)",
              border: "0.7px solid rgba(223, 184, 107, 0.82)",
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#F9EBC8",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 3.5,
                height: 3.5,
                borderRadius: "50%",
                background: "#DFB86B",
                display: "inline-block",
              }}
            />
            <span>12 DES 2026</span>
          </span>
        </div>
      </div>
    </div>
  );
}
