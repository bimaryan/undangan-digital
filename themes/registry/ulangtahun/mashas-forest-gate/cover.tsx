import React from "react";

export default function MashasForestGateCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#E8DCC8",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 12px 12px",
      }}
    >
      {/* Preserved Woodland Flat-Lay Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/mashas-forest-gate-bg-portrait.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.92) saturate(1.04)",
        }}
      />

      {/* Warm Soft Sunlight Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,250,236,0.14) 0%, rgba(56,32,14,0.46) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Miniature Enchanted Woodland Cottage Living Stage (Top-Right kept clear for badges) */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "90%",
          maxWidth: 236,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          filter: "drop-shadow(0 12px 22px rgba(42,22,8,0.36))",
        }}
      >
        {/* Top Carved Honey-Oak Arch Crown (100% width, auto height — flush joinery) */}
        <div style={{ width: "100%", lineHeight: 0, position: "relative", zIndex: 4, marginBottom: -1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mashas-forest-gate/mfg-forest-arch.png"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>

        {/* Flush Stage Body aligned 95.2% directly under wooden arch sill */}
        <div
          style={{
            position: "relative",
            width: "95.2%",
            height: 158,
            overflow: "hidden",
            background: "#2B4528",
            zIndex: 2,
            boxShadow: "inset 0 4px 12px rgba(34,18,6,0.35)",
          }}
        >
          {/* Sunlit Woodland Cottage World */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mashas-forest-gate/mfg-cottage-world.jpg"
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

          {/* Subtle Top Scrim for Plaque Readability */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(42,24,10,0.42) 0%, rgba(42,24,10,0.12) 48%, rgba(42,24,10,0.28) 100%)",
            }}
          />

          {/* Mini Storybook Title Plaque (1-Line Theme Name) */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              margin: "8px auto 0",
              width: "86%",
              padding: "5px 6px",
              borderRadius: 10,
              background: "rgba(255,252,244,0.92)",
              border: "1px solid rgba(246,200,68,0.75)",
              textAlign: "center",
              boxShadow: "0 4px 10px rgba(42,22,8,0.22)",
            }}
          >
            <div
              style={{
                fontSize: 6.5,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: "#C92A76",
                textTransform: "uppercase",
              }}
            >
              WOODLAND PARTY
            </div>
            <div
              style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: 11.5,
                fontWeight: 800,
                color: "#4A2E1B",
                whiteSpace: "nowrap",
                lineHeight: 1.2,
                marginTop: 1,
              }}
            >
              Masha&apos;s Forest Gate
            </div>
          </div>

          {/* Twin Miniature Woodland Balloon Stumps (Tucked cleanly behind outer edges) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mashas-forest-gate/mfg-woodland-prop-left.png"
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
            src="/images/mashas-forest-gate/mfg-woodland-prop-right.png"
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

          {/* Preserved Masha & The Bear Welcoming IN FRONT at the Wooden Gate */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mashas-forest-gate/mfg-characters.png"
            alt="Masha dan Beruang"
            style={{
              position: "absolute",
              left: "50%",
              bottom: -1,
              transform: "translateX(-50%)",
              width: "64%",
              height: "auto",
              zIndex: 5,
              filter: "drop-shadow(0 3px 6px rgba(34,18,6,0.4))",
            }}
          />
        </div>

        {/* Mossy Wooden Porch Ledge Base */}
        <div
          style={{
            width: "98.4%",
            height: 20,
            overflow: "hidden",
            borderRadius: "2px 2px 10px 10px",
            borderTop: "1.5px solid #B8814D",
            position: "relative",
            zIndex: 4,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mashas-forest-gate/mfg-moss-stage-ledge.jpg"
            alt=""
            aria-hidden="true"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 46%",
              display: "block",
            }}
          />
        </div>
      </div>
    </div>
  );
}
