import React from "react";

export default function CelestialPrinceGoldCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background:
          "radial-gradient(circle at 58% 36%, #243C63 0%, #162844 58%, #0E1B30 100%)",
        color: "#F8F2E4",
        display: "grid",
        gridTemplateColumns: "14% 86%",
      }}
    >
      {/* Left Royal Midnight-Velvet Storybook Binding Spine with Embossed Gold Star Studs */}
      <div
        aria-hidden="true"
        style={{
          position: "relative",
          background: "linear-gradient(180deg, #101E35 0%, #192E4E 50%, #0C172B 100%)",
          borderRight: "1.2px solid rgba(216, 180, 100, 0.56)",
          boxShadow: "inset -3px 0 8px rgba(6, 12, 24, 0.55)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "11px 2px",
        }}
      >
        <span style={{ color: "#E5C67E", fontSize: 8, lineHeight: 1 }}>✦</span>
        <span
          style={{
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 5,
            fontWeight: 700,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "rgba(232, 202, 134, 0.84)",
            whiteSpace: "nowrap",
          }}
        >
          ROYAL STARLIT TALE
        </span>
        <span style={{ color: "#E5C67E", fontSize: 8, lineHeight: 1 }}>✦</span>
      </div>

      {/* Main Midnight-Velvet Storybook Cover Face (Top-Right Clean Starry Sky for DEMO AKTIF) */}
      <div
        style={{
          position: "relative",
          minHeight: 0,
          padding: "9px 10px 9px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        {/* Subtle Gold Foil Corner Filigree & Constellation Dots */}
        <svg
          viewBox="0 0 220 280"
          fill="none"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          {/* Inner hairline gold book frame */}
          <rect
            x="6"
            y="6"
            width="208"
            height="268"
            rx="5"
            stroke="rgba(216, 180, 100, 0.34)"
            strokeWidth="0.9"
          />
          {/* Subtle constellation line top-left */}
          <path
            d="M18 32 L38 22 L52 38"
            stroke="rgba(229, 198, 126, 0.32)"
            strokeWidth="0.7"
          />
          <circle cx="18" cy="32" r="1.4" fill="#F2DC9F" opacity="0.8" />
          <circle cx="38" cy="22" r="1.7" fill="#F2DC9F" opacity="0.9" />
          <circle cx="52" cy="38" r="1.2" fill="#F2DC9F" opacity="0.7" />
          <circle cx="192" cy="68" r="1.3" fill="#F2DC9F" opacity="0.65" />
          <circle cx="26" cy="202" r="1.3" fill="#F2DC9F" opacity="0.65" />
          <circle cx="196" cy="196" r="1.5" fill="#F2DC9F" opacity="0.75" />
        </svg>

        {/* Top-left subtle edition badge (keeps top-right clear for DEMO AKTIF) */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: 4,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 5.1,
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#D8E5D4",
          }}
        >
          <span style={{ color: "#E5C67E" }}>☽</span>
          <span>WALIMATUL KHITAN</span>
        </div>

        {/* UNIQUE CIRCULAR GOLDEN ASTROLABE MOON PORTHOLE (Totally Distinct Round Silhouette!) */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            flex: "1 1 0",
            minHeight: 0,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "4px 0 4px",
          }}
        >
          <div
            style={{
              position: "relative",
              height: "92%",
              maxHeight: 146,
              aspectRatio: "1 / 1",
              borderRadius: "50%",
              padding: 4,
              background:
                "conic-gradient(from 45deg, #F6E2A8, #B78F42, #F3DD9C, #8E6A28, #F6E2A8)",
              boxShadow:
                "0 10px 24px rgba(5, 10, 22, 0.56), 0 0 0 3px rgba(17, 32, 54, 0.9), 0 0 0 4px rgba(216, 180, 100, 0.45)",
            }}
          >
            {/* Outer dashed orbital star ring */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: -7,
                borderRadius: "50%",
                border: "0.8px dashed rgba(229, 198, 126, 0.56)",
                pointerEvents: "none",
              }}
            />

            {/* Crisp Round Diorama Window */}
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                overflow: "hidden",
                background: "#13223A",
                border: "1.5px solid #162844",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celestial-prince-editorial-cover.jpg"
                alt="Diorama 3D Taman Langit & Mahkota Pangeran Celestial Prince & Gold"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center 48%",
                  display: "block",
                }}
              />
            </div>

            {/* Sage-Olive Ribbon Knot + Champagne-Gold Crown Wax Seal Anchored at Bottom Orbit */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "50%",
                bottom: -10,
                transform: "translateX(-50%)",
                width: 28,
                height: 28,
                filter: "drop-shadow(0 3px 6px rgba(6, 12, 24, 0.55))",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celestial-prince-wax-seal.png?v=2"
                alt=""
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </div>
          </div>
        </div>

        {/* Gold-Foil Embossed Storybook Title Block (Single-Line Anti-Clip) */}
        <div
          style={{
            position: "relative",
            zIndex: 3,
            flexShrink: 0,
            width: "100%",
            paddingTop: 6,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
              fontSize: 11.4,
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: "0.08em",
              color: "#F3DC9E",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              textShadow: "0 2px 6px rgba(6, 12, 24, 0.55)",
            }}
          >
            RAYYAN AL-FATIH
          </div>
          <div
            style={{
              marginTop: 3,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              padding: "2px 8px",
              borderRadius: 999,
              background: "rgba(122, 143, 115, 0.24)",
              border: "0.7px solid rgba(183, 199, 177, 0.42)",
              fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
              fontSize: 5.1,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#DDE8D8",
              whiteSpace: "nowrap",
            }}
          >
            <span>19 SEP 2026</span>
            <span style={{ color: "#E5C67E" }}>✦</span>
            <span>LITTLE PRINCE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
