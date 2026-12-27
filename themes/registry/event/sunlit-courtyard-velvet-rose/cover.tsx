import React from "react";

/**
 * Authentic Event Category Catalog Card Silhouette — "Event Stage Ticket & Recessed Diorama Stub"
 * Deeply personalized for Sunlit Courtyard & Velvet Rose (Daytime School Farewell & Graduation):
 * - Full-bleed Sunlit Dusty Velvet-Rose & Champagne Rose-Gold Triple Courtyard Arch foil backdrop
 * - Top-Left Velvet Rose & Champagne Pearl "● GRADUATION DAY" tag (top-right 100% clear for DEMO AKTIF)
 * - Upper Recessed Widescreen Sunlit Indonesian SMA School Courtyard frame in rose-gold bevel
 * - Signature Event Ticket Perforation Seam with left/right semicircular stub notches
 * - Lower Soft Pearl Cotton Ticket Stub plaque with miniature blooming rose emblem,
 *   single-line headline, school graduation subtitle, Velvet Rose date pill,
 *   and overlapping Champagne Rose-Gold Blooming Rose Wax Seal.
 */
export default function SunlitCourtyardVelvetRoseCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#784151",
        backgroundImage: 'url("/images/sunlit-courtyard-velvet-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px",
      }}
    >
      {/* Soft Sunlit Morning Glow Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(150deg, rgba(255,248,240,0.16) 0%, rgba(120,65,81,0.04) 48%, rgba(72,32,46,0.34) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Precision Champagne Rose-Gold Outer Hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 10,
          border: "0.8px solid rgba(246, 221, 208, 0.56)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Top-Left Daytime Graduation Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(104, 48, 65, 0.92)",
            border: "0.8px solid rgba(255, 240, 232, 0.88)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.0,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#FFF9F5",
            boxShadow: "0 3px 8px rgba(56, 22, 34, 0.34)",
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#FBE5D8",
              boxShadow: "0 0 6px #FBE5D8",
              display: "inline-block",
            }}
          />
          <span>GRADUATION DAY</span>
        </span>
      </div>

      {/* Upper Recessed Widescreen Sunlit Indonesian High School Courtyard Frame */}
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
            "linear-gradient(145deg, #FFF0E6 0%, #DFB098 44%, #9E596B 78%, #683041 100%)",
          boxShadow: "0 10px 22px rgba(64, 28, 40, 0.36)",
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
            background: "#D8CFC4",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/sunlit-courtyard-editorial-cover.jpg"
            alt="Sunlit Courtyard & Velvet Rose — Halaman Sekolah SMA Siang Hari Cerah & Tirai Velvet Rose"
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
                "linear-gradient(180deg, rgba(255,250,244,0.06) 0%, transparent 56%, rgba(84,36,52,0.22) 100%)",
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
          background: "#FFFBF8",
          borderLeft: "1px solid rgba(216, 164, 140, 0.78)",
          borderRight: "1px solid rgba(216, 164, 140, 0.78)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#743E4E",
            border: "0.8px solid rgba(246, 221, 208, 0.82)",
          }}
        />
        <span
          style={{
            width: "82%",
            borderTop: "1px dashed rgba(157, 83, 100, 0.56)",
          }}
        />
        <span
          style={{
            position: "absolute",
            right: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#743E4E",
            border: "0.8px solid rgba(246, 221, 208, 0.82)",
          }}
        />
      </div>

      {/* Lower Soft Pearl Ticket Stub Plaque + Champagne Rose-Gold Blooming Rose Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "0 0 8px 8px",
          background: "linear-gradient(180deg, #FFFDFB 0%, #F6ECE6 100%)",
          border: "1px solid rgba(216, 164, 140, 0.82)",
          borderTop: "none",
          boxShadow: "0 8px 18px rgba(64, 28, 40, 0.3)",
          padding: "7px 9px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2.5,
        }}
      >
        {/* Embossed Champagne Rose-Gold Blooming Rose Wax Seal on Top-Right Stub Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sunlit-courtyard-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 7,
            top: -19,
            width: 32,
            height: 32,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 7px rgba(72, 30, 42, 0.36))",
          }}
        />

        {/* Mini Blooming Rose & Sunlit Kicker */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            maxWidth: "80%",
          }}
        >
          <svg
            viewBox="0 0 18 18"
            width="11"
            height="11"
            fill="none"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <circle cx="9" cy="8.5" r="4.2" fill="#A85568" fillOpacity="0.22" stroke="#9B475C" strokeWidth="1.15" />
            <path d="M9 5.5 C10.8 6.5 11 9.5 9 11 C7 9.5 7.2 6.5 9 5.5 Z" fill="#C4856C" />
            <path d="M9 12.7 V16.2" stroke="#8C5846" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
          <span
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#8E3E52",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            PERPISAHAN · ANGKATAN XXV
          </span>
        </div>

        {/* Crisp Single-Line Theme Headline */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 8.6,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: "#4B2232",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          SUNLIT COURTYARD
        </div>

        {/* School Subtitle & Velvet Rose Date Pill */}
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
              color: "#765763",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Velvet Rose · SMA Nusantara
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "2px 6.5px",
              borderRadius: 4,
              background: "linear-gradient(135deg, #864557 0%, #5F2A3B 100%)",
              border: "0.6px solid rgba(246, 221, 208, 0.88)",
              fontSize: 5.2,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: "#FFF7F2",
              whiteSpace: "nowrap",
            }}
          >
            <span>22 MEI 2027</span>
          </span>
        </div>
      </div>
    </div>
  );
}
