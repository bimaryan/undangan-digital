import React from "react";

/**
 * Katalog Card Sampul — Velvet Tulip (Pernikahan)
 * Format: Parisian Couture Dusty-Rose Velvet Oval Cameo & Linen Salon Booklet
 *
 * - Siluet fisik unik: papan beludru dusty-rose mauve dengan tekstur rib sutra lembut,
 *   membingkai kartu katun ivory berisi jendela MEDALION OVAL (Oval Cameo — berbeda dari
 *   lengkung Celestial Tide, persegi Buttercup Garden, & oktagonal Versailles Gold)
 *   menampilkan foto HD salon pernikahan Paris berhiaskan tulip beludru dusty-pink & ivory.
 * - Segel lilin emas motif tulip duduk di pangkal oval menuju kaligrafi mempelai mauve-rose.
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
        background: "linear-gradient(155deg, #CFA2AA 0%, #B17985 52%, #8A4F5D 100%)",
        padding: "8px",
        boxSizing: "border-box",
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        userSelect: "none",
      }}
    >
      {/* Subtle silk-ribbed velvet sheen on outer dusty-rose frame */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255, 250, 245, 0.08) 0 1px, transparent 1px 6px)",
          pointerEvents: "none",
        }}
      />

      {/* Inner Warm Ivory Cotton Parisian Salon Card */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: "10px",
          background: "linear-gradient(180deg, #FDFBF6 0%, #F5EFE4 100%)",
          border: "1.2px solid rgba(194, 160, 100, 0.72)",
          boxShadow:
            "0 10px 24px rgba(72, 34, 44, 0.3), inset 0 0 0 3px rgba(223, 180, 188, 0.28)",
          display: "flex",
          flexDirection: "column",
          padding: "7px 8px 8px",
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        {/* Top-Left Parisian Atelier Silk Tag (Top-Right intentionally kept clear for DEMO AKTIF) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingBottom: "5px",
            position: "relative",
            zIndex: 2,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "2px 7px",
              borderRadius: "999px",
              background: "rgba(132, 67, 81, 0.09)",
              border: "1px solid rgba(194, 160, 100, 0.56)",
              fontSize: "0.45rem",
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#844351",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
            }}
          >
            <span style={{ color: "#C2A064" }}>❀</span>
            ATELIER TULIPE
          </span>
        </div>

        {/* Romantic Oval Cameo Medallion Portrait Window (Distinct from Arch/Rect/Octagon!) */}
        <div
          style={{
            position: "relative",
            flex: "1 1 auto",
            minHeight: 0,
            padding: "4px",
            borderRadius: "50% / 44%",
            background: "linear-gradient(155deg, #F6E9EB 0%, #E7C9CF 100%)",
            border: "1.5px solid rgba(194, 160, 100, 0.8)",
            boxShadow: "0 8px 20px rgba(107, 50, 63, 0.16)",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: "50% / 44%",
              overflow: "hidden",
              border: "1.5px solid #FBF8F1",
              background: "#F0E2E5",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/velvet-tulip-editorial-cover.jpg"
              alt="Salon Pernikahan Paris & Bunga Tulip Beludru Velvet Tulip"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 48%",
                display: "block",
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(251, 248, 241, 0.04) 0%, rgba(251, 248, 241, 0) 68%, rgba(107, 50, 63, 0.26) 100%)",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>

        {/* Champagne-Gold Embossed Tulip Wax Seal Straddling the Oval Cameo Base */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: "-17px",
            marginBottom: "2px",
            zIndex: 4,
          }}
        >
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              background: "radial-gradient(circle, #FDFBF6 58%, rgba(253, 251, 246, 0) 76%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              filter: "drop-shadow(0 3px 6px rgba(96, 48, 56, 0.34))",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/velvet-tulip-seal.png"
              alt="Segel Lilin Emas Motif Tulip"
              style={{
                width: "31px",
                height: "31px",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>
        </div>

        {/* Mauve Rose & Champagne Gold Salon Footer */}
        <div
          style={{
            textAlign: "center",
            padding: "0 3px 1px",
            position: "relative",
            zIndex: 3,
          }}
        >
          <div
            style={{
              fontSize: "0.43rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#7E6768",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
              fontWeight: 700,
            }}
          >
            THE WEDDING OF
          </div>
          <div
            style={{
              fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
              fontSize: "1.18rem",
              lineHeight: 1.05,
              color: "#844351",
              marginTop: "1px",
            }}
          >
            Ananda <span style={{ color: "#C2A064" }}>&amp;</span> Amira
          </div>
          <div
            style={{
              marginTop: "4px",
              paddingTop: "4px",
              borderTop: "1px solid rgba(194, 160, 100, 0.36)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              fontSize: "0.43rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#6F595A",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
              fontWeight: 600,
            }}
          >
            <span>DUSTY ROSE</span>
            <span style={{ color: "#C2A064" }}>❀</span>
            <span>VELVET TULIP</span>
          </div>
        </div>
      </div>
    </div>
  );
}
