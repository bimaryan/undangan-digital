import React from "react";

export default function NusantaraRoyalHeritageCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#0E2E27",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        padding: "12px 10px 8px",
      }}
    >
      {/* Preserved Emerald Songket & Keraton Studio Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/nusantara-royal-bg-portrait.jpg"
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

      {/* Deep Emerald-Gold Vignette (Top-right stays clear for DEMO AKTIF!) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 42%, rgba(235,208,137,0.14) 0%, rgba(8,28,23,0.68) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Miniature Carved Teak Gebyok & Lampu Roobyong Portal Stage */}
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
        {/* Sunlit Royal Pendopo Courtyard clipped neatly behind Gebyok doorway */}
        <div
          style={{
            position: "absolute",
            top: "27%",
            bottom: 4,
            left: "16%",
            right: "16%",
            borderRadius: "10px 10px 6px 6px",
            overflow: "hidden",
            zIndex: 1,
            boxShadow: "0 10px 24px rgba(4,14,11,0.62)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/nusantara-royal-heritage/nrh-pendopo-world.jpg"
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
                "linear-gradient(180deg, rgba(11,38,32,0.18) 0%, rgba(11,38,32,0.28) 54%, rgba(9,28,23,0.68) 100%)",
            }}
          />
        </div>

        {/* Carved Teak Gebyok Portal Frame crowned with Golden Gunungan & Melati */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nusantara-royal-heritage/nrh-gebyok-portal.png"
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
            filter: "drop-shadow(0 8px 16px rgba(4,14,11,0.58))",
          }}
        />

        {/* Swinging Brass Lampu Roobyong beneath Lintel */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nusantara-royal-heritage/nrh-roobyong-lantern.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "31%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 34,
            height: "auto",
            zIndex: 4,
            filter: "drop-shadow(0 4px 8px rgba(4,14,11,0.6))",
          }}
        />

        {/* Foreground Side Props: Emerald Guci (Left) & Brass Bokor + Lantern (Right) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nusantara-royal-heritage/nrh-guci-left.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            left: -8,
            bottom: -2,
            width: 48,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 4px 10px rgba(4,14,11,0.6))",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nusantara-royal-heritage/nrh-bokor-right.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: -8,
            bottom: -1,
            width: 52,
            height: "auto",
            zIndex: 6,
            filter: "drop-shadow(0 4px 10px rgba(4,14,11,0.6))",
          }}
        />

        {/* Floating Emerald-Songket & Gold Prasasti Card (1-Line Theme Name) */}
        <div
          style={{
            position: "relative",
            zIndex: 7,
            width: "76%",
            marginBottom: 8,
            padding: "8px 5px 8px",
            borderRadius: 11,
            background: "rgba(15, 50, 42, 0.92)",
            border: "1px solid rgba(235, 208, 137, 0.68)",
            boxShadow: "0 10px 20px rgba(4,14,11,0.58)",
            textAlign: "center",
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "1.5px 6px",
              borderRadius: 999,
              background: "rgba(235, 208, 137, 0.14)",
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.6,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#EBD089",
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
              fontSize: 8.1,
              fontWeight: 700,
              letterSpacing: "0.01em",
              color: "#FFFCF4",
              whiteSpace: "nowrap",
              lineHeight: 1.2,
            }}
          >
            Nusantara Royal Heritage
          </div>

          <div
            style={{
              marginTop: 2,
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 9,
              fontWeight: 600,
              color: "#EBD089",
              whiteSpace: "nowrap",
            }}
          >
            Pendopo Keraton
          </div>

          <div
            style={{
              width: 30,
              height: 1,
              margin: "5px auto 4px",
              background: "linear-gradient(90deg, transparent, #C69A4B, transparent)",
            }}
          />

          <div
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5.5,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "rgba(250,246,236,0.82)",
            }}
          >
            19 · 09 · 2026
          </div>
        </div>
      </div>
    </div>
  );
}
