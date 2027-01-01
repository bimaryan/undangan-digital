import React from "react";

export default function CelestialPrinceGoldCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#0E1B30",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "14px 10px 10px",
      }}
    >
      {/* Preserved Starlit Royal Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/celestial-prince-bg-portrait.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.84) saturate(1.06)",
        }}
      />

      {/* Deep Starlit Sapphire Vignette (Top-right stays clear for DEMO AKTIF!) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(235,208,143,0.14) 0%, rgba(10,18,34,0.68) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Miniature Circular Astrolabe Portal Stage */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "92%",
          maxWidth: 218,
          height: 236,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Upper Circular Golden Astrolabe Ring Window */}
        <div
          style={{
            position: "relative",
            width: 148,
            height: 159,
            marginBottom: -22,
            zIndex: 2,
          }}
        >
          {/* Starlit Observatory Courtyard clipped cleanly inside Circular Ring */}
          <div
            style={{
              position: "absolute",
              top: "16%",
              left: "11.5%",
              right: "11.5%",
              bottom: "9.5%",
              borderRadius: "50%",
              overflow: "hidden",
              zIndex: 1,
              boxShadow: "0 10px 22px rgba(4,9,18,0.65)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-prince-gold/cpg-starlit-world.jpg"
              alt=""
              aria-hidden="true"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 45%",
              }}
            />
          </div>

          {/* 3D Crowned Golden Astrolabe Ring */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/celestial-prince-gold/cpg-astrolabe-ring.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "relative",
              zIndex: 3,
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
              filter: "drop-shadow(0 6px 12px rgba(4,9,18,0.6))",
            }}
          />

          {/* Hanging Gold Crescent & Prince Crown */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/celestial-prince-gold/cpg-hanging-crescent.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              top: "23%",
              left: "50%",
              transform: "translateX(-50%)",
              width: 36,
              height: "auto",
              zIndex: 4,
              filter: "drop-shadow(0 4px 8px rgba(4,9,18,0.65))",
            }}
          />
        </div>

        {/* Side Miniature Props: Telescope-Books (Left) & Armillary-Lantern (Right) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-prince-gold/cpg-prop-left.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            left: -8,
            bottom: 0,
            width: 52,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 4px 10px rgba(4,9,18,0.65))",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-prince-gold/cpg-prop-right.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: -8,
            bottom: 0,
            width: 46,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 4px 10px rgba(4,9,18,0.65))",
          }}
        />

        {/* Lower Midnight-Velvet & Royal Gold Storybook Card (1-Line Theme Name) */}
        <div
          style={{
            position: "relative",
            zIndex: 5,
            width: "80%",
            padding: "9px 6px 9px",
            borderRadius: 12,
            background: "rgba(16, 30, 52, 0.92)",
            border: "1px solid rgba(235, 208, 143, 0.65)",
            boxShadow: "0 10px 22px rgba(4,9,18,0.6)",
            textAlign: "center",
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "1.5px 6px",
              borderRadius: 999,
              background: "rgba(235, 208, 143, 0.14)",
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#EBD08F",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            WALIMATUL KHITAN
          </span>

          <div
            style={{
              marginTop: 4,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 8.6,
              fontWeight: 700,
              letterSpacing: "0.02em",
              color: "#FFFAF0",
              whiteSpace: "nowrap",
              lineHeight: 1.2,
            }}
          >
            Celestial Prince &amp; Gold
          </div>

          <div
            style={{
              marginTop: 2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 9.2,
              fontWeight: 600,
              color: "#EBD08F",
              whiteSpace: "nowrap",
            }}
          >
            Starlit Royal Tale
          </div>

          <div
            style={{
              width: 30,
              height: 1,
              margin: "5px auto 4px",
              background: "linear-gradient(90deg, transparent, #C9A255, transparent)",
            }}
          />

          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5.6,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "rgba(248,243,232,0.82)",
            }}
          >
            19 · 09 · 2026
          </div>
        </div>
      </div>
    </div>
  );
}
