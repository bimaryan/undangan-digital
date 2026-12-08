import React from "react";
import { VellumOfficeSketchBandSvg } from "./AtriumOrnamentsSvg";

export default function AtriumSilverSlateCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#ECEBE6",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Travertine Stone & Draped Dove-Grey Linen Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/atrium-silver-slate-bg-portrait.jpg"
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

      {/* Top-Left Open Matte Slate-Teal Envelope with Silver Glass Atrium Ceiling Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 10,
          left: 2,
          width: 104,
          height: 134,
          transform: "rotate(-5.5deg)",
          zIndex: 1,
          filter: "drop-shadow(0 8px 14px rgba(45,62,70,0.3))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #748F9A, #4D6772)",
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
              background: "#647E89",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/atrium-silver-slate-envelope-liner.jpg"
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
            background: "linear-gradient(165deg, #68838E, #465F6A)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Crisp Warm White Deckle-Edge Card + 3D Stepped Atrium Diorama & Silver Seal */}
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
          filter: "drop-shadow(0 12px 20px rgba(45,62,70,0.28))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/atrium-silver-slate-card-frame.png"
          alt="Atrium & Silver Slate"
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
              color: "#37505C",
            }}
          >
            OFFICE HOMECOMING
          </div>
          <div
            style={{
              marginTop: 2.5,
              fontSize: 4.2,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: "#5B7682",
            }}
          >
            CREATIVE CAMPUS GATHERING
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Office Sketch Sash + Brushed Silver Cube Wax Seal */}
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
              background: "rgba(255,255,255,0.82)",
              borderTop: "0.8px solid rgba(255,255,255,0.95)",
              borderBottom: "0.8px solid rgba(154,167,175,0.62)",
              overflow: "hidden",
            }}
          >
            <VellumOfficeSketchBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/atrium-silver-slate-wax-seal.png"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 32,
              height: 32,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 6px rgba(45,62,70,0.34))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
