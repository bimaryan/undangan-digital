import React from "react";

/**
 * Authentic Syukuran Catalog Card Silhouette — Obsidian Black, Charcoal Slate & Brushed Brass:
 * Consistent with the Syukuran Keepsake Folio family, deeply personalized to Sovereign Slate:
 * - Full-bleed Obsidian Black Matte Slate & Antique-Gold Islamic Geometric Star backdrop
 * - Left Stitched Obsidian Leather Spine (#24282F -> #101215) with brushed-brass stitch
 * - Top-Left Obsidian & Brushed-Brass tag ("WALIMATUL SYUKUR", top-right clear for DEMO AKTIF)
 * - Upper Brushed-Brass framed Modern Dark-Slate Atelier Facade, Glowing Brass Lanterns,
 *   Zen Dry Garden & Twilight Crescent photograph
 * - Overlapping embossed Brushed-Brass Arch Gate & Crescent Wax Seal on the top-right seam
 * - Lower Obsidian Black & Antique-Gold gratitude plaque with warm-ivory "الْحَمْدُ لِلَّهِ",
 *   crisp brushed-brass single-line title, muted-eucalyptus subtitle & brass-rimmed date pill.
 */
export default function SovereignSlateCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#141619",
        backgroundImage: 'url("/images/sovereign-slate-star-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px 10px 10px 18px",
      }}
    >
      {/* Left Obsidian Black Stitched Leather Spine (Authentic Syukuran Keepsake Family) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 11,
          background: "linear-gradient(180deg, #2B3038 0%, #191C21 52%, #0E1013 100%)",
          borderRight: "1px dashed rgba(224, 191, 116, 0.8)",
          boxShadow: "2px 0 8px rgba(0, 0, 0, 0.62)",
          zIndex: 4,
        }}
      />

      {/* Subtle Obsidian Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(10,12,15,0.24) 0%, rgba(10,12,15,0.06) 46%, rgba(8,10,13,0.52) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Top-Left Obsidian & Brushed Brass Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(18, 20, 24, 0.94)",
            border: "0.8px solid rgba(200, 162, 82, 0.82)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.1,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#F3DFAB",
            boxShadow: "0 3px 8px rgba(0, 0, 0, 0.48)",
          }}
        >
          <span style={{ color: "#E0BF74" }}>✦</span>
          <span>WALIMATUL SYUKUR</span>
        </span>
      </div>

      {/* Upper Brushed-Brass Framed Modern Slate Atelier Facade & Zen Garden Photograph */}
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
          background: "linear-gradient(155deg, #E0BF74 0%, #9B7830 56%, #24282F 100%)",
          border: "1.3px solid rgba(243, 223, 171, 0.8)",
          boxShadow: "0 10px 22px rgba(0, 0, 0, 0.56)",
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
            background: "#13161B",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/sovereign-slate-editorial-cover.jpg"
            alt="Sovereign Slate — Fasad Atelier Modern Senja, Lentera Kuningan & Taman Zen"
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
                "linear-gradient(180deg, rgba(12,14,18,0.08) 0%, transparent 50%, rgba(10,12,15,0.34) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Lower Obsidian Black Cotton Plaque + Overlapping Brushed-Brass Arch Gate Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "6px 6px 10px 10px",
          background: "linear-gradient(180deg, #1B1E23 0%, #111317 100%)",
          border: "1.3px solid rgba(200, 162, 82, 0.82)",
          boxShadow:
            "0 8px 18px rgba(0, 0, 0, 0.54), inset 0 0 0 2px rgba(243, 223, 171, 0.14)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2,
        }}
      >
        {/* Embossed Brushed-Brass Arch Gate & Crescent Wax Seal Anchored on Top-Right Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sovereign-slate-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 8,
            top: -17,
            width: 34,
            height: 34,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 7px rgba(0, 0, 0, 0.65))",
          }}
        />

        {/* Arabic Alhamdulillah Line */}
        <div
          style={{
            fontFamily: '"Amiri", Georgia, serif',
            fontSize: 9.8,
            fontWeight: 700,
            color: "#E0BF74",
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
            letterSpacing: "0.04em",
            color: "#F9F4E8",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          SOVEREIGN SLATE
        </div>

        {/* Subtitle & Brushed Brass / Eucalyptus Date Strip */}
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
              color: "#9DB5A6",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Atelier &amp; Kantor Baru · Jakarta
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2px 7px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #C8A252 0%, #96722B 100%)",
              border: "0.7px solid rgba(250, 236, 198, 0.82)",
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#121418",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 3.5,
                height: 3.5,
                borderRadius: "50%",
                background: "#16181C",
                display: "inline-block",
              }}
            />
            <span>14 NOV 2026</span>
          </span>
        </div>
      </div>
    </div>
  );
}
