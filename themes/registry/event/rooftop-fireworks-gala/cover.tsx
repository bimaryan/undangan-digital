import React from "react";

/**
 * Authentic Event Category Catalog Card Silhouette — "Event Stage Ticket & Recessed Diorama Stub"
 * Deeply personalized for Rooftop & Fireworks Gala (New Year's Eve Celebration & Countdown Party):
 * - Full-bleed Midnight Navy & Champagne Gold Fireworks + Art Deco Skyline foil backdrop
 * - Top-Left Midnight Navy & Champagne Gold "● NEW YEAR'S EVE" tag (top-right 100% clear for DEMO AKTIF)
 * - Upper Recessed Widescreen Sky Lounge Rooftop Terrace & Fireworks frame in burnished champagne brass bevel
 * - Signature Event Ticket Perforation Seam with left/right semicircular stub notches
 * - Lower Warm Ivory Straight-Cut Cotton Ticket Stub plaque with miniature firework crest,
 *   single-line headline, gala subtitle, Midnight Navy date pill,
 *   and overlapping Burnished-Brass Midnight Clock Wax Seal.
 */
export default function RooftopFireworksGalaCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#111B2E",
        backgroundImage: 'url("/images/rooftop-fireworks-navy-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px",
      }}
    >
      {/* Subtle Obsidian-to-Midnight Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(10,16,28,0.28) 0%, rgba(12,18,32,0.06) 46%, rgba(8,12,22,0.46) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Precision Champagne-Gold Outer Art Deco Hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 10,
          border: "0.8px solid rgba(212, 175, 106, 0.48)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Top-Left NYE Gala Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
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
            background: "rgba(16, 28, 48, 0.94)",
            border: "0.8px solid rgba(235, 206, 148, 0.85)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.0,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#FAF2DF",
            boxShadow: "0 3px 9px rgba(4, 8, 16, 0.55)",
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#F4D58D",
              boxShadow: "0 0 7px #F4D58D",
              display: "inline-block",
            }}
          />
          <span>NEW YEAR&apos;S EVE</span>
        </span>
      </div>

      {/* Upper Recessed Widescreen Sky Lounge Rooftop & Midnight Fireworks Frame */}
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
            "linear-gradient(145deg, #F6E2B0 0%, #D4AF6A 42%, #8F6C32 76%, #1B2A46 100%)",
          boxShadow: "0 10px 24px rgba(5, 9, 18, 0.58)",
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
            background: "#0F182A",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/rooftop-fireworks-editorial-cover.jpg"
            alt="Rooftop & Fireworks Gala — Teras Sky Lounge & Kembang Api Tahun Baru"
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
                "linear-gradient(180deg, rgba(10,16,30,0.08) 0%, transparent 52%, rgba(10,16,30,0.34) 100%)",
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
          background: "#FCF9F2",
          borderLeft: "1px solid rgba(212, 175, 106, 0.78)",
          borderRight: "1px solid rgba(212, 175, 106, 0.78)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#121C30",
            border: "0.8px solid rgba(235, 206, 148, 0.78)",
          }}
        />
        <span
          style={{
            width: "82%",
            borderTop: "1px dashed rgba(176, 138, 72, 0.65)",
          }}
        />
        <span
          style={{
            position: "absolute",
            right: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#121C30",
            border: "0.8px solid rgba(235, 206, 148, 0.78)",
          }}
        />
      </div>

      {/* Lower Warm Ivory Ticket Stub Plaque + Burnished-Brass Midnight Clock Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "0 0 8px 8px",
          background: "linear-gradient(180deg, #FDFBF5 0%, #F4ECDD 100%)",
          border: "1px solid rgba(212, 175, 106, 0.82)",
          borderTop: "none",
          boxShadow: "0 8px 18px rgba(5, 9, 18, 0.48)",
          padding: "7px 9px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2.5,
        }}
      >
        {/* Embossed Burnished-Brass Midnight Clock Wax Seal on Top-Right Stub Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/rooftop-fireworks-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 7,
            top: -19,
            width: 32,
            height: 32,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 7px rgba(10, 14, 24, 0.48))",
          }}
        />

        {/* Mini Firework Starburst & Midnight Gala Kicker */}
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
            <path
              d="M9 1.5 V16.5 M1.5 9 H16.5 M3.6 3.6 L14.4 14.4 M14.4 3.6 L3.6 14.4"
              stroke="#B5893C"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <circle cx="9" cy="9" r="2.2" fill="#D4AF6A" />
          </svg>
          <span
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#8E6A2C",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            COUNTDOWN · ROOFTOP GALA
          </span>
        </div>

        {/* Crisp Single-Line Theme Headline */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 8.5,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: "#142038",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          ROOFTOP &amp; FIREWORKS
        </div>

        {/* Venue Subtitle & Midnight Navy Date Pill */}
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
              color: "#535C70",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Midnight Gala 2027 · Sky Lounge
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "2px 6.5px",
              borderRadius: 4,
              background: "linear-gradient(135deg, #172540 0%, #0E1729 100%)",
              border: "0.6px solid rgba(226, 195, 134, 0.88)",
              fontSize: 5.2,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: "#F8E9C6",
              whiteSpace: "nowrap",
            }}
          >
            <span>31 DES 2026</span>
          </span>
        </div>
      </div>
    </div>
  );
}
