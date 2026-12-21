import React from "react";
import { VellumOttomanDomeBandSvg } from "./OttomanOrnamentsSvg";

/**
 * Editorial Ottoman Courtyard Flat-Lay Mini Cover for the Theme Catalog:
 * Left: Upright Blind-Embossed Tulip & Iznik Geometric Card featuring the 3D Blue Mosque
 *       Courtyard & Coral Tulips pointed arch, curved WALIMATUL KHITAN header, and crisp typography.
 * Right: Open Iznik Cobalt Ceramic-Lined Envelope + Gold Dome Wax Seal (top-right)
 *        & Arched "Doa & RSVP" Card wrapped in Frosted Vellum Mosque Dome & Tulip band (bottom-right).
 * Zero VIP Pass!
 */
export default function OttomanCourtyardCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#D1C7B5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "12px 8px",
      }}
    >
      {/* Travertine Cream Limestone & Draped Iznik Turquoise Linen Backdrop (Zero VIP Pass) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ottoman-courtyard-bg-portrait.jpg"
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

      {/* Top-Right Prominent Open Iznik Cobalt Envelope with Ceramic Tile Liner & Gold Dome Wax Seal */}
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
          filter: "drop-shadow(0 8px 14px rgba(18, 34, 56, 0.36))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "52%",
            background: "linear-gradient(155deg, #2C507C, #1D395C)",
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
              background: "#F4EFE4",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/ottoman-courtyard-envelope-liner.jpg"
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
            background: "linear-gradient(165deg, #284B75, #1A3454)",
            borderRadius: "0 0 4px 4px",
          }}
        />
        {/* Polished Gold Ottoman Dome & Tulip Wax Seal centered on envelope peak */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ottoman-courtyard-wax-seal.png"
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
            filter: "drop-shadow(0 3px 4px rgba(18, 34, 56, 0.42))",
          }}
        />
      </div>

      {/* Left-Offset Upright Blind-Embossed Tulip & Iznik Card + 3D Blue Mosque Courtyard Diorama */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginLeft: "-22%",
          marginTop: "3%",
          width: "60%",
          maxWidth: 168,
          aspectRatio: "800 / 1131",
        }}
      >
        {/* Drop shadow applied ONLY to the card image so foreground typography stays 100% vector-sharp */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ottoman-courtyard-card-frame.png"
          alt="Ottoman Courtyard"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0 12px 18px rgba(18, 34, 56, 0.34))",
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
            <path id="otcCoverArchTextPath" d="M 22 42 Q 110 2 198 42" />
          </defs>
          <text
            fill="#A57C28"
            fontSize="11.2"
            fontWeight="700"
            letterSpacing="2.2"
            fontFamily='"Cormorant Garamond", Georgia, serif'
          >
            <textPath href="#otcCoverArchTextPath" startOffset="50%" textAnchor="middle">
              WALIMATUL KHITAN
            </textPath>
          </text>
        </svg>

        {/* Crisp Editorial Khitanan Copy Positioned Strictly Inside the Lower Porcelain Frame */}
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
              color: "#A57C28",
            }}
          >
            ZAYN AL-FARUQ
            <br />
            HAKIM
          </div>
          <div
            style={{
              width: "46%",
              height: 0.75,
              margin: "1.5px 0 1px",
              background:
                "linear-gradient(90deg, transparent, rgba(194,151,62,0.78), transparent)",
            }}
          />
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 5.5,
              fontWeight: 600,
              color: "#22436B",
              lineHeight: 1.15,
            }}
          >
            Putra dari Bpk. Farhan &amp; Ibu Aisyah
          </div>
          <div
            style={{
              fontSize: 4.5,
              fontWeight: 600,
              color: "#1B3554",
              lineHeight: 1.18,
              marginTop: 1,
            }}
          >
            Sabtu, 19 Sep 2026 · 10.00 WIB
          </div>
          <div
            style={{
              fontSize: 4.2,
              color: "#4F667C",
              lineHeight: 1.15,
            }}
          >
            The Bosphorus Pavilion, Jakarta
          </div>
        </div>
      </div>

      {/* Bottom-Right Arched "Doa & RSVP" Mini Card with Frosted Vellum Mosque Dome & Tulip Band */}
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
          background: "#FCFBF7",
          border: "1px solid rgba(194,151,62,0.58)",
          boxShadow: "0 10px 18px rgba(18, 34, 56, 0.32)",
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
            border: "0.7px solid rgba(194,151,62,0.42)",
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
            color: "#22436B",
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
            background: "rgba(252,250,245,0.88)",
            borderTop: "0.7px solid rgba(255,255,255,0.95)",
            borderBottom: "0.7px solid rgba(194,151,62,0.58)",
            overflow: "hidden",
          }}
        >
          <VellumOttomanDomeBandSvg />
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
              color: "#A57C28",
            }}
          >
            19 · 09 · 2026
          </div>
          <div
            style={{
              fontSize: 3.9,
              letterSpacing: "0.12em",
              color: "#3F7F94",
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
