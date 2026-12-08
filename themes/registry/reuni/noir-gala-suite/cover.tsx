import React from "react";
import { VellumArtDecoBandSvg } from "./NoirGalaOrnamentsSvg";

export default function NoirGalaSuiteCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#131519",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Nero Marquina Black Marble & Charcoal Silk Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/noir-gala-bg-portrait.jpg"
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

      {/* Top-Right Open Matte Obsidian Black Envelope with Gold Chandelier Ballroom Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 10,
          right: 2,
          width: 104,
          height: 134,
          transform: "rotate(7deg)",
          zIndex: 1,
          filter: "drop-shadow(0 8px 16px rgba(5,7,10,0.62))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #21252C, #12151A)",
            clipPath: "polygon(0% 100%, 50% 0%, 100% 100%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "10%",
              left: "5%",
              right: "5%",
              bottom: "-24%",
              clipPath: "polygon(0% 72%, 50% 0%, 100% 72%, 100% 100%, 0% 100%)",
              overflow: "hidden",
              background: "#14171D",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/noir-gala-chandelier-liner.jpg"
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 32%",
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
            background: "linear-gradient(165deg, #1B1E24, #0E1014)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Deckle-Edge Embossed Art Deco Ballroom Main Card + Architectural Gold Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "60%",
          maxWidth: 146,
          aspectRatio: "624 / 867",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          filter: "drop-shadow(0 12px 24px rgba(4,6,9,0.58))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/noir-gala-card-frame.png"
          alt="Noir Gala Suite"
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
            width: "74%",
            paddingBottom: 24,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 9.2,
              fontWeight: 600,
              lineHeight: 1.24,
              letterSpacing: "0.06em",
              color: "#15181D",
            }}
          >
            ANNUAL GALA
            <br />
            &amp; REUNION
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: 4.6,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#9B783C",
            }}
          >
            GRAND BALLROOM EVENING
          </div>
          <div
            style={{
              marginTop: 5,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 6.2,
              fontWeight: 600,
              color: "#2C2E33",
              lineHeight: 1.25,
            }}
          >
            Formal &amp; Black Tie
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Art Deco Sash + Champagne Gold Archway Wax Seal */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "-4%",
            right: "-4%",
            bottom: "10%",
            height: 26,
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
              background: "rgba(250,247,242,0.82)",
              borderTop: "0.8px solid rgba(255,255,255,0.92)",
              borderBottom: "0.8px solid rgba(207,169,104,0.58)",
              overflow: "hidden",
            }}
          >
            <VellumArtDecoBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/noir-gala-wax-seal.png"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 34,
              height: 34,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 7px rgba(8,10,14,0.52))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
