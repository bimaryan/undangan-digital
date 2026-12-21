import React from "react";

export default function KeratonHeritageCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#23130B",
        backgroundImage: "url('/images/keraton-heritage-frame.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        padding: "0 14px 20%",
        textAlign: "center",
      }}
    >
      {/* Couple typography placed cleanly inside the golden filigree bands of the reference artwork */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          marginBottom: "13%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1,
        }}
      >
        <span
          style={{
            fontSize: 6.5,
            fontWeight: 600,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#DFB868",
          }}
        >
          The Wedding of
        </span>
        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 17,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: "0.06em",
            color: "#F8E7C0",
            textShadow: "0 2px 8px rgba(14, 6, 2, 0.85)",
          }}
        >
          Rama <span style={{ color: "#D9AE56", fontStyle: "italic" }}>&amp;</span> Shinta
        </div>
      </div>

      <span
        style={{
          position: "relative",
          zIndex: 2,
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: 8.5,
          letterSpacing: "0.14em",
          color: "#E7C882",
          textShadow: "0 1px 6px rgba(14, 6, 2, 0.9)",
        }}
      >
        MINGGU, 12 SEP 2026
      </span>
    </div>
  );
}
