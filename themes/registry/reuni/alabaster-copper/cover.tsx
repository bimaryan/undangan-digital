import React from "react";
import { VellumCopperCurvesBandSvg } from "./AlabasterOrnamentsSvg";

export default function AlabasterCopperCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#B5B3AF",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Stone Grey Gallery Tiles, Warm Alabaster Linen & Art Studio Props Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/alabaster-copper-bg-portrait.jpg"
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

      {/* Top-Left Open Matte Stone-Grey Envelope with Brushed-Copper Perspective Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 10,
          left: 2,
          width: 104,
          height: 134,
          transform: "rotate(-5.2deg)",
          zIndex: 1,
          filter: "drop-shadow(0 8px 14px rgba(38,34,30,0.32))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #B2AEA9, #94908B)",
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
              background: "#9C9893",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/alabaster-copper-envelope-liner.jpg"
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 34%",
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
            background: "linear-gradient(165deg, #A9A5A0, #8A8681)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Warm Alabaster Deckle-Edge Card + 3D Sculptural Gallery Portal Arch & Copper Seal */}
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
          filter: "drop-shadow(0 12px 20px rgba(38,34,30,0.3))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/alabaster-copper-card-frame.png"
          alt="Alabaster & Copper"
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
              color: "#A85E3B",
            }}
          >
            ALABASTER &amp; COPPER
          </div>
          <div
            style={{
              marginTop: 2.5,
              fontSize: 4.2,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: "#2B2927",
            }}
          >
            ART GALLERY SOIRÉE
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Contemporary Copper Curves Sash + Copper Monogram Wax Seal */}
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
              background: "rgba(250,247,242,0.85)",
              borderTop: "0.8px solid rgba(255,255,255,0.95)",
              borderBottom: "0.8px solid rgba(184,110,72,0.62)",
              overflow: "hidden",
            }}
          >
            <VellumCopperCurvesBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/alabaster-copper-wax-seal.png"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 32,
              height: 32,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 6px rgba(48,28,18,0.36))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
