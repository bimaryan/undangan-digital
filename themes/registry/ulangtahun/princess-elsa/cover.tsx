import React from "react";

/**
 * Katalog Card Sampul — Princess Elsa (6-Asset Living Crystal Ice Palace Wonderland)
 * - Miniatur panggung Istana Es Kristal: mahkota lengkungan es (`pe-ice-arch.png`)
 *   duduk presisi di atas badan panggung `95.4%`, latar jembatan Istana Es (`pe-ice-palace-world.jpg`),
 *   plakat vellum salju 1 baris rapi, sepasang properti balon & pohon salju kristal,
 *   serta langkan salju & pita organza di dasar.
 * - Pojok kanan atas dijaga bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function PrincessElsaCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#CFE6F5",
        backgroundImage:
          "radial-gradient(ellipse at 50% 40%, rgba(255, 255, 255, 0.25) 0%, rgba(74, 118, 160, 0.44) 100%), url('/images/princess-elsa-bg-portrait.jpg')",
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
      {/* Top-left subtle Wonderland micro-index (keeps top-right clear for DEMO AKTIF badge) */}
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
          color: "#2C3F56",
          paddingLeft: 2,
          marginBottom: 2,
        }}
      >
        <span aria-hidden="true" style={{ color: "#5E8FBB", fontSize: 7 }}>
          ❄
        </span>
        <span>PRINCESS ELSA</span>
      </div>

      {/* Miniature Living Crystal Ice Palace Stage */}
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
        {/* Sculpted Glacier Ice & Silver Snowflake Tiara Arch Crown */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/princess-elsa/pe-ice-arch.png"
          alt=""
          aria-hidden="true"
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            position: "relative",
            zIndex: 4,
            marginBottom: -4,
            filter: "drop-shadow(0 4px 8px rgba(44, 63, 86, 0.34))",
          }}
        />

        {/* Framed Crystal Ice Palace Window (95.4% flush under ice cornice) */}
        <div
          style={{
            position: "relative",
            width: "95.4%",
            flex: "1 1 auto",
            minHeight: 0,
            background: "#EAF4FB",
            borderLeft: "4px solid #8FAFD0",
            borderRight: "4px solid #8FAFD0",
            boxShadow: "inset 0 8px 12px -6px rgba(44, 63, 86, 0.28)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: 9,
            textAlign: "center",
          }}
        >
          {/* Ice Palace Bridge Background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/princess-elsa/pe-ice-palace-world.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 42%",
              opacity: 0.85,
              pointerEvents: "none",
            }}
          />

          {/* Frosted Vellum Center Plaque (Single-Line Name) */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              width: "82%",
              padding: "5px 6px 6px",
              borderRadius: 9,
              background:
                "radial-gradient(ellipse at 50% 28%, rgba(255, 255, 255, 0.94), rgba(232, 244, 252, 0.9))",
              border: "1px solid rgba(143, 175, 208, 0.82)",
              boxShadow: "0 4px 12px rgba(44, 63, 86, 0.2)",
            }}
          >
            <div
              style={{
                fontFamily: '"Cinzel", Georgia, serif',
                fontSize: 4.3,
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: "#5E8FBB",
              }}
            >
              6TH ROYAL BIRTHDAY
            </div>
            <div
              style={{
                fontFamily: '"Cinzel", Georgia, serif',
                fontSize: 13.5,
                fontWeight: 700,
                lineHeight: 1.12,
                letterSpacing: "0.08em",
                whiteSpace: "nowrap",
                color: "#2C3F56",
                marginTop: 1,
              }}
            >
              ELSA
            </div>
            <div
              style={{
                fontFamily: '"Cinzel", Georgia, serif',
                fontSize: 4.5,
                letterSpacing: "0.14em",
                color: "#536B85",
                marginTop: 1,
              }}
            >
              19 DES 2026
            </div>
          </div>

          {/* Twin Festive Balloon & Snow-Pine Ice Pedestals + Princess Elsa Royal Cameo */}
          <div
            style={{
              position: "absolute",
              left: -6,
              right: -6,
              bottom: -2,
              height: "54%",
              zIndex: 3,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              pointerEvents: "none",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/princess-elsa/pe-frost-prop-left.png"
              alt=""
              style={{
                height: "92%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(44, 63, 86, 0.34))",
              }}
            />
            <div
              style={{
                position: "relative",
                zIndex: 5,
                width: 68,
                height: 82,
                marginBottom: 2,
                padding: 2.5,
                borderRadius: "999px 999px 10px 10px",
                background:
                  "linear-gradient(155deg, #FFFFFF 0%, #BFE0F5 45%, #D7D2EE 78%, #8FAFD0 100%)",
                boxShadow:
                  "0 5px 12px rgba(44, 63, 86, 0.34), 0 0 10px rgba(191, 224, 245, 0.65)",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/princess-elsa-hero.jpg"
                alt="Princess Elsa"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "999px 999px 8px 8px",
                  objectFit: "cover",
                  objectPosition: "center 18%",
                  display: "block",
                }}
              />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/princess-elsa/pe-frost-prop-right.png"
              alt=""
              style={{
                height: "92%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(44, 63, 86, 0.34))",
              }}
            />
          </div>
        </div>

        {/* Sculpted Snow & Organza Ledge Base */}
        <div
          style={{
            width: "98.4%",
            height: 20,
            overflow: "hidden",
            borderRadius: "0 0 4px 4px",
            borderTop: "1px solid rgba(255, 255, 255, 0.9)",
            boxShadow: "0 6px 14px rgba(44, 63, 86, 0.3)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/princess-elsa/pe-snow-stage-ledge.jpg"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
      </div>

      {/* Miniature Glacier Ice Pill */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginTop: 5,
          padding: "3px 10px",
          borderRadius: 999,
          background: "linear-gradient(135deg, #6FA3CF 0%, #3C6A99 100%)",
          border: "1px solid rgba(255, 255, 255, 0.85)",
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: 5,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "#FFFFFF",
          textTransform: "uppercase",
        }}
      >
        ICE PALACE · WONDERLAND
      </div>
    </div>
  );
}
