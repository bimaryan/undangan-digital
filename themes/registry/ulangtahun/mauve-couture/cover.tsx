import React from "react";

export default function MauveCoutureCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#EFE7DD",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 14px",
      }}
    >
      {/* Flat-lay beaded ivory lace, blush garden roses & pearl studio backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/mauve-couture-bg-portrait.jpg"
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

      {/* Subtle peeking ivory-blush envelope behind card */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: "66%",
          maxWidth: 162,
          aspectRatio: "828 / 1184",
          borderRadius: 4,
          background: "linear-gradient(155deg, #F3E6E4 0%, #E4CFD1 100%)",
          border: "1px solid rgba(198, 158, 91, 0.36)",
          transform: "rotate(-4deg)",
          boxShadow: "0 12px 26px rgba(68, 44, 50, 0.22)",
          zIndex: 1,
        }}
      />

      {/* Authentic 5:7 Blind-Embossed Card with Beaded Mauve Cosmos & Butterflies */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "68%",
          maxWidth: 168,
          aspectRatio: "828 / 1184",
          borderRadius: 3,
          backgroundColor: "#F6F1EA",
          backgroundImage: 'url("/images/mauve-couture-card-blank.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          boxShadow:
            "0 14px 30px rgba(64, 42, 46, 0.3), inset 0 0 0 1px rgba(255,253,249,0.75)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "16% 16% 18%",
          textAlign: "center",
          overflow: "hidden",
        }}
      >
        <span
          style={{
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.5,
            fontWeight: 600,
            letterSpacing: "0.2em",
            color: "#63554E",
            textTransform: "uppercase",
          }}
        >
          YOU ARE INVITED TO
        </span>

        <div
          style={{
            marginTop: 5,
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 17,
            fontWeight: 500,
            letterSpacing: "0.14em",
            color: "#443A36",
            lineHeight: 1.05,
          }}
        >
          CLARA
        </div>

        <div
          style={{
            marginTop: 3,
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontStyle: "italic",
            fontSize: 11,
            fontWeight: 600,
            color: "#9E4A6E",
            lineHeight: 1.1,
          }}
        >
          Sweet Seventeen
        </div>

        <div
          style={{
            marginTop: 6,
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 6.2,
            fontWeight: 600,
            letterSpacing: "0.14em",
            color: "#5A4E48",
          }}
        >
          15 JULI 2026
        </div>

        {/* Mini Blush Satin Ribbon + Mauve-Gold Pearl Wax Seal */}
        <div
          style={{
            position: "relative",
            width: "145%",
            marginTop: 10,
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
                "linear-gradient(180deg, rgba(244,215,221,0.92), rgba(220,170,182,0.95))",
              borderTop: "0.8px solid rgba(198,158,91,0.6)",
              borderBottom: "0.8px solid rgba(198,158,91,0.6)",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mauve-couture-wax-seal.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "relative",
              zIndex: 2,
              width: 30,
              height: 30,
              objectFit: "contain",
              filter: "drop-shadow(0 3px 6px rgba(102,42,68,0.35))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
