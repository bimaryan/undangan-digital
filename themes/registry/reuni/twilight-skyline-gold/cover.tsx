import React from "react";
import { VellumSkylineBandSvg } from "./TwilightOrnamentsSvg";

export default function TwilightSkylineGoldCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#1B2B41",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Gunmetal Slate & Twilight Indigo Silk Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/twilight-skyline-bg-portrait.jpg"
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

      {/* Top-Left Open Matte Twilight Indigo Envelope with Starry Golden Skyline Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 10,
          left: 2,
          width: 104,
          height: 134,
          transform: "rotate(-6deg)",
          zIndex: 1,
          filter: "drop-shadow(0 8px 16px rgba(8,14,26,0.58))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #273C58, #162438)",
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
              background: "#1B2B41",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/twilight-skyline-envelope-liner.jpg"
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 44%",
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
            background: "linear-gradient(165deg, #22354E, #111D2E)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Deckle-Edge Embossed City Skyline Main Card + Warm Brass Skyscraper Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "62%",
          maxWidth: 148,
          aspectRatio: "664 / 860",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          filter: "drop-shadow(0 12px 24px rgba(8,14,24,0.54))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/twilight-skyline-card-frame.png"
          alt="Twilight Skyline & Gold"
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
            width: "76%",
            paddingTop: 46,
            paddingBottom: 24,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 8.6,
              fontWeight: 600,
              lineHeight: 1.24,
              letterSpacing: "0.05em",
              color: "#1B2B41",
            }}
          >
            ANNUAL GATHERING
            <br />
            &amp; REUNION
          </div>
          <div
            style={{
              marginTop: 3.5,
              fontSize: 4.5,
              fontWeight: 700,
              letterSpacing: "0.13em",
              color: "#9A7234",
            }}
          >
            SKYLINE ROOFTOP LOUNGE
          </div>
          <div
            style={{
              marginTop: 4.5,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 6.1,
              fontWeight: 600,
              color: "#2C3B4E",
              lineHeight: 1.25,
            }}
          >
            Urban Chic &amp; Cocktail
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Skyline Sash + Brushed Brass Skyscraper Wax Seal */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "-4%",
            right: "-4%",
            bottom: "9%",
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
              background: "rgba(250,246,238,0.84)",
              borderTop: "0.8px solid rgba(255,255,255,0.92)",
              borderBottom: "0.8px solid rgba(209,162,84,0.62)",
              overflow: "hidden",
            }}
          >
            <VellumSkylineBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/twilight-skyline-wax-seal.png"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 34,
              height: 34,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 7px rgba(10,16,28,0.52))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
