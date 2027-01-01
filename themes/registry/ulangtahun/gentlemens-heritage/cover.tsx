import React from "react";

const OCTAGON_OUTER =
  "polygon(14px 0%, calc(100% - 14px) 0%, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0% calc(100% - 14px), 0% 14px)";

const OCTAGON_INNER =
  "polygon(12px 0%, calc(100% - 12px) 0%, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0% calc(100% - 12px), 0% 12px)";

export default function GentlemensHeritageCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#131b19",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 15px 14px",
      }}
    >
      {/* Preserved Walnut & Charcoal Linen Studio Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/gentlemens-heritage-bg-portrait.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.86) saturate(1.04)",
        }}
      />

      {/* Deep Emerald & Copper Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(200,132,84,0.12) 0%, rgba(12,20,18,0.62) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Distinct Chamfered Octagonal Emerald-Copper Crest Frame (Young Gentleman Edition) */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "80%",
          maxWidth: 200,
          filter: "drop-shadow(0 14px 28px rgba(0,0,0,0.62))",
        }}
      >
        <div
          style={{
            padding: 3,
            clipPath: OCTAGON_OUTER,
            background:
              "linear-gradient(145deg, #F0C298 0%, #B8764C 38%, #4F301D 66%, #D99464 100%)",
          }}
        >
          {/* Inner Twilight Rooftop Glasshouse Window */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 214,
              clipPath: OCTAGON_INNER,
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 9px",
              background: "#131d1a",
            }}
          >
            {/* Living Twilight Rooftop Glasshouse World */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/gentlemens-heritage/gh-rooftop-world.jpg"
              alt=""
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 44%",
              }}
            />

            {/* Moody Emerald Twilight Scrim */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(13,21,19,0.44) 0%, rgba(16,26,23,0.28) 48%, rgba(12,19,17,0.7) 100%)",
              }}
            />

            {/* Floating Dark Emerald & Copper Editorial Pane (1-Line Theme Name) */}
            <div
              style={{
                position: "relative",
                zIndex: 4,
                width: "94%",
                padding: "9px 6px 11px",
                background: "rgba(18, 30, 26, 0.89)",
                border: "1px solid rgba(217, 148, 100, 0.66)",
                boxShadow: "0 8px 20px rgba(0,0,0,0.45)",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {/* 3D Burnished Copper & Emerald Shield Crest with R / 17 Monogram */}
              <div
                style={{
                  position: "relative",
                  width: 40,
                  height: 43,
                  marginBottom: 4,
                  filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.5))",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/gentlemens-heritage/gh-crest-shield.png"
                  alt=""
                  aria-hidden="true"
                  style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
                />
                <svg
                  viewBox="0 0 120 128"
                  fill="none"
                  aria-hidden="true"
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
                >
                  <line x1="74" y1="52" x2="46" y2="84" stroke="#E7AE80" strokeWidth="3" />
                  <text
                    x="48"
                    y="67"
                    textAnchor="middle"
                    fill="#FBF5EA"
                    fontFamily='"Cinzel", Georgia, serif'
                    fontSize="24"
                    fontWeight="700"
                  >
                    R
                  </text>
                  <text
                    x="70"
                    y="89"
                    textAnchor="middle"
                    fill="#E7AE80"
                    fontFamily='"Cinzel", Georgia, serif'
                    fontSize="20"
                    fontWeight="700"
                  >
                    17
                  </text>
                </svg>
              </div>

              <div
                style={{
                  fontFamily: '"Cinzel", Georgia, serif',
                  fontSize: 4.8,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: "#E7AE80",
                  textTransform: "uppercase",
                }}
              >
                YOUNG GENTLEMAN
              </div>

              <div
                style={{
                  fontFamily: '"Cinzel", Georgia, serif',
                  fontSize: 9.6,
                  fontWeight: 700,
                  letterSpacing: "0.03em",
                  color: "#FBF5EA",
                  whiteSpace: "nowrap",
                  lineHeight: 1.2,
                  marginTop: 4,
                }}
              >
                Gentlemen&apos;s Heritage
              </div>

              <div
                style={{
                  fontFamily: '"Cormorant Garamond", Georgia, serif',
                  fontStyle: "italic",
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: "#E7AE80",
                  marginTop: 2,
                }}
              >
                17th Rooftop Soirée
              </div>

              <div
                style={{
                  width: 36,
                  height: 1,
                  margin: "6px auto 5px",
                  background: "linear-gradient(90deg, transparent, #D99464, transparent)",
                }}
              />

              <div
                style={{
                  fontFamily: '"Cinzel", Georgia, serif',
                  fontSize: 6.1,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "rgba(244,236,224,0.84)",
                }}
              >
                19 · 09 · 2026
              </div>
            </div>
          </div>
        </div>

        {/* Diagonal Top-Left Copper Oak & Eucalyptus Spray (Top-Right stays clear for badge!) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/gentlemens-heritage/gh-foliage-corner-tl.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -12,
            left: -13,
            width: 82,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 5px 10px rgba(0,0,0,0.52))",
          }}
        />

        {/* Diagonal Bottom-Right Copper Oak, Pine & Hunter Velvet Bow */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/gentlemens-heritage/gh-foliage-corner-br.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: -11,
            right: -13,
            width: 88,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 5px 10px rgba(0,0,0,0.52))",
          }}
        />
      </div>
    </div>
  );
}
