import React from "react";

export default function CrimsonSpiderCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#202D48",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 12px 12px",
      }}
    >
      {/* Preserved Studio Crimson Spider Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/crimson-spider-bg-portrait.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.92) saturate(1.06)",
        }}
      />

      {/* Deep Royal Navy Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(213,220,230,0.08) 0%, rgba(15,22,38,0.56) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Miniature Living Midtown Rooftop Spider Stage (Top-Right clear for catalog badges) */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "90%",
          maxWidth: 236,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          filter: "drop-shadow(0 12px 24px rgba(10,16,30,0.5))",
        }}
      >
        {/* Top Gunmetal-Navy Arch Crown (100% width, auto height — exact flush joinery) */}
        <div style={{ width: "100%", lineHeight: 0, position: "relative", zIndex: 4, marginBottom: -1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/crimson-spider/cs-web-arch.png"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        {/* Flush Stage Body aligned 96.4% directly under 96.50% gunmetal sill */}
        <div
          style={{
            position: "relative",
            width: "96.4%",
            height: 162,
            overflow: "hidden",
            background: "#17223A",
            zIndex: 2,
            boxShadow: "inset 0 4px 12px rgba(8,12,24,0.48)",
          }}
        >
          {/* Twilight Midtown Rooftop Skyline */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/crimson-spider/cs-midtown-world.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 46%",
            }}
          />

          {/* Subtle Dusk Scrim */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(15,22,38,0.52) 0%, rgba(15,22,38,0.14) 50%, rgba(15,22,38,0.36) 100%)",
            }}
          />

          {/* Mini Heroic Title Plaque (1-Line Theme Name) */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              margin: "7px auto 0",
              width: "86%",
              padding: "4px 6px",
              borderRadius: 10,
              background: "linear-gradient(180deg, rgba(24,34,58,0.92), rgba(16,23,40,0.92))",
              border: "1.5px solid rgba(213,220,230,0.75)",
              textAlign: "center",
              boxShadow: "0 4px 10px rgba(8,12,24,0.42)",
            }}
          >
            <div
              style={{
                fontSize: 6,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: "#EF3040",
                textTransform: "uppercase",
              }}
            >
              MIDTOWN HERO
            </div>
            <div
              style={{
                fontFamily: '"Fredoka", "Nunito", sans-serif',
                fontSize: 11.5,
                fontWeight: 800,
                color: "#FFFFFF",
                whiteSpace: "nowrap",
                lineHeight: 1.2,
                marginTop: 1,
              }}
            >
              Crimson Spider
            </div>
          </div>

          {/* Twin Miniature Gunmetal Balloon Pedestals (Tucked cleanly behind outer edges) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/crimson-spider/cs-spider-prop-left.png"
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
            src="/images/crimson-spider/cs-spider-prop-right.png"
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

          {/* Full-Body Spider-Man Hero Shield Cameo IN FRONT (Unobstructed!) */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: 3,
              transform: "translateX(-50%)",
              width: 82,
              height: 96,
              padding: 2.5,
              borderRadius: "999px 999px 11px 11px",
              background:
                "linear-gradient(155deg, #F1F5FB 0%, #C81E2B 45%, #202D48 78%, #D5DCE6 100%)",
              boxShadow:
                "0 6px 14px rgba(8,12,24,0.54), 0 0 12px rgba(200,30,43,0.4)",
              overflow: "hidden",
              zIndex: 5,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/crimson-spider/cs-spider-hero.jpg"
              alt="Spider-Man"
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "999px 999px 9px 9px",
                objectFit: "cover",
                objectPosition: "center 22%",
                display: "block",
              }}
            />
          </div>
        </div>

        {/* Gunmetal Rooftop Parapet & Crimson Ribbon Ledge Base */}
        <div
          style={{
            width: "98.2%",
            height: 20,
            overflow: "hidden",
            borderRadius: "2px 2px 10px 10px",
            borderTop: "1.5px solid #C81E2B",
            position: "relative",
            zIndex: 4,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/crimson-spider/cs-rooftop-ledge.jpg"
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
