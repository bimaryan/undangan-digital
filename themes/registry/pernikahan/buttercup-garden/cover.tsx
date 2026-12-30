import React from "react";

/**
 * Katalog Card Sampul — Buttercup Garden (8-Asset Frosted Orangery Stage Edition)
 * Format bergaya arsitektural berlapis kaca frosted seperti Verdant Minimalist & Royal Amethyst:
 * - Latar desktop bawaan Buttercup Garden dengan bingkai panggung Orangerie Inggris.
 * - Mahkota lengkungan fanlight sage-green & buttercup di puncak, jendela kaca frosted butter-ivory
 *   berlatar taman pagi samar, nama mempelai 1 baris rapi, sepasang pilar Cotswold buttercup,
 *   langkan batu Cotswold, serta pil mini di bagian bawah.
 * - Pojok kanan atas dijaga bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function ButtercupGardenCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#46593F",
        backgroundImage:
          "radial-gradient(ellipse at 50% 42%, rgba(70, 89, 63, 0.34) 0%, rgba(44, 58, 39, 0.64) 100%), url('/images/buttercup-garden-table.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "10px 10px 9px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        userSelect: "none",
      }}
    >
      {/* Top-left subtle Orangery micro-index (keeps top-right clear for DEMO AKTIF badge) */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 4,
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: 5,
          fontWeight: 700,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "#FAF1CF",
          paddingLeft: 2,
          marginBottom: 2,
        }}
      >
        <span
          style={{
            width: 4,
            height: 4,
            transform: "rotate(45deg)",
            background: "#F6DF96",
            display: "inline-block",
          }}
        />
        <span>BUTTERCUP GARDEN</span>
      </div>

      {/* Miniature Living English Orangery Stage */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "92%",
          flex: "1 1 auto",
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Sage-Green Timber & Honey-Gold Fanlight Arch Crown */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/buttercup-garden/bg-orangery-crown.png"
          alt=""
          aria-hidden="true"
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            position: "relative",
            zIndex: 4,
            marginBottom: -4,
            filter: "drop-shadow(0 4px 8px rgba(42, 56, 37, 0.56))",
          }}
        />

        {/* Luminous Frosted Butter-Ivory Herbarium Window with Meadow Dawn & Cotswold Pillars */}
        <div
          style={{
            position: "relative",
            width: "87.2%",
            flex: "1 1 auto",
            minHeight: 0,
            background:
              "radial-gradient(ellipse at 50% 24%, #FFFEF8 0%, #FBF8EF 58%, #F6EBCA 100%)",
            borderLeft: "5px solid #5F7557",
            borderRight: "5px solid #5F7557",
            boxShadow:
              "inset 0 8px 12px -6px rgba(42, 56, 37, 0.34), inset 0 0 18px rgba(69, 88, 62, 0.16)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: 8,
            textAlign: "center",
          }}
        >
          {/* Subtle sunlit Orangery Meadow behind frosted glass */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/buttercup-garden/bg-meadow-dawn.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.24,
              pointerEvents: "none",
            }}
          />

          <span
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.22em",
              color: "#766B54",
            }}
          >
            THE WEDDING OF
          </span>
          <div
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 14.5,
              fontWeight: 700,
              lineHeight: 1.08,
              whiteSpace: "nowrap",
              color: "#45583E",
              marginTop: 2,
            }}
          >
            Ananda{" "}
            <span style={{ color: "#C49B38", fontStyle: "italic", fontWeight: 500 }}>&amp;</span>{" "}
            Amira
          </div>
          <span
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5,
              letterSpacing: "0.16em",
              color: "#766B54",
              marginTop: 1,
            }}
          >
            12 DES 2026
          </span>

          {/* Twin Cotswold Limestone Buttercup Pillars */}
          <div
            style={{
              position: "absolute",
              left: 3,
              right: 3,
              bottom: -2,
              height: "48%",
              zIndex: 3,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              pointerEvents: "none",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/buttercup-garden/bg-flower-pillar-left.png"
              alt=""
              style={{
                height: "94%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(69, 88, 62, 0.28))",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/buttercup-garden/bg-flower-pillar-right.png"
              alt=""
              style={{
                height: "94%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(69, 88, 62, 0.28))",
              }}
            />
          </div>
        </div>

        {/* Cotswold Limestone & Buttercup Ledge Base */}
        <div
          style={{
            width: "92%",
            height: 20,
            overflow: "hidden",
            borderRadius: "0 0 4px 4px",
            boxShadow: "0 6px 14px rgba(42, 56, 37, 0.54)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/buttercup-garden/bg-cotswold-ledge.jpg"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
      </div>

      {/* Miniature Warm Ivory Pill */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginTop: 5,
          padding: "3px 10px",
          borderRadius: 999,
          background: "linear-gradient(180deg, #FFFDF8 0%, #FAF1CF 100%)",
          border: "1px solid rgba(196, 155, 56, 0.65)",
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: 5.2,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "#45583E",
          textTransform: "uppercase",
        }}
      >
        SUNLIT ORANGERY · BUTTERCUP
      </div>
    </div>
  );
}
