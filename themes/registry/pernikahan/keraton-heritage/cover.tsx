import React from "react";

/**
 * Katalog Card Sampul — Keraton Heritage ("Pahargyan Pendopo Agung" 8-Asset Edition)
 * - Menampilkan Pendopo Agung Joglo berlampu robyong, mahkota gebyok ukir prada & ronce melati,
 *   sepasang pilar Kembar Mayang & bokor kuningan, serta langkan kayu jati ukir kawung.
 * - Pojok kanan atas dijaga bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function KeratonHeritageCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#160903",
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        userSelect: "none",
      }}
    >
      {/* Layer 1: Living Pendopo Agung Joglo Vista */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/keraton-heritage/kh-pendopo-hall.jpg"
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

      {/* Atmospheric Dark Sogan Scrim */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(18,8,3,0.58) 0%, rgba(22,10,4,0.22) 38%, rgba(16,7,2,0.88) 100%)",
        }}
      />

      {/* Layer 2: Carved Gebyok Prada & Ronce Melati Crown */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/keraton-heritage/kh-gebyok-crown.png"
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
          filter: "drop-shadow(0 6px 12px rgba(8,3,1,0.88))",
          zIndex: 3,
          pointerEvents: "none",
        }}
      />

      {/* Layer 3: Twin Kembar Mayang & Bokor Kuningan Pillars */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/keraton-heritage/kh-kembar-mayang-left.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 18,
          left: -14,
          height: "56%",
          width: "auto",
          filter: "drop-shadow(0 6px 14px rgba(8,3,1,0.88))",
          zIndex: 4,
          pointerEvents: "none",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/keraton-heritage/kh-kembar-mayang-right.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 18,
          right: -14,
          height: "56%",
          width: "auto",
          filter: "drop-shadow(0 6px 14px rgba(8,3,1,0.88))",
          zIndex: 4,
          pointerEvents: "none",
        }}
      />

      {/* Layer 4: Foreground Carved Teak Kawung Prada Ledge */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "24px",
          borderTop: "1px solid rgba(217, 174, 86, 0.8)",
          overflow: "hidden",
          zIndex: 5,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/keraton-heritage/kh-teak-ledge.jpg"
          alt=""
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 48%",
          }}
        />
      </div>

      {/* Top-Left Keraton Badge (Top-Right intentionally clear for DEMO AKTIF) */}
      <div
        style={{
          position: "absolute",
          top: 9,
          left: 9,
          zIndex: 7,
          padding: "2px 8px",
          borderRadius: "999px",
          background: "rgba(26, 12, 5, 0.9)",
          border: "1px solid rgba(217, 174, 86, 0.72)",
          color: "#F4D999",
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: "7.5px",
          fontWeight: 600,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
        }}
      >
        ✦ PENDOPO AGUNG
      </div>

      {/* Center Sogan Espresso & Prada Gold Plaque */}
      <div
        style={{
          position: "absolute",
          inset: "30% 15% 15% 15%",
          zIndex: 6,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            padding: "11px 10px 10px",
            borderRadius: "10px",
            background: "rgba(24, 11, 5, 0.92)",
            border: "1px solid rgba(217, 174, 86, 0.78)",
            boxShadow:
              "0 10px 26px rgba(8,3,1,0.85), inset 0 0 0 2.5px rgba(18,8,3,0.92), inset 0 0 0 3.2px rgba(244,217,153,0.22)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: "6.5px",
              letterSpacing: "0.22em",
              color: "#D9AE56",
              textTransform: "uppercase",
            }}
          >
            PAHARGYAN PERNIKAHAN
          </div>
          <div
            style={{
              marginTop: "3px",
              fontFamily: '"Pinyon Script", "Cormorant Garamond", Georgia, serif',
              fontSize: "19px",
              lineHeight: 1.15,
              whiteSpace: "nowrap",
              color: "#F4D999",
            }}
          >
            Rama &amp; Shinta
          </div>
          <div
            style={{
              marginTop: "4px",
              paddingTop: "4px",
              borderTop: "1px solid rgba(217, 174, 86, 0.36)",
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: "7px",
              letterSpacing: "0.14em",
              color: "#F8EBD0",
            }}
          >
            12 · 12 · 2026
          </div>
        </div>
      </div>

      {/* Outer Prada Gold Hairline Frame */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: "8px",
          border: "1px solid rgba(217, 174, 86, 0.44)",
          pointerEvents: "none",
          zIndex: 8,
        }}
      />
    </div>
  );
}
