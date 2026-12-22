import React from "react";

export default function RoyalAmethystCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#2B1239",
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(34, 13, 42, 0.14) 0%, rgba(20, 7, 27, 0.42) 100%), url('/images/royal-amethyst-garden-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Airy Warm Parchment Royal Wisteria Garden Folio (Distinct from Dark Velvet Salon!) */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "94%",
          height: "95%",
          borderRadius: 6,
          background: "linear-gradient(180deg, #FCF8F0 0%, #F5EEE0 100%)",
          border: "1px solid rgba(184, 147, 82, 0.62)",
          boxShadow:
            "0 14px 28px rgba(14, 4, 21, 0.52), inset 0 0 0 3px #FCF8F0, inset 0 0 0 4px rgba(184, 147, 82, 0.28)",
          padding: "9px 10px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#4E2A61",
          textAlign: "center",
          overflow: "hidden",
        }}
      >
        {/* Subtle Signature Wisteria, Orchid, Rose & Lavender Garden Corner Florals */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/royal-amethyst-tl.jpg"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -10,
            left: -10,
            width: 68,
            height: 68,
            objectFit: "contain",
            mixBlendMode: "multiply",
            opacity: 0.86,
            pointerEvents: "none",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/royal-amethyst-bl.jpg"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: -10,
            left: -10,
            width: 66,
            height: 66,
            objectFit: "contain",
            mixBlendMode: "multiply",
            opacity: 0.84,
            pointerEvents: "none",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/royal-amethyst-br.jpg"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: -10,
            right: -10,
            width: 66,
            height: 66,
            objectFit: "contain",
            mixBlendMode: "multiply",
            opacity: 0.84,
            pointerEvents: "none",
          }}
        />

        {/* Top-left Garden Edition Micro-Index (Top-right stays clear for DEMO AKTIF!) */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: 4,
            fontSize: 5.2,
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#8E6B38",
            paddingLeft: 18,
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#9E7CB8",
              display: "inline-block",
            }}
          />
          <span>WISTERIA GARDEN</span>
        </div>

        {/* Sculpted Gothic Garden Pergola Pointed Lancet Arch Window */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            width: "82%",
            flex: "1 1 auto",
            minHeight: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "2px 0 3px",
          }}
        >
          <svg
            viewBox="0 0 240 274"
            style={{
              width: "100%",
              height: "100%",
              maxHeight: "100%",
              display: "block",
              filter: "drop-shadow(0 6px 12px rgba(61, 31, 70, 0.22))",
            }}
            aria-label="Jendela Lengkung Taman Wisteria Royal Amethyst"
          >
            <defs>
              <clipPath id="ra-cover-lancet-clip">
                <path d="M 22 260 L 22 120 Q 22 46 120 17 Q 218 46 218 120 L 218 260 Z" />
              </clipPath>
              <linearGradient id="ra-cover-gold-stroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#D6B678" />
                <stop offset="50%" stopColor="#A67E3E" />
                <stop offset="100%" stopColor="#D6B678" />
              </linearGradient>
            </defs>

            {/* Outer pointed garden pergola gold rim */}
            <path
              d="M 15 266 L 15 118 Q 15 40 120 10 Q 225 40 225 118 L 225 266 Z"
              fill="#FAF4E8"
              stroke="url(#ra-cover-gold-stroke)"
              strokeWidth="2.2"
            />

            {/* Razor-sharp Sunlit Outdoor Royal Wisteria & Lavender Garden Photo */}
            <image
              href="/images/royal-amethyst-editorial-cover.jpg"
              x="18"
              y="14"
              width="204"
              height="250"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#ra-cover-lancet-clip)"
            />

            {/* Inner crisp gilt arch frame */}
            <path
              d="M 22 260 L 22 120 Q 22 46 120 17 Q 218 46 218 120 L 218 260 Z"
              fill="none"
              stroke="rgba(184, 147, 82, 0.85)"
              strokeWidth="1.4"
            />

            {/* Apex amethyst & gold garden finial */}
            <path
              d="M 120 3 L 125 10 L 120 17 L 115 10 Z"
              fill="#9E7CB8"
              stroke="#B89352"
              strokeWidth="1.1"
            />
          </svg>
        </div>

        {/* Parchment Royal Garden Cartouche Footer */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            width: "100%",
            borderTop: "1px solid rgba(184, 147, 82, 0.38)",
            paddingTop: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
          }}
        >
          <span
            style={{
              fontSize: 5.4,
              fontWeight: 700,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#A88346",
            }}
          >
            THE WEDDING OF
          </span>
          <div
            style={{
              fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
              fontSize: 19,
              lineHeight: 1.02,
              color: "#4E2A61",
            }}
          >
            Ananda <span style={{ color: "#B89352" }}>&amp;</span> Amira
          </div>
          <span
            style={{
              fontSize: 5.6,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#765C82",
            }}
          >
            12 SEPTEMBER 2026 · ROYAL GARDEN
          </span>
        </div>
      </div>
    </div>
  );
}
