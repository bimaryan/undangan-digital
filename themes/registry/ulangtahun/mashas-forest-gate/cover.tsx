import React from "react";
import {
  BotanicalWoodlandLinerSvg,
  FolkloricBandSvg,
  MiniMagentaBowSvg,
} from "./WoodlandOrnamentsSvg";

export default function MashasForestGateCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#EAE0CE",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Woodland Flat-Lay Rattan, Pinecones, Berries & Wooden Toy Car Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/mashas-forest-gate-bg-portrait.jpg"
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

      {/* Top-Left Mini "activities" Arch Card */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 12,
          left: 8,
          width: 64,
          height: 82,
          borderRadius: "36px 36px 4px 4px",
          background: "linear-gradient(165deg, #FFFDF8, #F4E9D4)",
          boxShadow: "0 6px 14px rgba(58,34,16,0.24)",
          padding: 4,
          transform: "rotate(-4deg)",
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "32px 32px 2px 2px",
            border: "1px solid #C5A15B",
            paddingTop: 12,
            textAlign: "center",
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 7.5,
            fontWeight: 700,
            color: "#9E225D",
          }}
        >
          activities
        </div>
      </div>

      {/* Top-Right Open Magenta Envelope with Botanical Woodland Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 6,
          right: -6,
          width: 96,
          height: 112,
          transform: "rotate(28deg)",
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            background: "linear-gradient(145deg, #D83683, #A31759)",
            clipPath: "polygon(50% 0%, 100% 34%, 100% 100%, 0% 100%, 0% 34%)",
            borderRadius: "6px 6px 4px 4px",
            padding: "5px 5px 0",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "62%",
              clipPath: "polygon(50% 4%, 96% 52%, 82% 100%, 18% 100%, 4% 52%)",
              overflow: "hidden",
              background: "#FFFDF7",
            }}
          >
            <BotanicalWoodlandLinerSvg />
          </div>
        </div>
      </div>

      {/* Mid-Right Mini R.S.V.P. Arch Card + Bear Paw Wax Seal */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          right: 4,
          top: "44%",
          width: 54,
          height: 74,
          borderRadius: "28px 28px 4px 4px",
          background: "linear-gradient(165deg, #FFFDF8, #F3E5CE)",
          boxShadow: "0 6px 14px rgba(58,34,16,0.28)",
          padding: 3.5,
          transform: "rotate(7deg)",
          zIndex: 5,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "24px 24px 2px 2px",
            border: "1px solid #C5A15B",
            padding: "7px 3px 4px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 5.4,
              fontWeight: 700,
              color: "#8C6327",
              textAlign: "center",
              lineHeight: 1.1,
            }}
          >
            R.S.V.P.
            <br />
            &amp; Details
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mashas-forest-gate-paw-seal.png"
            alt=""
            style={{ width: 26, height: 26, objectFit: "contain" }}
          />
        </div>
      </div>

      {/* Bottom-Left Mini VIP PASS Lanyard Badge */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 4,
          bottom: 14,
          width: 44,
          transform: "rotate(-14deg)",
          zIndex: 5,
        }}
      >
        <div
          style={{
            width: 10,
            height: 22,
            margin: "0 auto -3px",
            background: "linear-gradient(90deg, #F6C844 50%, #C92A76 50%)",
          }}
        />
        <div
          style={{
            borderRadius: 5,
            background: "#F5C642",
            border: "1px solid #C59124",
            overflow: "hidden",
            boxShadow: "0 6px 12px rgba(58,34,16,0.28)",
            textAlign: "center",
          }}
        >
          <div style={{ padding: "2px 0", display: "flex", justifyContent: "center" }}>
            <MiniMagentaBowSvg />
          </div>
          <FolkloricBandSvg />
          <div style={{ background: "#FFFDF8", padding: "3px 2px" }}>
            <div style={{ fontSize: 8.5, fontWeight: 800, color: "#C92A76", lineHeight: 0.95 }}>
              VIP
            </div>
            <div style={{ fontSize: 6, fontWeight: 800, color: "#961A55", lineHeight: 1 }}>
              PASS
            </div>
          </div>
          <FolkloricBandSvg />
        </div>
      </div>

      {/* Center Interactive Gatefold Card Miniature */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "62%",
          maxWidth: 154,
          borderRadius: 4,
          boxShadow: "0 14px 28px rgba(48,25,11,0.34)",
          background: "#FAF3E6",
          overflow: "visible",
        }}
      >
        {/* Deckle-Edge Ivory Top Flap */}
        <div
          style={{
            position: "relative",
            zIndex: 4,
            background: "linear-gradient(180deg, #FFFFFF, #F4E9D6)",
            padding: "6px 8px 14px",
            textAlign: "center",
            clipPath:
              "polygon(0% 0%, 100% 0%, 100% 72%, 88% 80%, 72% 89%, 50% 99%, 28% 89%, 12% 80%, 0% 72%)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mashas-forest-gate-top-floral.png"
            alt=""
            style={{ width: 40, height: "auto", margin: "0 auto 2px", display: "block" }}
          />
          <div
            style={{
              fontSize: 4.5,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#B78D39",
            }}
          >
            YOU ARE INVITED TO
          </div>
          <div
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 15,
              fontWeight: 800,
              color: "#C92A76",
              lineHeight: 1.05,
              textShadow: "0 1px 0 #E7B844",
            }}
          >
            AMIRA&apos;S
          </div>
        </div>

        {/* Center Keyhole Bow Clasp */}
        <div
          style={{
            position: "relative",
            zIndex: 6,
            marginTop: -17,
            marginBottom: -18,
            display: "flex",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mashas-forest-gate-bow-clasp.png"
            alt=""
            style={{
              width: 48,
              height: "auto",
              filter: "drop-shadow(0 3px 5px rgba(74,24,48,0.34))",
            }}
          />
        </div>

        {/* Lower Carved Wood Gate Frame + Masha & Bear */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            aspectRatio: "816 / 718",
            marginTop: -5,
            overflow: "hidden",
            borderRadius: "0 0 4px 4px",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mashas-forest-gate-wood-frame.jpg"
            alt="Masha's Forest Gate"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
          <div
            style={{
              position: "absolute",
              top: "18%",
              left: "16%",
              right: "16%",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 8.2, fontWeight: 800, lineHeight: 1.05 }}>
              <span style={{ color: "#C28E2B" }}>5TH </span>
              <span style={{ color: "#C92A76" }}>BIRTHDAY</span>
            </div>
            <div
              style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: 5.5,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "#7C4F2B",
              }}
            >
              CELEBRATION
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
