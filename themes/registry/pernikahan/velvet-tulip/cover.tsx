import React from "react";

export default function VelvetTulipCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#D8D0C3",
        backgroundImage: "url('/images/velvet-tulip-table.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "16px 18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Peeking Dusty Pink cotton envelope behind lower-right corner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 10,
          right: 8,
          width: "52%",
          height: "30%",
          backgroundColor: "#CFA9AE",
          backgroundImage: "url('/images/velvet-tulip-env-back.jpg')",
          backgroundSize: "cover",
          borderRadius: 2,
          boxShadow: "0 6px 14px rgba(58, 36, 40, 0.25)",
          zIndex: 1,
        }}
      />

      {/* Gold Tulip Wax Seal peeking on lower-right envelope */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/velvet-tulip-seal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 14,
          right: 22,
          width: 24,
          height: 24,
          objectFit: "contain",
          zIndex: 4,
          filter: "drop-shadow(0 3px 5px rgba(48, 28, 22, 0.35))",
          pointerEvents: "none",
        }}
      />

      {/* Ivory Cotton Deckle-Edge Card with Champagne-Gold Geometric Frame */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "78%",
          height: "84%",
          background: "linear-gradient(180deg, #FDFBF6 0%, #F5F0E4 100%)",
          boxShadow: "0 10px 22px rgba(62, 48, 38, 0.28)",
          padding: 7,
          display: "flex",
        }}
      >
        <div
          style={{
            flex: 1,
            border: "1px solid rgba(197, 166, 110, 0.72)",
            padding: 3,
            display: "flex",
          }}
        >
          <div
            style={{
              flex: 1,
              border: "1px solid rgba(197, 166, 110, 0.34)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              padding: "10px 6px",
              textAlign: "center",
              color: "#524143",
            }}
          >
            {/* Champagne-gold Tulip Wreath Monogram */}
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                border: "1px solid rgba(197, 166, 110, 0.65)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontSize: 12,
                fontWeight: 600,
                color: "#B69458",
              }}
            >
              A&amp;A
            </div>

            <span
              style={{
                fontSize: 5.5,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#6E5A58",
              }}
            >
              THE WEDDING OF
            </span>

            <div
              style={{
                fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
                fontSize: 18,
                lineHeight: 1.05,
                color: "#844351",
              }}
            >
              Ananda <span style={{ color: "#C5A66E" }}>&amp;</span> Amira
            </div>

            <span
              style={{
                fontSize: 6.5,
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                color: "#5E4A4B",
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
                width: "88%",
              }}
            >
              <div
                style={{
                  border: "1px solid rgba(197, 166, 110, 0.55)",
                  padding: "3px 2px",
                  fontSize: 5,
                  color: "#5C4748",
                }}
              >
                <div style={{ fontWeight: 700 }}>AKAD NIKAH</div>
                <div>09.00 WIB</div>
              </div>
              <div
                style={{
                  border: "1px solid rgba(197, 166, 110, 0.55)",
                  padding: "3px 2px",
                  fontSize: 5,
                  color: "#5C4748",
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
