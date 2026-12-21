import React from "react";
import { VellumTopoBandSvg } from "./HighlandOrnamentsSvg";

/**
 * Highland Pine & Mist Catalog Cover — Hardcover Alpine Expedition Field Book
 * featuring a photorealistic misty A-frame timber lodge window, stitched deep-pine
 * book spine on the left, topographic contour band, and stamped bronze pine wax seal.
 * Keeps top-right corner clear for the catalog "DEMO AKTIF" badge.
 */
export default function HighlandPineMistCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#10231B",
        display: "flex",
        flexDirection: "row",
      }}
    >
      {/* Left Hardcover Alpine Field Book Stitched Spine */}
      <div
        aria-hidden="true"
        style={{
          position: "relative",
          zIndex: 6,
          width: 15,
          flexShrink: 0,
          background: "linear-gradient(90deg, #0B1913 0%, #173328 55%, #0D1F17 100%)",
          borderRight: "1px solid rgba(207, 175, 120, 0.52)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 0",
          boxShadow: "4px 0 12px rgba(0, 0, 0, 0.45)",
        }}
      >
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: 999,
            background: "radial-gradient(circle, #F2DAB0, #9D783D)",
          }}
        />
        <span
          style={{
            width: 1,
            height: "62%",
            background:
              "repeating-linear-gradient(180deg, rgba(223,193,138,0.55) 0px, rgba(223,193,138,0.55) 4px, transparent 4px, transparent 8px)",
          }}
        />
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: 999,
            background: "radial-gradient(circle, #F2DAB0, #9D783D)",
          }}
        />
      </div>

      {/* Main Book Cover Front: Upper Panoramic Misty A-Frame Lodge + Lower Forest-Green Bookcloth */}
      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Upper ~63%: Full-Bleed Misty Highland Pine Forest & Glowing Timber A-Frame Lodge */}
        <div
          style={{
            position: "relative",
            flex: "1 1 63%",
            overflow: "hidden",
            background: "#1B2E26",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/highland-pine-lodge-cover.jpg"
            alt="Highland Pine Lodge"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 48%",
              display: "block",
            }}
          />

          {/* Top-Left Alpine Elevation Tag (keeps top-right clear for DEMO AKTIF) */}
          <div
            style={{
              position: "absolute",
              top: 9,
              left: 9,
              zIndex: 4,
              background: "rgba(14, 32, 25, 0.84)",
              border: "0.8px solid rgba(223, 193, 138, 0.62)",
              padding: "3px 7px",
              fontSize: 5.3,
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: "#DFC18A",
              textTransform: "uppercase",
              boxShadow: "0 4px 10px rgba(0, 0, 0, 0.35)",
            }}
          >
            +1,450M · LEMBANG
          </div>

          {/* Subtle Atmospheric Gradient Blending Photo Into Deep Pine Bookcloth */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: "36%",
              background:
                "linear-gradient(180deg, rgba(16,35,27,0) 0%, rgba(16,35,27,0.68) 72%, #132920 100%)",
            }}
          />
        </div>

        {/* Lower ~37%: Deep Forest-Green Matte Bookcloth Panel with Gold Topographic Watermark */}
        <div
          style={{
            position: "relative",
            flex: "0 0 auto",
            background: "linear-gradient(170deg, #163227 0%, #0F231B 100%)",
            borderTop: "1.5px solid #B7935B",
            padding: "13px 13px 12px 12px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 3,
          }}
        >
          {/* Subtle Debossed Gold Topographic Contour Lines */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.16,
              overflow: "hidden",
              pointerEvents: "none",
            }}
          >
            <VellumTopoBandSvg />
          </div>

          {/* Antique Bronze Pine Wax Seal Anchored Across the Photo-to-Bookcloth Seam */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/highland-pine-wax-seal.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -21,
              right: 11,
              zIndex: 8,
              width: 38,
              height: 38,
              objectFit: "contain",
              filter: "drop-shadow(0 5px 8px rgba(6, 14, 10, 0.6))",
            }}
          />

          <div
            style={{
              position: "relative",
              zIndex: 3,
              fontSize: 5.3,
              fontWeight: 700,
              letterSpacing: "0.2em",
              color: "#DFC18A",
              textTransform: "uppercase",
            }}
          >
            ALPINE FIELD GUIDE · RETREAT
          </div>

          <div
            style={{
              position: "relative",
              zIndex: 3,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 11.2,
              fontWeight: 600,
              letterSpacing: "0.06em",
              lineHeight: 1.18,
              color: "#FAF7F0",
              paddingRight: 24,
            }}
          >
            ANNUAL GATHERING
            <br />
            &amp; REUNION
          </div>

          <div
            style={{
              position: "relative",
              zIndex: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 4,
              paddingTop: 5,
              borderTop: "0.8px solid rgba(207, 175, 120, 0.34)",
            }}
          >
            <span
              style={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontStyle: "italic",
                fontSize: 7.4,
                fontWeight: 600,
                color: "rgba(250, 247, 240, 0.9)",
              }}
            >
              Highland Pine Lodge
            </span>
            <span
              style={{
                fontSize: 5.2,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "#DFC18A",
              }}
            >
              19 SEP 2026
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
