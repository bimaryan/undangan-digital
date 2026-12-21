import React from "react";
import { VellumBiplaneCompassBandSvg } from "./SkywardOrnamentsSvg";

/**
 * Distinctive Asymmetric Expedition Desk Mini Cover for the Theme Catalog:
 * Left: Slightly tilted Blind-Embossed World Map Card + 3D Vintage Biplane Diorama
 *       with complete, crisp aviation khitanan typography inside the lower cotton frame.
 * Right: Staggered Open Sky-Slate World Map Envelope (top-right) + Arched Flight Plan
 *        Vellum Card (bottom-right). Zero VIP Pass!
 */
export default function SkywardBrassCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#7E5134",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "12px 8px",
      }}
    >
      {/* Cognac Trunk Leather & Sky Slate Linen Flat-Lay Backdrop (Zero VIP Pass) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/skyward-brass-bg-portrait.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 12%",
        }}
      />

      {/* Top-Right Prominent Open Sky-Slate Envelope with Antique Brass World Map Liner & Compass Wax Seal */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "5%",
          right: "3.5%",
          width: "45%",
          maxWidth: 118,
          aspectRatio: "108 / 126",
          transform: "rotate(7deg)",
          zIndex: 2,
          filter: "drop-shadow(0 8px 14px rgba(32, 20, 12, 0.36))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "52%",
            background: "linear-gradient(155deg, #6E8BA3, #4F6B82)",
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
              background: "#C6A469",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/skyward-brass-envelope-liner.jpg"
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 34%",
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
            background: "linear-gradient(165deg, #6A879E, #4E6A82)",
            borderRadius: "0 0 4px 4px",
          }}
        />
        {/* Compass Wax Seal centered on envelope pocket peak */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/skyward-brass-wax-seal.png"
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
            filter: "drop-shadow(0 3px 4px rgba(32,20,12,0.4))",
          }}
        />
      </div>

      {/* Left-Offset Slightly Tilted Blind-Embossed World Map Card + 3D Biplane Diorama */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginLeft: "-22%",
          marginTop: "3%",
          width: "60%",
          maxWidth: 168,
          aspectRatio: "800 / 1136",
          transform: "rotate(-2.8deg)",
        }}
      >
        {/* Drop shadow applied ONLY to the card image so foreground typography stays 100% vector-sharp */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/skyward-brass-card-frame.png?v=2"
          alt="Skyward & Brass"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0 12px 18px rgba(32, 20, 12, 0.38))",
          }}
        />

        {/* Crisp Editorial Khitanan Copy Positioned Strictly Inside the Lower Parchment Frame */}
        <div
          style={{
            position: "absolute",
            top: "54.5%",
            bottom: "7.5%",
            left: "12%",
            right: "12%",
            zIndex: 5,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            gap: 2,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontSize: 5.4,
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: "#3B5368",
              textTransform: "uppercase",
              lineHeight: 1.15,
            }}
          >
            WALIMATUL KHITAN
          </div>
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 10.2,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "0.03em",
              color: "#9A7026",
              marginTop: 1,
            }}
          >
            KAISAR ALVARO
            <br />
            PRADIPTA
          </div>
          <div
            style={{
              width: "46%",
              height: 0.8,
              margin: "2.5px 0 1.5px",
              background:
                "linear-gradient(90deg, transparent, rgba(176,133,59,0.75), transparent)",
            }}
          />
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 5.8,
              fontWeight: 600,
              color: "#6B4226",
              lineHeight: 1.15,
            }}
          >
            Putra dari Bpk. Dimas &amp; Ibu Clara
          </div>
          <div
            style={{
              fontSize: 4.8,
              fontWeight: 600,
              color: "#2E4356",
              lineHeight: 1.2,
              marginTop: 1,
            }}
          >
            Sabtu, 19 Sep 2026 · 10.00 WIB
          </div>
          <div
            style={{
              fontSize: 4.5,
              color: "#5A6773",
              lineHeight: 1.15,
            }}
          >
            The Hangar Pavilion, Jakarta
          </div>
        </div>
      </div>

      {/* Bottom-Right Arched Flight Plan & RSVP Mini Card with Frosted Vellum Sash */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          right: "5%",
          bottom: "6%",
          width: "33%",
          maxWidth: 94,
          aspectRatio: "72 / 94",
          transform: "rotate(4.8deg)",
          zIndex: 5,
          borderRadius: "48px 48px 5px 5px",
          background: "#FAF6EE",
          border: "1px solid rgba(176,133,59,0.56)",
          boxShadow: "0 10px 18px rgba(24, 18, 12, 0.34)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "13% 0 9%",
          overflow: "hidden",
        }}
      >
        {/* Subtle inner brass arch hairline */}
        <div
          style={{
            position: "absolute",
            inset: 3,
            borderRadius: "45px 45px 3px 3px",
            border: "0.7px solid rgba(176,133,59,0.38)",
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
            color: "#3B5368",
            textAlign: "center",
          }}
        >
          Flight Plan
          <br />
          &amp; RSVP
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            height: "28%",
            background: "rgba(252,249,242,0.88)",
            borderTop: "0.7px solid rgba(255,255,255,0.95)",
            borderBottom: "0.7px solid rgba(176,133,59,0.56)",
            overflow: "hidden",
          }}
        >
          <VellumBiplaneCompassBandSvg />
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
              fontSize: 4.4,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#9A7026",
            }}
          >
            19 · 09 · 2026
          </div>
          <div
            style={{
              fontSize: 4.0,
              letterSpacing: "0.12em",
              color: "#586A7A",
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
