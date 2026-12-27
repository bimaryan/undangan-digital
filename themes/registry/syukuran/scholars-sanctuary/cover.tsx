import React from "react";

/**
 * Authentic Syukuran Catalog Card Silhouette — Midnight Teal, Celestial Brass & Slate Linen Keepsake:
 * Consistent with the Syukuran Keepsake Folio family (Harvest & Hearth, Pendopo Syukur),
 * deeply personalized to Scholar's Sanctuary:
 * - Full-bleed Midnight-Teal & Burnished-Gold Celestial Star-Map Woven Linen backdrop
 * - Left Midnight-Teal Stitched Leather Spine (#1E5061 -> #102B36)
 * - Top-Left Deep Slate-Navy & Gold tag ("WALIMATUL SYUKUR", top-right clear for DEMO AKTIF)
 * - Upper Burnished-Gold framed sunlit Islamic Library, Open Manuscript Book, Brass Astrolabe
 *   & Golden Dawn Mosque photograph
 * - Overlapping embossed Burnished-Gold Astrolabe-Compass Wax Seal on the top-right seam
 * - Lower Pearl Ivory cotton gratitude plaque with "الْحَمْدُ لِلَّهِ", single-line headline,
 *   scholar subtitle, and Midnight-Teal & Eucalyptus-dot date pill.
 */
export default function ScholarsSanctuaryCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#142B35",
        backgroundImage: 'url("/images/scholars-sanctuary-linen-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 10px 10px 18px",
      }}
    >
      {/* Left Midnight-Teal Stitched Leather Spine (Authentic Syukuran Keepsake Family Silhouette) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 11,
          background: "linear-gradient(180deg, #215768 0%, #163A47 52%, #0E2630 100%)",
          borderRight: "1px dashed rgba(242, 212, 140, 0.78)",
          boxShadow: "2px 0 8px rgba(8, 18, 24, 0.52)",
          zIndex: 4,
        }}
      />

      {/* Subtle Midnight-Teal Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(12,26,34,0.24) 0%, rgba(12,26,34,0.08) 46%, rgba(10,22,29,0.48) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Top-Left Midnight Teal & Gold Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(22, 56, 68, 0.94)",
            border: "0.8px solid rgba(223, 180, 84, 0.78)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.1,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#F8E7BE",
            boxShadow: "0 3px 8px rgba(8, 18, 24, 0.42)",
          }}
        >
          <span style={{ color: "#DFB454" }}>✦</span>
          <span>WALIMATUL SYUKUR</span>
        </span>
      </div>

      {/* Upper Panoramic Burnished-Gold Framed Islamic Library, Open Book & Astrolabe Photo */}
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
          background: "linear-gradient(155deg, #DFB454 0%, #A97A22 58%, #1C3E4C 100%)",
          border: "1.3px solid rgba(246, 220, 150, 0.82)",
          boxShadow: "0 10px 20px rgba(8, 18, 24, 0.5)",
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
            background: "#132630",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/scholars-sanctuary-editorial-cover.jpg"
            alt="Scholar's Sanctuary — Perpustakaan, Buku Terbuka & Astrolabe Fajar"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 58%",
              display: "block",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(14,28,36,0.08) 0%, transparent 48%, rgba(14,28,36,0.28) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Lower Pearl Ivory Cotton Gratitude Plaque + Overlapping Gold Astrolabe Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "6px 6px 10px 10px",
          background: "linear-gradient(180deg, #FCF9F2 0%, #F2ECE0 100%)",
          border: "1.3px solid rgba(201, 154, 59, 0.82)",
          boxShadow:
            "0 8px 18px rgba(8, 18, 24, 0.44), inset 0 0 0 2px rgba(255, 253, 249, 0.88)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2,
        }}
      >
        {/* Embossed Celestial Brass Astrolabe Wax Seal Anchored on Top-Right Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/scholars-sanctuary-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 8,
            top: -17,
            width: 34,
            height: 34,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 6px rgba(10, 22, 30, 0.5))",
          }}
        />

        {/* Arabic Alhamdulillah Line */}
        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9.8,
            fontWeight: 700,
            color: "#A97A22",
            lineHeight: 1.08,
          }}
        >
          الْحَمْدُ لِلَّهِ
        </div>

        {/* Crisp Single-Line Syukuran Event Title */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 8.9,
            fontWeight: 700,
            letterSpacing: "0.025em",
            color: "#153440",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          SCHOLAR&apos;S SANCTUARY
        </div>

        {/* Subtitle & Midnight Teal / Eucalyptus Date Strip */}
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
              color: "#4B685B",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Nadia Rahmawati, S.Kom.
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2px 7px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #163844 0%, #102731 100%)",
              border: "0.7px solid rgba(223, 180, 84, 0.78)",
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#F8E7BE",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 3.5,
                height: 3.5,
                borderRadius: "50%",
                background: "#88A090",
                display: "inline-block",
              }}
            />
            <span>25 JUL 2026</span>
          </span>
        </div>
      </div>
    </div>
  );
}
