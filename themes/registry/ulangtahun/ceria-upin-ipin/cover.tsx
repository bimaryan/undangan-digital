import React from "react";
import { TropicalCornerGarlandSvg, TropicalSkyLinerSvg } from "./TropicalOrnamentsSvg";

export default function CeriaUpinIpinCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#ECE2D0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Woven Rattan, Frangipani & Traditional Gasing Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ceria-upin-ipin-bg-portrait.jpg"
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

      {/* Top-Left Open Sunny Yellow Envelope with Tropical Sky-Blue Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 12,
          left: -6,
          width: 112,
          height: 128,
          transform: "rotate(-16deg)",
          zIndex: 1,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: "0 0 50% 0",
            clipPath: "polygon(0 100%, 50% 0, 100% 100%)",
            background: "linear-gradient(180deg, #FFDD4A, #F5C31E)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "6px 8px 0 8px",
              clipPath: "polygon(0 100%, 50% 0, 100% 100%)",
              background: "#A9DCF8",
            }}
          >
            <TropicalSkyLinerSvg />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            inset: "49% 0 0 0",
            background: "linear-gradient(160deg, #FFDE52, #E5AF12)",
            borderRadius: "0 0 5px 5px",
            boxShadow: "0 8px 18px rgba(96,62,18,0.3)",
          }}
        />
      </div>

      {/* Golden U&I Wax Seal */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ceria-upin-ipin-wax-seal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "33%",
          left: 34,
          width: 30,
          height: 30,
          objectFit: "contain",
          zIndex: 5,
          filter: "drop-shadow(0 4px 6px rgba(128,78,8,0.4))",
        }}
      />

      {/* Bottom-Left Tropical Arch RSVP Card */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 10,
          left: 10,
          width: 66,
          borderRadius: "34px 34px 5px 5px",
          background: "#FFFDF7",
          padding: 4,
          transform: "rotate(-10deg)",
          boxShadow: "0 8px 16px rgba(96,62,24,0.28)",
          zIndex: 4,
        }}
      >
        <div
          style={{
            borderRadius: "30px 30px 4px 4px",
            border: "1px dashed rgba(46,139,87,0.45)",
            padding: "8px 4px 6px",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: '"Fredoka", sans-serif', fontSize: 8.5, fontWeight: 700, color: "#E2A412" }}>
            RSVP
          </div>
          <div style={{ fontSize: 5.5, fontWeight: 700, color: "#2980BE" }}>5TH PARTY</div>
        </div>
      </div>

      {/* Bottom-Right Kampung Durian VIP Pass Lanyard Badge */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 8,
          right: 6,
          width: 54,
          transform: "rotate(14deg)",
          zIndex: 5,
        }}
      >
        <div
          style={{
            width: 10,
            height: 16,
            margin: "0 auto -2px",
            background: "repeating-linear-gradient(90deg, #F7C927 0 3px, #4FA9E3 3px 6px)",
          }}
        />
        <div
          style={{
            borderRadius: 6,
            background: "linear-gradient(180deg, #98D8FB, #F8F2E2)",
            border: "1.5px solid #FFFFFF",
            padding: "4px 3px 3px",
            textAlign: "center",
            boxShadow: "0 6px 14px rgba(74,52,35,0.28)",
          }}
        >
          <div style={{ fontFamily: '"Fredoka", sans-serif', fontSize: 5, fontWeight: 700, color: "#E6A810", lineHeight: 1.05 }}>
            KAMPUNG DURIAN
          </div>
          <div style={{ fontFamily: '"Fredoka", sans-serif', fontSize: 5, fontWeight: 700, color: "#E85D4A" }}>
            VIP PASS
          </div>
        </div>
      </div>

      {/* Center Die-Cut Warm Ivory Card with 3D Upin & Ipin + Drumsticks */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "68%",
          maxWidth: 168,
          marginLeft: 12,
          transform: "rotate(3deg)",
          borderRadius: 16,
          background: "linear-gradient(175deg, #FFFDF8, #FAF3E4)",
          border: "2px solid #FFFDF8",
          boxShadow: "0 14px 26px rgba(96, 62, 24, 0.3)",
          padding: "14px 10px 14px",
          textAlign: "center",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", top: -6, left: -6, width: 46, height: 46 }}>
          <TropicalCornerGarlandSvg hibiscusColor="coral" />
        </div>
        <div style={{ position: "absolute", top: -6, right: -6, width: 46, height: 46, transform: "scaleX(-1)" }}>
          <TropicalCornerGarlandSvg hibiscusColor="yellow" />
        </div>
        <div style={{ position: "absolute", bottom: -6, left: -6, width: 46, height: 46, transform: "scaleY(-1)" }}>
          <TropicalCornerGarlandSvg hibiscusColor="coral" />
        </div>
        <div style={{ position: "absolute", bottom: -6, right: -6, width: 46, height: 46, transform: "scale(-1,-1)" }}>
          <TropicalCornerGarlandSvg hibiscusColor="coral" />
        </div>

        <div style={{ position: "relative", zIndex: 2 }}>
          <div
            style={{
              fontFamily: '"Fredoka", sans-serif',
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#E85D4A",
            }}
          >
            YOU ARE INVITED TO
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ceria-upin-ipin-hero.png?v=2"
            alt="Ceria Upin & Ipin"
            style={{
              width: "94%",
              height: "auto",
              display: "block",
              margin: "3px auto 2px",
            }}
          />

          <div
            style={{
              fontFamily: '"Fredoka", sans-serif',
              fontSize: 17,
              fontWeight: 700,
              color: "#F4BE18",
              lineHeight: 1.02,
              textShadow: "0 1px 0 #FFFDF8",
            }}
          >
            KENZO&apos;S
          </div>
          <div
            style={{
              fontFamily: '"Fredoka", sans-serif',
              fontSize: 7.5,
              fontWeight: 700,
              color: "#2980BE",
              letterSpacing: "0.04em",
            }}
          >
            5TH BIRTHDAY PARTY
          </div>
        </div>
      </div>
    </div>
  );
}
