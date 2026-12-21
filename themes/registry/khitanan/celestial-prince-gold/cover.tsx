import React from "react";
import { VellumCelestialBandSvg } from "./CelestialOrnamentsSvg";

export default function CelestialPrinceGoldCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#1B2E4B",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Royal Midnight Blue Velvet & Honed Cream Travertine Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/celestial-prince-bg-portrait.jpg?v=2"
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

      {/* Top-Right Open Matte Royal Midnight Blue Envelope with Gold Constellation Liner */}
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
          filter: "drop-shadow(0 8px 14px rgba(10,18,34,0.42))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #274066, #162842)",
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
              background: "#1B304F",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-prince-envelope-liner.jpg?v=2"
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 36%",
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
            background: "linear-gradient(165deg, #223A5E, #14253E)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Cream Ivory Deckle-Edge Card + 3D Celestial Prince Diorama & Crown Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "61%",
          maxWidth: 164,
          aspectRatio: "630 / 904",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-prince-card-frame.png?v=2"
          alt="Celestial Prince & Gold"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0 12px 20px rgba(10,18,34,0.38))",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "54%",
            bottom: "15%",
            left: "10%",
            right: "10%",
            zIndex: 5,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            gap: 1.5,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: 5.0,
              fontWeight: 700,
              letterSpacing: "0.15em",
              color: "#1B2E4B",
            }}
          >
            WALIMATUL KHITAN
          </div>
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 9.8,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "0.03em",
              color: "#A8833D",
            }}
          >
            MUHAMMAD
            <br />
            RAYYAN AL-FATIH
          </div>
          <div
            style={{
              fontSize: 4.5,
              color: "#4E5D72",
              marginTop: 1,
            }}
          >
            Sabtu, 19 Sep 2026 · 10.00 WIB
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Celestial Sash + Champagne-Gold Crown Wax Seal */}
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
              background: "rgba(250,247,240,0.86)",
              borderTop: "0.8px solid rgba(255,255,255,0.96)",
              borderBottom: "0.8px solid rgba(197,160,89,0.64)",
              overflow: "hidden",
            }}
          >
            <VellumCelestialBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/celestial-prince-wax-seal.png?v=2"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 32,
              height: 32,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 6px rgba(18,28,46,0.4))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
