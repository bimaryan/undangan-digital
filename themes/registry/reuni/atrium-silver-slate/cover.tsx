import React from "react";

/**
 * Atrium & Silver Slate Catalog Cover — Swiss Architectural Monograph & Sunlit Glass Dossier.
 * Bright dove-grey & brushed-platinum rectilinear grid with sunlit modern corporate atrium
 * photography, architectural registration crosshairs, slate-teal index accent, and silver cube seal.
 * Keeps top-right corner clear for the catalog "DEMO AKTIF" badge.
 */
export default function AtriumSilverSlateCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#EEF1F3",
        padding: 8,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 7,
      }}
    >
      {/* Hairline Brushed-Silver Architectural Drafting Grid Border */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 4,
          border: "0.8px solid rgba(132, 150, 160, 0.45)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Architectural Corner Registration Marks (+) */}
      {(
        [
          { top: 2, left: 3 },
          { bottom: 1, left: 3 },
          { bottom: 1, right: 3 },
        ] as const
      ).map((pos, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          style={{
            position: "absolute",
            ...pos,
            zIndex: 6,
            fontSize: 7,
            fontWeight: 700,
            lineHeight: 1,
            color: "#6A828E",
            fontFamily: "monospace",
          }}
        >
          +
        </span>
      ))}

      {/* Upper Rectilinear Sunlit Glass-Ceiling Corporate Atrium Viewport */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          flex: "1 1 64%",
          overflow: "hidden",
          border: "1px solid rgba(114, 134, 145, 0.52)",
          background: "#D9E0E4",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/atrium-silver-editorial-cover.jpg"
          alt="Atrium & Silver Slate Glass Corporate Lounge"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 45%",
            display: "block",
          }}
        />

        {/* Top-Left Muted Slate-Teal Architectural Index Tab (keeps top-right clear for DEMO AKTIF) */}
        <div
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            zIndex: 4,
            background: "rgba(55, 80, 92, 0.9)",
            border: "0.8px solid rgba(220, 229, 234, 0.72)",
            padding: "2.5px 7px",
            fontSize: 4.8,
            fontWeight: 700,
            letterSpacing: "0.18em",
            color: "#F4F7F8",
            textTransform: "uppercase",
          }}
        >
          ATRIUM · DOSSIER
        </div>
      </div>

      {/* Lower Swiss Crisp Warm-White Architectural Monograph Footer + Silver Cube Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          flex: "0 0 auto",
          padding: "8px 38px 8px 11px",
          background: "#FAFBFD",
          border: "1px solid rgba(154, 169, 178, 0.56)",
          borderLeft: "3.5px solid #4A6572",
          boxShadow: "0 4px 12px rgba(42, 58, 68, 0.08)",
          textAlign: "left",
        }}
      >
        <div
          style={{
            fontSize: 4.8,
            fontWeight: 800,
            letterSpacing: "0.2em",
            color: "#5C7683",
            textTransform: "uppercase",
          }}
        >
          CREATIVE CAMPUS GATHERING
        </div>
        <div
          style={{
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 9.6,
            fontWeight: 700,
            letterSpacing: "0.05em",
            lineHeight: 1.18,
            color: "#2C424D",
            marginTop: 2,
          }}
        >
          OFFICE HOMECOMING
          <br />
          &amp; REUNION
        </div>
        <div
          style={{
            marginTop: 4,
            paddingTop: 4,
            borderTop: "0.8px solid rgba(154, 169, 178, 0.36)",
            fontSize: 5.5,
            fontWeight: 600,
            letterSpacing: "0.08em",
            color: "#5E717B",
          }}
        >
          The Atrium Lounge · 19 Sep 2026
        </div>

        {/* Brushed Silver Geometric Cube Wax Seal Stamped on Right Side */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/atrium-silver-slate-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 5,
            top: "50%",
            transform: "translateY(-50%)",
            width: 31,
            height: 31,
            objectFit: "contain",
            filter: "drop-shadow(0 3px 6px rgba(44, 62, 72, 0.34))",
          }}
        />
      </div>
    </div>
  );
}
