import React from "react";

export default function CrimsonSpiderCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background:
          "linear-gradient(106deg, #D8DBD6 0%, #D0D3CE 33%, #253E66 33.4%, #1A2D4F 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 12px",
      }}
    >
      {/* Studio flat-lay portrait backdrop */}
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
          opacity: 0.94,
        }}
      />

      {/* Top-Left Crisp White Arch Card ("Kindly Reply") */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 24,
          left: 12,
          width: 68,
          height: 90,
          borderRadius: "36px 36px 4px 4px",
          background: "#FAFBFD",
          padding: 3.5,
          boxShadow: "0 8px 18px rgba(8, 15, 32, 0.36)",
          zIndex: 1,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "33px 33px 3px 3px",
            border: "1.2px solid #C81E2B",
            padding: "10px 4px 4px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 6, fontWeight: 800, color: "#C81E2B" }}>Kindly Reply</div>
          <div
            style={{
              height: 1,
              background: "rgba(32,45,72,0.3)",
              margin: "6px 6px 4px",
            }}
          />
          <div style={{ fontSize: 5.5, fontWeight: 800, color: "#C81E2B", marginTop: 6 }}>
            Details
          </div>
        </div>
      </div>

      {/* Crisp White outer framed Deep Royal Navy card (matching reference) */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "72%",
          maxWidth: 184,
          marginLeft: 14,
          marginTop: 18,
          background: "#FAFBFD",
          padding: 5,
          borderRadius: 3,
          boxShadow: "0 14px 28px rgba(8, 15, 32, 0.48)",
        }}
      >
        <div
          style={{
            position: "relative",
            background: "#202D48",
            overflow: "hidden",
            textAlign: "center",
            paddingBottom: 11,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/crimson-spider-hero.png?v=2"
            alt="Crimson Spider"
            style={{
              width: "100%",
              height: 110,
              objectFit: "cover",
              objectPosition: "center 46%",
              display: "block",
            }}
          />

          <div style={{ padding: "0 8px", marginTop: -4, position: "relative", zIndex: 2 }}>
            <div
              style={{
                fontSize: 6.2,
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#E33B46",
                textTransform: "uppercase",
              }}
            >
              YOU ARE INVITED TO
            </div>
            <div
              style={{
                marginTop: 2,
                fontFamily: '"Oswald", "Montserrat", sans-serif',
                fontSize: 22,
                fontWeight: 800,
                lineHeight: 0.96,
                letterSpacing: "0.04em",
                color: "#D92332",
                textShadow:
                  "-1px -1px 0 #D8E0EB, 1px -1px 0 #D8E0EB, -1px 1px 0 #D8E0EB, 1px 1px 0 #D8E0EB",
              }}
            >
              KENZO&apos;S
            </div>
            <div
              style={{
                marginTop: 3,
                fontSize: 7.5,
                fontWeight: 800,
                letterSpacing: "0.12em",
                color: "#FAFBFD",
                textTransform: "uppercase",
              }}
            >
              5TH BIRTHDAY PARTY
            </div>
            <div
              style={{
                marginTop: 4,
                fontSize: 6,
                color: "rgba(213, 220, 230, 0.88)",
              }}
            >
              Sabtu, 19 September 2026
            </div>
          </div>
        </div>
      </div>

      {/* Mini Red Spider Wax Seal accent on top-right */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/crimson-spider-wax-seal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 44,
          right: 16,
          width: 34,
          height: 34,
          objectFit: "contain",
          filter: "drop-shadow(0 4px 8px rgba(8, 14, 28, 0.48))",
          zIndex: 4,
        }}
      />
    </div>
  );
}
