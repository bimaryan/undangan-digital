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
        backgroundColor: "#240E2D",
        backgroundImage:
          "radial-gradient(ellipse at 50% 42%, rgba(44, 18, 56, 0.34) 0%, rgba(20, 7, 26, 0.64) 100%), url('/images/royal-amethyst-garden-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "10px 10px 9px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Top-left subtle Château micro-index (keeps top-right clear for DEMO AKTIF badge) */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 4,
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: 5,
          fontWeight: 700,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "#F3DC9B",
          paddingLeft: 2,
          marginBottom: 2,
        }}
      >
        <span
          style={{
            width: 4,
            height: 4,
            transform: "rotate(45deg)",
            background: "#C8A055",
            display: "inline-block",
          }}
        />
        <span>ROYAL AMETHYST</span>
      </div>

      {/* Miniature Living French Château Gate Stage */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "92%",
          flex: "1 1 auto",
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Wrought-Iron & Amethyst Fleur-de-Lis Gate Crown */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/royal-amethyst/ra-gate-crown.png"
          alt=""
          aria-hidden="true"
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            position: "relative",
            zIndex: 4,
            marginBottom: -2,
            filter: "drop-shadow(0 4px 8px rgba(14, 4, 20, 0.72))",
          }}
        />

        {/* Luminous Silk Veil Gate Window with Château Dawn & Medici Floral Urns */}
        <div
          style={{
            position: "relative",
            width: "94%",
            flex: "1 1 auto",
            minHeight: 0,
            background:
              "radial-gradient(ellipse at 50% 24%, #FFFEF9 0%, #FBF7EE 58%, #EDE0F2 100%)",
            borderLeft: "5px solid #2D2433",
            borderRight: "5px solid #2D2433",
            boxShadow: "inset 0 0 18px rgba(61, 31, 70, 0.22)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: 8,
            textAlign: "center",
          }}
        >
          {/* Subtle sunlit Château Wisteria Dawn behind veil */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/royal-amethyst/ra-chateau-dawn.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.24,
              pointerEvents: "none",
            }}
          />

          <span
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: "#7A5E87",
            }}
          >
            THE WEDDING OF
          </span>
          <div
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 16,
              fontWeight: 700,
              lineHeight: 1.05,
              color: "#3D1F46",
              marginTop: 2,
            }}
          >
            Raka <span style={{ color: "#B89352", fontStyle: "italic", fontWeight: 500 }}>&amp;</span> Nadia
          </div>
          <span
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5,
              letterSpacing: "0.16em",
              color: "#6F567D",
              marginTop: 1,
            }}
          >
            12 DES 2026
          </span>

          {/* Twin Medici Wisteria Urns */}
          <div
            style={{
              position: "absolute",
              left: 3,
              right: 3,
              bottom: -2,
              height: "48%",
              zIndex: 3,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              pointerEvents: "none",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/royal-amethyst/ra-urn-left.png"
              alt=""
              style={{
                height: "94%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(36, 14, 45, 0.32))",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/royal-amethyst/ra-urn-right.png"
              alt=""
              style={{
                height: "94%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(36, 14, 45, 0.32))",
              }}
            />
          </div>
        </div>

        {/* Limestone Balustrade Base */}
        <div
          style={{
            width: "100%",
            height: 20,
            overflow: "hidden",
            borderRadius: "0 0 3px 3px",
            boxShadow: "0 6px 14px rgba(12, 4, 18, 0.7)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/royal-amethyst/ra-balustrade.jpg"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
      </div>

      {/* Miniature Cream Pill */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginTop: 5,
          padding: "3px 10px",
          borderRadius: 999,
          background: "linear-gradient(180deg, #FFFDF9 0%, #EFE5F5 100%)",
          border: "1px solid rgba(184, 147, 82, 0.65)",
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: 5.2,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "#3D1F46",
          textTransform: "uppercase",
        }}
      >
        CHÂTEAU WISTERIA · AMETHYST
      </div>
    </div>
  );
}
