import React from "react";

/**
 * Authentic Syukuran Catalog Card Silhouette — Batik Sogan, Royal Marigold & Tan-Leather Keepsake:
 * Shares the signature Syukuran Keepsake Folio family DNA with Harvest & Hearth
 * (full-bleed tactile heritage backdrop + left stitched leather binding spine +
 * panoramic framed scene + overlapping gold wax seal + lower left-aligned warm ivory
 * gratitude plaque), deeply personalized to Pendopo Syukur's exact reference palette:
 * - Full-bleed authentic Javanese Batik Sogan Kawung woven cloth backdrop
 * - Left Tan Saddle-Leather stitched binding spine (#B46D35 -> #854B1E)
 * - Top-left Royal Marigold gratitude tag (top-right stays 100% clear for DEMO AKTIF)
 * - Upper Royal Marigold framed sunlit Javanese Joglo Pendopo, Ronce Melati & Tumpeng photograph
 * - Overlapping embossed Royal-Marigold Gold Gunungan Wax Seal on the top-right seam
 * - Lower Warm Ivory cotton plaque featuring "بَارَكَ اللَّهُ فِيْكُمْ", single-line headline,
 *   Sogan host line, and Royal Marigold & Leaf-Green date pill.
 */
export default function PendopoSyukurCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#4A2912",
        backgroundImage: 'url("/images/pendopo-syukur-batik-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 10px 10px 18px",
      }}
    >
      {/* Left Tan Saddle-Leather Stitched Spine (Authentic Syukuran Keepsake Family Silhouette) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 11,
          background: "linear-gradient(180deg, #BA733B 0%, #945525 52%, #713D17 100%)",
          borderRight: "1px dashed rgba(252, 232, 174, 0.78)",
          boxShadow: "2px 0 8px rgba(34, 17, 6, 0.48)",
          zIndex: 4,
        }}
      />

      {/* Subtle Warm Sogan Depth Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(44,23,9,0.22) 0%, rgba(44,23,9,0.06) 46%, rgba(44,23,9,0.44) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Top-Left Royal Marigold Gratitude Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "linear-gradient(135deg, rgba(214, 147, 36, 0.96), rgba(176, 112, 18, 0.96))",
            border: "0.8px solid rgba(255, 244, 210, 0.78)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.1,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#FFFDF6",
            boxShadow: "0 3px 8px rgba(34, 17, 6, 0.36)",
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#FAF9F4",
              display: "inline-block",
            }}
          />
          <span>WALIMATUL SYUKUR</span>
        </span>
      </div>

      {/* Upper Panoramic Royal-Marigold Framed Sunlit Joglo Pendopo & Tumpeng Photograph */}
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
          background: "linear-gradient(155deg, #E2A535 0%, #B37214 55%, #754218 100%)",
          border: "1.3px solid rgba(252, 232, 174, 0.85)",
          boxShadow: "0 10px 20px rgba(34, 17, 6, 0.48)",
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
            background: "#3D210E",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/pendopo-syukur-editorial-cover.jpg?v=2"
            alt="Pendopo Syukur — Joglo, Ronce Melati & Tumpeng"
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
                "linear-gradient(180deg, rgba(44,23,9,0.06) 0%, transparent 48%, rgba(44,23,9,0.24) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Lower Warm Ivory Cotton Gratitude Plaque + Overlapping Gold Gunungan Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "6px 6px 10px 10px",
          background: "linear-gradient(180deg, #FFFDF8 0%, #F5ECDA 100%)",
          border: "1.3px solid rgba(212, 142, 31, 0.82)",
          boxShadow:
            "0 8px 18px rgba(34, 17, 6, 0.42), inset 0 0 0 2px rgba(255, 253, 248, 0.88)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2,
        }}
      >
        {/* Embossed Royal-Marigold Gold Gunungan Wax Seal Anchored on Top-Right Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/pendopo-syukur-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 8,
            top: -17,
            width: 34,
            height: 34,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(34, 17, 6, 0.48))",
          }}
        />

        {/* Arabic Barakallahu Fiikum Gratitude Line */}
        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9.8,
            fontWeight: 700,
            color: "#B37212",
            lineHeight: 1.08,
          }}
        >
          بَارَكَ اللَّهُ فِيْكُمْ
        </div>

        {/* Crisp Single-Line Syukuran Event Title */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 9.3,
            fontWeight: 700,
            letterSpacing: "0.025em",
            color: "#43230E",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          PENDOPO SYUKUR
        </div>

        {/* Host Subtitle & Royal Marigold / Sogan Date Strip */}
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
              color: "#7E4A22",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Kel. Raditya &amp; Nisa
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2px 7px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #5C3419 0%, #3E210E 100%)",
              border: "0.7px solid rgba(235, 181, 76, 0.78)",
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#FCE8B2",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 3.5,
                height: 3.5,
                borderRadius: "50%",
                background: "#6BB074",
                display: "inline-block",
              }}
            />
            <span>27 DES 2026</span>
          </span>
        </div>
      </div>
    </div>
  );
}
