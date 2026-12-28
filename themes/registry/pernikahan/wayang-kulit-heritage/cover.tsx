import React from "react";

export default function WayangKulitHeritageCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#231012",
        backgroundImage:
          "radial-gradient(ellipse at 50% 42%, rgba(35, 16, 18, 0.44) 0%, rgba(20, 8, 10, 0.62) 100%), url('/images/wayang-kulit/table-bg-wide.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "10px 10px 9px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Top-left heritage index (keeps top-right clear for DEMO AKTIF badge) */}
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
          color: "#F3DC9B",
          paddingLeft: 2,
          marginBottom: 2,
        }}
      >
        <span
          style={{
            width: 4,
            height: 4,
            transform: "rotate(45deg)",
            background: "#D4A857",
            display: "inline-block",
          }}
        />
        <span>WAYANG KULIT</span>
      </div>

      {/* Miniature Living Wayang Kulit Theater Proscenium */}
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
        {/* Carved Teak Gebyok & Brass Garuda Crown */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/wayang-kulit/gebyok-garuda.png"
          alt=""
          aria-hidden="true"
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            position: "relative",
            zIndex: 4,
            marginBottom: -2,
            filter: "drop-shadow(0 4px 8px rgba(8, 2, 3, 0.72))",
          }}
        />

        {/* Backlit Gading Kelir & Soft Pendopo Dawn Glow */}
        <div
          style={{
            position: "relative",
            width: "94%",
            flex: "1 1 auto",
            minHeight: 0,
            background: "radial-gradient(ellipse at 50% 26%, #FFFEF8 0%, #F6EFE1 58%, #E7D7BC 100%)",
            borderLeft: "5px solid #5B291B",
            borderRight: "5px solid #5B291B",
            boxShadow: "inset 0 0 18px rgba(90, 24, 31, 0.22)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: 8,
            textAlign: "center",
          }}
        >
          {/* Subtle golden dawn Pendopo ghost behind backlit kelir */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wayang-kulit/pendopo-dawn.jpg"
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.2,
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
              color: "#7C563E",
            }}
          >
            THE WEDDING OF
          </span>
          <div
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 16,
              fontWeight: 700,
              lineHeight: 1.05,
              color: "#5A181F",
              marginTop: 2,
            }}
          >
            Rama <span style={{ color: "#B88934", fontStyle: "italic", fontWeight: 500 }}>&amp;</span> Shinta
          </div>
          <span
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5,
              letterSpacing: "0.18em",
              color: "#6B4A3E",
              marginTop: 1,
            }}
          >
            12 · 12 · 2026
          </span>

          {/* Museum-Craft Wayang Kulit Trio Silhouette + Prada Accent */}
          <div
            style={{
              position: "absolute",
              left: 4,
              right: 4,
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
              src="/images/wayang-kulit/wayang-rama.png"
              alt=""
              style={{
                height: "92%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(35, 16, 18, 0.45))",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-gunungan.png"
              alt=""
              style={{
                height: "78%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(35, 16, 18, 0.4))",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/wayang-kulit/wayang-shinta.png"
              alt=""
              style={{
                height: "92%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(35, 16, 18, 0.45))",
              }}
            />
          </div>
        </div>

        {/* Stacked Realistic Debog Pisang Bar */}
        <div
          style={{
            width: "100%",
            height: 22,
            overflow: "hidden",
            borderRadius: "0 0 3px 3px",
            boxShadow: "0 6px 14px rgba(8, 2, 3, 0.7)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wayang-kulit/debog-stage.jpg"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
      </div>

      {/* Miniature Gading Guest Pill */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginTop: 5,
          padding: "3px 10px",
          borderRadius: 999,
          background: "linear-gradient(180deg, #FDF9F1 0%, #EFE4CE 100%)",
          border: "1px solid rgba(212, 168, 87, 0.65)",
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: 5.2,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "#5A181F",
          textTransform: "uppercase",
        }}
      >
        MAROON SOGAN · GADING
      </div>
    </div>
  );
}
