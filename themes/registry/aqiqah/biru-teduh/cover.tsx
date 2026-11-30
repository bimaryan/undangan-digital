import React from "react";

export default function BiruTeduhCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(170deg, #ECF5F7 0%, #DFECF0 100%)",
        color: "#1E3A4A",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "18px 16px 16px",
        textAlign: "center",
      }}
    >
      {/* Subtle misty botanical corners */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-tl.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -18,
          left: -18,
          width: 100,
          height: 100,
          objectFit: "contain",
          opacity: 0.45,
          pointerEvents: "none",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-br.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: -18,
          right: -18,
          width: 100,
          height: 100,
          objectFit: "contain",
          opacity: 0.45,
          pointerEvents: "none",
        }}
      />

      {/* Crescent & Star Icon */}
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3F6E82" strokeWidth="1.5" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          <path d="M17 5l.6 1.4L19 7l-1.4.6L17 9l-.6-1.4L15 7l1.4-.6L17 5z" fill="#3F6E82" />
        </svg>
        <span
          style={{
            fontSize: 8.5,
            fontWeight: 600,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#3F6E82",
          }}
        >
          TASYAKURAN AQIQAH
        </span>
      </div>

      {/* Circular baby portrait medallion */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: 132,
          height: 132,
          borderRadius: "50%",
          border: "1.5px solid rgba(63, 110, 130, 0.35)",
          background: "rgba(255, 255, 255, 0.78)",
          padding: 7,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 10px 22px rgba(30, 58, 74, 0.08)",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "linear-gradient(145deg, #D2E4EA 0%, #B8D2DC 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 10,
          }}
        >
          <span
            style={{
              fontFamily: '"Pinyon Script", cursive',
              fontSize: 27,
              lineHeight: 1,
              color: "#1E3A4A",
            }}
          >
            Aisyah
          </span>
          <span
            style={{
              marginTop: 2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 11,
              fontStyle: "italic",
              color: "#2C5266",
            }}
          >
            Humaira Putri
          </span>
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.14em", color: "#1E3A4A" }}>
          SABTU · 05 DES 2026
        </div>
        <div style={{ fontSize: 9, color: "#4D7486", marginTop: 2 }}>
          Putri Bpk. Dimas &amp; Ibu Aulia
        </div>
      </div>
    </div>
  );
}
