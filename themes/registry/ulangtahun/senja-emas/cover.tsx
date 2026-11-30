import React from "react";

export default function SenjaEmasCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(160deg, #FBF7EF 0%, #EFE5D3 100%)",
        color: "#2F261D",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        textAlign: "center",
      }}
    >
      {/* Subtle golden glow */}
      <div
        style={{
          position: "absolute",
          top: -30,
          right: -30,
          width: 130,
          height: 130,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(196, 152, 82, 0.24) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Arch Golden Frame */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          borderRadius: "100px 100px 12px 12px",
          border: "1.5px solid rgba(154, 116, 64, 0.45)",
          background: "rgba(255, 253, 248, 0.72)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 7,
          padding: "16px 14px",
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="#9A7440" aria-hidden="true">
          <path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2z" />
        </svg>

        <span
          style={{
            fontSize: 8.5,
            fontWeight: 600,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#9A7440",
          }}
        >
          SWEET SEVENTEEN
        </span>

        <div
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 38,
            fontStyle: "italic",
            fontWeight: 500,
            lineHeight: 0.95,
            color: "#9A7440",
          }}
        >
          17
        </div>

        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 22,
            fontWeight: 600,
            lineHeight: 1.05,
            color: "#2F261D",
          }}
        >
          Nayla Putri
        </div>

        <div
          style={{
            width: 36,
            height: 1,
            background: "rgba(154, 116, 64, 0.45)",
            margin: "2px 0",
          }}
        />

        <span style={{ fontSize: 9.5, letterSpacing: "0.14em", color: "#6E5A43" }}>
          20 DESEMBER 2026 · 16.00
        </span>
      </div>
    </div>
  );
}
