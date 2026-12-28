import React from "react";

/**
 * Katalog Card Sampul — Celestial Tide ("L'Observatoire Maritime" 8-Asset Edition)
 * - Menampilkan Paviliun Samudra di bawah bulan sabit & bintang, mahkota lengkungan astrolabe & mutiara,
 *   sepasang pilar lentera delphinium biru, serta langkan marmer biru malam berlis kompas emas.
 * - Nama mempelai terkunci rapi 1 baris; pojok kanan atas bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function CelestialTideCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#0A1626",
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        userSelect: "none",
      }}
    >
      {/* Layer 1: Moonlit Seaside Pavilion Vista */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/celestial-tide/ct-moonlit-pavilion.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 44%",
          transform: "scale(1.04)",
        }}
      />

      {/* Nocturnal Midnight-Navy Scrim */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(8,18,34,0.56) 0%, rgba(10,22,38,0.22) 38%, rgba(8,18,34,0.88) 100%)",
        }}
      />

      {/* Layer 2: Astrolabe, Crescent Moon & Ocean Pearl Arch Crown */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/celestial-tide/ct-astrolabe-arch.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "104%",
          maxHeight: "34%",
          objectFit: "contain",
          objectPosition: "top center",
          filter: "drop-shadow(0 6px 12px rgba(3,8,18,0.88))",
          zIndex: 3,
          pointerEvents: "none",
        }}
      />

      {/* Layer 3: Twin Fluted Marble Lantern & Delphinium Pillars */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/celestial-tide/ct-lantern-pillar-left.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 18,
          left: -14,
          height: "56%",
          width: "auto",
          filter: "drop-shadow(0 6px 14px rgba(3,8,18,0.88))",
          zIndex: 4,
          pointerEvents: "none",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/celestial-tide/ct-lantern-pillar-right.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 18,
          right: -14,
          height: "56%",
          width: "auto",
          filter: "drop-shadow(0 6px 14px rgba(3,8,18,0.88))",
          zIndex: 4,
          pointerEvents: "none",
        }}
      />

      {/* Layer 4: Foreground Midnight Marble & Compass Ledge */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "24px",
          borderTop: "1px solid rgba(216, 178, 98, 0.8)",
          overflow: "hidden",
          zIndex: 5,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-tide/ct-marble-ledge.jpg"
          alt=""
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 46%",
          }}
        />
      </div>

      {/* Top-Left Celestial Badge (Top-Right intentionally clear for DEMO AKTIF) */}
      <div
        style={{
          position: "absolute",
          top: 9,
          left: 9,
          zIndex: 7,
          padding: "2px 8px",
          borderRadius: "999px",
          background: "rgba(11, 24, 42, 0.9)",
          border: "1px solid rgba(216, 178, 98, 0.72)",
          color: "#F3D997",
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: "7.5px",
          fontWeight: 600,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
        }}
      >
        ☽ CELESTIAL TIDE
      </div>

      {/* Center Deep Midnight-Navy & Celestial Gold Plaque (1-Line Couple Name) */}
      <div
        style={{
          position: "absolute",
          inset: "30% 11% 15% 11%",
          zIndex: 6,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            padding: "11px 8px 10px",
            borderRadius: "10px",
            background: "rgba(13, 27, 48, 0.92)",
            border: "1px solid rgba(216, 178, 98, 0.78)",
            boxShadow:
              "0 10px 26px rgba(3,8,18,0.85), inset 0 0 0 2.5px rgba(9,20,36,0.92), inset 0 0 0 3.2px rgba(243,217,151,0.22)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: "6.5px",
              letterSpacing: "0.22em",
              color: "#D8B262",
              textTransform: "uppercase",
            }}
          >
            THE WEDDING OF
          </div>
          <div
            style={{
              marginTop: "3px",
              fontFamily: '"Pinyon Script", "Cormorant Garamond", Georgia, serif',
              fontSize: "17px",
              lineHeight: 1.15,
              whiteSpace: "nowrap",
              color: "#F3D997",
            }}
          >
            Ananda &amp; Amira
          </div>
          <div
            style={{
              marginTop: "4px",
              paddingTop: "4px",
              borderTop: "1px solid rgba(216, 178, 98, 0.36)",
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: "7px",
              letterSpacing: "0.14em",
              color: "#F6F1E6",
            }}
          >
            12 · 12 · 2026
          </div>
        </div>
      </div>

      {/* Outer Celestial Gold Hairline Frame */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: "8px",
          border: "1px solid rgba(216, 178, 98, 0.44)",
          pointerEvents: "none",
          zIndex: 8,
        }}
      />
    </div>
  );
}
