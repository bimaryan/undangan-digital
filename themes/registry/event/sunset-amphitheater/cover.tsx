import React from "react";

/**
 * Authentic Event Category Catalog Card Silhouette — "Event Stage Ticket & Recessed Diorama Stub"
 * Deeply personalized for Sunset Amphitheater (Golden Hour Fest / Konser Senja Outdoor):
 * - Full-bleed Twilight Indigo & Sand-Gold Sunburst architectural foil backdrop
 * - Top-Left Terracotta & Sand-Gold "● GOLDEN HOUR" tag (top-right 100% clear for DEMO AKTIF)
 * - Upper Recessed Widescreen Ubud Hillside Sunset Amphitheater frame in warm brass-terracotta bevel
 * - Signature Event Ticket Perforation Seam with left/right semicircular stub notches
 * - Lower Sand Cream Cotton Ticket Stub plaque with miniature sunburst crest,
 *   single-line headline, venue/festival subtitle, terracotta-indigo date pill,
 *   and overlapping Antique-Bronze Sunset Stage Wax Seal.
 */
export default function SunsetAmphitheaterCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#34385D",
        backgroundImage: 'url("/images/sunset-amphitheater-indigo-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px",
      }}
    >
      {/* Subtle Twilight-to-Amber Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(36,38,68,0.22) 0%, rgba(36,38,68,0.04) 48%, rgba(62,32,26,0.38) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Precision Sand-Gold Outer Hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 10,
          border: "0.8px solid rgba(231, 196, 126, 0.42)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Top-Left Sunset Event Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            borderRadius: 999,
            background: "rgba(182, 92, 62, 0.94)",
            border: "0.8px solid rgba(251, 241, 218, 0.85)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.0,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#FBF7EE",
            boxShadow: "0 3px 8px rgba(34, 24, 38, 0.36)",
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#F6BE6A",
              boxShadow: "0 0 6px #F6BE6A",
              display: "inline-block",
            }}
          />
          <span>GOLDEN HOUR</span>
        </span>
      </div>

      {/* Upper Recessed Widescreen Ubud Sunset Amphitheater Stage Frame */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "100%",
          flex: "1 1 auto",
          minHeight: 0,
          margin: "6px 0 0",
          padding: 3.5,
          borderRadius: "8px 8px 3px 3px",
          background:
            "linear-gradient(145deg, #F6BE6A 0%, #C06747 46%, #8F4429 74%, #3B3F66 100%)",
          boxShadow: "0 10px 22px rgba(26, 22, 40, 0.44)",
          display: "flex",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: "5px 5px 1px 1px",
            overflow: "hidden",
            background: "#2C2B42",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/sunset-amphitheater-editorial-cover.jpg"
            alt="Sunset Amphitheater — Amfiteater Kayu Terbuka & Lampu Festoon Senja Ubud"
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
                "linear-gradient(180deg, rgba(36,38,68,0.08) 0%, transparent 50%, rgba(44,24,20,0.34) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Signature Event Ticket Perforation Seam with Semicircular Stub Notches */}
      <div
        aria-hidden="true"
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          height: 11,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#FAF5EA",
          borderLeft: "1px solid rgba(207, 162, 86, 0.72)",
          borderRight: "1px solid rgba(207, 162, 86, 0.72)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#35395E",
            border: "0.8px solid rgba(231, 196, 126, 0.72)",
          }}
        />
        <span
          style={{
            width: "82%",
            borderTop: "1px dashed rgba(192, 103, 71, 0.62)",
          }}
        />
        <span
          style={{
            position: "absolute",
            right: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#35395E",
            border: "0.8px solid rgba(231, 196, 126, 0.72)",
          }}
        />
      </div>

      {/* Lower Sand Cream Ticket Stub Plaque + Antique-Bronze Sunset Stage Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "0 0 8px 8px",
          background: "linear-gradient(180deg, #FDF9F1 0%, #F3E9D8 100%)",
          border: "1px solid rgba(207, 162, 86, 0.78)",
          borderTop: "none",
          boxShadow: "0 8px 18px rgba(26, 22, 40, 0.36)",
          padding: "7px 9px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2.5,
        }}
      >
        {/* Embossed Antique-Bronze Sunset Stage Wax Seal on Top-Right Stub Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sunset-amphitheater-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 7,
            top: -19,
            width: 32,
            height: 32,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 7px rgba(42, 26, 20, 0.42))",
          }}
        />

        {/* Mini Sunburst & Terracotta Kicker */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            maxWidth: "80%",
          }}
        >
          <svg
            viewBox="0 0 24 12"
            width="16"
            height="8"
            fill="none"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path d="M2 10 H22" stroke="#C06747" strokeWidth="1.2" />
            <path d="M7 10 A5 5 0 0 1 17 10" fill="#E89643" />
            <path d="M12 1 V4 M5 4 L7 6 M19 4 L17 6" stroke="#CFA256" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
          <span
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#B4593B",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            KONSER SENJA · FESTIVAL PASS
          </span>
        </div>

        {/* Crisp Single-Line Theme Headline */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 8.6,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: "#2E2F52",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          SUNSET AMPHITHEATER
        </div>

        {/* Venue Subtitle & Twilight Indigo Date Pill */}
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
              color: "#6C584D",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Golden Hour Fest · Ubud, Bali
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "2px 6.5px",
              borderRadius: 4,
              background: "linear-gradient(135deg, #3B3F66 0%, #2A2D4D 100%)",
              border: "0.6px solid rgba(231, 196, 126, 0.85)",
              fontSize: 5.2,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: "#FBF1DA",
              whiteSpace: "nowrap",
            }}
          >
            <span>24 JUL 2027</span>
          </span>
        </div>
      </div>
    </div>
  );
}
