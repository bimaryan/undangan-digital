import React from "react";

export default function NusantaraRoyalHeritageCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background:
          "linear-gradient(165deg, #16483E 0%, #10352D 54%, #0B251F 100%)",
        color: "#FAF5EA",
        padding: "10px 10px 9px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Subtle Songket Diamond Gold Thread Overlay & Carved Teak Outer Frame */}
      <svg
        viewBox="0 0 240 300"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 1,
        }}
      >
        <defs>
          <pattern
            id="nrh-songket-weave"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M10 1 L19 10 L10 19 L1 10 Z"
              fill="none"
              stroke="#D8B362"
              strokeWidth="0.6"
              opacity="0.16"
            />
            <circle cx="10" cy="10" r="1.4" fill="#D8B362" opacity="0.2" />
          </pattern>
        </defs>
        <rect width="240" height="300" fill="url(#nrh-songket-weave)" />
        {/* Double Antique-Gold Songket Border */}
        <rect
          x="5"
          y="5"
          width="230"
          height="290"
          rx="6"
          fill="none"
          stroke="rgba(216, 179, 98, 0.52)"
          strokeWidth="1.2"
        />
        <rect
          x="8.5"
          y="8.5"
          width="223"
          height="283"
          rx="4"
          fill="none"
          stroke="rgba(216, 179, 98, 0.25)"
          strokeWidth="0.7"
        />
      </svg>

      {/* Top-Left Heritage Emblem Pill (Keeps top-right clear for DEMO AKTIF badge) */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 5,
          paddingLeft: 3,
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
          fontSize: 5.1,
          fontWeight: 700,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "#F3DC9E",
        }}
      >
        <span style={{ color: "#D4AF5A", fontSize: 6.5 }}>❖</span>
        <span>PENDOPO KERATON</span>
      </div>

      {/* UNIQUE STEPPED JAVANESE PENDOPO / TEMPLE-GABLE PHOTO STAGE (Completely Distinct Silhouette!) */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          flex: "1 1 0",
          minHeight: 0,
          width: "100%",
          margin: "5px 0 -14px",
          padding: "0 2px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Warm Carved Teak Stepped Outer Bezel */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            clipPath:
              "polygon(12% 0%, 88% 0%, 100% 11%, 100% 100%, 0% 100%, 0% 11%)",
            background:
              "linear-gradient(155deg, #D8B362 0%, #8E652B 52%, #5A3820 100%)",
            padding: 2.5,
            boxShadow: "0 10px 22px rgba(7, 18, 14, 0.52)",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              clipPath:
                "polygon(11.5% 0%, 88.5% 0%, 100% 10.5%, 100% 100%, 0% 100%, 0% 10.5%)",
              overflow: "hidden",
              background: "#2C1A0E",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nusantara-royal-editorial-cover.jpg"
              alt="Pendopo Kayu Jati, Gunungan Emas & Ronce Melati Nusantara Royal Heritage"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 38%",
                display: "block",
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(17,50,42,0.08) 0%, rgba(17,50,42,0) 56%, rgba(14,34,28,0.44) 100%)",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>
      </div>

      {/* Overlapping Parchment-Ivory & Antique-Gold Royal Keraton Prasasti Cartouche Plaque */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          flexShrink: 0,
          margin: "0 2px",
          padding: "13px 9px 7px",
          borderRadius: 6,
          background: "linear-gradient(180deg, #FCF8EF 0%, #F2E9D7 100%)",
          border: "1.2px solid #C69C48",
          boxShadow:
            "0 8px 18px rgba(8, 20, 16, 0.45), inset 0 0 0 2.5px rgba(255, 252, 245, 0.86)",
          textAlign: "center",
        }}
      >
        {/* Antique-Gold Gunungan Wax Seal Seated Proudly on Top Rim of Prasasti */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: -15,
            transform: "translateX(-50%)",
            width: 28,
            height: 28,
            filter: "drop-shadow(0 3px 6px rgba(18, 12, 6, 0.44))",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/nusantara-royal-wax-seal.png?v=2"
            alt=""
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
            }}
          />
        </div>

        <div
          style={{
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 4.8,
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#184B41",
          }}
        >
          WALIMATUL KHITAN
        </div>

        <div
          style={{
            marginTop: 2,
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 10.6,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: "0.05em",
            color: "#7C541B",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          RADEN ARYA PRATAMA
        </div>

        <div
          style={{
            marginTop: 2.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 4.9,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#5C3B24",
            whiteSpace: "nowrap",
          }}
        >
          <span>19 SEP 2026</span>
          <span style={{ color: "#B68D40" }}>❖</span>
          <span>NUSANTARA</span>
        </div>
      </div>
    </div>
  );
}
