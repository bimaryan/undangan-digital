import React from "react";
import { VellumBistroBandSvg } from "./NocturneOrnamentsSvg";

export default function NocturneCafePatioCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#211915",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Espresso-Walnut Wood & Charcoal-Taupe Linen Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/nocturne-cafe-bg-portrait.jpg"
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

      {/* Top-Right Open Velvet-Matte Espresso Envelope with Gold Striped Bistro Awning Liner */}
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
          filter: "drop-shadow(0 8px 16px rgba(6,4,3,0.62))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #322520, #16100D)",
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
              background: "#231A16",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nocturne-cafe-envelope-liner.jpg"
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
            background: "linear-gradient(165deg, #2A1F1A, #140E0C)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Deep Espresso Deckle-Edge Card with 3D Paper-Cut Bistro Window + Bronze Coffee Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "60%",
          maxWidth: 146,
          aspectRatio: "620 / 838",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          filter: "drop-shadow(0 12px 24px rgba(6,4,3,0.64))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nocturne-cafe-card-frame.png"
          alt="Nocturne Cafe Patio"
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
            paddingBottom: 26,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 7.4,
              fontWeight: 600,
              lineHeight: 1.2,
              letterSpacing: "0.05em",
              color: "#F4DCA6",
            }}
          >
            ANNUAL GATHERING
          </div>
          <div
            style={{
              marginTop: 2.5,
              fontSize: 4.3,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: "#F0B862",
            }}
          >
            EVENING BISTRO NIGHT
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Bistro Sketch Sash + Antique Bronze Coffee Wax Seal */}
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
              background: "rgba(218,210,202,0.38)",
              borderTop: "0.8px solid rgba(244,220,166,0.55)",
              borderBottom: "0.8px solid rgba(213,174,107,0.58)",
              overflow: "hidden",
            }}
          >
            <VellumBistroBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/nocturne-cafe-wax-seal.png"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 32,
              height: 32,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 7px rgba(6,4,3,0.62))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
