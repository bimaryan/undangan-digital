import React from "react";
import { VellumMarrakechBarakallahuBandSvg } from "./MarrakechOrnamentsSvg";

/**
 * Editorial Marrakech Mosaic Mini Cover for the Theme Catalog (Celestial Prince & Gold Layout Model):
 * Full-bleed Sandy Ivory Tadelakt + Glazed Zellige Border + Turquoise Moroccan Rug Backdrop,
 * Top-Right Open Vibrant Turquoise Teal Envelope with Zellige Mosaic Liner,
 * Center Upright Blind-Embossed Card + 3D Riad Courtyard & Stained-Glass Lanterns Diorama
 * belted with Frosted Vellum Barakallahu Fiikum Sash & Gold Moroccan Lantern Wax Seal.
 * Zero VIP Pass!
 */
export default function MarrakechMosaicCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#1A7F8D",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 10px",
      }}
    >
      {/* Tadelakt Plaster, Glazed Zellige Mosaic Border & Moroccan Turquoise Rug Backdrop (Zero VIP Pass) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/marrakech-mosaic-bg-portrait.jpg"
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

      {/* Top-Right Open Matte Vibrant Turquoise Teal Envelope with Colorful Zellige Mosaic Liner */}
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
          filter: "drop-shadow(0 8px 14px rgba(12, 58, 66, 0.38))",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "50%",
            background: "linear-gradient(155deg, #279BA9, #157785)",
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
              background: "#F5EFE3",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/marrakech-mosaic-envelope-liner.jpg"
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
            height: "52%",
            background: "linear-gradient(165deg, #2292A0, #136F7D)",
            borderRadius: "0 0 4px 4px",
          }}
        />
      </div>

      {/* Center Sandy Ivory Deckle-Edge Card + 3D Riad Courtyard Diorama & Moroccan Lantern Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "62%",
          maxWidth: 166,
          aspectRatio: "800 / 1130",
        }}
      >
        {/* Drop shadow applied ONLY to the card image so foreground typography stays 100% crisp */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/marrakech-mosaic-card-frame.png"
          alt="Marrakech Mosaic"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0 12px 20px rgba(12, 58, 66, 0.34))",
          }}
        />

        {/* Curved WALIMATUL KHITAN Arching Above the Moorish Arch */}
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
            <path id="mrmCoverArchTextPath" d="M 22 42 Q 110 2 198 42" />
          </defs>
          <text
            fill="#B08127"
            fontSize="11.2"
            fontWeight="700"
            letterSpacing="2.2"
            fontFamily='"Cormorant Garamond", Georgia, serif'
          >
            <textPath href="#mrmCoverArchTextPath" startOffset="50%" textAnchor="middle">
              WALIMATUL KHITAN
            </textPath>
          </text>
        </svg>

        {/* Crisp Khitanan Typography Strictly Inside Lower Sandy Ivory Frame Above Vellum Sash */}
        <div
          style={{
            position: "absolute",
            top: "66.5%",
            bottom: "14.5%",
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
              lineHeight: 1.06,
              letterSpacing: "0.025em",
              color: "#B08127",
            }}
          >
            MALIK ZAYDAN
            <br />
            AL-GHIFARI
          </div>
          <div
            style={{
              fontSize: 4.5,
              fontWeight: 600,
              color: "#155A66",
              marginTop: 1,
            }}
          >
            Sabtu, 19 Sep 2026 · 10.00 WIB
          </div>
          <div
            style={{
              fontSize: 4.1,
              color: "#4F6B6E",
            }}
          >
            The Marrakech Pavilion, Jakarta
          </div>
        </div>

        {/* Unobstructed Frosted Vellum Barakallahu Sash + Polished Gold Moroccan Lantern Wax Seal */}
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
              background: "rgba(252, 248, 240, 0.88)",
              borderTop: "0.8px solid rgba(255,255,255,0.96)",
              borderBottom: "0.8px solid rgba(197, 150, 56, 0.66)",
              overflow: "hidden",
            }}
          >
            <VellumMarrakechBarakallahuBandSvg />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/marrakech-mosaic-wax-seal.png"
            alt=""
            style={{
              position: "relative",
              zIndex: 2,
              width: 32,
              height: 32,
              objectFit: "contain",
              filter: "drop-shadow(0 4px 6px rgba(12, 58, 66, 0.42))",
            }}
          />
        </div>
      </div>
    </div>
  );
}
