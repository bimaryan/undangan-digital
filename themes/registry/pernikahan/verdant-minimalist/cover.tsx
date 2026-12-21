import React from "react";

export default function VerdantMinimalistCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundImage: "url('/images/verdant-minimalist-linen.jpg')",
        backgroundSize: "150px 160px",
        backgroundColor: "#465C4E",
        padding: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Peeking emerald envelope behind top-right corner */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 8,
          right: -12,
          width: "56%",
          height: "52%",
          background: "linear-gradient(155deg, #355E55 0%, #24453E 100%)",
          transform: "rotate(12deg)",
          boxShadow: "0 8px 18px rgba(10, 24, 18, 0.36)",
          borderRadius: 2,
        }}
      />

      {/* Sage green wax seal peeking on the right edge */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/verdant-minimalist-seal.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "36%",
          right: 4,
          width: 28,
          height: 28,
          objectFit: "contain",
          zIndex: 3,
          filter: "drop-shadow(0 3px 5px rgba(10, 22, 16, 0.35))",
          pointerEvents: "none",
        }}
      />

      {/* Deckle-edge warm cream botanical card */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "86%",
          height: "92%",
          borderRadius: 3,
          background: "linear-gradient(180deg, #FCF9F2 0%, #F5F0E4 100%)",
          boxShadow: "0 10px 22px rgba(14, 28, 20, 0.42)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 5,
          padding: "14px 10px 12px",
          textAlign: "center",
          color: "#26473F",
          overflow: "hidden",
        }}
      >
        {/* Top-right Fern + Eucalyptus + Gold Olive watercolor */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/verdant-minimalist-tr.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -4,
            right: -4,
            width: 56,
            height: 76,
            objectFit: "contain",
            pointerEvents: "none",
          }}
        />

        {/* Bottom-left Monstera + Fern + Eucalyptus watercolor */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/verdant-minimalist-bl.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: -4,
            left: -4,
            width: 68,
            height: 112,
            objectFit: "contain",
            pointerEvents: "none",
          }}
        />

        {/* Champagne-gold Olive Wreath Monogram */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            color: "#B89B67",
          }}
        >
          <svg width="16" height="28" viewBox="0 0 24 44" fill="none" aria-hidden="true">
            <path d="M18 40 C6 30 6 14 18 4" stroke="#B89B67" strokeWidth="1.2" strokeLinecap="round" />
            <ellipse cx="9" cy="14" rx="4" ry="1.8" transform="rotate(-35 9 14)" stroke="#B89B67" strokeWidth="1" />
            <ellipse cx="7" cy="24" rx="4" ry="1.8" transform="rotate(-10 7 24)" stroke="#B89B67" strokeWidth="1" />
            <ellipse cx="10" cy="33" rx="4" ry="1.8" transform="rotate(25 10 33)" stroke="#B89B67" strokeWidth="1" />
          </svg>
          <span
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 17,
              fontWeight: 600,
              letterSpacing: "0.02em",
              lineHeight: 0.9,
              color: "#B89B67",
            }}
          >
            A&amp;M
          </span>
          <svg
            width="16"
            height="28"
            viewBox="0 0 24 44"
            fill="none"
            style={{ transform: "scaleX(-1)" }}
            aria-hidden="true"
          >
            <path d="M18 40 C6 30 6 14 18 4" stroke="#B89B67" strokeWidth="1.2" strokeLinecap="round" />
            <ellipse cx="9" cy="14" rx="4" ry="1.8" transform="rotate(-35 9 14)" stroke="#B89B67" strokeWidth="1" />
            <ellipse cx="7" cy="24" rx="4" ry="1.8" transform="rotate(-10 7 24)" stroke="#B89B67" strokeWidth="1" />
            <ellipse cx="10" cy="33" rx="4" ry="1.8" transform="rotate(25 10 33)" stroke="#B89B67" strokeWidth="1" />
          </svg>
        </div>

        <span
          style={{
            position: "relative",
            zIndex: 2,
            fontSize: 7,
            letterSpacing: "0.14em",
            color: "#577166",
            fontFamily: '"Cormorant Garamond", Georgia, serif',
          }}
        >
          The Wedding of
        </span>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 17,
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: "0.06em",
            color: "#26473F",
          }}
        >
          <div>ANANDA</div>
          <div style={{ fontSize: 16 }}>
            <span style={{ color: "#B89B67", fontStyle: "italic", marginRight: 3 }}>&amp;</span>
            AMIRA
          </div>
        </div>

        <span
          style={{
            position: "relative",
            zIndex: 2,
            fontSize: 7.5,
            color: "#4B645A",
            fontFamily: '"Cormorant Garamond", Georgia, serif',
          }}
        >
          Minggu, 12 September 2026
        </span>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "66%",
            marginTop: 2,
            borderTop: "1px solid rgba(46, 86, 75, 0.22)",
            borderBottom: "1px solid rgba(46, 86, 75, 0.22)",
            padding: "4px 2px",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <span style={{ fontSize: 5.5, fontWeight: 700, letterSpacing: "0.08em", color: "#26473F" }}>
            AKAD NIKAH • 09.00 WIB
          </span>
          <span style={{ fontSize: 5.5, fontWeight: 700, letterSpacing: "0.08em", color: "#26473F" }}>
            RESEPSI • 11.00 - 14.00 WIB
          </span>
        </div>
      </div>
    </div>
  );
}
