import React from "react";
import { VellumBarakallahuBandSvg } from "./OliveOrnamentsSvg";

/**
 * Editorial Sanctuary Flat-Lay Mini Cover for the Theme Catalog:
 * Left: Poised Upright Blind-Embossed Olive-Branch & 8-Point Star Sanctuary Card
 *       featuring the 3D Glowing Fanoos Lantern & Mosque Dome pointed arch,
 *       curved WALIMATUL KHITAN header, and crisp khitanan typography.
 * Right: Open Sage Olive Hanging-Lantern Envelope + Fanoos Wax Seal (top-right)
 *        & Arched "Doa & RSVP" Card wrapped in Frosted Vellum Barakallahu Fiikum band (bottom-right).
 * Zero VIP Pass!
 */
export default function OliveGroveLanternCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#CFC5B2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "12px 8px",
      }}
    >
      {/* Honed Cream Travertine Stone & Draped Sage Linen Flat-Lay Backdrop (Zero VIP Pass) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/olive-grove-bg-portrait.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 16%",
        }}
      />

      {/* Top-Right Prominent Open Sage Olive Envelope with Hanging Lantern Liner & Fanoos Wax Seal */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "4.5%",
          right: "3.5%",
          width: "46%",
          maxWidth: 120,
          aspectRatio: "108 / 126",
          transform: "rotate(5.5deg)",
          zIndex: 2,
          filter: "drop-shadow(0 8px 14px rgba(34, 44, 30, 0.34))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "52%",
            background: "linear-gradient(155deg, #7B8D6B, #5B6C4E)",
            clipPath: "polygon(0% 100%, 50% 0%, 100% 100%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "8%",
              left: "5%",
              right: "5%",
              bottom: "-24%",
              clipPath: "polygon(0% 72%, 50% 0%, 100% 72%, 100% 100%, 0% 100%)",
              overflow: "hidden",
              background: "#EFEAD9",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/olive-grove-envelope-liner.jpg"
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
            height: "50%",
            background: "linear-gradient(165deg, #748664, #57684B)",
            borderRadius: "0 0 4px 4px",
          }}
        />
        {/* Brass Fanoos Lantern Wax Seal centered on envelope peak */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-wax-seal.png"
          alt=""
          style={{
            position: "absolute",
            left: "50%",
            top: "52%",
            transform: "translate(-50%, -50%)",
            width: "24%",
            height: "24%",
            objectFit: "contain",
            zIndex: 4,
            filter: "drop-shadow(0 3px 4px rgba(34, 44, 30, 0.38))",
          }}
        />
      </div>

      {/* Left-Offset Upright Blind-Embossed Olive-Branch Sanctuary Card + 3D Lantern Diorama */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginLeft: "-22%",
          marginTop: "3%",
          width: "60%",
          maxWidth: 168,
          aspectRatio: "800 / 1130",
        }}
      >
        {/* Drop shadow applied ONLY to the card image so foreground typography stays 100% vector-sharp */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-card-frame.png"
          alt="Olive Grove & Lantern"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0 12px 18px rgba(34, 42, 30, 0.32))",
          }}
        />

        {/* Curved WALIMATUL KHITAN Arching Above the Pointed Islamic Arch */}
        <svg
          viewBox="0 0 220 48"
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "5.2%",
            left: "14%",
            width: "72%",
            height: "auto",
            zIndex: 5,
            pointerEvents: "none",
            overflow: "visible",
          }}
        >
          <defs>
            <path id="oglCoverArchTextPath" d="M 22 42 Q 110 2 198 42" />
          </defs>
          <text
            fill="#9A7431"
            fontSize="11.2"
            fontWeight="700"
            letterSpacing="2.2"
            fontFamily='"Cormorant Garamond", Georgia, serif'
          >
            <textPath href="#oglCoverArchTextPath" startOffset="50%" textAnchor="middle">
              WALIMATUL KHITAN
            </textPath>
          </text>
        </svg>

        {/* Crisp Editorial Khitanan Copy Positioned Strictly Inside the Lower Parchment Frame */}
        <div
          style={{
            position: "absolute",
            top: "67.5%",
            bottom: "6.5%",
            left: "10%",
            right: "10%",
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
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 9.2,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "0.025em",
              color: "#9A7431",
            }}
          >
            IBRAHIM ZAYN
            <br />
            AL-GHIFARI
          </div>
          <div
            style={{
              width: "46%",
              height: 0.75,
              margin: "1.5px 0 1px",
              background:
                "linear-gradient(90deg, transparent, rgba(179,138,66,0.75), transparent)",
            }}
          />
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 5.5,
              fontWeight: 600,
              color: "#314434",
              lineHeight: 1.15,
            }}
          >
            Putra dari Bpk. Ahmad &amp; Ibu Fatimah
          </div>
          <div
            style={{
              fontSize: 4.5,
              fontWeight: 600,
              color: "#2E4031",
              lineHeight: 1.18,
              marginTop: 1,
            }}
          >
            Sabtu, 19 Sep 2026 · 10.00 WIB
          </div>
          <div
            style={{
              fontSize: 4.2,
              color: "#5C6B57",
              lineHeight: 1.15,
            }}
          >
            The Olive Courtyard, Jakarta
          </div>
        </div>
      </div>

      {/* Bottom-Right Arched "Doa & RSVP" Mini Card with Frosted Vellum Barakallahu Fiikum Band */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          right: "5%",
          bottom: "6%",
          width: "33%",
          maxWidth: 94,
          aspectRatio: "72 / 94",
          transform: "rotate(5deg)",
          zIndex: 5,
          borderRadius: "48px 48px 5px 5px",
          background: "#FAF6EE",
          border: "1px solid rgba(179,138,66,0.58)",
          boxShadow: "0 10px 18px rgba(34, 42, 30, 0.3)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14% 0 9%",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 3,
            borderRadius: "45px 45px 3px 3px",
            border: "0.7px solid rgba(179,138,66,0.4)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "relative",
            zIndex: 2,
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 8.2,
            fontWeight: 700,
            lineHeight: 1.12,
            color: "#314434",
            textAlign: "center",
          }}
        >
          Doa &amp; RSVP
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            height: "30%",
            background: "rgba(252,249,242,0.88)",
            borderTop: "0.7px solid rgba(255,255,255,0.95)",
            borderBottom: "0.7px solid rgba(179,138,66,0.58)",
            overflow: "hidden",
          }}
        >
          <VellumBarakallahuBandSvg />
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            textAlign: "center",
            lineHeight: 1.2,
          }}
        >
          <div
            style={{
              fontSize: 4.3,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#9A7431",
            }}
          >
            19 · 09 · 2026
          </div>
          <div
            style={{
              fontSize: 3.9,
              letterSpacing: "0.12em",
              color: "#5B6C4E",
              marginTop: 1,
            }}
          >
            JAKARTA
          </div>
        </div>
      </div>
    </div>
  );
}
