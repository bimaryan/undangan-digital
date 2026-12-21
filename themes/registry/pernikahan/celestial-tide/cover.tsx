import React from "react";

export default function CelestialTideCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#13263E",
        backgroundImage: "url('/images/celestial-tide-table.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "16px 18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Peeking Ivory Arch Details Card behind top-left */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 12,
          left: 14,
          width: "42%",
          height: "44%",
          borderRadius: "60px 60px 4px 4px",
          background: "#F6F1E6",
          boxShadow: "0 6px 14px rgba(5, 12, 22, 0.42)",
          transform: "rotate(-6deg)",
          zIndex: 1,
          display: "flex",
          justifyContent: "center",
          paddingTop: 10,
          fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
          fontSize: 13,
          color: "#223D60",
        }}
      >
        Details
      </div>

      {/* Gold Sea-Fan Wax Seal peeking on bottom-left */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/celestial-tide-seal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 14,
          left: 16,
          width: 24,
          height: 24,
          objectFit: "contain",
          zIndex: 4,
          filter: "drop-shadow(0 3px 6px rgba(5, 10, 18, 0.55))",
          pointerEvents: "none",
        }}
      />

      {/* Deep Midnight Navy Card with Gold Gilded Deckle-Edge & Marine Botanicals */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "78%",
          height: "84%",
          background: "linear-gradient(165deg, #1A3250 0%, #13253C 55%, #0F1E33 100%)",
          border: "2px solid #D8B262",
          boxShadow:
            "0 12px 26px rgba(4, 10, 20, 0.58), inset 0 0 0 2px rgba(15, 30, 51, 0.8), inset 0 0 0 3px rgba(216, 178, 98, 0.35)",
          padding: 7,
          display: "flex",
          overflow: "hidden",
        }}
      >
        {/* 4 Marine Botanical + Sea Fan + Pearl Corners */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-tide-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 2,
            left: 2,
            width: 48,
            height: 48,
            objectFit: "contain",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-tide-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 2,
            right: 2,
            width: 48,
            height: 48,
            objectFit: "contain",
            transform: "scaleX(-1)",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-tide-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 2,
            left: 2,
            width: 46,
            height: 46,
            objectFit: "contain",
            transform: "scaleY(-1)",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-tide-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 2,
            right: 2,
            width: 46,
            height: 46,
            objectFit: "contain",
            transform: "scale(-1)",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 3.5,
            padding: "8px 6px",
            textAlign: "center",
            color: "#F3D997",
            position: "relative",
            zIndex: 4,
          }}
        >
          {/* Royal Shield Crest Monogram */}
          <div
            style={{
              width: 30,
              height: 34,
              borderRadius: "4px 4px 16px 16px",
              border: "1.2px solid #D8B262",
              background: "rgba(19, 38, 62, 0.82)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 11,
              fontWeight: 600,
              color: "#F3D997",
            }}
          >
            A&amp;A
          </div>

          <span
            style={{
              fontSize: 5,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#C4D1E3",
            }}
          >
            THE WEDDING OF
          </span>

          <div
            style={{
              fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
              fontSize: 18,
              lineHeight: 1.05,
              color: "#F3D997",
            }}
          >
            Ananda &amp; Amira
          </div>

          <span
            style={{
              fontSize: 6.2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              color: "#DCE4F0",
            }}
          >
            Minggu, 12 September 2026
          </span>

          <div
            style={{
              marginTop: 2,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              width: "88%",
              border: "1px solid rgba(216, 178, 98, 0.65)",
              background: "rgba(15, 30, 51, 0.72)",
            }}
          >
            <div
              style={{
                padding: "3px 2px",
                fontSize: 4.8,
                color: "#F6F1E6",
                borderRight: "1px solid rgba(216, 178, 98, 0.45)",
              }}
            >
              <div style={{ fontWeight: 700, color: "#F3D997" }}>AKAD NIKAH</div>
              <div>09.00 WIB</div>
            </div>
            <div
              style={{
                padding: "3px 2px",
                fontSize: 4.8,
                color: "#F6F1E6",
              }}
            >
              <div style={{ fontWeight: 700, color: "#F3D997" }}>RESEPSI</div>
              <div>11.00 WIB</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
