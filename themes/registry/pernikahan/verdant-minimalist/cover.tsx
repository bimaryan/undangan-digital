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
        backgroundColor: "#284036",
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(20, 44, 36, 0.16) 0%, rgba(12, 28, 22, 0.44) 100%), url('/images/verdant-minimalist-table.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Swiss-Botanical Architectural Pavilion Booklet (Asymmetric Spine + Leaf-Cut Aperture) */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "90%",
          height: "93%",
          display: "grid",
          gridTemplateColumns: "15% 85%",
          borderRadius: 4,
          overflow: "hidden",
          boxShadow:
            "0 14px 28px rgba(7, 17, 14, 0.56), 0 0 0 1px rgba(215, 192, 147, 0.28)",
          background: "#FAF7F0",
        }}
      >
        {/* Left Vertical Matte Forest-Emerald Spine Rail (Top-right stays 100% clear for DEMO AKTIF!) */}
        <div
          aria-hidden="true"
          style={{
            position: "relative",
            background: "linear-gradient(180deg, #1E3E36 0%, #152E28 100%)",
            borderRight: "1px solid rgba(184, 155, 103, 0.45)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "9px 2px",
            color: "#D7C093",
          }}
        >
          {/* Minimalist Swiss Registration Crosshair */}
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="5.5" stroke="#D7C093" strokeWidth="1.4" />
            <circle cx="12" cy="12" r="1.5" fill="#D7C093" />
            <path d="M12 2V5.5M12 18.5V22M2 12H5.5M18.5 12H22" stroke="#D7C093" strokeWidth="1.2" />
          </svg>

          {/* Vertical Rotated Pavilion Monograph Index */}
          <span
            style={{
              writingMode: "vertical-rl",
              transform: "rotate(180deg)",
              fontSize: 5.2,
              fontWeight: 600,
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: "rgba(250, 247, 240, 0.78)",
              whiteSpace: "nowrap",
              fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            }}
          >
            BOTANICAL PAVILION
          </span>

          {/* Tiny vertical brass bar */}
          <span
            style={{
              width: 1,
              height: 14,
              background: "linear-gradient(180deg, #D7C093, transparent)",
            }}
          />
        </div>

        {/* Right Alabaster Cotton Architectural Field */}
        <div
          style={{
            position: "relative",
            minHeight: 0,
            background: "linear-gradient(180deg, #FCF9F2 0%, #F5F0E4 100%)",
            padding: "9px 9px 8px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            color: "#1E3E36",
          }}
        >
          {/* Top-left subtle edition micro-label (keeps top-right clear for DEMO AKTIF badge) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: 4,
              fontSize: 5.4,
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#577166",
              fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            }}
          >
            <span
              style={{
                width: 4,
                height: 4,
                borderRadius: "50%",
                background: "#B89B67",
                display: "inline-block",
              }}
            />
            <span>THE WEDDING OF</span>
          </div>

          {/* Sculptural Asymmetric Leaf-Cut Aperture Window (UNIQUE SILHOUETTE: 30px 3px 30px 3px) */}
          <div
            style={{
              position: "relative",
              width: "100%",
              flex: "1 1 0",
              minHeight: 0,
              margin: "5px 0 6px",
              padding: "0 4px 4px 0",
            }}
          >
            {/* Offset Champagne-Gold Architectural Frame Line */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 4,
                left: 4,
                right: 0,
                bottom: 0,
                borderRadius: "28px 3px 28px 3px",
                border: "1px solid rgba(184, 155, 103, 0.72)",
                pointerEvents: "none",
              }}
            />

            {/* Razor-Sharp Architectural Glasshouse Cover Photo */}
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                borderRadius: "28px 3px 28px 3px",
                overflow: "hidden",
                border: "1px solid rgba(30, 62, 54, 0.25)",
                background: "#D8E5DF",
                boxShadow: "0 6px 14px rgba(17, 36, 31, 0.18)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/verdant-minimalist-editorial-cover.jpg"
                alt="Paviliun Kaca Botani Verdant Minimalist"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center 42%",
                  display: "block",
                }}
              />
            </div>
          </div>

          {/* Swiss Minimalist Typography Footer Block (Single-Line Anti-Clip) */}
          <div
            style={{
              flexShrink: 0,
              borderTop: "1px solid rgba(30, 62, 54, 0.16)",
              paddingTop: 5,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontSize: 12.5,
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: "0.03em",
                color: "#1B3831",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              ANANDA <span style={{ color: "#B89B67", fontStyle: "italic", fontWeight: 500 }}>&amp;</span> AMIRA
            </div>

            <div
              style={{
                marginTop: 2.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                fontSize: 5.3,
                fontWeight: 600,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#567067",
                fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
                whiteSpace: "nowrap",
              }}
            >
              <span>12 SEP 2026</span>
              <span style={{ color: "#B89B67" }}>•</span>
              <span>GLASSHOUSE</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
