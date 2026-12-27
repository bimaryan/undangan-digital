import React from "react";

/**
 * Authentic Event Category Catalog Card Silhouette — "Event Stage Ticket & Recessed Diorama Stub"
 * Deeply personalized for Industrial Open-Air (Outdoor Rock & Electronic Music Festival):
 * - Full-bleed Obsidian Charcoal, Brushed Steel Truss & Dual Neon Cobalt/Magenta backdrop
 * - Top-Left glowing Dual-Neon "● OPEN-AIR FEST" tag (top-right 100% clear for DEMO AKTIF)
 * - Upper Recessed Widescreen Industrial Open-Air Concert Stage frame in dual neon-chrome bevel
 * - Signature Event Ticket Perforation Seam with left/right semicircular stub notches
 * - Lower Obsidian & Neon-Accented Ticket Stub plaque with truss-waveform micro icon,
 *   single-line headline, venue/festival subtitle, neon-magenta/cobalt date pill,
 *   and overlapping Brushed-Steel Festival Stage Wax Seal.
 */
export default function IndustrialOpenAirCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#14171F",
        backgroundImage: 'url("/images/industrial-open-air-truss-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px",
      }}
    >
      {/* Subtle Night Concert Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(10,12,18,0.28) 0%, rgba(10,12,18,0.05) 46%, rgba(8,10,16,0.52) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Precision Chrome Hairline with Dual-Neon Edge Tint */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 9,
          border: "0.8px solid rgba(148, 163, 184, 0.3)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Top-Left Festival Status Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(18, 20, 28, 0.94)",
            border: "0.8px solid rgba(236, 72, 153, 0.78)",
            fontFamily: '"Space Grotesk", system-ui, sans-serif',
            fontSize: 5.0,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#F8FAFC",
            boxShadow: "0 3px 10px rgba(0, 0, 0, 0.55)",
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#EC4899",
              boxShadow: "0 0 6px #EC4899",
              display: "inline-block",
            }}
          />
          <span>OPEN-AIR FEST</span>
        </span>
      </div>

      {/* Upper Recessed Widescreen Industrial Open-Air Stage Frame */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "100%",
          flex: "1 1 auto",
          minHeight: 0,
          margin: "6px 0 0",
          padding: 3.5,
          borderRadius: "6px 6px 2px 2px",
          background:
            "linear-gradient(135deg, #38BDF8 0%, #94A3B8 34%, #1E2430 62%, #EC4899 100%)",
          boxShadow: "0 10px 24px rgba(0, 0, 0, 0.62)",
          display: "flex",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: "3px 3px 1px 1px",
            overflow: "hidden",
            background: "#0F1219",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/industrial-open-air-editorial-cover.jpg"
            alt="Industrial Open-Air — Panggung Konser Outdoor Truss Baja & Laser Neon Biru Magenta"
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
                "linear-gradient(180deg, rgba(10,12,18,0.12) 0%, transparent 50%, rgba(10,12,18,0.45) 100%)",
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
          background: "#161922",
          borderLeft: "1px solid rgba(148, 163, 184, 0.34)",
          borderRight: "1px solid rgba(148, 163, 184, 0.34)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#0E1016",
            border: "0.8px solid rgba(56, 189, 248, 0.5)",
          }}
        />
        <span
          style={{
            width: "82%",
            borderTop: "1px dashed rgba(236, 72, 153, 0.62)",
          }}
        />
        <span
          style={{
            position: "absolute",
            right: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#0E1016",
            border: "0.8px solid rgba(236, 72, 153, 0.5)",
          }}
        />
      </div>

      {/* Lower Obsidian & Dual-Neon Ticket Stub Plaque + Brushed-Steel Stage Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "0 0 6px 6px",
          background: "linear-gradient(180deg, #1E222D 0%, #12151D 100%)",
          border: "1px solid rgba(148, 163, 184, 0.36)",
          borderTop: "none",
          boxShadow: "0 8px 18px rgba(0, 0, 0, 0.56)",
          padding: "7px 9px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2.5,
        }}
      >
        {/* Embossed Brushed-Steel Festival Stage Wax Seal on Top-Right Stub Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/industrial-open-air-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 7,
            top: -19,
            width: 32,
            height: 32,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.72))",
          }}
        />

        {/* Mini Truss Waveform & Electric Blue Kicker */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            maxWidth: "80%",
          }}
        >
          <svg
            viewBox="0 0 36 12"
            width="22"
            height="8"
            fill="none"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path d="M1 6 H6 M9 3 V9 M13 1 V11 M17 4 V8" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M21 2 V10 M25 4 V8 M29 2.5 V9.5 M32 6 H35" stroke="#EC4899" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span
            style={{
              fontFamily: '"Space Grotesk", system-ui, sans-serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#7DD3FC",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            ROCK &amp; ELECTRONIC · STAGE PASS
          </span>
        </div>

        {/* Crisp Single-Line Metallic Festival Headline */}
        <div
          style={{
            fontFamily: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
            fontSize: 8.8,
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: "#F8FAFC",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          INDUSTRIAL OPEN-AIR
        </div>

        {/* Venue Subtitle & Dual-Neon Gradient Date Pill */}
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
              fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
              fontSize: 5.9,
              fontWeight: 500,
              color: "#CBD5E1",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Soundwave Festival · Arena
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "2px 6.5px",
              borderRadius: 4,
              background: "linear-gradient(135deg, #2563EB 0%, #DB2777 100%)",
              border: "0.6px solid rgba(248, 250, 252, 0.72)",
              fontSize: 5.2,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: "#FFFFFF",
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
