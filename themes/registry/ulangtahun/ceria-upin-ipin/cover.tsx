import React from "react";

export default function CeriaUpinIpinCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#ECE2D0",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 12px 12px",
      }}
    >
      {/* Preserved Woven Rattan & Tropical Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ceria-upin-ipin-bg-portrait.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.95) saturate(1.06)",
        }}
      />

      {/* Warm Tropical Sunlight Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,250,232,0.14) 0%, rgba(74,52,35,0.42) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Miniature Living Kampung Durian Tropical Stage (Top-Right clear for catalog badges) */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "90%",
          maxWidth: 236,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          filter: "drop-shadow(0 12px 22px rgba(58,38,16,0.34))",
        }}
      >
        {/* Top Carved Bamboo Arch Crown (100% width, auto height — exact flush joinery) */}
        <div style={{ width: "100%", lineHeight: 0, position: "relative", zIndex: 4, marginBottom: -1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ceria-upin-ipin/cui-tropical-arch.png"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        {/* Flush Stage Body aligned 95.6% directly under 95.75% bamboo sill */}
        <div
          style={{
            position: "relative",
            width: "95.6%",
            height: 158,
            overflow: "hidden",
            background: "#2F6C3D",
            zIndex: 2,
            boxShadow: "inset 0 4px 12px rgba(42,26,8,0.32)",
          }}
        >
          {/* Sunlit Kampung Wooden Stilt House World */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ceria-upin-ipin/cui-kampung-world.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 44%",
            }}
          />

          {/* Subtle Sky Scrim */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(30,56,72,0.34) 0%, rgba(30,56,72,0.08) 50%, rgba(42,28,12,0.24) 100%)",
            }}
          />

          {/* Mini Sunny Title Plaque (1-Line Theme Name) */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              margin: "8px auto 0",
              width: "86%",
              padding: "5px 6px",
              borderRadius: 11,
              background: "rgba(255,253,245,0.94)",
              border: "1.5px solid rgba(247,201,39,0.88)",
              textAlign: "center",
              boxShadow: "0 4px 10px rgba(42,28,10,0.2)",
            }}
          >
            <div
              style={{
                fontSize: 6.5,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: "#2E8B57",
                textTransform: "uppercase",
              }}
            >
              KAMPUNG FIESTA
            </div>
            <div
              style={{
                fontFamily: '"Fredoka", "Nunito", sans-serif',
                fontSize: 11.5,
                fontWeight: 800,
                color: "#4A3423",
                whiteSpace: "nowrap",
                lineHeight: 1.2,
                marginTop: 1,
              }}
            >
              Ceria Upin &amp; Ipin
            </div>
          </div>

          {/* Twin Miniature Rattan Balloon Stools (Tucked cleanly behind outer edges) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ceria-upin-ipin/cui-party-prop-left.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "-5%",
              bottom: -2,
              height: "68%",
              width: "auto",
              zIndex: 3,
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ceria-upin-ipin/cui-party-prop-right.png"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              right: "-5%",
              bottom: -2,
              height: "68%",
              width: "auto",
              zIndex: 3,
            }}
          />

          {/* Preserved Upin & Ipin 3D Waving Joyfully IN FRONT (Unobstructed!) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ceria-upin-ipin-hero.png"
            alt="Upin dan Ipin"
            style={{
              position: "absolute",
              left: "50%",
              bottom: -2,
              transform: "translateX(-50%)",
              width: "62%",
              height: "auto",
              zIndex: 5,
              filter: "drop-shadow(0 3px 6px rgba(34,20,6,0.4))",
            }}
          />
        </div>

        {/* Woven Rattan & Hibiscus Veranda Ledge Base */}
        <div
          style={{
            width: "98.4%",
            height: 20,
            overflow: "hidden",
            borderRadius: "2px 2px 10px 10px",
            borderTop: "1.5px solid #D49F52",
            position: "relative",
            zIndex: 4,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ceria-upin-ipin/cui-bamboo-ledge.jpg"
            alt=""
            aria-hidden="true"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 48%",
              display: "block",
            }}
          />
        </div>
      </div>
    </div>
  );
}
