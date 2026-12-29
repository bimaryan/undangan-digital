import React from "react";

export default function VerdantMinimalistCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#152E28",
        backgroundImage:
          "radial-gradient(ellipse at 50% 42%, rgba(21, 46, 40, 0.34) 0%, rgba(12, 26, 22, 0.64) 100%), url('/images/verdant-minimalist-table.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "10px 10px 9px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Top-left subtle Conservatory micro-index (keeps top-right clear for DEMO AKTIF badge) */}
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
          color: "#EAD7AA",
          paddingLeft: 2,
          marginBottom: 2,
        }}
      >
        <span
          style={{
            width: 4,
            height: 4,
            transform: "rotate(45deg)",
            background: "#B89B67",
            display: "inline-block",
          }}
        />
        <span>VERDANT MINIMALIST</span>
      </div>

      {/* Miniature Living Emerald Glasshouse Conservatory Stage */}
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
        {/* Emerald-Steel & Champagne Brass Radial Arch Crown */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/verdant-minimalist/vm-arch-crown.png"
          alt=""
          aria-hidden="true"
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            position: "relative",
            zIndex: 4,
            marginBottom: -2,
            filter: "drop-shadow(0 4px 8px rgba(10, 24, 20, 0.72))",
          }}
        />

        {/* Frosted Alabaster Glass Window with Glasshouse Dawn & Travertine Planters */}
        <div
          style={{
            position: "relative",
            width: "94%",
            flex: "1 1 auto",
            minHeight: 0,
            background:
              "radial-gradient(ellipse at 50% 24%, #FFFEF9 0%, #FAF7F0 58%, #E4EEE8 100%)",
            borderLeft: "5px solid #1C3B33",
            borderRight: "5px solid #1C3B33",
            boxShadow: "inset 0 0 18px rgba(21, 46, 40, 0.22)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: 8,
            textAlign: "center",
          }}
        >
          {/* Subtle sunlit Glasshouse Dawn behind frost */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/verdant-minimalist/vm-glasshouse-dawn.jpg"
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
              color: "#567067",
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
              color: "#1E3E36",
              marginTop: 2,
            }}
          >
            Raka <span style={{ color: "#B89B67", fontStyle: "italic", fontWeight: 500 }}>&amp;</span> Nadia
          </div>
          <span
            style={{
              position: "relative",
              zIndex: 2,
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 5,
              letterSpacing: "0.16em",
              color: "#567067",
              marginTop: 1,
            }}
          >
            12 DES 2026
          </span>

          {/* Twin Fluted Travertine Planters */}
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
              src="/images/verdant-minimalist/vm-planter-left.png"
              alt=""
              style={{
                height: "94%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(21, 46, 40, 0.3))",
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/verdant-minimalist/vm-planter-right.png"
              alt=""
              style={{
                height: "94%",
                width: "auto",
                objectFit: "contain",
                filter: "drop-shadow(0 2px 5px rgba(21, 46, 40, 0.3))",
              }}
            />
          </div>
        </div>

        {/* Travertine Stone Ledge Base */}
        <div
          style={{
            width: "100%",
            height: 20,
            overflow: "hidden",
            borderRadius: "0 0 3px 3px",
            boxShadow: "0 6px 14px rgba(10, 24, 20, 0.7)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/verdant-minimalist/vm-travertine-ledge.jpg"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
      </div>

      {/* Miniature Alabaster Pill */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginTop: 5,
          padding: "3px 10px",
          borderRadius: 999,
          background: "linear-gradient(180deg, #FFFDF9 0%, #E7F0EB 100%)",
          border: "1px solid rgba(184, 155, 103, 0.65)",
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: 5.2,
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "#1E3E36",
          textTransform: "uppercase",
        }}
      >
        EMERALD CONSERVATORY · SAGE
      </div>
    </div>
  );
}
