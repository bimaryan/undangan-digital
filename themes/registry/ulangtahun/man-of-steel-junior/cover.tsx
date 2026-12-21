import React from "react";

export default function ManOfSteelJuniorCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background:
          "linear-gradient(108deg, #6FD3F7 0%, #5AC3EE 54%, #F6F7FA 54.4%, #EEF0F5 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 12px",
      }}
    >
      {/* Studio flat-lay backdrop */}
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
          opacity: 0.94,
        }}
      />

      {/* Top-Left Peeking Arch Details Card */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 22,
          left: 10,
          width: 70,
          height: 92,
          borderRadius: "40px 40px 6px 6px",
          background: "linear-gradient(180deg, #1762C7 0%, #10499D 100%)",
          border: "1.5px solid #FFD13B",
          transform: "rotate(-11deg)",
          padding: "10px 6px",
          textAlign: "center",
          boxShadow: "0 8px 16px rgba(10, 36, 82, 0.34)",
          zIndex: 1,
        }}
      >
        <div style={{ fontSize: 6.5, fontWeight: 800, color: "#FFD13B", lineHeight: 1.15 }}>
          Details &amp;
          <br />
          Activities
        </div>
      </div>

      {/* Center Tilted Epic Superman Poster Card */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "74%",
          maxWidth: 186,
          borderRadius: 9,
          background: "#FFFFFF",
          padding: 3.5,
          transform: "rotate(-3deg)",
          boxShadow: "-4px 6px 0 #C81D29, 0 14px 26px rgba(10, 38, 86, 0.4)",
        }}
      >
        <div
          style={{
            borderRadius: 6,
            background: "linear-gradient(180deg, #165EC2 0%, #0E3D85 100%)",
            overflow: "hidden",
            textAlign: "center",
            padding: "7px 0 9px",
          }}
        >
          <div
            style={{
              fontSize: 6,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#FFFFFF",
              textTransform: "uppercase",
            }}
          >
            YOU ARE INVITED
          </div>
          <div
            style={{
              fontFamily: '"Bangers", "Oswald", sans-serif',
              fontSize: 24,
              fontWeight: 400,
              lineHeight: 0.94,
              letterSpacing: "0.05em",
              color: "#FFD13B",
              textShadow:
                "-1px -1px 0 #A6141F, 1px -1px 0 #A6141F, -1px 1px 0 #A6141F, 1px 1px 0 #A6141F, 0 2.5px 0 #102548",
            }}
          >
            KENZO&apos;S
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/man-of-steel-hero.png?v=2"
            alt="Man of Steel Junior"
            style={{
              width: "100%",
              height: 102,
              objectFit: "cover",
              objectPosition: "center 42%",
              display: "block",
              marginTop: -4,
            }}
          />
          <div
            style={{
              marginTop: -2,
              fontSize: 8.5,
              fontWeight: 800,
              letterSpacing: "0.1em",
              color: "#FFFFFF",
              textTransform: "uppercase",
            }}
          >
            5TH BIRTHDAY PARTY
          </div>
          <div
            style={{
              marginTop: 2,
              fontSize: 6,
              color: "#FFD13B",
              fontWeight: 700,
            }}
          >
            Sabtu, 19 September 2026
          </div>
        </div>
      </div>

      {/* Mini Red S-Shield Wax Seal */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/man-of-steel-wax-seal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 58,
          right: 12,
          width: 34,
          height: 34,
          objectFit: "contain",
          filter: "drop-shadow(0 4px 8px rgba(10, 32, 72, 0.42))",
          zIndex: 4,
        }}
      />

      {/* Mini Jagged COUNT ME IN! Burst on right */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 42,
          right: 6,
          padding: "4px 7px",
          borderRadius: 999,
          background: "#FFFFFF",
          border: "1.5px solid #102548",
          color: "#D9202B",
          fontFamily: '"Bangers", sans-serif',
          fontSize: 9,
          letterSpacing: "0.05em",
          transform: "rotate(8deg)",
          boxShadow: "0 3px 8px rgba(10, 32, 72, 0.3)",
          zIndex: 4,
        }}
      >
        COUNT ME IN!
      </div>
    </div>
  );
}
