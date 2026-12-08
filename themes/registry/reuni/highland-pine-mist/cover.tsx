import React from "react";
import { VellumTopoBandSvg } from "./HighlandOrnamentsSvg";

export default function HighlandPineMistCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#2E3338",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Charcoal Slate & Olive Taupe Linen Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/highland-pine-bg-portrait.jpg"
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

      {/* Top-Right Open Matte Deep Forest Green Envelope with Misty Golden Mountain Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 10,
          right: 2,
          width: 102,
          height: 132,
          transform: "rotate(7deg)",
          zIndex: 1,
          filter: "drop-shadow(0 8px 14px rgba(10,18,14,0.4))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #274C3E, #19342A)",
            clipPath: "polygon(0% 100%, 50% 0%, 100% 100%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "12%",
              left: "6%",
              right: "6%",
              bottom: "-24%",
              clipPath: "polygon(0% 72%, 50% 0%, 100% 72%, 100% 100%, 0% 100%)",
              overflow: "hidden",
              background: "#C7A668",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/highland-pine-mountain-liner.jpg"
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 42%",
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
            background: "linear-gradient(165deg, #224437, #12261E)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Deckle-Edge Embossed Topographic Main Card + Unobstructed Bronze Pine Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "60%",
          maxWidth: 146,
          aspectRatio: "654 / 914",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          filter: "drop-shadow(0 12px 22px rgba(10,16,14,0.42))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/highland-pine-card-frame.png"
          alt="Highland Pine & Mist"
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
              color: "#1D3C30",
            }}
          >
            ANNUAL GATHERING
            <br />
            &amp; REUNION
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#8A6936",
            }}
          >
            MOUNTAIN RETREAT
          </div>
          <div
            style={{
              marginTop: 5,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 6.2,
              fontWeight: 600,
              color: "#1D3C30",
              lineHeight: 1.25,
            }}
          >
            Highland Pine Lodge
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Topographic Sash + Prominent Bronze Pine Wax Seal */}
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
              background: "rgba(250,247,240,0.8)",
              borderTop: "0.8px solid rgba(255,255,255,0.92)",
              borderBottom: "0.8px solid rgba(183,147,91,0.52)",
              overflow: "hidden",
            }}
          >
            <VellumTopoBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/highland-pine-wax-seal.png"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 34,
              height: 34,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 6px rgba(14,22,18,0.44))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
