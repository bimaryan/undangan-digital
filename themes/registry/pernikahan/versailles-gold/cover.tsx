import React from "react";

/**
 * Katalog Card Sampul — Versailles Gold (Pernikahan)
 * Format: Jet-Black Velvet & 24K Gold Damask Palace Chancellery Folio
 *
 * - Bingkai luar brokat 24K Gold Damask gelap mengapit papan Jet-Black beludru
 *   dengan 4 ukiran sudut Baroque emas & jendela cermin oktagonal (chamfered royal mirror)
 *   berisi foto HD Hall of Mirrors istana Versailles berlilin & anggrek putih.
 * - Segel lilin lambang kerajaan emas 24K duduk di pangkal cermin menuju kaligrafi emas
 *   timbul mempelai.
 * - Pojok kanan atas dijaga bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function VersaillesGoldCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#0F1013",
        backgroundImage:
          "linear-gradient(155deg, rgba(16, 17, 21, 0.72), rgba(28, 23, 14, 0.68)), url('/images/versailles-gold-damask.jpg')",
        backgroundSize: "cover, 120px 96px",
        padding: "8px",
        boxSizing: "border-box",
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        userSelect: "none",
      }}
    >
      {/* Inner Jet-Black Velvet Baroque Folio */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: "6px",
          background: "linear-gradient(170deg, #1A1B1F 0%, #101114 60%, #161410 100%)",
          border: "1.2px solid rgba(217, 178, 88, 0.8)",
          boxShadow:
            "0 12px 28px rgba(0, 0, 0, 0.78), inset 0 0 0 3px #0E0F12, inset 0 0 0 4px rgba(245, 222, 155, 0.25)",
          display: "flex",
          flexDirection: "column",
          padding: "7px 8px 8px",
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        {/* 4 Authentic Baroque 24K Gold Corner Filigrees */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/versailles-gold-corner.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 2,
            left: 2,
            width: 24,
            height: "auto",
            opacity: 0.78,
            pointerEvents: "none",
            zIndex: 2,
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
            width: 24,
            height: "auto",
            transform: "scaleY(-1)",
            opacity: 0.78,
            pointerEvents: "none",
            zIndex: 2,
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
            width: 24,
            height: "auto",
            transform: "scale(-1, -1)",
            opacity: 0.78,
            pointerEvents: "none",
            zIndex: 2,
          }}
        />

        {/* Top-Left Royal Chancellery Pill (Top-Right intentionally kept clear for DEMO AKTIF) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingBottom: "5px",
            position: "relative",
            zIndex: 3,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "2px 7px",
              borderRadius: "3px",
              background: "rgba(217, 178, 88, 0.16)",
              border: "1px solid rgba(217, 178, 88, 0.52)",
              fontSize: "0.44rem",
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#F5DE9B",
              fontFamily: '"Cinzel", Georgia, serif',
            }}
          >
            <span>♛</span>
            PALAIS ROYAL
          </span>
        </div>

        {/* Chamfered Octagonal Royal Mirror Frame (Distinct from Arch & Rectangle!) */}
        <div
          style={{
            position: "relative",
            flex: "1 1 auto",
            minHeight: 0,
            padding: "2px",
            background: "linear-gradient(135deg, #F8E5AA 0%, #B98C35 50%, #F5DE9B 100%)",
            clipPath:
              "polygon(12% 0%, 88% 0%, 100% 9%, 100% 91%, 88% 100%, 12% 100%, 0% 91%, 0% 9%)",
            filter: "drop-shadow(0 8px 18px rgba(0, 0, 0, 0.68))",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              clipPath:
                "polygon(12% 0%, 88% 0%, 100% 9%, 100% 91%, 88% 100%, 12% 100%, 0% 91%, 0% 9%)",
              overflow: "hidden",
              background: "#131418",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/versailles-gold-editorial-cover.jpg"
              alt="Hall of Mirrors Istana Versailles Gold"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 42%",
                display: "block",
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(12, 13, 16, 0.04) 0%, rgba(12, 13, 16, 0.02) 66%, rgba(12, 13, 16, 0.48) 100%)",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>

        {/* 24K Gold Royal Crest Wax Seal Straddling the Mirror Base */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: "-17px",
            marginBottom: "2px",
            zIndex: 4,
          }}
        >
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              background: "radial-gradient(circle, #141518 58%, rgba(20, 21, 24, 0) 78%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              filter: "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.8))",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/versailles-gold-seal.png"
              alt="Segel Lilin Emas Lambang Kerajaan"
              style={{
                width: "31px",
                height: "31px",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>
        </div>

        {/* 24K Gold Foil Wedding Footer */}
        <div
          style={{
            textAlign: "center",
            padding: "0 3px 1px",
            position: "relative",
            zIndex: 3,
          }}
        >
          <div
            style={{
              fontSize: "0.43rem",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#D9B258",
              fontFamily: '"Cinzel", Georgia, serif',
              fontWeight: 700,
            }}
          >
            THE WEDDING OF
          </div>
          <div
            style={{
              fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
              fontSize: "1.2rem",
              lineHeight: 1.05,
              color: "#F6DF9C",
              marginTop: "1px",
            }}
          >
            Ananda &amp; Amira
          </div>
          <div
            style={{
              marginTop: "4px",
              paddingTop: "4px",
              borderTop: "1px solid rgba(217, 178, 88, 0.36)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              fontSize: "0.43rem",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "#D9C38C",
              fontFamily: '"Cinzel", Georgia, serif',
              fontWeight: 600,
            }}
          >
            <span>JET BLACK VELVET</span>
            <span style={{ color: "#D9B258" }}>✦</span>
            <span>24K BAROQUE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
