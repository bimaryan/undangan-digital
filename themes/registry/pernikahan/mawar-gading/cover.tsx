import React from "react";

export default function MawarGadingCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(160deg, #F8F2E7 0%, #EFE3D1 100%)",
        color: "#3A2A22",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "18px 16px 16px",
        textAlign: "center",
      }}
    >
      {/* Warm rose florals */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-tr.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -16,
          right: -16,
          width: 105,
          height: 105,
          objectFit: "contain",
          opacity: 0.42,
          filter: "sepia(0.45) hue-rotate(-30deg)",
          pointerEvents: "none",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-bl.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: -16,
          left: -16,
          width: 105,
          height: 105,
          objectFit: "contain",
          opacity: 0.42,
          filter: "sepia(0.45) hue-rotate(-30deg)",
          pointerEvents: "none",
        }}
      />

      <span
        style={{
          position: "relative",
          zIndex: 1,
          fontSize: 8.5,
          fontWeight: 600,
          letterSpacing: "0.24em",
          textTransform: "uppercase",
          color: "#8B5E4B",
        }}
      >
        WALIMATUL URSY
      </span>

      {/* Classic oval medallion */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: 144,
          height: 164,
          borderRadius: "999px",
          border: "1px solid rgba(154, 74, 60, 0.38)",
          padding: 6,
          background: "rgba(255, 252, 246, 0.72)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 10px 24px rgba(90, 56, 42, 0.08)",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "999px",
            border: "1px dashed rgba(154, 74, 60, 0.35)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            padding: 10,
          }}
        >
          <span
            style={{
              fontFamily: '"Pinyon Script", cursive',
              fontSize: 28,
              lineHeight: 1.05,
              color: "#9A4A3C",
            }}
          >
            Ayu
          </span>
          <span
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 11,
              fontStyle: "italic",
              color: "#7B5B4A",
            }}
          >
            &amp;
          </span>
          <span
            style={{
              fontFamily: '"Pinyon Script", cursive',
              fontSize: 28,
              lineHeight: 1.05,
              color: "#3A2A22",
            }}
          >
            Dimas
          </span>
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.14em",
            color: "#3A2A22",
          }}
        >
          24 · OKT · 2026
        </div>
        <div style={{ fontSize: 9, color: "#8B5E4B", marginTop: 2 }}>Cirebon · Jawa Barat</div>
      </div>
    </div>
  );
}
