import React from "react";

export default function ButtercupGardenCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#E8E2D4",
        backgroundImage: "url('/images/buttercup-garden-table.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "16px 18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Sage-Green Botanical Wax Seal peeking on right */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/buttercup-garden-seal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "43%",
          right: 10,
          width: 24,
          height: 24,
          objectFit: "contain",
          zIndex: 4,
          filter: "drop-shadow(0 3px 5px rgba(58, 52, 38, 0.32))",
          pointerEvents: "none",
        }}
      />

      {/* Ivory Cotton Deckle-Edge Card with Minimalist Double Border + 4 Yellow Rose Corners */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "78%",
          height: "84%",
          background: "linear-gradient(180deg, #FCF9F1 0%, #F6F1E3 100%)",
          boxShadow: "0 10px 22px rgba(72, 62, 42, 0.24)",
          padding: 7,
          display: "flex",
          overflow: "hidden",
        }}
      >
        {/* 4 Watercolor Buttercup & Rose Corners */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/buttercup-garden-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 2,
            left: 2,
            width: 52,
            height: 52,
            objectFit: "contain",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/buttercup-garden-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 2,
            right: 2,
            width: 52,
            height: 52,
            objectFit: "contain",
            transform: "scaleX(-1)",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/buttercup-garden-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 2,
            left: 2,
            width: 48,
            height: 48,
            objectFit: "contain",
            transform: "scaleY(-1)",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/buttercup-garden-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 2,
            right: 2,
            width: 48,
            height: 48,
            objectFit: "contain",
            transform: "scale(-1)",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />

        <div
          style={{
            flex: 1,
            border: "1px solid rgba(196, 175, 124, 0.78)",
            padding: 3,
            display: "flex",
          }}
        >
          <div
            style={{
              flex: 1,
              border: "1px solid rgba(196, 175, 124, 0.36)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 3.5,
              padding: "10px 6px",
              textAlign: "center",
              color: "#5C523C",
              position: "relative",
              zIndex: 4,
            }}
          >
            {/* Floral Crest Monogram */}
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                border: "1px solid rgba(196, 175, 124, 0.72)",
                background: "rgba(251, 248, 239, 0.85)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontSize: 11.5,
                fontWeight: 600,
                color: "#8B7950",
              }}
            >
              A&amp;A
            </div>

            <span
              style={{
                fontSize: 5.2,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#7C7056",
              }}
            >
              THE WEDDING OF
            </span>

            <div
              style={{
                fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
                fontSize: 18,
                lineHeight: 1.05,
                color: "#675B40",
              }}
            >
              Ananda <span style={{ color: "#B89A52" }}>&amp;</span> Amira
            </div>

            <span
              style={{
                fontSize: 6.2,
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                color: "#6A5F46",
              }}
            >
              Minggu, 12 September 2026
            </span>

            <div
              style={{
                marginTop: 2,
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 3,
                width: "86%",
              }}
            >
              <div
                style={{
                  border: "1px solid rgba(196, 175, 124, 0.65)",
                  background: "rgba(251, 248, 239, 0.85)",
                  padding: "3px 2px",
                  fontSize: 4.8,
                  color: "#5C523C",
                }}
              >
                <div style={{ fontWeight: 700 }}>AKAD NIKAH</div>
                <div>09.00 WIB</div>
              </div>
              <div
                style={{
                  border: "1px solid rgba(196, 175, 124, 0.65)",
                  background: "rgba(251, 248, 239, 0.85)",
                  padding: "3px 2px",
                  fontSize: 4.8,
                  color: "#5C523C",
                }}
              >
                <div style={{ fontWeight: 700 }}>RESEPSI</div>
                <div>11.00 WIB</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
