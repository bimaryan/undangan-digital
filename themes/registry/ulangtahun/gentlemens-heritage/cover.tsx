import React from "react";
import { CopperOakLinerSvg, OakShieldCrestSvg } from "./GentlemensCrestSvg";

export default function GentlemensHeritageCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#161818",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 12px",
      }}
    >
      {/* Walnut & Charcoal Linen Flat-Lay Studio Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/gentlemens-heritage-bg-portrait.jpg"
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

      {/* Top-Left Peeking Matte Charcoal Black Envelope with Copper Oak-Leaf Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 10,
          left: -10,
          width: 112,
          height: 138,
          transform: "rotate(-16deg)",
          zIndex: 1,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: "0 0 50% 0",
            clipPath: "polygon(0 100%, 50% 0, 100% 100%)",
            background: "linear-gradient(180deg, #27292B, #181A1B)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "6px 8px 0 8px",
              clipPath: "polygon(0 100%, 50% 0, 100% 100%)",
              background: "#141617",
            }}
          >
            <CopperOakLinerSvg />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            inset: "49% 0 0 0",
            background: "linear-gradient(160deg, #2B2D30, #161819)",
            borderRadius: "0 0 4px 4px",
            boxShadow: "0 10px 20px rgba(0,0,0,0.5)",
          }}
        />
      </div>

      {/* Bottom-Left Warm Ivory Arch Card ("Details & R.S.V.P.") */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 12,
          left: 8,
          width: 72,
          borderRadius: "38px 38px 4px 4px",
          background: "#EFE6D5",
          padding: 3.5,
          boxShadow: "0 10px 20px rgba(0, 0, 0, 0.5)",
          zIndex: 4,
        }}
      >
        <div
          style={{
            borderRadius: "35px 35px 3px 3px",
            border: "1px solid #B8764C",
            padding: "10px 4px 7px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 8,
              fontWeight: 700,
              color: "#1B2A25",
              lineHeight: 1.05,
            }}
          >
            Details &amp;
            <br />
            R.S.V.P.
          </div>
        </div>
      </div>

      {/* Antique Bronze Wax Seal with R/40 Crest */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "43%",
          left: 10,
          width: 34,
          height: 34,
          zIndex: 5,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/gentlemens-heritage-wax-seal.png"
          alt=""
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))",
          }}
        />
      </div>

      {/* Center Deep Hunter Green Deckle-Edge Card with R/40 Copper Shield Crest */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "68%",
          maxWidth: 168,
          marginLeft: 14,
          backgroundColor: "#1B2A25",
          backgroundImage: 'url("/images/gentlemens-heritage-cotton-tile.jpg")',
          backgroundSize: "180px 180px",
          padding: 7,
          boxShadow: "0 14px 30px rgba(0, 0, 0, 0.62)",
          borderRadius: 2,
        }}
      >
        <div
          style={{
            border: "1px solid rgba(184, 118, 76, 0.8)",
            padding: 3.5,
          }}
        >
          <div
            style={{
              border: "0.7px solid rgba(184, 118, 76, 0.45)",
              padding: "10px 6px 12px",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div style={{ width: 66, marginBottom: 4 }}>
              <OakShieldCrestSvg initial="R" age="40" variant="card" uid="thumb-cover" />
            </div>

            <span
              style={{
                fontFamily: '"Cinzel", Georgia, serif',
                fontSize: 4.8,
                letterSpacing: "0.18em",
                color: "rgba(239,230,213,0.75)",
              }}
            >
              YOU ARE INVITED TO
            </span>

            <div
              style={{
                marginTop: 3,
                fontFamily: '"Oswald", "Cinzel", serif',
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "#D99464",
                lineHeight: 1.05,
              }}
            >
              40TH BIRTHDAY
            </div>

            <div
              style={{
                marginTop: 4,
                fontFamily: '"Oswald", "Cinzel", serif',
                fontSize: 11.5,
                fontWeight: 600,
                letterSpacing: "0.06em",
                color: "#F7F1E5",
                lineHeight: 1.1,
              }}
            >
              RAYMOND ADITYA
            </div>

            <div
              style={{
                marginTop: 5,
                fontSize: 5.5,
                color: "rgba(239,230,213,0.78)",
                lineHeight: 1.4,
              }}
            >
              Sabtu, 19 September 2026
              <br />
              The Oakroom Lounge, Jakarta
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
