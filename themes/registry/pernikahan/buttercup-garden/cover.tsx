import React from "react";

/**
 * Katalog Card Sampul — Buttercup Garden (Pernikahan)
 * Format: Sunlit English Botanical Conservatory & Butter-Yellow Herbarium Post-Folio
 *
 * - Bingkai luar kuning mentega lembut (butter yellow) dengan garis jahit botani sage.
 * - Lembar Ivory Cotton menampilkan perangko botani vintage mini (pojok kiri atas, menjaga
 *   pojok kanan atas tetap bersih untuk lencana "DEMO AKTIF"), bingkai persegi berlekuk
 *   (notched conservatory frame) berisi foto HD rumah kaca Inggris & taman buttercup pagi,
 *   segel lilin hijau sage, serta tipografi kaligrafi hangat olive-sage.
 */
export default function ButtercupGardenCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(155deg, #F8E5A4 0%, #EFE0A8 52%, #DCE4D3 100%)",
        padding: "8px",
        boxSizing: "border-box",
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        userSelect: "none",
      }}
    >
      {/* Subtle ditsy golden buttercup & sage dots on outer meadow border */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 14% 18%, rgba(130, 150, 122, 0.25) 0 1.4px, transparent 2px), radial-gradient(circle at 86% 78%, rgba(196, 160, 74, 0.28) 0 1.6px, transparent 2.2px)",
          pointerEvents: "none",
        }}
      />

      {/* Inner Ivory Cotton Botanical Herbarium Folio */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: "8px",
          background: "linear-gradient(180deg, #FCF9F1 0%, #F5EFE0 100%)",
          border: "1.2px solid rgba(188, 164, 108, 0.72)",
          boxShadow:
            "0 10px 24px rgba(84, 74, 48, 0.22), inset 0 0 0 3px rgba(130, 150, 122, 0.14)",
          display: "flex",
          flexDirection: "column",
          padding: "7px 8px 8px",
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        {/* Top-Left Vintage Botanical Postage Stamp (Top-Right kept clear for DEMO AKTIF) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: "6px",
            paddingBottom: "5px",
            position: "relative",
            zIndex: 2,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "2px 7px",
              borderRadius: "4px",
              background: "#FFFDF7",
              border: "1px dashed rgba(112, 134, 103, 0.65)",
              fontSize: "0.45rem",
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#5E7456",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
            }}
          >
            <span style={{ color: "#D4AA42" }}>✿</span>
            FLORA CONSERVATORY
          </span>
        </div>

        {/* Crisp Rectangular Conservatory Frame (Distinct from Celestial Tide's Arch!) */}
        <div
          style={{
            position: "relative",
            flex: "1 1 auto",
            minHeight: 0,
            padding: "4px",
            borderRadius: "6px",
            background: "#FFFFFF",
            border: "1.25px solid rgba(130, 150, 122, 0.55)",
            boxShadow: "0 6px 16px rgba(74, 92, 66, 0.14)",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: "3px",
              overflow: "hidden",
              background: "#E7ECE1",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/buttercup-garden-editorial-cover.jpg"
              alt="Rumah Kaca Inggris & Taman Bunga Buttercup Garden"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 48%",
                display: "block",
              }}
            />

            {/* Delicate morning sunlit bottom wash for crisp sage wax seal contrast */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(251, 248, 239, 0.04) 0%, rgba(251, 248, 239, 0) 64%, rgba(74, 88, 62, 0.24) 100%)",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>

        {/* Sage-Green Botanical Leaf Wax Seal Straddling the Frame Base */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: "-17px",
            marginBottom: "2px",
            zIndex: 4,
          }}
        >
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              background: "radial-gradient(circle, #FCF9F1 58%, rgba(252, 249, 241, 0) 76%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              filter: "drop-shadow(0 3px 6px rgba(68, 82, 56, 0.34))",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/buttercup-garden-seal.png"
              alt="Segel Lilin Daun Hijau Sage"
              style={{
                width: "31px",
                height: "31px",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>
        </div>

        {/* Warm Olive & Butter-Gold Herbarium Footer */}
        <div
          style={{
            textAlign: "center",
            padding: "0 3px 1px",
            position: "relative",
            zIndex: 3,
          }}
        >
          <div
            style={{
              fontSize: "0.43rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#6E8265",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
              fontWeight: 700,
            }}
          >
            THE WEDDING OF
          </div>
          <div
            style={{
              fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
              fontSize: "1.18rem",
              lineHeight: 1.05,
              color: "#564C36",
              marginTop: "1px",
            }}
          >
            Ananda <span style={{ color: "#C29B3F" }}>&amp;</span> Amira
          </div>
          <div
            style={{
              marginTop: "4px",
              paddingTop: "4px",
              borderTop: "1px solid rgba(188, 164, 108, 0.38)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              fontSize: "0.44rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#6E654E",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
              fontWeight: 600,
            }}
          >
            <span>BUTTER YELLOW</span>
            <span style={{ color: "#82967A" }}>✿</span>
            <span>SAGE GLASSHOUSE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
