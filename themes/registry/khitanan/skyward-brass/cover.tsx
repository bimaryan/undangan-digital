import React from "react";

export default function SkywardBrassCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(155deg, #8B5B3B 0%, #6B4227 56%, #4E2E19 100%)",
        padding: "11px 10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Subtle Stitched Cognac Leather Perimeter & Corner Brass Rivets */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 8,
          border: "1px dashed rgba(244, 214, 158, 0.42)",
          pointerEvents: "none",
        }}
      />
      {[
        { top: 8, left: 8 },
        { top: 8, right: 8 },
        { bottom: 8, left: 8 },
        { bottom: 8, right: 8 },
      ].map((pos, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          style={{
            position: "absolute",
            ...pos,
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "radial-gradient(circle at 35% 30%, #F7DF9F, #9D7129)",
            boxShadow: "0 1px 2px rgba(24, 14, 6, 0.65)",
            pointerEvents: "none",
          }}
        />
      ))}

      {/* UNIQUE PERFORATED VINTAGE AVIATION BOARDING PASS & COCKPIT WINDOW */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "92%",
          height: "94%",
          borderRadius: 10,
          background: "linear-gradient(180deg, #FCF8EF 0%, #F4ECE0 100%)",
          border: "1.2px solid rgba(182, 138, 62, 0.72)",
          boxShadow: "0 12px 24px rgba(26, 14, 6, 0.48)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          color: "#2C4256",
        }}
      >
        {/* Top Cockpit Panoramic Viewport (Rounded-Top Aviator Glass Bezel) */}
        <div
          style={{
            position: "relative",
            flex: "1 1 0",
            minHeight: 0,
            margin: "7px 7px 0",
            borderRadius: "14px 14px 5px 5px",
            overflow: "hidden",
            border: "1.5px solid #B0853B",
            background: "#4A6780",
            boxShadow: "inset 0 2px 6px rgba(24, 38, 52, 0.35)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/skyward-brass-editorial-cover.jpg"
            alt="Pesawat Klasik & Awan Skyward & Brass"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 42%",
              display: "block",
            }}
          />

          {/* Top-left tiny Aviation Route Pill (Keeps top-right clear for DEMO AKTIF) */}
          <span
            style={{
              position: "absolute",
              top: 5,
              left: 5,
              padding: "2px 6px",
              borderRadius: 999,
              background: "rgba(38, 58, 76, 0.84)",
              border: "0.7px solid rgba(235, 202, 134, 0.7)",
              fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#F8E7BD",
              whiteSpace: "nowrap",
            }}
          >
            ✈ FLIGHT 09
          </span>
        </div>

        {/* Authentic Perforated Boarding-Pass Tear Line with Left & Right Semicircle Notches */}
        <div
          aria-hidden="true"
          style={{
            position: "relative",
            height: 16,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 2,
          }}
        >
          <span
            style={{
              position: "absolute",
              left: -7,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#6A4227",
              border: "1px solid rgba(182, 138, 62, 0.7)",
            }}
          />
          <span
            style={{
              position: "absolute",
              right: -7,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: "#6A4227",
              border: "1px solid rgba(182, 138, 62, 0.7)",
            }}
          />
          <div
            style={{
              width: "84%",
              borderTop: "1.2px dashed rgba(154, 112, 38, 0.65)",
            }}
          />
          {/* Miniature Brass Compass Wax Seal Riding the Flight Tear Line */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/skyward-brass-wax-seal.png"
            alt=""
            style={{
              position: "absolute",
              right: 12,
              width: 24,
              height: 24,
              objectFit: "contain",
              filter: "drop-shadow(0 2px 4px rgba(32, 20, 12, 0.35))",
            }}
          />
        </div>

        {/* Crisp Aviation Flight Manifest Stub Footer (Single-Line Anti-Clip) */}
        <div
          style={{
            flexShrink: 0,
            padding: "1px 9px 7px",
            textAlign: "left",
          }}
        >
          <div
            style={{
              fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#5D7D97",
            }}
          >
            BOARDING PASS · KHITANAN
          </div>
          <div
            style={{
              marginTop: 1.5,
              fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
              fontSize: 10.8,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "0.04em",
              color: "#2B4053",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            KAISAR ALVARO
          </div>
          <div
            style={{
              marginTop: 2.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
              fontSize: 4.9,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#9A7026",
              whiteSpace: "nowrap",
            }}
          >
            <span>19 SEP 2026</span>
            <span>SKYWARD &amp; BRASS</span>
          </div>
        </div>
      </div>
    </div>
  );
}
