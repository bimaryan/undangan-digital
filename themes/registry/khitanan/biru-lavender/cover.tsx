import React from "react";

export default function BiruLavenderCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#DCE5F5",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        padding: "14px 10px 8px",
      }}
    >
      {/* Preserved Watercolor Botanical Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/biru-lavender-bg.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(1.02) saturate(1.04)",
        }}
      />

      {/* Soft Periwinkle Morning Vignette (top-right stays clear for DEMO AKTIF!) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.18) 0%, rgba(43,47,94,0.24) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Miniature Living Blessing Portal Stage */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "92%",
          maxWidth: 222,
          height: 238,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        {/* Sunlit Conservatory World clipped behind the Pointed Arch */}
        <div
          style={{
            position: "absolute",
            top: 12,
            bottom: 4,
            left: "12%",
            right: "12%",
            borderRadius: "110px 110px 8px 8px",
            overflow: "hidden",
            zIndex: 1,
            boxShadow: "0 10px 24px rgba(35,42,92,0.28)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/biru-lavender/bl-conservatory-world.jpg"
            alt=""
            aria-hidden="true"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 44%",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(235,240,252,0.18) 54%, rgba(35,42,92,0.34) 100%)",
            }}
          />
        </div>

        {/* Pointed Ivory Limestone & Dusty-Blue Iron Portal Arch */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/biru-lavender/bl-portal-arch.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "center bottom",
            zIndex: 3,
            filter: "drop-shadow(0 8px 14px rgba(35,42,92,0.24))",
          }}
        />

        {/* Hanging Silver-Crystal Conservatory Lantern at Arch Apex */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/biru-lavender/bl-hanging-lantern.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 22,
            left: "50%",
            transform: "translateX(-50%)",
            width: 34,
            height: "auto",
            zIndex: 5,
            filter: "drop-shadow(0 4px 8px rgba(35,42,92,0.3))",
          }}
        />

        {/* Foreground Side Floral Urns */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/biru-lavender/bl-urn-left.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            left: -8,
            bottom: -2,
            width: 52,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 4px 8px rgba(35,42,92,0.24))",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/biru-lavender/bl-urn-right.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: -8,
            bottom: -2,
            width: 46,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 4px 8px rgba(35,42,92,0.24))",
          }}
        />

        {/* Center Floating Pearl-Vellum Typography Card (1-Line Theme Name) */}
        <div
          style={{
            position: "relative",
            zIndex: 7,
            width: "70%",
            marginBottom: 9,
            padding: "9px 6px 9px",
            borderRadius: "64px 64px 10px 10px",
            background: "rgba(252,250,255,0.92)",
            border: "1px solid rgba(122,140,194,0.65)",
            boxShadow: "0 8px 18px rgba(35,42,92,0.22)",
            textAlign: "center",
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "1.5px 6px",
              borderRadius: 999,
              background: "rgba(184,22,79,0.09)",
              fontSize: 5,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#B8164F",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            WALIMATUL KHITAN
          </span>

          <div
            style={{
              marginTop: 4,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 13,
              fontWeight: 700,
              color: "#232A5C",
              whiteSpace: "nowrap",
              lineHeight: 1.15,
            }}
          >
            Biru Lavender
          </div>

          <div
            style={{
              marginTop: 2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 9.2,
              fontWeight: 600,
              color: "#6B75A8",
              whiteSpace: "nowrap",
            }}
          >
            Morning Conservatory
          </div>

          <div
            style={{
              width: 30,
              height: 1,
              margin: "5px auto 4px",
              background: "linear-gradient(90deg, transparent, #8C7BB8, transparent)",
            }}
          />

          <div
            style={{
              fontSize: 5.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#4C568C",
            }}
          >
            18 · 11 · 2026
          </div>
        </div>
      </div>
    </div>
  );
}
