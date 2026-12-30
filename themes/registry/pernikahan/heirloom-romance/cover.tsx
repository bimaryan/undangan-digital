import React from "react";

/**
 * Katalog Card Sampul — Heirloom Romance (8-Asset Candlelit Burgundy Opera Edition)
 * - Miniatur panggung Proscenium Beludru Burgundy & Manor Eropa bercahaya lilin.
 * - Mahkota lengkungan kayu walnut & valance beludru burgundy (`hr-velvet-arch.png`)
 *   duduk presisi di atas badan panggung `94.8%` berbingkai tirai beludru terbuka,
 *   plakat perkamen krem antik dengan nama mempelai 1 baris rapi, sepasang pilar vas mawar
 *   kuningan antik, dan langkan batu & renda gading di dasar.
 * - Pojok kanan atas dijaga bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function HeirloomRomanceCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#360509",
        backgroundImage:
          "radial-gradient(ellipse at 50% 42%, rgba(110, 17, 25, 0.42) 0%, rgba(34, 3, 6, 0.84) 100%), url('/images/heirloom-curtain-hd.jpg')",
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
      {/* Top-left subtle Heirloom micro-index (keeps top-right clear for DEMO AKTIF badge) */}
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
          color: "#F5E2B8",
          paddingLeft: 2,
          marginBottom: 2,
        }}
      >
        <span
          style={{
            width: 4,
            height: 4,
            transform: "rotate(45deg)",
            background: "#D6B57E",
            display: "inline-block",
          }}
        />
        <span>HEIRLOOM ROMANCE</span>
      </div>

      {/* Miniature Living Burgundy Opera & Heirloom Manor Stage */}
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
        {/* Carved Walnut & Crushed Burgundy Velvet Proscenium Arch Crown */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heirloom-romance/hr-velvet-arch.png"
          alt=""
          aria-hidden="true"
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            position: "relative",
            zIndex: 4,
            marginBottom: -4,
            filter: "drop-shadow(0 4px 8px rgba(14, 1, 3, 0.72))",
          }}
        />

        {/* Framed Candlelit Manor Window (94.8% flush under walnut cornice) */}
        <div
          style={{
            position: "relative",
            width: "94.8%",
            flex: "1 1 auto",
            minHeight: 0,
            background: "#2B060A",
            borderLeft: "4px solid #3C1E12",
            borderRight: "4px solid #3C1E12",
            boxShadow: "inset 0 8px 14px -6px rgba(14, 1, 3, 0.7)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: 10,
            textAlign: "center",
          }}
        >
          {/* Candlelit Manor Gallery Background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/heirloom-romance/hr-manor-ballroom.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 44%",
              opacity: 0.76,
              pointerEvents: "none",
            }}
          />

          {/* Parted Crushed Burgundy Velvet Side Curtains */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/heirloom-curtain-left.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: "15%",
              height: "100%",
              objectFit: "cover",
              borderRight: "1px solid rgba(214, 181, 126, 0.65)",
              pointerEvents: "none",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/heirloom-curtain-right.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              right: 0,
              width: "15%",
              height: "100%",
              objectFit: "cover",
              borderLeft: "1px solid rgba(214, 181, 126, 0.65)",
              pointerEvents: "none",
            }}
          />

          {/* Antique Cream Parchment Center Plaque (Single-Line Couple Name) */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              width: "82%",
              padding: "5px 6px 6px",
              borderRadius: 8,
              background:
                "radial-gradient(ellipse at 50% 28%, rgba(255, 252, 246, 0.94), rgba(245, 235, 219, 0.92))",
              border: "1px solid rgba(197, 159, 97, 0.8)",
              boxShadow: "0 4px 12px rgba(14, 1, 3, 0.45)",
            }}
          >
            <div
              style={{
                fontFamily: '"Cinzel", Georgia, serif',
                fontSize: 4.5,
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: "#8C652C",
              }}
            >
              THE WEDDING OF
            </div>
            <div
              style={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontSize: 13.8,
                fontWeight: 700,
                lineHeight: 1.1,
                whiteSpace: "nowrap",
                color: "#4B090F",
                marginTop: 1,
              }}
            >
              Ananda{" "}
              <span style={{ color: "#B58E52", fontStyle: "italic", fontWeight: 500 }}>&amp;</span>{" "}
              Amira
            </div>
            <div
              style={{
                fontFamily: '"Cinzel", Georgia, serif',
                fontSize: 4.6,
                letterSpacing: "0.15em",
                color: "#78484D",
                marginTop: 1,
              }}
            >
              12 DES 2026
            </div>
          </div>

          {/* Twin Travertine & Brass-Urn Rose Pedestals */}
          <div
            style={{
              position: "absolute",
              left: 3,
              right: 3,
              bottom: -2,
              height: "46%",
              zIndex: 3,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              pointerEvents: "none",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/heirloom-romance/hr-rose-pillar-left.png"
              alt=""
              style={{
                height: "94%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(14, 1, 3, 0.48))",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/heirloom-romance/hr-rose-pillar-right.png"
              alt=""
              style={{
                height: "94%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(14, 1, 3, 0.48))",
              }}
            />
          </div>
        </div>

        {/* Carved Walnut & Antique Lace Mantle Ledge Base */}
        <div
          style={{
            width: "98%",
            height: 20,
            overflow: "hidden",
            borderRadius: "0 0 4px 4px",
            borderTop: "1px solid rgba(214, 181, 126, 0.72)",
            boxShadow: "0 6px 14px rgba(14, 1, 3, 0.64)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/heirloom-romance/hr-mantle-ledge.jpg"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
      </div>

      {/* Miniature Velvet Burgundy & Antique Gold Pill */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginTop: 5,
          padding: "3px 10px",
          borderRadius: 999,
          background: "linear-gradient(180deg, #7C1520 0%, #4B090F 100%)",
          border: "1px solid rgba(232, 207, 160, 0.72)",
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: 5.1,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "#FBF6EE",
          textTransform: "uppercase",
        }}
      >
        CANDLELIT MANOR · VELVET
      </div>
    </div>
  );
}
