import React from "react";

/**
 * Authentic Syukuran Catalog Card Silhouette — Smoked-Oak & Forest-Moss Gratitude Keepsake:
 * Distinct from Khitanan (centered pavilion/arch), Pernikahan (floral monogram), Ulang Tahun,
 * and Reuni & Kantor:
 * - Full-bleed real Smoked Oak wide-plank timber grain backdrop with a vertical Cognac-Tan
 *   stitched leather spine along the left edge.
 * - Upper panoramic Forest-Moss framed sunlit harvest hearth window displaying the crisp HD
 *   golden honey-wheat stalks, weathered oak beam, hanging brass lantern, valley & mosque.
 * - Overlapping embossed Antique-Gold Wheat Sheaf & Crescent Wax Seal resting on the seam.
 * - Lower Warm Ivory cotton gratitude plaque featuring Arabic "الْحَمْدُ لِلَّهِ", single-line
 *   event headline, and Forest-Moss & Honey-Gold date pill. Top-right stays clear for DEMO AKTIF.
 */
export default function HarvestHearthCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#3D2B1D",
        backgroundImage: 'url("/images/harvest-hearth-oak-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 10px 10px 18px",
      }}
    >
      {/* Left Cognac-Tan Stitched Leather Gratitude Spine (Authentic Syukuran Keepsake Silhouette) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 11,
          background: "linear-gradient(180deg, #9E6336 0%, #7C4823 52%, #63371A 100%)",
          borderRight: "1px dashed rgba(244, 214, 146, 0.72)",
          boxShadow: "2px 0 8px rgba(24, 14, 6, 0.45)",
          zIndex: 4,
        }}
      />

      {/* Subtle Warm Twilight Depth Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(24,16,8,0.18) 0%, rgba(24,16,8,0.06) 45%, rgba(22,14,6,0.42) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Top-Left Subtle Forest-Moss Gratitude Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(35, 57, 40, 0.92)",
            border: "0.8px solid rgba(228, 181, 90, 0.75)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.2,
            fontWeight: 700,
            letterSpacing: "0.16em",
            color: "#F8E7BF",
            boxShadow: "0 3px 8px rgba(18, 12, 6, 0.4)",
          }}
        >
          <span style={{ color: "#E4B55A" }}>☪</span>
          <span>SYUKURAN</span>
        </span>
      </div>

      {/* Upper Panoramic Forest-Moss Framed Harvest & Hearth Photograph */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "100%",
          flex: "1 1 auto",
          minHeight: 0,
          margin: "6px 0 -8px",
          padding: 4,
          borderRadius: "10px 10px 4px 4px",
          background: "linear-gradient(155deg, #354F39 0%, #223526 100%)",
          border: "1.3px solid rgba(228, 181, 90, 0.8)",
          boxShadow: "0 10px 20px rgba(18, 12, 6, 0.48)",
          display: "flex",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: "7px 7px 2px 2px",
            overflow: "hidden",
            background: "#2C2218",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/harvest-hearth-editorial-cover.jpg"
            alt="Harvest & Hearth Syukuran"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 42%",
              display: "block",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(24,18,10,0.08) 0%, transparent 45%, rgba(28,20,12,0.28) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Lower Warm Ivory Cotton Gratitude Plaque + Overlapping Gold Wheat Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "6px 6px 10px 10px",
          background: "linear-gradient(180deg, #FCF8EE 0%, #F3EBDC 100%)",
          border: "1.3px solid rgba(184, 132, 53, 0.78)",
          boxShadow:
            "0 8px 18px rgba(18, 12, 6, 0.42), inset 0 0 0 2px rgba(255, 253, 248, 0.84)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2,
        }}
      >
        {/* Antique-Gold Wheat Sheaf & Crescent Wax Seal Anchored on Top-Right Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/harvest-hearth-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 8,
            top: -17,
            width: 33,
            height: 33,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(20, 14, 6, 0.48))",
          }}
        />

        {/* Arabic Alhamdulillah Gratitude Line */}
        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9.8,
            fontWeight: 700,
            color: "#9C6E24",
            lineHeight: 1.05,
          }}
        >
          الْحَمْدُ لِلَّهِ
        </div>

        {/* Crisp Single-Line Syukuran Event Title */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 9.4,
            fontWeight: 700,
            letterSpacing: "0.025em",
            color: "#1F3524",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          TASYAKURAN RUMAH BARU
        </div>

        {/* Subtitle & Forest Moss Date Strip */}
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
              fontSize: 6.8,
              fontWeight: 600,
              color: "#8B542B",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Kel. Bpk. H. Ridwan
          </span>
          <span
            style={{
              padding: "2px 7px",
              borderRadius: 999,
              background: "#263D2B",
              border: "0.7px solid rgba(228, 181, 90, 0.68)",
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.11em",
              color: "#F9E7BE",
              whiteSpace: "nowrap",
            }}
          >
            27 DES 2026
          </span>
        </div>
      </div>
    </div>
  );
}
