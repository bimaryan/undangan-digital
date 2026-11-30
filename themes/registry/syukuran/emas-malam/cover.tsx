import React from "react";

export default function EmasMalamCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(160deg, #171A23 0%, #222634 100%)",
        color: "#F1E6C8",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 15,
        textAlign: "center",
      }}
    >
      {/* Ornate double gold hairline frame */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          border: "1px solid rgba(201, 168, 106, 0.55)",
          borderRadius: 10,
          padding: 5,
          display: "flex",
        }}
      >
        <div
          style={{
            flex: 1,
            border: "1px solid rgba(201, 168, 106, 0.24)",
            borderRadius: 6,
            background: "radial-gradient(circle at 50% 35%, rgba(201, 168, 106, 0.1) 0%, transparent 72%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "16px 12px",
          }}
        >
          {/* Geometric diamond ornament */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C9A86A" strokeWidth="1.4" aria-hidden="true">
            <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" />
            <rect x="8.5" y="8.5" width="7" height="7" />
          </svg>

          <span
            style={{
              fontSize: 8.5,
              fontWeight: 600,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#C9A86A",
            }}
          >
            UNDANGAN SYUKURAN
          </span>

          <div
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 22,
              fontWeight: 500,
              lineHeight: 1.18,
              color: "#F1E6C8",
            }}
          >
            Tasyakuran
            <span style={{ display: "block", fontStyle: "italic", color: "#C9A86A", fontSize: 21 }}>
              Rumah Baru
            </span>
          </div>

          <div style={{ width: 40, height: 1, background: "rgba(201, 168, 106, 0.45)" }} />

          <div style={{ fontSize: 9.5, color: "#CFC4A8", lineHeight: 1.45 }}>
            Keluarga Bpk. H. Ridwan
            <span style={{ display: "block", opacity: 0.75, marginTop: 2 }}>27 Des 2026 · 10.00 WIB</span>
          </div>
        </div>
      </div>
    </div>
  );
}
