import React from "react";

export default function ManOfSteelJuniorCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#1459B6",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 12px 12px",
      }}
    >
      {/* Preserved Studio Metropolis Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/man-of-steel-bg-portrait.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.95) saturate(1.06)",
        }}
      />

      {/* Soft Sky-Navy Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.08) 0%, rgba(12,34,74,0.44) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Miniature Living Metropolis Superhero Stage (Top-Right clear for catalog badges) */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "90%",
          maxWidth: 236,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          filter: "drop-shadow(0 12px 24px rgba(10,28,66,0.44))",
        }}
      >
        {/* Top Brushed-Steel Arch Crown (100% width, auto height — exact flush joinery) */}
        <div style={{ width: "100%", lineHeight: 0, position: "relative", zIndex: 4, marginBottom: -1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/man-of-steel-junior/mos-hero-arch.png"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        {/* Flush Stage Body aligned 98.0% directly under 98.17% brushed-steel sill */}
        <div
          style={{
            position: "relative",
            width: "98%",
            height: 158,
            overflow: "hidden",
            background: "#1459B6",
            zIndex: 2,
            boxShadow: "inset 0 4px 12px rgba(10,28,66,0.36)",
          }}
        >
          {/* Sunlit Metropolis Skyline Above Clouds */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/man-of-steel-junior/mos-metropolis-world.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 42%",
            }}
          />

          {/* Subtle Sky Scrim */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(12,36,78,0.42) 0%, rgba(12,36,78,0.1) 50%, rgba(12,36,78,0.28) 100%)",
            }}
          />

          {/* Mini Heroic Title Plaque (1-Line Theme Name) */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              margin: "8px auto 0",
              width: "86%",
              padding: "5px 6px",
              borderRadius: 10,
              background: "linear-gradient(180deg, rgba(20,89,182,0.92), rgba(13,55,122,0.92))",
              border: "1.5px solid #FFD13B",
              textAlign: "center",
              boxShadow: "0 4px 10px rgba(10,28,66,0.32)",
            }}
          >
            <div
              style={{
                fontSize: 6.2,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: "#6FD3F7",
                textTransform: "uppercase",
              }}
            >
              METROPOLIS HERO
            </div>
            <div
              style={{
                fontFamily: '"Fredoka", "Nunito", sans-serif',
                fontSize: 11,
                fontWeight: 800,
                color: "#FFD13B",
                whiteSpace: "nowrap",
                lineHeight: 1.2,
                marginTop: 1,
              }}
            >
              Man of Steel Junior
            </div>
          </div>

          {/* Twin Miniature Brushed-Steel Balloon Pedestals (Tucked cleanly behind outer edges) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/man-of-steel-junior/mos-hero-prop-left.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "-5%",
              bottom: -2,
              height: "68%",
              width: "auto",
              zIndex: 3,
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/man-of-steel-junior/mos-hero-prop-right.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              right: "-5%",
              bottom: -2,
              height: "68%",
              width: "auto",
              zIndex: 3,
            }}
          />

          {/* Preserved Superman Metropolis Emblem IN FRONT (Unobstructed!) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/man-of-steel-junior/mos-superman-emblem.png"
            alt="Superman"
            style={{
              position: "absolute",
              left: "50%",
              bottom: 0,
              transform: "translateX(-50%)",
              width: "66%",
              height: "auto",
              zIndex: 5,
              filter: "drop-shadow(0 4px 8px rgba(10,26,58,0.48))",
            }}
          />
        </div>

        {/* Brushed-Steel & Crimson Cape Ribbon Ledge Base */}
        <div
          style={{
            width: "99.4%",
            height: 20,
            overflow: "hidden",
            borderRadius: "2px 2px 10px 10px",
            borderTop: "1.5px solid #FFD13B",
            position: "relative",
            zIndex: 4,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/man-of-steel-junior/mos-steel-ledge.jpg"
            alt=""
            aria-hidden="true"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 48%",
              display: "block",
            }}
          />
        </div>
      </div>
    </div>
  );
}
