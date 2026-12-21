import React from "react";
import { NoirSunburstCrestSvg } from "./NoirGalaOrnamentsSvg";

/**
 * Noir Gala Suite Catalog Cover — 1920s Art Deco Grand Ballroom Playbill.
 * Distinct obsidian-velvet & champagne-gold double-bezel architectural format
 * featuring a symmetrical Art Deco crystal chandelier grand ballroom window
 * and stepped gold-foil marquee plaque. Keeps top-right clear for DEMO AKTIF.
 */
export default function NoirGalaSuiteCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#0B0D12",
        padding: 7,
        boxSizing: "border-box",
      }}
    >
      {/* Stepped Art Deco Double Gold Bezel Frame */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          border: "1.2px solid rgba(207, 169, 104, 0.78)",
          background: "#0F1218",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
        }}
      >
        {/* Full-Bleed Symmetrical Art Deco Grand Ballroom & Crystal Chandelier Photo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/noir-gala-ballroom-cover.jpg"
          alt="Noir Gala Suite Grand Ballroom"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 32%",
            display: "block",
          }}
        />

        {/* Inner Hairline Gold Architectural Frame Inset */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 4,
            zIndex: 3,
            border: "0.7px solid rgba(227, 196, 138, 0.45)",
            pointerEvents: "none",
          }}
        />

        {/* Top-Left Black-Tie Edition Pill (keeps top-right clear for DEMO AKTIF) */}
        <div
          style={{
            position: "absolute",
            top: 9,
            left: 9,
            zIndex: 5,
            background: "rgba(11, 13, 18, 0.86)",
            border: "0.8px solid rgba(207, 169, 104, 0.72)",
            padding: "3px 8px",
            fontSize: 5.2,
            fontWeight: 700,
            letterSpacing: "0.18em",
            color: "#E3C48A",
            textTransform: "uppercase",
            boxShadow: "0 4px 10px rgba(0, 0, 0, 0.45)",
          }}
        >
          BLACK TIE · GALA
        </div>

        {/* Rich Obsidian Bottom Scrim Melting Marble Reflections Into Playbill Marquee */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "52%",
            zIndex: 2,
            background:
              "linear-gradient(180deg, rgba(11,13,18,0) 0%, rgba(11,13,18,0.72) 52%, rgba(11,13,18,0.96) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Stepped Obsidian Velvet & Champagne-Gold Art Deco Playbill Marquee Plaque */}
        <div
          style={{
            position: "relative",
            zIndex: 5,
            margin: "0 8px 8px",
            padding: "19px 10px 10px",
            background: "linear-gradient(180deg, rgba(17,20,27,0.95) 0%, rgba(10,12,17,0.98) 100%)",
            border: "1px solid rgba(207, 169, 104, 0.76)",
            clipPath:
              "polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%, 0 10px)",
            textAlign: "center",
            boxShadow: "0 10px 24px rgba(0, 0, 0, 0.6)",
          }}
        >
          {/* Centered Golden Art Deco Archway Wax Seal Overlapping Marquee Crown */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/noir-gala-wax-seal.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -19,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 8,
              width: 34,
              height: 34,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.68))",
            }}
          />

          <div style={{ width: 92, height: 16, margin: "0 auto 4px" }}>
            <NoirSunburstCrestSvg />
          </div>

          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 11.4,
              fontWeight: 600,
              letterSpacing: "0.08em",
              lineHeight: 1.18,
              color: "#FAF7F2",
            }}
          >
            ANNUAL GALA
            <br />
            &amp; REUNION
          </div>

          <div
            style={{
              fontSize: 5.1,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#E3C48A",
              textTransform: "uppercase",
              marginTop: 4,
            }}
          >
            THE GRAND BALLROOM · JAKARTA
          </div>

          <div
            style={{
              marginTop: 5,
              paddingTop: 5,
              borderTop: "0.7px solid rgba(207, 169, 104, 0.34)",
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 7.4,
              fontWeight: 600,
              color: "rgba(250, 247, 242, 0.84)",
            }}
          >
            Sabtu, 19 Sep 2026 · 19.00 WIB
          </div>
        </div>
      </div>
    </div>
  );
}
