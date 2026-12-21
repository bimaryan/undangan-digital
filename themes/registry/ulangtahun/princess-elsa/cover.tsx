import React from "react";
import { CrystalCrownMonogramSvg, IceConstellationLinerSvg } from "./FrostOrnamentsSvg";

export default function PrincessElsaCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#DDEBF5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Glacier Ice Blue Silk, Quartz & Pearls Studio Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/princess-elsa-bg-portrait.jpg"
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

      {/* Top-Left Open Matte Glacier Ice Blue Envelope with Constellation Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 10,
          left: -8,
          width: 110,
          height: 126,
          transform: "rotate(-16deg)",
          zIndex: 1,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: "0 0 50% 0",
            clipPath: "polygon(0 100%, 50% 0, 100% 100%)",
            background: "linear-gradient(180deg, #D7EBF8, #B5D8EE)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "6px 8px 0 8px",
              clipPath: "polygon(0 100%, 50% 0, 100% 100%)",
            }}
          >
            <IceConstellationLinerSvg uid="thumb-env" />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            inset: "49% 0 0 0",
            background: "linear-gradient(160deg, #D4E9F7, #9DC7E4)",
            borderRadius: "0 0 5px 5px",
            boxShadow: "0 8px 18px rgba(58,88,122,0.25)",
          }}
        />
      </div>

      {/* Metallic Silver Snowflake Wax Seal */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/princess-elsa-wax-seal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "33%",
          left: 30,
          width: 30,
          height: 30,
          objectFit: "contain",
          zIndex: 5,
          filter: "drop-shadow(0 4px 6px rgba(62,92,126,0.34))",
        }}
      />

      {/* Bottom-Right Mini Arendelle Royal Pass Badge */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 8,
          right: 6,
          width: 52,
          transform: "rotate(12deg)",
          zIndex: 5,
        }}
      >
        <div
          style={{
            width: 9,
            height: 14,
            margin: "0 auto -2px",
            background: "linear-gradient(90deg, #FFFFFF, #C8E3F6, #E2DDF5)",
          }}
        />
        <div
          style={{
            borderRadius: "8px 8px 22px 22px",
            background: "linear-gradient(160deg, #FFFFFF, #DBEEFA, #E7E3F7)",
            border: "1.5px solid #FFFFFF",
            padding: "4px 3px 6px",
            textAlign: "center",
            boxShadow: "0 6px 12px rgba(62,92,126,0.26)",
          }}
        >
          <div style={{ fontSize: 7, color: "#7EA8CE", lineHeight: 1 }}>❄</div>
          <div style={{ fontFamily: '"Cinzel", serif', fontSize: 4.5, fontWeight: 700, color: "#2C3F56", lineHeight: 1.15 }}>
            ARENDELLE
            <br />
            ROYAL PASS
          </div>
        </div>
      </div>

      {/* Center Scalloped Crystal-Arch Snow White Card */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "68%",
          maxWidth: 168,
          marginLeft: 12,
          borderRadius: "88px 88px 10px 10px",
          backgroundColor: "#FAFDFE",
          backgroundImage: 'url("/images/princess-elsa-emboss-tile.jpg")',
          backgroundSize: "160px 160px",
          border: "2px solid #FFFFFF",
          boxShadow: "0 14px 28px rgba(62, 92, 126, 0.26)",
          padding: "10px 8px 0",
          textAlign: "center",
          overflow: "hidden",
        }}
      >
        <div style={{ width: 64, margin: "0 auto 2px" }}>
          <CrystalCrownMonogramSvg initial="E" age="6" uid="thumb-crown" />
        </div>

        <div
          style={{
            width: "76%",
            aspectRatio: "1 / 1.02",
            margin: "0 auto 4px",
            borderRadius: "60px 60px 8px 8px",
            padding: 2.5,
            background: "linear-gradient(145deg, #FFFFFF, #B5D8EE, #D7D2EE)",
            overflow: "hidden",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/princess-elsa-hero.jpg"
            alt="Princess Elsa"
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "58px 58px 6px 6px",
              objectFit: "cover",
              objectPosition: "center top",
              display: "block",
            }}
          />
        </div>

        <div
          style={{
            fontFamily: '"Cinzel", serif',
            fontSize: 13.5,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: "#4B698A",
            lineHeight: 1.05,
          }}
        >
          ELSA
        </div>
        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontStyle: "italic",
            fontSize: 9,
            fontWeight: 700,
            color: "#5D7896",
          }}
        >
          6th Royal Birthday
        </div>

        {/* Mini Frosted Vellum & Shimmer Organza Strip */}
        <div
          style={{
            marginTop: 6,
            marginLeft: -8,
            marginRight: -8,
            padding: "6px 6px 7px",
            background: "linear-gradient(180deg, rgba(244,250,255,0.78), rgba(215,210,238,0.68))",
            borderTop: "1px solid #FFFFFF",
            fontSize: 5.5,
            fontFamily: '"Cinzel", serif',
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#39526D",
          }}
        >
          ❄ BUKA UNDANGAN
        </div>
      </div>
    </div>
  );
}
