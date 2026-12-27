import React from "react";

/**
 * Authentic Syukuran Catalog Card Silhouette — Celadon Jade, Pale Gold & Soft Peach Blush Keepsake:
 * Consistent with the Syukuran Keepsake Folio family (Harvest & Hearth, Pendopo Syukur,
 * Scholar's Sanctuary), deeply personalized to Celadon Pavilion:
 * - Full-bleed Matte Celadon Jade Silk & Pale-Gold Geometric Lotus Star-Lattice backdrop
 * - Left Celadon Jade Stitched Silk-Leather Spine (#567567 -> #3A5448)
 * - Top-Left Deep Celadon Jade & Pale Gold tag ("WALIMATUL SYUKUR", top-right clear for DEMO AKTIF)
 * - Upper Pale-Gold framed Wooden Pavilion, Arched Footbridge, Lotus Pond & Dawn Mosque diorama
 * - Overlapping embossed Pale-Gold Lotus & Crescent Wax Seal on the top-right seam
 * - Lower Ivory Cotton & Soft Peach-Blush gratitude plaque with "الْحَمْدُ لِلَّهِ", single-line
 *   headline, host subtitle, and Celadon Jade & Peach-Blush-dot date pill.
 */
export default function CeladonPavilionCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#6B897B",
        backgroundImage: 'url("/images/celadon-pavilion-silk-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 10px 10px 18px",
      }}
    >
      {/* Left Celadon Jade Stitched Spine (Authentic Syukuran Keepsake Family Silhouette) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 11,
          background: "linear-gradient(180deg, #628274 0%, #4A685B 52%, #354E43 100%)",
          borderRight: "1px dashed rgba(247, 232, 195, 0.85)",
          boxShadow: "2px 0 8px rgba(34, 52, 44, 0.36)",
          zIndex: 4,
        }}
      />

      {/* Subtle Celadon Jade & Mist Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(46,68,58,0.18) 0%, rgba(46,68,58,0.04) 46%, rgba(36,54,46,0.34) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Top-Left Celadon Jade & Pale Gold Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(53, 76, 66, 0.92)",
            border: "0.8px solid rgba(235, 214, 166, 0.85)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.1,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#FAF2DF",
            boxShadow: "0 3px 8px rgba(34, 52, 44, 0.28)",
          }}
        >
          <span style={{ color: "#EBD6A6" }}>✦</span>
          <span>WALIMATUL SYUKUR</span>
        </span>
      </div>

      {/* Upper Pale-Gold Framed Wooden Pavilion, Arched Footbridge & Lotus Pond Photo */}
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
          background: "linear-gradient(155deg, #E5CEA0 0%, #B89552 56%, #6F8E7F 100%)",
          border: "1.3px solid rgba(251, 245, 232, 0.9)",
          boxShadow: "0 10px 20px rgba(34, 52, 44, 0.3)",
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
            background: "#DCE3DC",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/celadon-pavilion-editorial-cover.jpg?v=2"
            alt="Celadon Pavilion — Paviliun Kayu, Jembatan Lengkung & Kolam Teratai"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 56%",
              display: "block",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(53,76,66,0.06) 0%, transparent 52%, rgba(53,76,66,0.2) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Lower Ivory Cotton & Soft Peach-Blush Gratitude Plaque + Overlapping Gold Lotus Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "6px 6px 10px 10px",
          background: "linear-gradient(180deg, #FDFBF7 0%, #F5EFE7 100%)",
          border: "1.3px solid rgba(197, 162, 90, 0.8)",
          boxShadow:
            "0 8px 18px rgba(34, 52, 44, 0.28), inset 0 0 0 2px rgba(255, 254, 250, 0.92)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2,
        }}
      >
        {/* Embossed Pale-Gold Lotus & Crescent Wax Seal Anchored on Top-Right Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celadon-pavilion-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 8,
            top: -17,
            width: 34,
            height: 34,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(46, 62, 52, 0.34))",
          }}
        />

        {/* Arabic Alhamdulillah Line */}
        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9.8,
            fontWeight: 700,
            color: "#A5823D",
            lineHeight: 1.08,
          }}
        >
          الْحَمْدُ لِلَّهِ
        </div>

        {/* Crisp Single-Line Syukuran Theme Title */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 9.1,
            fontWeight: 700,
            letterSpacing: "0.03em",
            color: "#354C42",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          CELADON PAVILION
        </div>

        {/* Subtitle & Celadon Jade / Soft Peach-Blush Date Strip */}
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
              color: "#5C786B",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Kel. Dr. Irfan Hakim &amp; dr. Annisa
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2px 7px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #4E6D60 0%, #375146 100%)",
              border: "0.7px solid rgba(235, 214, 166, 0.82)",
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#FAF2DF",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 3.5,
                height: 3.5,
                borderRadius: "50%",
                background: "#F0C9B6",
                display: "inline-block",
              }}
            />
            <span>08 AGU 2027</span>
          </span>
        </div>
      </div>
    </div>
  );
}
