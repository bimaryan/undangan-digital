import React from "react";
import { VellumKawungGununganBandSvg } from "./NusantaraOrnamentsSvg";

export default function NusantaraRoyalHeritageCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#3E2616",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Carved Javanese Teak Wood & Emerald-Gold Songket Flat-Lay Backdrop (Zero VIP Pass) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/nusantara-royal-bg-portrait.jpg?v=2"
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

      {/* Top-Right Open Matte Royal Emerald Jade Envelope with Antique Gold Gunungan-Kawung Liner */}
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
          filter: "drop-shadow(0 8px 14px rgba(18, 28, 22, 0.45))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #225E51, #133C34)",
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
              background: "#184B41",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nusantara-royal-envelope-liner.jpg?v=2"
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
            background: "linear-gradient(165deg, #1E5448, #11342D)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Blind-Embossed Kawung Deckle-Edge Card + 3D Pendopo & Gunungan Diorama */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "62%",
          maxWidth: 166,
          aspectRatio: "640 / 890",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nusantara-royal-card-frame.png?v=2"
          alt="Nusantara Royal Heritage"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0 12px 20px rgba(24, 16, 10, 0.42))",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "56%",
            bottom: "15%",
            left: "13%",
            right: "13%",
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
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#184B41",
            }}
          >
            WALIMATUL KHITAN
          </div>
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 9.6,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "0.03em",
              color: "#9F7730",
            }}
          >
            RADEN ARYA
            <br />
            PRATAMA
          </div>
          <div
            style={{
              fontSize: 4.5,
              color: "#5C3B24",
              marginTop: 1,
            }}
          >
            Sabtu, 19 Sep 2026 · Bandung
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Kawung Sash + Antique-Gold Gunungan Wax Seal */}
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
              background: "rgba(250, 246, 238, 0.88)",
              borderTop: "0.8px solid rgba(255, 255, 255, 0.96)",
              borderBottom: "0.8px solid rgba(182, 141, 64, 0.66)",
              overflow: "hidden",
            }}
          >
            <VellumKawungGununganBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/nusantara-royal-wax-seal.png?v=2"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 32,
              height: 32,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 6px rgba(24, 16, 10, 0.42))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
