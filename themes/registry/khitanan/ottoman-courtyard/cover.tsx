import React from "react";

/**
 * Ottoman Courtyard Catalog Card — 7-Asset Miniature Living Iznik Portal:
 * - Sunlit Bosphorus & Blue Mosque marble courtyard world framed by the hand-painted
 *   Iznik ceramic pointed arch portal.
 * - Turkish mosaic chandelier lantern suspended at the arch apex, flanked at the base by
 *   the coral-tulip Iznik porcelain vase and engraved brass ibrik tray.
 * - Single-line "Ottoman Courtyard" footer plaque; top-right corner kept 100% clear
 *   for catalog highlight / DEMO AKTIF badges.
 */
export default function OttomanCourtyardCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#1B385B",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
      }}
    >
      {/* Layer 1: Sunlit Ottoman Marble Courtyard & Blue Mosque World */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ottoman-courtyard/oc-courtyard-world.jpg"
        alt="Ottoman Courtyard Blue Mosque & Bosphorus"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 44%",
          display: "block",
          zIndex: 1,
        }}
      />

      {/* Soft Imperial Lighting Gradient for Arch & Footer Contrast */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(21,44,73,0.18) 0%, rgba(21,44,73,0.06) 44%, rgba(16,35,58,0.74) 100%)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Layer 2: Hand-Painted Iznik Ceramic Pointed Arch Portal */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ottoman-courtyard/oc-iznik-portal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "-3px -6px -4px",
          width: "calc(100% + 12px)",
          height: "calc(100% + 7px)",
          objectFit: "fill",
          pointerEvents: "none",
          zIndex: 3,
          filter: "drop-shadow(0 6px 14px rgba(13,29,50,0.34))",
        }}
      />

      {/* Layer 3: Turkish Mosaic Chandelier Lantern Hanging at Arch Apex */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "7%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "25%",
          maxWidth: 66,
          pointerEvents: "none",
          zIndex: 4,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "58%",
            width: "155%",
            aspectRatio: "1 / 1",
            transform: "translate(-50%, -50%)",
            borderRadius: "999px",
            background:
              "radial-gradient(circle, rgba(255,241,194,0.72) 0%, rgba(94,178,200,0.3) 48%, transparent 74%)",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ottoman-courtyard/oc-mosaic-lantern.png"
          alt=""
          style={{
            position: "relative",
            width: "100%",
            height: "auto",
            display: "block",
            filter: "drop-shadow(0 6px 12px rgba(13,29,50,0.45))",
          }}
        />
      </div>

      {/* Layer 4: Foreground Left (Iznik Vase & Coral Tulips) & Right (Brass Ibrik & Mosaic Lantern) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ottoman-courtyard/oc-iznik-vase-left.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-5%",
          bottom: "15%",
          width: "33%",
          maxWidth: 92,
          height: "auto",
          pointerEvents: "none",
          zIndex: 5,
          filter: "drop-shadow(0 8px 14px rgba(12,26,46,0.44))",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ottoman-courtyard/oc-ibrik-lantern-right.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          right: "-4%",
          bottom: "15%",
          width: "35%",
          maxWidth: 98,
          height: "auto",
          pointerEvents: "none",
          zIndex: 5,
          filter: "drop-shadow(0 8px 14px rgba(12,26,46,0.44))",
        }}
      />

      {/* Layer 5: Sculpted Imperial Cobalt & Gold Single-Line Footer Plaque */}
      <div
        style={{
          position: "relative",
          zIndex: 6,
          margin: "0 10px 10px",
          padding: "9px 10px 8px",
          borderRadius: 12,
          background:
            "linear-gradient(150deg, rgba(24,51,84,0.94) 0%, rgba(16,35,58,0.96) 100%)",
          border: "1.2px solid rgba(232,202,126,0.82)",
          boxShadow:
            "0 8px 20px rgba(10,22,40,0.44), inset 0 0 0 1.5px rgba(94,162,182,0.28)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: "0.52rem",
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#98D5E6",
            marginBottom: 2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          WALIMATUL KHITAN · IZNIK PALACE
        </div>
        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: "clamp(0.96rem, 3.8vw, 1.18rem)",
            fontWeight: 700,
            lineHeight: 1.12,
            color: "#FFF8E6",
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
          }}
        >
          Ottoman Courtyard
        </div>
        <div
          style={{
            width: 44,
            height: 1.5,
            margin: "4px auto 0",
            background: "linear-gradient(90deg, transparent, #E8CA7E, #D25B47, #E8CA7E, transparent)",
          }}
        />
      </div>
    </div>
  );
}
