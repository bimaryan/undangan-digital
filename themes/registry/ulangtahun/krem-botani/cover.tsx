import React from "react";

export default function KremBotaniCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(165deg, #F3F6F1 0%, #E5ECE2 100%)",
        color: "#24342C",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "18px 16px 16px",
        textAlign: "center",
      }}
    >
      {/* Sage botanical corners */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-tr.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -18,
          right: -18,
          width: 98,
          height: 98,
          objectFit: "contain",
          opacity: 0.4,
          filter: "hue-rotate(-70deg) saturate(0.75)",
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
          bottom: -18,
          left: -18,
          width: 98,
          height: 98,
          objectFit: "contain",
          opacity: 0.4,
          filter: "hue-rotate(-70deg) saturate(0.75)",
          pointerEvents: "none",
        }}
      />

      <span
        style={{
          position: "relative",
          zIndex: 1,
          fontSize: 8.5,
          fontWeight: 600,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: "#4B6D62",
        }}
      >
        BIRTHDAY PARTY
      </span>

      {/* Minimalist botanical wreath circle */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: 138,
          height: 138,
          borderRadius: "50%",
          border: "1.5px solid rgba(75, 109, 98, 0.4)",
          background: "rgba(255, 255, 255, 0.78)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          padding: 12,
          boxShadow: "0 10px 22px rgba(36, 52, 44, 0.08)",
        }}
      >
        <span style={{ fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: "#5F7E72" }}>
          Celebrating
        </span>
        <span
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontStyle: "italic",
            fontSize: 25,
            lineHeight: 1.05,
            color: "#24342C",
          }}
        >
          Arkan
        </span>
        <span
          style={{
            marginTop: 2,
            padding: "2px 10px",
            borderRadius: 999,
            background: "#4B6D62",
            color: "#F3F6F1",
            fontSize: 9,
            fontWeight: 600,
            letterSpacing: "0.12em",
          }}
        >
          TURNING 5
        </span>
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.14em", color: "#24342C" }}>
          MINGGU · 15 NOV 2026
        </div>
        <div style={{ fontSize: 9, color: "#587266", marginTop: 2 }}>Dresscode: Earth Tone</div>
      </div>
    </div>
  );
}
