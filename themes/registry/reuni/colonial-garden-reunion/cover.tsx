import React from "react";
import { VellumColonialArchBandSvg } from "./ColonialOrnamentsSvg";

export default function ColonialGardenReunionCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#BC7D61",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Rustic Terracotta Clay Tiles, Parchment Linen & Heritage Props Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/colonial-garden-bg-portrait.jpg"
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

      {/* Top-Right Open Matte Warm Terracotta Envelope with Colonial Pillars & Tegel Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 10,
          right: 2,
          width: 106,
          height: 134,
          transform: "rotate(5deg)",
          zIndex: 1,
          filter: "drop-shadow(0 8px 14px rgba(64,34,20,0.34))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #C4785B, #9A5238)",
            clipPath: "polygon(0% 100%, 50% 0%, 100% 100%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "9%",
              left: "5%",
              right: "5%",
              bottom: "-24%",
              clipPath: "polygon(0% 72%, 50% 0%, 100% 72%, 100% 100%, 0% 100%)",
              overflow: "hidden",
              background: "#F4EFE4",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/colonial-garden-envelope-liner.jpg"
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 38%",
                display: "block",
              }}
            />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "52%",
            background: "linear-gradient(165deg, #B86B4E, #8E4A32)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Parchment Ivory Deckle-Edge Card + 3D Paper-Cut Colonial Courtyard Arch & Key Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "59%",
          maxWidth: 144,
          aspectRatio: "630 / 904",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          filter: "drop-shadow(0 12px 20px rgba(62,34,20,0.32))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/colonial-garden-card-frame.png"
          alt="Colonial Garden Reunion"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "84%",
            paddingBottom: 24,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 7.2,
              fontWeight: 600,
              lineHeight: 1.2,
              letterSpacing: "0.05em",
              color: "#354631",
            }}
          >
            COLONIAL GARDEN
          </div>
          <div
            style={{
              marginTop: 2.5,
              fontSize: 4.2,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: "#556A4E",
            }}
          >
            HERITAGE COURTYARD LUNCHEON
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Colonial Arch Sash + Antique Brass Classic Key Wax Seal */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "-4%",
            right: "-4%",
            bottom: "2%",
            height: 24,
            zIndex: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "3px 0",
              background: "rgba(249,245,237,0.84)",
              borderTop: "0.8px solid rgba(255,255,255,0.95)",
              borderBottom: "0.8px solid rgba(176,139,79,0.62)",
              overflow: "hidden",
            }}
          >
            <VellumColonialArchBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/colonial-garden-wax-seal.png"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 32,
              height: 32,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 6px rgba(62,34,20,0.38))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
