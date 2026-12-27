import React from "react";

/**
 * Authentic Event Category Catalog Card Silhouette — "Event Stage Ticket & Recessed Diorama Stub"
 * Deeply personalized for Modern Auditorium (Seminar / Konferensi Teknologi & Bisnis):
 * - Full-bleed Charcoal Slate & Electric Cobalt Architectural Grid backdrop
 * - Top-Left Crisp White & Electric Cobalt "● SEMINAR" tag (top-right 100% clear for DEMO AKTIF)
 * - Upper Recessed Widescreen Modern Oak & Electric Cobalt Auditorium frame
 * - Signature Event Ticket Perforation Seam with left/right semicircular stub notches
 * - Lower Crisp Architectural White Stub Plaque with electric-cobalt corner accents,
 *   mini amphitheater crest, single-line headline, subtitle, cobalt date pill,
 *   and overlapping Brushed-Aluminum Amphitheater Wax Seal.
 */
export default function ModernAuditoriumCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#262B34",
        backgroundImage: 'url("/images/modern-auditorium-grid-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px",
      }}
    >
      {/* Architectural Charcoal Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(16,20,28,0.22) 0%, rgba(16,20,28,0.04) 46%, rgba(14,18,26,0.42) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Precision Brushed-Aluminum Outer Hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 9,
          border: "0.8px solid rgba(203, 213, 225, 0.28)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Top-Left Seminar Event Status Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(248, 250, 252, 0.96)",
            border: "0.8px solid rgba(37, 99, 235, 0.72)",
            fontFamily: '"Space Grotesk", system-ui, sans-serif',
            fontSize: 5.0,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#1E3A8A",
            boxShadow: "0 3px 8px rgba(15, 23, 42, 0.36)",
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#2563EB",
              boxShadow: "0 0 5px #3B82F6",
              display: "inline-block",
            }}
          />
          <span>SEMINAR PASS</span>
        </span>
      </div>

      {/* Upper Recessed Widescreen Oak & Electric Cobalt Auditorium Stage Frame */}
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
            "linear-gradient(145deg, #E2E8F0 0%, #94A3B8 38%, #1E293B 72%, #2563EB 100%)",
          boxShadow: "0 10px 22px rgba(15, 23, 42, 0.48)",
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
            background: "#1E222B",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/modern-auditorium-editorial-cover.jpg"
            alt="Modern Auditorium — Aula Amfiteater Kayu Oak & Pencahayaan Electric Cobalt"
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
                "linear-gradient(180deg, rgba(15,23,42,0.08) 0%, transparent 52%, rgba(15,23,42,0.34) 100%)",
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
          background: "#F8FAFC",
          borderLeft: "1px solid rgba(148, 163, 184, 0.65)",
          borderRight: "1px solid rgba(148, 163, 184, 0.65)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#232831",
            border: "0.8px solid rgba(148, 163, 184, 0.65)",
          }}
        />
        <span
          style={{
            width: "82%",
            borderTop: "1px dashed rgba(37, 99, 235, 0.56)",
          }}
        />
        <span
          style={{
            position: "absolute",
            right: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#232831",
            border: "0.8px solid rgba(148, 163, 184, 0.65)",
          }}
        />
      </div>

      {/* Lower Crisp Architectural White Stub Plaque + Brushed-Aluminum Amphitheater Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "0 0 6px 6px",
          background: "linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)",
          border: "1px solid rgba(148, 163, 184, 0.72)",
          borderTop: "none",
          boxShadow: "0 8px 18px rgba(15, 23, 42, 0.42)",
          padding: "7px 9px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2.5,
        }}
      >
        {/* Embossed Brushed-Aluminum Amphitheater Wax Seal on Top-Right Stub Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/modern-auditorium-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 7,
            top: -19,
            width: 32,
            height: 32,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 7px rgba(15, 23, 42, 0.42))",
          }}
        />

        {/* Mini Amphitheater & Electric Cobalt Kicker */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            maxWidth: "80%",
          }}
        >
          <svg
            viewBox="0 0 22 14"
            width="14"
            height="9"
            fill="none"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path
              d="M2 12 L4 5 Q11 2 18 5 L20 12 H14 A3 3 0 0 0 8 12 Z"
              stroke="#2563EB"
              strokeWidth="1.25"
            />
            <path d="M5.5 8 Q11 6 16.5 8" stroke="#64748B" strokeWidth="0.9" />
          </svg>
          <span
            style={{
              fontFamily: '"Space Grotesk", system-ui, sans-serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#1D4ED8",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            KEYNOTE &amp; PANEL · VIP PASS
          </span>
        </div>

        {/* Crisp Single-Line Architectural Headline */}
        <div
          style={{
            fontFamily: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
            fontSize: 8.8,
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: "#0F172A",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          MODERN AUDITORIUM
        </div>

        {/* Subtitle & Electric Cobalt Date Pill */}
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
              fontWeight: 600,
              color: "#475569",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Seminar Nasional Teknologi
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "2px 6.5px",
              borderRadius: 4,
              background: "linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)",
              border: "0.6px solid rgba(191, 219, 254, 0.85)",
              fontSize: 5.2,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: "#F8FAFC",
              whiteSpace: "nowrap",
            }}
          >
            <span>14 APR 2027</span>
          </span>
        </div>
      </div>
    </div>
  );
}
