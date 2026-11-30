import React from "react";

export default function EditorialKlasikCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#EFECE4",
        color: "#1E2230",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "14px 14px 13px",
        textAlign: "left",
      }}
    >
      {/* Newspaper masthead */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 7.5,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#6A6860",
            borderBottom: "1.5px solid #1E2230",
            paddingBottom: 4,
          }}
        >
          <span>EDISI KHUSUS</span>
          <span>VOL. 25 · 2027</span>
        </div>

        <div
          style={{
            marginTop: 7,
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 22,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            color: "#1E2230",
            textAlign: "center",
            borderBottom: "1px solid rgba(30, 34, 48, 0.28)",
            paddingBottom: 7,
          }}
        >
          Reuni <em style={{ fontStyle: "italic", color: "#A44B5C" }}>Perak</em>
        </div>
      </div>

      {/* Editorial framed middle block */}
      <div
        style={{
          margin: "8px 0",
          flex: 1,
          border: "1px solid rgba(30, 34, 48, 0.22)",
          background: "#E4DFD3",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 10,
          textAlign: "center",
          gap: 4,
        }}
      >
        <span
          style={{
            fontSize: 8,
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#A44B5C",
          }}
        >
          ANGKATAN 2001
        </span>
        <span
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 16,
            fontWeight: 600,
            lineHeight: 1.2,
            color: "#1E2230",
          }}
        >
          Merajut Kenangan &amp; Silaturahmi
        </span>
        <span style={{ fontSize: 8.5, color: "#58574F" }}>SMAN 1 Indramayu</span>
      </div>

      {/* Editorial footer strip */}
      <div
        style={{
          borderTop: "1px solid rgba(30, 34, 48, 0.28)",
          paddingTop: 6,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 8.5,
          fontWeight: 600,
          color: "#1E2230",
        }}
      >
        <span>10 JAN 2027</span>
        <span
          style={{
            padding: "2px 8px",
            background: "#1E2230",
            color: "#EFECE4",
            fontSize: 7.5,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          RSVP →
        </span>
      </div>
    </div>
  );
}
