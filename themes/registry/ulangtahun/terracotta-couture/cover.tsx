import React from "react";

export default function TerracottaCoutureCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#E6D8C6",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 14px",
      }}
    >
      {/* Editorial silk, terracotta roses, velvet drape & brass wax seal stamp backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/terracotta-couture-bg-portrait.jpg?v=2"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />

      {/* Subtle antique gold tray outline peeking behind leaning editorial card */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: "66%",
          maxWidth: 162,
          aspectRatio: "840 / 1240",
          borderRadius: 4,
          background: "linear-gradient(155deg, rgba(228,196,134,0.45), rgba(168,118,52,0.28))",
          border: "1px solid rgba(201, 154, 78, 0.55)",
          transform: "rotate(2.8deg)",
          boxShadow: "0 12px 26px rgba(74, 42, 24, 0.24)",
          zIndex: 1,
        }}
      />

      {/* Standing Editorial Blind-Embossed Card with Embroidered Terracotta Cosmos */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "69%",
          maxWidth: 170,
          aspectRatio: "840 / 1240",
          borderRadius: 3,
          backgroundColor: "#F6EFE4",
          backgroundImage: 'url("/images/terracotta-couture-card-blank.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: "rotate(-1.5deg)",
          boxShadow:
            "0 14px 32px rgba(74, 42, 24, 0.34), inset 0 0 0 1px rgba(252,248,242,0.75)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "17% 18% 17%",
          textAlign: "center",
          overflow: "hidden",
        }}
      >
        <span
          style={{
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.5,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: "#B5481C",
            textTransform: "uppercase",
          }}
        >
          INVITATION
        </span>

        <div
          style={{
            marginTop: 4,
            fontFamily: '"Great Vibes", "Cormorant Garamond", cursive',
            fontSize: 22,
            fontWeight: 400,
            color: "#B5481C",
            lineHeight: 1.02,
          }}
        >
          Nayla
        </div>

        <div
          style={{
            marginTop: 2,
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontStyle: "italic",
            fontSize: 9.5,
            fontWeight: 600,
            color: "#4A2E1F",
            lineHeight: 1.1,
          }}
        >
          21st Birthday Dinner
        </div>

        <div
          style={{
            marginTop: 6,
            padding: "2px 6px",
            borderTop: "0.8px solid #C99A4E",
            borderBottom: "0.8px solid #C99A4E",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 6,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#4A2E1F",
          }}
        >
          03 MEI 2027
        </div>

        {/* Mini Terracotta Velvet Sash + Copper Cosmos Wax Seal */}
        <div
          style={{
            position: "relative",
            width: "156%",
            marginTop: 9,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              height: 10,
              background:
                "linear-gradient(180deg, rgba(202,86,38,0.94), rgba(146,52,18,0.96))",
              borderTop: "0.8px solid rgba(228,196,134,0.8)",
              borderBottom: "0.8px solid rgba(228,196,134,0.8)",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/terracotta-couture-wax-seal.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "relative",
              zIndex: 2,
              width: 30,
              height: 30,
              objectFit: "contain",
              filter: "drop-shadow(0 3px 6px rgba(102,38,14,0.4))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
