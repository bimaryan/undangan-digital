import React from "react";

export default function SisingaanPayungMasCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#C88212",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        padding: "12px 10px 8px",
      }}
    >
      {/* Preserved Marigold Songket Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/sisingaan-songket-bg.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.96) saturate(1.06)",
        }}
      />

      {/* Warm Marigold Depth Vignette (Top-right stays clear for DEMO AKTIF!) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,248,220,0.16) 0%, rgba(102,52,10,0.46) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Miniature Bamboo Gapura & Heroic Sisingaan + 3-Tier Payung Mas Stage */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "94%",
          maxWidth: 224,
          height: 240,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        {/* Sunlit Sundanese Courtyard clipped behind Bamboo Gapura opening */}
        <div
          style={{
            position: "absolute",
            top: "26%",
            bottom: 4,
            left: "16%",
            right: "16%",
            borderRadius: "10px 10px 6px 6px",
            overflow: "hidden",
            zIndex: 1,
            boxShadow: "0 10px 22px rgba(82,42,10,0.4)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/sisingaan-payung-mas/spm-courtyard-world.jpg"
            alt=""
            aria-hidden="true"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 44%",
            }}
          />
        </div>

        {/* Bamboo & Janur Kuning Gapura Sunda Portal Arch */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sisingaan-payung-mas/spm-gapura-portal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "center bottom",
            zIndex: 3,
            filter: "drop-shadow(0 8px 14px rgba(82,42,10,0.36))",
          }}
        />

        {/* HERO DUO FRONT & CENTER: Sisingaan Subang Sheltered Under 3-Tier Payung Kebesaran Mas */}
        <div
          style={{
            position: "absolute",
            top: "27%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 118,
            height: 102,
            zIndex: 6,
            pointerEvents: "none",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/sisingaan-payung-mas/spm-payung-mas.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 0,
              right: 4,
              width: 56,
              height: "auto",
              zIndex: 2,
              filter: "drop-shadow(0 4px 8px rgba(72,38,10,0.38))",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/sisingaan-payung-mas/spm-sisingaan-left.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              width: 88,
              height: "auto",
              zIndex: 4,
              filter: "drop-shadow(0 6px 10px rgba(68,34,8,0.46))",
            }}
          />
        </div>

        {/* Kendang & Angklung Accompanying on Lower-Right */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sisingaan-payung-mas/spm-kendang-right.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: -8,
            bottom: -1,
            width: 50,
            height: "auto",
            zIndex: 5,
            filter: "drop-shadow(0 4px 10px rgba(72,38,10,0.38))",
          }}
        />

        {/* Warm Sunlit Ivory & Marigold Typography Card (1-Line Theme Name) */}
        <div
          style={{
            position: "relative",
            zIndex: 7,
            width: "78%",
            marginBottom: 6,
            padding: "7px 5px 7px",
            borderRadius: 11,
            background: "rgba(252, 248, 238, 0.94)",
            border: "1px solid rgba(216, 139, 20, 0.72)",
            boxShadow: "0 10px 20px rgba(78,40,10,0.3)",
            textAlign: "center",
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "1.5px 6px",
              borderRadius: 999,
              background: "rgba(214, 92, 59, 0.12)",
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.6,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#D65C3B",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            WALIMATUL KHITAN
          </span>

          <div
            style={{
              marginTop: 3,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 8.3,
              fontWeight: 700,
              letterSpacing: "0.01em",
              color: "#143824",
              whiteSpace: "nowrap",
              lineHeight: 1.2,
            }}
          >
            Sisingaan &amp; Payung Mas
          </div>

          <div
            style={{
              marginTop: 2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 9,
              fontWeight: 600,
              color: "#D88B14",
              whiteSpace: "nowrap",
            }}
          >
            Semarak Sunda
          </div>

          <div
            style={{
              width: 30,
              height: 1,
              margin: "4px auto 3px",
              background: "linear-gradient(90deg, transparent, #D88B14, transparent)",
            }}
          />

          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#1E5135",
            }}
          >
            19 · 09 · 2026
          </div>
        </div>
      </div>
    </div>
  );
}
