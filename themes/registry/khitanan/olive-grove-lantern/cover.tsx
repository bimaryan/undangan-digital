import React from "react";

export default function OliveGroveLanternCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#1C2A1F",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        padding: "12px 10px 8px",
      }}
    >
      {/* Preserved Olive Twilight Sanctuary Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/olive-grove-bg-portrait.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.84) saturate(1.06)",
        }}
      />

      {/* Deep Olive-Gold Vignette (Top-right stays clear for DEMO AKTIF!) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(236,208,140,0.14) 0%, rgba(16,26,18,0.68) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Miniature Scalloped Mihrab & Glowing Fanoos Portal Stage */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "94%",
          maxWidth: 224,
          height: 240,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        {/* Twilight Olive Courtyard clipped behind Scalloped Mihrab */}
        <div
          style={{
            position: "absolute",
            top: "12%",
            bottom: 4,
            left: "14%",
            right: "14%",
            borderRadius: "96px 96px 6px 6px",
            overflow: "hidden",
            zIndex: 1,
            boxShadow: "0 10px 24px rgba(10,18,12,0.62)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/olive-grove-lantern/ogl-courtyard-world.jpg"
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
                "linear-gradient(180deg, rgba(22,34,24,0.16) 0%, rgba(22,34,24,0.28) 54%, rgba(16,26,18,0.72) 100%)",
            }}
          />
        </div>

        {/* Sculpted Limestone Scalloped Mihrab Portal Arch */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-lantern/ogl-mihrab-portal.png"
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
            filter: "drop-shadow(0 8px 16px rgba(10,18,12,0.58))",
          }}
        />

        {/* Hanging Pierced-Brass Fanoos at Arch Apex */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-lantern/ogl-hanging-fanoos.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "18%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 32,
            height: "auto",
            zIndex: 4,
            filter: "drop-shadow(0 4px 8px rgba(10,18,12,0.62))",
          }}
        />

        {/* Foreground Side Props: Olive Tree (Left) & Glowing Floor Fanoos Pair (Right) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-lantern/ogl-olive-tree-left.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            left: -8,
            bottom: -2,
            width: 50,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 4px 10px rgba(10,18,12,0.6))",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-lantern/ogl-lanterns-right.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: -8,
            bottom: -2,
            width: 50,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 4px 10px rgba(10,18,12,0.6))",
          }}
        />

        {/* Deep Olive & Brass Sanctuary Typography Card (1-Line Theme Name) */}
        <div
          style={{
            position: "relative",
            zIndex: 7,
            width: "76%",
            marginBottom: 8,
            padding: "8px 5px 8px",
            borderRadius: "60px 60px 10px 10px",
            background: "rgba(29, 43, 32, 0.92)",
            border: "1px solid rgba(236, 208, 140, 0.68)",
            boxShadow: "0 10px 20px rgba(10,18,12,0.58)",
            textAlign: "center",
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "1.5px 6px",
              borderRadius: 999,
              background: "rgba(236, 208, 140, 0.14)",
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.6,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#ECD08C",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            WALIMATUL KHITAN
          </span>

          <div
            style={{
              marginTop: 4,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 8.6,
              fontWeight: 700,
              letterSpacing: "0.02em",
              color: "#FFFBF2",
              whiteSpace: "nowrap",
              lineHeight: 1.2,
            }}
          >
            Olive Grove &amp; Lantern
          </div>

          <div
            style={{
              marginTop: 2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 9,
              fontWeight: 600,
              color: "#ECD08C",
              whiteSpace: "nowrap",
            }}
          >
            Sanctuary Twilight
          </div>

          <div
            style={{
              width: 30,
              height: 1,
              margin: "5px auto 4px",
              background: "linear-gradient(90deg, transparent, #C49A4B, transparent)",
            }}
          />

          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "rgba(246,241,230,0.82)",
            }}
          >
            19 · 09 · 2026
          </div>
        </div>
      </div>
    </div>
  );
}
