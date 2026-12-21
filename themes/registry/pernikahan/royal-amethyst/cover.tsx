import React from "react";

export default function RoyalAmethystCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "radial-gradient(circle at 50% 25%, #512C5B 0%, #381C40 70%, #2A1331 100%)",
        padding: 11,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Deckle-edge warm cream parchment card */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 6,
          background: "linear-gradient(180deg, #FCF8F0 0%, #F5EFE1 100%)",
          boxShadow: "0 12px 26px rgba(18, 6, 24, 0.5)",
          padding: 8,
          display: "flex",
          overflow: "hidden",
        }}
      >
        {/* Double antique champagne gold hairline frame */}
        <div
          style={{
            position: "relative",
            flex: 1,
            border: "1px solid rgba(185, 148, 85, 0.58)",
            padding: 3,
            display: "flex",
          }}
        >
          <div
            style={{
              position: "relative",
              flex: 1,
              border: "1px solid rgba(185, 148, 85, 0.28)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "16px 8px 14px",
              textAlign: "center",
              color: "#4E2A61",
            }}
          >
            {/* 4 Corner watercolor botanicals (multiply blends white seamlessly) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/royal-amethyst-tl.jpg"
              alt=""
              aria-hidden="true"
              style={{
                position: "absolute",
                top: -8,
                left: -8,
                width: 82,
                height: 82,
                objectFit: "contain",
                mixBlendMode: "multiply",
                pointerEvents: "none",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/royal-amethyst-tr.jpg"
              alt=""
              aria-hidden="true"
              style={{
                position: "absolute",
                top: -8,
                right: -8,
                width: 82,
                height: 82,
                objectFit: "contain",
                mixBlendMode: "multiply",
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
                bottom: -8,
                left: -8,
                width: 78,
                height: 78,
                objectFit: "contain",
                mixBlendMode: "multiply",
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
                bottom: -8,
                right: -8,
                width: 78,
                height: 78,
                objectFit: "contain",
                mixBlendMode: "multiply",
                pointerEvents: "none",
              }}
            />

            {/* Golden wreath monogram */}
            <div
              style={{
                position: "relative",
                zIndex: 2,
                width: 48,
                height: 48,
                borderRadius: "50%",
                border: "1px solid rgba(185, 148, 85, 0.55)",
                background: "rgba(252, 248, 240, 0.85)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: '"Pinyon Script", cursive',
                fontSize: 18,
                color: "#532B66",
                boxShadow: "0 0 0 3px rgba(164, 132, 188, 0.14)",
              }}
            >
              A&amp;A
            </div>

            <span
              style={{
                position: "relative",
                zIndex: 2,
                fontSize: 7.5,
                fontWeight: 600,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "#B08A4B",
              }}
            >
              The Wedding of
            </span>

            <div
              style={{
                position: "relative",
                zIndex: 2,
                fontFamily: '"Pinyon Script", cursive',
                fontSize: 22,
                lineHeight: 1.05,
                color: "#532B66",
              }}
            >
              Ananda <span style={{ color: "#B89352" }}>&amp;</span> Amira
            </div>

            <span
              style={{
                position: "relative",
                zIndex: 2,
                fontSize: 8.5,
                fontWeight: 600,
                letterSpacing: "0.1em",
                color: "#B08A4B",
              }}
            >
              Minggu, 12 Sep 2026
            </span>

            <div
              style={{
                position: "relative",
                zIndex: 2,
                marginTop: 2,
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 4,
                width: "86%",
              }}
            >
              <div
                style={{
                  border: "1px solid rgba(185, 148, 85, 0.5)",
                  padding: "3px 4px",
                  borderRadius: 3,
                  background: "rgba(255, 252, 246, 0.82)",
                }}
              >
                <div style={{ fontSize: 6, fontWeight: 700, color: "#532B66" }}>AKAD NIKAH</div>
                <div style={{ fontSize: 5.5, color: "#7B6186" }}>09.00 WIB</div>
              </div>
              <div
                style={{
                  border: "1px solid rgba(185, 148, 85, 0.5)",
                  padding: "3px 4px",
                  borderRadius: 3,
                  background: "rgba(255, 252, 246, 0.82)",
                }}
              >
                <div style={{ fontSize: 6, fontWeight: 700, color: "#532B66" }}>RESEPSI</div>
                <div style={{ fontSize: 5.5, color: "#7B6186" }}>11.00 WIB</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
