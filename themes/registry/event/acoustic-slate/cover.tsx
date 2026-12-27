import React from "react";

/**
 * Authentic Event Category Catalog Card Silhouette — "Event Stage Ticket & Recessed Diorama Stub":
 * Unmistakably distinct from Syukuran (stitched folio), Pernikahan (romantic arch),
 * Khitanan (royal crest), Ulang Tahun (party poster), and Reuni (alumni stationery):
 * - Full-bleed Anodized Obsidian Charcoal & Brushed-Silver Vinyl Groove shell
 * - Top-Left glowing Warm-Amber "● LIVE EVENT" tag (top-right 100% clear for DEMO AKTIF)
 * - Upper Recessed Widescreen Stage Diorama in a precision brushed-aluminum shadowbox frame
 * - Signature Event Ticket Perforation Seam with left/right semicircular ticket stub notches
 * - Lower Anodized Obsidian Ticket Stub plaque with engraved silver waveform,
 *   single-line metallic headline, venue/sub-event line, amber date badge,
 *   and overlapping Brushed-Silver Waveform Wax Seal.
 */
export default function AcousticSlateCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#1F2228",
        backgroundImage: 'url("/images/acoustic-slate-vinyl-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px",
      }}
    >
      {/* Subtle Top-Down Anodized Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(14,16,20,0.3) 0%, rgba(14,16,20,0.06) 44%, rgba(10,12,16,0.52) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Precision Outer Metallic Hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 10,
          border: "0.8px solid rgba(197, 204, 214, 0.24)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Top-Left Live Event Status Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(22, 24, 29, 0.92)",
            border: "0.8px solid rgba(217, 155, 78, 0.72)",
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 5.2,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#F2E6D2",
            boxShadow: "0 3px 8px rgba(0, 0, 0, 0.45)",
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#F0AE54",
              boxShadow: "0 0 6px #F0AE54",
              display: "inline-block",
            }}
          />
          <span>LIVE EVENT</span>
        </span>
      </div>

      {/* Upper Recessed Widescreen Stage Diorama Frame (Precision Brushed Aluminum Bevel) */}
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
            "linear-gradient(145deg, #D0D6E0 0%, #6A727E 36%, #2B2F37 70%, #C69049 100%)",
          boxShadow:
            "0 10px 22px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.35)",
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
            background: "#17191E",
            boxShadow: "inset 0 0 12px rgba(0, 0, 0, 0.7)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/acoustic-slate-editorial-cover.jpg"
            alt="Acoustic Slate — Ruang Dengar Modern, Panel Akustik Kayu & Panggung Intim"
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
                "linear-gradient(180deg, rgba(16,18,22,0.12) 0%, transparent 48%, rgba(16,18,22,0.46) 100%)",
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
          background: "#1B1E24",
          borderLeft: "1px solid rgba(197, 204, 214, 0.28)",
          borderRight: "1px solid rgba(197, 204, 214, 0.28)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#131519",
            border: "0.8px solid rgba(197, 204, 214, 0.35)",
          }}
        />
        <span
          style={{
            width: "82%",
            borderTop: "1px dashed rgba(217, 155, 78, 0.56)",
          }}
        />
        <span
          style={{
            position: "absolute",
            right: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#131519",
            border: "0.8px solid rgba(197, 204, 214, 0.35)",
          }}
        />
      </div>

      {/* Lower Anodized Obsidian Ticket Stub Plaque + Brushed-Silver Waveform Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "0 0 8px 8px",
          background: "linear-gradient(180deg, #252931 0%, #171A20 100%)",
          border: "1px solid rgba(197, 204, 214, 0.36)",
          borderTop: "none",
          boxShadow:
            "0 8px 18px rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.05)",
          padding: "7px 9px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2.5,
        }}
      >
        {/* Embossed Brushed-Silver Waveform Wax Seal on Top-Right Stub Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/acoustic-slate-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 7,
            top: -19,
            width: 32,
            height: 32,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.65))",
          }}
        />

        {/* Mini Brushed-Silver Waveform Bar & Amber Showcase Kicker */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            maxWidth: "80%",
          }}
        >
          <svg
            viewBox="0 0 38 12"
            width="24"
            height="8"
            fill="none"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path
              d="M1 6 H6 M9 3 V9 M13 1 V11 M17 4 V8 M21 2 V10 M25 4 V8 M29 2.5 V9.5 M33 6 H37"
              stroke="#D99B4E"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <span
            style={{
              fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#E4AC62",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            MUSIC SHOWCASE · STAGE PASS
          </span>
        </div>

        {/* Crisp Single-Line Metallic Event Theme Headline */}
        <div
          style={{
            fontFamily: '"Space Grotesk", "Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 9.4,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#F4F6FA",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          ACOUSTIC SLATE
        </div>

        {/* Venue Subtitle & Warm Amber / Anodized Date Strip */}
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
              color: "#B4BCC9",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            The Soundroom · Listening Party
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2px 6.5px",
              borderRadius: 4,
              background: "linear-gradient(135deg, #D99B4E 0%, #A96F28 100%)",
              border: "0.6px solid rgba(255, 232, 196, 0.72)",
              fontSize: 5.2,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: "#181410",
              whiteSpace: "nowrap",
            }}
          >
            <span>23 OKT 2027</span>
          </span>
        </div>
      </div>
    </div>
  );
}
