import React from "react";

/**
 * Katalog Card Sampul — Alabaster & Copper
 * Format: Contemporary Art Museum Exhibition Catalogue & Curatorial Monograph
 *
 * - Siluet fisik khas katalog pameran museum kontemporer: papan Warm Alabaster matte
 *   dengan spine vertikal Rust Terracotta & Brushed Copper di sisi kiri, bingkai karya
 *   portal lengkung 3 lapis (Stone Grey, Rust Terracotta, Warm Ochre + patung pedestal
 *   & palem kering), serta plakat wall-label Matte Carbon bersegel monogram tembaga.
 * - Pojok kanan atas dibiarkan bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function AlabasterCopperCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(155deg, #272523 0%, #1C1A18 100%)",
        padding: "8px",
        boxSizing: "border-box",
        fontFamily: 'Georgia, "Times New Roman", serif',
        userSelect: "none",
      }}
    >
      {/* Subtle architectural gallery wall shadow & brushed-copper corner hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "4px",
          border: "1px solid rgba(202, 134, 94, 0.24)",
          borderRadius: "8px",
          pointerEvents: "none",
        }}
      />

      {/* Exhibition Monograph Book Body */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: "6px",
          overflow: "hidden",
          display: "flex",
          background: "#F7F3EC",
          boxShadow: "0 12px 28px rgba(0, 0, 0, 0.48)",
          border: "1px solid rgba(196, 125, 86, 0.42)",
        }}
      >
        {/* Left Vertical Curatorial Spine Strip (Rust Terracotta & Brushed Copper) */}
        <div
          aria-hidden="true"
          style={{
            width: "18px",
            flexShrink: 0,
            background: "linear-gradient(180deg, #B45E3B 0%, #8E4427 56%, #C48A5A 100%)",
            borderRight: "1px solid rgba(255, 245, 232, 0.35)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 0",
          }}
        >
          <span
            style={{
              width: "5px",
              height: "5px",
              borderRadius: "50%",
              background: "#F7E5D0",
              opacity: 0.9,
            }}
          />
          <span
            style={{
              writingMode: "vertical-rl",
              transform: "rotate(180deg)",
              fontSize: "0.42rem",
              fontWeight: 700,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#FFF4E6",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
            }}
          >
            EXHIBITION · NO. 08
          </span>
          <span
            style={{
              width: "1px",
              height: "14px",
              background: "rgba(255, 244, 230, 0.55)",
            }}
          />
        </div>

        {/* Main Warm Alabaster Exhibition Catalogue Face */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            padding: "7px 8px 8px",
            boxSizing: "border-box",
            background: "linear-gradient(180deg, #FAF7F2 0%, #F1EBE2 100%)",
          }}
        >
          {/* Top-Left Curatorial Index Label (Top-Right kept clear for DEMO AKTIF) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              paddingBottom: "5px",
            }}
          >
            <span
              style={{
                fontSize: "0.45rem",
                fontWeight: 700,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#8E4B2E",
                fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
                borderBottom: "1px solid rgba(180, 94, 59, 0.35)",
                paddingBottom: "2px",
              }}
            >
              MUSEUM SOIRÉE
            </span>
          </div>

          {/* Framed Sculptural Gallery Portal Artwork */}
          <div
            style={{
              position: "relative",
              flex: "1 1 auto",
              minHeight: 0,
              padding: "4px",
              background: "#FFFFFF",
              border: "1px solid rgba(162, 158, 153, 0.5)",
              boxShadow: "0 4px 14px rgba(34, 30, 26, 0.12)",
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                background: "#EAE5DC",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/alabaster-copper-editorial-cover.jpg"
                alt="Portal Galeri Kontemporer Alabaster & Copper"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "50% 46%",
                  display: "block",
                }}
              />
              {/* Subtle warm track-light glaze */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, rgba(255,248,236,0.06) 0%, rgba(34,30,26,0.12) 100%)",
                  pointerEvents: "none",
                }}
              />
            </div>
          </div>

          {/* Matte Carbon & Brushed-Copper Museum Wall-Label Placard */}
          <div
            style={{
              position: "relative",
              marginTop: "7px",
              padding: "7px 8px 6px",
              background: "#23211F",
              borderTop: "2px solid #C47D56",
              color: "#FAF6F0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "6px",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "#F2CCB1",
                  lineHeight: 1.15,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                Alabaster &amp; Copper
              </div>
              <div
                style={{
                  marginTop: "2px",
                  fontSize: "0.43rem",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "rgba(246, 242, 235, 0.72)",
                  fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
                  fontWeight: 600,
                }}
              >
                GALLERY CATALOGUE
              </div>
            </div>

            {/* Brushed-Copper Monogram Wax Seal */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/alabaster-copper-wax-seal.png"
              alt="Segel Monogram Tembaga"
              style={{
                width: "26px",
                height: "26px",
                objectFit: "contain",
                flexShrink: 0,
                filter: "drop-shadow(0 2px 5px rgba(0, 0, 0, 0.45))",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
