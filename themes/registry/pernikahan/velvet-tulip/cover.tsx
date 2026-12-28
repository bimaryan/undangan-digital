import React from "react";

/**
 * Katalog Card Sampul — Velvet Tulip ("Atelier Tulipe · Le Salon de Velours" 8-Asset Edition)
 * - Menampilkan Salon Haussmann Paris bermandikan sinar pagi, mahkota boiserie tulip & pita beludru,
 *   sepasang pilar guci tulip mauve, serta langkan marmer krim & pita sutra.
 * - Pojok kanan atas dijaga bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function VelvetTulipCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#F6EFE9",
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        userSelect: "none",
      }}
    >
      {/* Layer 1: Sunlit Parisian Haussmann Bridal Salon Vista */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/velvet-tulip/vt-paris-salon.jpg"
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

      {/* Soft Blush & Ivory Scrim */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(251,248,241,0.34) 0%, rgba(251,248,241,0.12) 40%, rgba(92,46,56,0.52) 100%)",
        }}
      />

      {/* Layer 2: Champagne Boiserie & French Tulip Arch Crown */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/velvet-tulip/vt-salon-arch.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -3,
          left: "50%",
          transform: "translateX(-50%)",
          width: "104%",
          maxHeight: "36%",
          objectFit: "contain",
          objectPosition: "top center",
          filter: "drop-shadow(0 6px 12px rgba(74,34,44,0.28))",
          zIndex: 3,
          pointerEvents: "none",
        }}
      />

      {/* Layer 3: Twin Fluted Limestone Tulip Urns */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/velvet-tulip/vt-tulip-urn-left.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 18,
          left: -14,
          height: "56%",
          width: "auto",
          filter: "drop-shadow(0 6px 14px rgba(74,34,44,0.34))",
          zIndex: 4,
          pointerEvents: "none",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/velvet-tulip/vt-tulip-urn-right.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 18,
          right: -14,
          height: "56%",
          width: "auto",
          filter: "drop-shadow(0 6px 14px rgba(74,34,44,0.34))",
          zIndex: 4,
          pointerEvents: "none",
        }}
      />

      {/* Layer 4: Foreground Cream Limestone & Tulip Balustrade */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: "24px",
          borderTop: "1px solid rgba(194, 160, 100, 0.8)",
          overflow: "hidden",
          zIndex: 5,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/velvet-tulip/vt-linen-ledge.jpg"
          alt=""
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 46%",
          }}
        />
      </div>

      {/* Top-Left Parisian Badge (Top-Right intentionally clear for DEMO AKTIF) */}
      <div
        style={{
          position: "absolute",
          top: 9,
          left: 9,
          zIndex: 7,
          padding: "2px 8px",
          borderRadius: "999px",
          background: "rgba(253, 250, 245, 0.92)",
          border: "1px solid rgba(194, 160, 100, 0.72)",
          color: "#844351",
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: "7.5px",
          fontWeight: 600,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
        }}
      >
        ❀ ATELIER TULIPE
      </div>

      {/* Center Warm Ivory Cotton & Dusty-Rose Plaque */}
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
            background: "rgba(253, 250, 245, 0.94)",
            border: "1px solid rgba(194, 160, 100, 0.8)",
            boxShadow:
              "0 10px 24px rgba(74,34,44,0.24), inset 0 0 0 2.5px rgba(253,250,245,0.92), inset 0 0 0 3.2px rgba(223,180,188,0.5)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: "6.5px",
              letterSpacing: "0.22em",
              color: "#A5844B",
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
              color: "#844351",
            }}
          >
            Ananda &amp; Amira
          </div>
          <div
            style={{
              marginTop: "4px",
              paddingTop: "4px",
              borderTop: "1px solid rgba(194, 160, 100, 0.4)",
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: "7px",
              letterSpacing: "0.14em",
              color: "#473336",
            }}
          >
            12 · 12 · 2026
          </div>
        </div>
      </div>

      {/* Outer Champagne Gold Hairline Frame */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: "8px",
          border: "1px solid rgba(194, 160, 100, 0.5)",
          pointerEvents: "none",
          zIndex: 8,
        }}
      />
    </div>
  );
}
