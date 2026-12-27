import React from "react";

/**
 * Authentic Syukuran Catalog Card Silhouette — Cobalt Blue, Saffron Amber & Brushed Silver:
 * Consistent with the Syukuran Keepsake Folio family, deeply personalized to Cobalt & Saffron Suite:
 * - Full-bleed Matte Cobalt Blue & Saffron-Silver Islamic Geometric Star Lattice backdrop
 * - Left Cobalt Blue Stitched Leather Spine (#245291 -> #122B50) with brushed-silver stitch
 * - Top-Left Deep Navy & Saffron-Gold tag ("WALIMATUL SYUKUR", top-right clear for DEMO AKTIF)
 * - Upper Saffron-Amber & Silver framed Sunlit Islamic Courtyard, Overhead Stained-Glass Skylight,
 *   White Mosque Dome & Cobalt Reflecting Pool photograph
 * - Overlapping embossed Brushed-Silver Star & Crescent Wax Seal on the top-right seam
 * - Lower Crisp Chalk Ivory cotton gratitude plaque with "الْحَمْدُ لِلَّهِ", single-line title,
 *   foundation subtitle, and Cobalt Blue & Saffron-dot date pill.
 */
export default function CobaltSaffronSuiteCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#193A6B",
        backgroundImage: 'url("/images/cobalt-saffron-lattice-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 10px 10px 18px",
      }}
    >
      {/* Left Cobalt Blue Stitched Leather Spine (Authentic Syukuran Keepsake Family) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 11,
          background: "linear-gradient(180deg, #27589B 0%, #1B4075 52%, #112A4F 100%)",
          borderRight: "1px dashed rgba(218, 226, 238, 0.84)",
          boxShadow: "2px 0 8px rgba(10, 22, 42, 0.48)",
          zIndex: 4,
        }}
      />

      {/* Subtle Deep Navy Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(14,32,60,0.2) 0%, rgba(14,32,60,0.05) 46%, rgba(10,24,46,0.44) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Top-Left Deep Navy & Saffron-Gold Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(18, 43, 80, 0.94)",
            border: "0.8px solid rgba(235, 179, 68, 0.84)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.1,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#FBF7EE",
            boxShadow: "0 3px 8px rgba(10, 22, 42, 0.38)",
          }}
        >
          <span style={{ color: "#F2B94B" }}>✦</span>
          <span>WALIMATUL SYUKUR</span>
        </span>
      </div>

      {/* Upper Saffron-Amber & Silver Framed Courtyard, Skylight & Cobalt Reflecting Pool Photo */}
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
          background: "linear-gradient(155deg, #F0B84A 0%, #C7841E 54%, #9EA8B8 100%)",
          border: "1.3px solid rgba(251, 249, 244, 0.88)",
          boxShadow: "0 10px 20px rgba(10, 22, 42, 0.44)",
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
            background: "#E8E6DF",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/cobalt-saffron-editorial-cover.jpg"
            alt="Cobalt & Saffron Suite — Pelataran Masjid, Langit Kaca Saffron & Kolam Pantul Kobalt"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 48%",
              display: "block",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(16,38,72,0.06) 0%, transparent 50%, rgba(16,38,72,0.24) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Lower Crisp Chalk Ivory Plaque + Overlapping Brushed-Silver Star & Crescent Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "6px 6px 10px 10px",
          background: "linear-gradient(180deg, #FDFDFB 0%, #F1F2EE 100%)",
          border: "1.3px solid rgba(188, 196, 208, 0.9)",
          boxShadow:
            "0 8px 18px rgba(10, 22, 42, 0.42), inset 0 0 0 2px rgba(255, 255, 255, 0.92)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2,
        }}
      >
        {/* Embossed Brushed-Silver Star & Crescent Wax Seal Anchored on Top-Right Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cobalt-saffron-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 8,
            top: -17,
            width: 34,
            height: 34,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(14, 30, 56, 0.46))",
          }}
        />

        {/* Arabic Alhamdulillah Line */}
        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9.8,
            fontWeight: 700,
            color: "#C4821D",
            lineHeight: 1.08,
          }}
        >
          الْحَمْدُ لِلَّهِ
        </div>

        {/* Crisp Single-Line Syukuran Theme Title */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 8.6,
            fontWeight: 700,
            letterSpacing: "0.025em",
            color: "#153462",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          COBALT &amp; SAFFRON SUITE
        </div>

        {/* Subtitle & Cobalt Blue / Saffron-Dot Date Strip */}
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
              color: "#4F5E72",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Yayasan Masjid Al-Barakah
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2px 7px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #1E4680 0%, #122C52 100%)",
              border: "0.7px solid rgba(214, 222, 234, 0.82)",
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#FAF8F2",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 3.5,
                height: 3.5,
                borderRadius: "50%",
                background: "#F0B646",
                display: "inline-block",
              }}
            />
            <span>10 OKT 2027</span>
          </span>
        </div>
      </div>
    </div>
  );
}
