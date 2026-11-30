import React from "react";

export default function MidnightNavyCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(160deg, #101728 0%, #162038 55%, #1D2944 100%)",
        color: "#F7F4EC",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 18,
        textAlign: "center",
      }}
    >
      {/* Subtle corner florals */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-tl.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -16,
          left: -16,
          width: 108,
          height: 108,
          objectFit: "contain",
          opacity: 0.28,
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
          right: -16,
          width: 112,
          height: 112,
          objectFit: "contain",
          opacity: 0.25,
          pointerEvents: "none",
        }}
      />

      {/* Double architectural arch frame */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          borderRadius: "110px 110px 10px 10px",
          border: "1px solid rgba(217, 161, 170, 0.42)",
          padding: 6,
          display: "flex",
        }}
      >
        <div
          style={{
            flex: 1,
            borderRadius: "104px 104px 6px 6px",
            border: "1px solid rgba(247, 244, 236, 0.14)",
            background: "rgba(255, 255, 255, 0.03)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "18px 12px",
          }}
        >
          <span
            style={{
              fontSize: 8.5,
              fontWeight: 600,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: "#9AA6C0",
            }}
          >
            THE WEDDING OF
          </span>

          <div
            style={{
              width: 34,
              height: 1,
              background: "rgba(217, 161, 170, 0.55)",
            }}
          />

          <div
            style={{
              fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
              fontSize: 30,
              fontWeight: 400,
              lineHeight: 1.05,
              color: "#F7F4EC",
            }}
          >
            Raka
            <span
              style={{
                display: "block",
                fontFamily: '"Pinyon Script", cursive',
                fontSize: 22,
                color: "#D9A1AA",
                margin: "2px 0",
              }}
            >
              &amp;
            </span>
            Nadia
          </div>

          <div
            style={{
              marginTop: 4,
              fontSize: 9.5,
              letterSpacing: "0.2em",
              color: "#C2C9DA",
            }}
          >
            12 · 12 · 2026
          </div>

          <span
            style={{
              marginTop: 8,
              padding: "4px 13px",
              borderRadius: 999,
              border: "1px solid rgba(217, 161, 170, 0.5)",
              color: "#F7F4EC",
              fontSize: 8.5,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            Buka Undangan
          </span>
        </div>
      </div>
    </div>
  );
}
