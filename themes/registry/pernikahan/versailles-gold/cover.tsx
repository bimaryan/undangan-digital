import React from "react";

export default function VersaillesGoldCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#0D0E10",
        backgroundImage: "url('/images/versailles-gold-table.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "16px 14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Peeking Black Suede Envelope with 24K Gold Damask Liner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 8,
          right: -10,
          width: "58%",
          height: "46%",
          backgroundColor: "#141518",
          backgroundImage: "url('/images/versailles-gold-damask.jpg')",
          backgroundSize: "90px 72px",
          border: "4px solid #141518",
          transform: "rotate(12deg)",
          boxShadow: "0 8px 20px rgba(0, 0, 0, 0.7)",
          zIndex: 1,
        }}
      />

      {/* Gold Royal Crest Wax Seal */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/versailles-gold-seal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "44%",
          right: 4,
          width: 26,
          height: 26,
          objectFit: "contain",
          zIndex: 4,
          filter: "drop-shadow(0 3px 6px rgba(0, 0, 0, 0.72))",
          pointerEvents: "none",
        }}
      />

      {/* Jet-Black Matte Baroque Card with 24K Gold Foil Corners & Crest */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "80%",
          height: "84%",
          background: "linear-gradient(180deg, #1A1B1F 0%, #121316 100%)",
          border: "1px solid rgba(217, 178, 88, 0.72)",
          boxShadow: "0 12px 28px rgba(0, 0, 0, 0.78)",
          padding: 7,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          overflow: "hidden",
        }}
      >
        {/* 4 Baroque 24K Gold Corner Filigree */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/versailles-gold-corner.png"
          alt=""
          aria-hidden="true"
          style={{ position: "absolute", top: 2, left: 2, width: 34, height: "auto", pointerEvents: "none" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/versailles-gold-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 2,
            right: 2,
            width: 34,
            height: "auto",
            transform: "scaleX(-1)",
            pointerEvents: "none",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/versailles-gold-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 2,
            left: 2,
            width: 34,
            height: "auto",
            transform: "scaleY(-1)",
            pointerEvents: "none",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/versailles-gold-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 2,
            right: 2,
            width: 34,
            height: "auto",
            transform: "scale(-1, -1)",
            pointerEvents: "none",
          }}
        />

        {/* Royal Crest Medallion */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: 68,
            height: 46,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 4,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/versailles-gold-crest.png"
            alt=""
            aria-hidden="true"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }}
          />
          <span
            style={{
              position: "relative",
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 12,
              fontWeight: 700,
              color: "#F3D88E",
            }}
          >
            A&amp;A
          </span>
        </div>

        <span
          style={{
            position: "relative",
            zIndex: 2,
            fontSize: 5.5,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#D9B258",
          }}
        >
          THE WEDDING OF
        </span>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
            fontSize: 19,
            lineHeight: 1.08,
            color: "#F6DF9C",
          }}
        >
          Ananda &amp; Amira
        </div>

        <span
          style={{
            position: "relative",
            zIndex: 2,
            fontSize: 6.5,
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            color: "#D9C38C",
            marginTop: 2,
          }}
        >
          Minggu, 12 September 2026
        </span>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            marginTop: 6,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 4,
            width: "86%",
          }}
        >
          <div
            style={{
              border: "1px solid rgba(217, 178, 88, 0.58)",
              padding: "3px 2px",
              fontSize: 5,
              color: "#F4D98E",
            }}
          >
            <div style={{ fontWeight: 700 }}>AKAD NIKAH</div>
            <div style={{ opacity: 0.85 }}>17.00 WIB</div>
          </div>
          <div
            style={{
              border: "1px solid rgba(217, 178, 88, 0.58)",
              padding: "3px 2px",
              fontSize: 5,
              color: "#F4D98E",
            }}
          >
            <div style={{ fontWeight: 700 }}>RESEPSI</div>
            <div style={{ opacity: 0.85 }}>19.00 WIB</div>
          </div>
        </div>
      </div>
    </div>
  );
}
