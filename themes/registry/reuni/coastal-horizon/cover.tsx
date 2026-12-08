import React from "react";
import { CoastalHorizonLinerSvg, VellumWaveBandSvg } from "./CoastalOrnamentsSvg";

export default function CoastalHorizonCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#D6C7B4",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Warm Sand Linen, Travertine, Brass Compass & Gold Pen Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/coastal-horizon-bg-portrait.jpg"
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

      {/* Top-Left Matte Warm Taupe Open Envelope with Coastal Horizon Liner + Compass Seal */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 12,
          left: 4,
          width: 102,
          height: 132,
          zIndex: 1,
          filter: "drop-shadow(0 8px 14px rgba(46,36,25,0.24))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #CBB9A4, #B59F87)",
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
              background: "#FDFCF9",
            }}
          >
            <CoastalHorizonLinerSvg />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "52%",
            background: "linear-gradient(165deg, #C7B49E, #A48D74)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Deckle-Edge Embossed Tide-Ripple Main Card */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "60%",
          maxWidth: 146,
          aspectRatio: "654 / 936",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          filter: "drop-shadow(0 12px 22px rgba(42,34,24,0.28))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/coastal-horizon-card-frame.png"
          alt="Coastal Horizon"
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
              fontSize: 9.4,
              fontWeight: 600,
              lineHeight: 1.24,
              letterSpacing: "0.06em",
              color: "#2C3E50",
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
              color: "#52667A",
            }}
          >
            COASTAL RETREAT
          </div>
          <div
            style={{
              marginTop: 5,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 6.2,
              fontWeight: 600,
              color: "#2C3E50",
              lineHeight: 1.25,
            }}
          >
            Sunset Beach Pavilion
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Wave Sash + Prominent Compass Wax Seal */}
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
              background: "rgba(255,253,249,0.78)",
              borderTop: "0.8px solid rgba(255,255,255,0.9)",
              borderBottom: "0.8px solid rgba(199,165,107,0.5)",
              overflow: "hidden",
            }}
          >
            <VellumWaveBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/coastal-horizon-compass-seal.png"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 34,
              height: 34,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 6px rgba(48,34,18,0.36))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
