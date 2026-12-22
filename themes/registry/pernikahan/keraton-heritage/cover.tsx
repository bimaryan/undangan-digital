import React from "react";

export default function KeratonHeritageCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#1D0E07",
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(28, 13, 6, 0.14) 0%, rgba(14, 6, 2, 0.48) 100%), url('/images/keraton-heritage-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: 11,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Carved Dark Sogan & Prada Gold Royal Keraton Folio Card */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "92%",
          height: "94%",
          borderRadius: 5,
          background:
            "radial-gradient(circle at 50% 24%, rgba(68, 36, 18, 0.72) 0%, rgba(26, 12, 6, 0.96) 76%)",
          border: "1px solid rgba(217, 174, 86, 0.65)",
          boxShadow:
            "0 14px 28px rgba(8, 3, 1, 0.68), inset 0 0 0 3px rgba(24, 11, 5, 0.92), inset 0 0 0 4px rgba(217, 174, 86, 0.28)",
          padding: "8px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#F8EBD0",
          textAlign: "center",
          overflow: "hidden",
        }}
      >
        {/* Subtle Gilded Javanese Corner Filigree at Bottom Corners (Top-right stays clear for DEMO AKTIF!) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/keraton-heritage-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 3,
            left: 3,
            width: 34,
            height: "auto",
            transform: "scaleY(-1)",
            opacity: 0.62,
            pointerEvents: "none",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/keraton-heritage-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 3,
            right: 3,
            width: 34,
            height: "auto",
            transform: "scale(-1, -1)",
            opacity: 0.62,
            pointerEvents: "none",
          }}
        />

        {/* Top-left subtle Keraton micro-index (keeps top-right clear for DEMO AKTIF badge) */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: 4,
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.1,
            fontWeight: 600,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#E5C170",
            paddingLeft: 2,
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              transform: "rotate(45deg)",
              background: "#F4D999",
              display: "inline-block",
            }}
          />
          <span>PAHARGYAN KERATON</span>
        </div>

        {/* Sculpted Javanese Gunungan / Pendopo Ogee Window (UNIQUE SILHOUETTE!) */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            width: "84%",
            flex: "1 1 auto",
            minHeight: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "2px 0 3px",
          }}
        >
          <svg
            viewBox="0 0 240 276"
            style={{
              width: "100%",
              height: "100%",
              maxHeight: "100%",
              display: "block",
              filter: "drop-shadow(0 8px 16px rgba(8, 3, 1, 0.65))",
            }}
            aria-label="Jendela Gunungan Pendopo Agung Keraton Heritage"
          >
            <defs>
              <clipPath id="kh-cover-gunungan-clip">
                <path d="M 22 262 L 22 142 C 22 104 54 88 78 60 C 95 40 107 26 120 15 C 133 26 145 40 162 60 C 186 88 218 104 218 142 L 218 262 Z" />
              </clipPath>
              <linearGradient id="kh-cover-gold-stroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F8E2A8" />
                <stop offset="50%" stopColor="#C8983E" />
                <stop offset="100%" stopColor="#F0D28A" />
              </linearGradient>
            </defs>

            {/* Outer stepped Javanese Gunungan ogee gold rim */}
            <path
              d="M 15 268 L 15 140 C 15 98 49 82 74 54 C 92 34 105 19 120 8 C 135 19 148 34 166 54 C 191 82 225 98 225 140 L 225 268 Z"
              fill="rgba(22, 10, 4, 0.88)"
              stroke="url(#kh-cover-gold-stroke)"
              strokeWidth="2.3"
            />

            {/* Razor-sharp Royal Javanese Keraton Pendopo Agung Photo */}
            <image
              href="/images/keraton-heritage-editorial-cover.jpg"
              x="16"
              y="12"
              width="208"
              height="254"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#kh-cover-gunungan-clip)"
            />

            {/* Inner fine prada-gold Gunungan outline */}
            <path
              d="M 22 262 L 22 142 C 22 104 54 88 78 60 C 95 40 107 26 120 15 C 133 26 145 40 162 60 C 186 88 218 104 218 142 L 218 262 Z"
              fill="none"
              stroke="rgba(244, 217, 153, 0.85)"
              strokeWidth="1.4"
            />

            {/* Sacred Golden Mustaka Crown Apex Finial */}
            <path
              d="M 120 1 L 125 8 L 120 15 L 115 8 Z"
              fill="#F8E2A8"
              stroke="#5C351E"
              strokeWidth="0.9"
            />
          </svg>
        </div>

        {/* Prada-Gold Royal Keraton Footer Typography */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            width: "100%",
            borderTop: "1px solid rgba(217, 174, 86, 0.36)",
            paddingTop: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
          }}
        >
          <span
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5.2,
              fontWeight: 600,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#D9AE56",
            }}
          >
            THE ROYAL WEDDING OF
          </span>
          <div
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 16.5,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "0.05em",
              color: "#F8E7C0",
              textShadow: "0 2px 8px rgba(10, 4, 1, 0.85)",
            }}
          >
            Rama <span style={{ color: "#D9AE56", fontStyle: "italic", fontWeight: 400 }}>&amp;</span> Shinta
          </div>
          <span
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5.5,
              letterSpacing: "0.14em",
              color: "#CAB38A",
            }}
          >
            12 SEP 2026 · PENDOPO AGUNG
          </span>
        </div>
      </div>
    </div>
  );
}
