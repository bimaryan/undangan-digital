import React from "react";

/**
 * Authentic Event Category Catalog Card Silhouette — "Event Stage Ticket & Recessed Diorama Stub"
 * Deeply personalized for Alabaster Ribbon (Charity Gala / Malam Amal):
 * - Full-bleed Dusty Blue & Pale-Gold Curved Ribbon-and-Star foil backdrop
 * - Top-Left serene Dusty-Blue & Pale-Gold "● CHARITY GALA" tag (top-right clear for DEMO AKTIF)
 * - Upper Recessed Widescreen Lantern Promenade frame in champagne-gold & pearl-ivory bevel
 * - Signature Event Ticket Perforation Seam with left/right semicircular stub notches
 * - Lower Luminous Alabaster & Dusty-Blue Ticket Stub plaque with pale-gold ribbon bow accent,
 *   single-line headline, charity subtitle, dusty-blue date pill, and overlapping
 *   Pale-Gold Ribbon & Lantern Wax Seal.
 */
export default function AlabasterRibbonCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#6A88A5",
        backgroundImage: 'url("/images/alabaster-ribbon-silk-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px",
      }}
    >
      {/* Airy Dusty-Blue Edge Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(44,68,94,0.18) 0%, rgba(44,68,94,0.03) 46%, rgba(36,56,78,0.34) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Precision Champagne-Gold Outer Hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 10,
          border: "0.8px solid rgba(246, 235, 208, 0.45)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Top-Left Charity Gala Event Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(251, 251, 248, 0.94)",
            border: "0.8px solid rgba(201, 173, 116, 0.85)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.0,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#385370",
            boxShadow: "0 3px 8px rgba(32, 52, 74, 0.25)",
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#C9AD74",
              display: "inline-block",
            }}
          />
          <span>CHARITY GALA</span>
        </span>
      </div>

      {/* Upper Recessed Widescreen Alabaster Pillared Lantern Promenade Frame */}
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
            "linear-gradient(145deg, #FBFBF8 0%, #DFC896 42%, #B59556 75%, #7E9BB5 100%)",
          boxShadow: "0 10px 22px rgba(34, 54, 76, 0.34)",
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
            background: "#DCE3EB",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/alabaster-ribbon-editorial-cover.jpg"
            alt="Alabaster Ribbon — Aula Pilar Putih, Tirai Sutra & Lentera Kaca Emas"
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
                "linear-gradient(180deg, rgba(40,60,84,0.06) 0%, transparent 52%, rgba(40,60,84,0.24) 100%)",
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
          background: "#F9F8F4",
          borderLeft: "1px solid rgba(201, 173, 116, 0.65)",
          borderRight: "1px solid rgba(201, 173, 116, 0.65)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#64819E",
            border: "0.8px solid rgba(201, 173, 116, 0.72)",
          }}
        />
        <span
          style={{
            width: "82%",
            borderTop: "1px dashed rgba(176, 146, 88, 0.65)",
          }}
        />
        <span
          style={{
            position: "absolute",
            right: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#64819E",
            border: "0.8px solid rgba(201, 173, 116, 0.72)",
          }}
        />
      </div>

      {/* Lower Alabaster White Ticket Stub Plaque + Pale-Gold Ribbon & Lantern Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "0 0 8px 8px",
          background: "linear-gradient(180deg, #FDFDFB 0%, #F3F1EC 100%)",
          border: "1px solid rgba(201, 173, 116, 0.72)",
          borderTop: "none",
          boxShadow: "0 8px 18px rgba(34, 54, 76, 0.3)",
          padding: "7px 9px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2.5,
        }}
      >
        {/* Embossed Pale-Gold Ribbon & Lantern Wax Seal on Top-Right Stub Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/alabaster-ribbon-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 7,
            top: -19,
            width: 32,
            height: 32,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 7px rgba(38, 56, 78, 0.38))",
          }}
        />

        {/* Mini Ribbon Bow & Champagne Kicker */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            maxWidth: "80%",
          }}
        >
          <svg
            viewBox="0 0 28 12"
            width="18"
            height="8"
            fill="none"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path
              d="M14 6 C10 1 4 2 4 6 C4 10 10 11 14 6 C18 1 24 2 24 6 C24 10 18 11 14 6 Z"
              stroke="#B59556"
              strokeWidth="1.2"
            />
            <circle cx="14" cy="6" r="1.5" fill="#C9AD74" />
          </svg>
          <span
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#9E824B",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            MALAM AMAL · GALA PASS
          </span>
        </div>

        {/* Crisp Single-Line Theme Headline */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 9.2,
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: "#2B445E",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          ALABASTER RIBBON
        </div>

        {/* Organizer Subtitle & Dusty Blue Date Pill */}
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
              color: "#5D6E80",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Yayasan Cahaya Harapan
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2px 6.5px",
              borderRadius: 4,
              background: "linear-gradient(135deg, #6E8CA8 0%, #4E6B87 100%)",
              border: "0.6px solid rgba(236, 216, 167, 0.85)",
              fontSize: 5.2,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: "#FBFBF8",
              whiteSpace: "nowrap",
            }}
          >
            <span>20 MAR 2027</span>
          </span>
        </div>
      </div>
    </div>
  );
}
