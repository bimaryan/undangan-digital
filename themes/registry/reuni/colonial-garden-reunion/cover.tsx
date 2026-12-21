import React from "react";

/**
 * Katalog Card Sampul — Colonial Garden Reunion
 * Format: Heritage Villa Botanical Almanac & Vintage Tegel-Tile Gazette
 *
 * - Bingkai luar bermotif ubin tegel klasik (terakota hangat, zaitun botani, krem gading,
 *   dan kuningan antik) — siluet fisik yang sepenuhnya berbeda dari 6 tema sebelumnya.
 * - Jendela lengkung kolonial (Keyed Veranda Arch) menampilkan foto HD beranda vila kolonial
 *   bermandikan cahaya pagi, pilar putih, jendela krepyak zaitun, lantai tegel, & bougenville.
 * - Plakat bawah Parchment Ivory dengan segel lilin kunci kuningan antik & tipografi serif zaitun.
 * - Pojok kanan atas dijaga tetap bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function ColonialGardenReunionCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(155deg, #A34E36 0%, #863D28 52%, #5A3828 100%)",
        padding: "8px",
        boxSizing: "border-box",
        fontFamily: 'Georgia, "Times New Roman", serif',
        userSelect: "none",
      }}
    >
      {/* Subtle vintage colonial tegel geometric tile pattern on outer terracotta border */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(247, 238, 222, 0.14) 0 1px, transparent 1px 12px), repeating-linear-gradient(-45deg, rgba(232, 198, 132, 0.16) 0 1px, transparent 1px 12px)",
          pointerEvents: "none",
        }}
      />

      {/* Inner Parchment Ivory Almanac Sheet */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: "6px",
          background: "linear-gradient(180deg, #FBF6EC 0%, #F4ECDD 100%)",
          border: "1px solid rgba(182, 141, 74, 0.62)",
          boxShadow:
            "0 10px 26px rgba(42, 20, 12, 0.34), inset 0 0 0 3px rgba(63, 85, 59, 0.12)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          padding: "7px 7px 8px",
          boxSizing: "border-box",
        }}
      >
        {/* Top-Left Heritage Tag (Top-right intentionally kept clear for DEMO AKTIF pill) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            padding: "1px 4px 5px",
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
              borderRadius: "999px",
              background: "rgba(63, 85, 59, 0.1)",
              border: "1px solid rgba(63, 85, 59, 0.28)",
              fontSize: "0.48rem",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#3F553B",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
              fontWeight: 700,
            }}
          >
            <span
              style={{
                width: "4px",
                height: "4px",
                borderRadius: "50%",
                background: "#B0573C",
                display: "inline-block",
              }}
            />
            HERITAGE COURTYARD
          </span>
        </div>

        {/* Arched Colonial Villa Veranda Editorial Photograph */}
        <div
          style={{
            position: "relative",
            flex: "1 1 auto",
            minHeight: 0,
            borderRadius: "999px 999px 8px 8px",
            overflow: "hidden",
            border: "1.5px solid rgba(182, 141, 74, 0.72)",
            boxShadow:
              "0 6px 16px rgba(58, 34, 22, 0.18), inset 0 0 0 2px rgba(251, 246, 236, 0.45)",
            background: "#D8C8B4",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/colonial-garden-editorial-cover.jpg"
            alt="Beranda Villa Kolonial, Lantai Tegel & Bunga Bougenville"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "52% 48%",
              display: "block",
            }}
          />

          {/* Warm sunlit bottom vignette for crisp seal contrast */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(44, 28, 18, 0.04) 0%, rgba(44, 28, 18, 0.02) 60%, rgba(54, 30, 18, 0.34) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Delicate antique-brass inner arch filigree line */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "4px",
              borderRadius: "999px 999px 5px 5px",
              border: "1px solid rgba(244, 224, 182, 0.56)",
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Antique Brass Key Wax Seal Straddling the Arch Base */}
        <div
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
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
              background: "radial-gradient(circle, #FBF6EC 58%, rgba(251, 246, 236, 0) 76%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              filter: "drop-shadow(0 3px 6px rgba(58, 30, 16, 0.34))",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/colonial-garden-wax-seal.png"
              alt="Segel Lilin Kunci Antik Kuningan"
              style={{
                width: "32px",
                height: "32px",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>
        </div>

        {/* Parchment Ivory Almanac Gazette Footer */}
        <div
          style={{
            textAlign: "center",
            padding: "1px 4px 2px",
            position: "relative",
            zIndex: 2,
          }}
        >
          <div
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              letterSpacing: "0.06em",
              color: "#334730",
              lineHeight: 1.15,
              textTransform: "uppercase",
            }}
          >
            Colonial Garden
          </div>
          <div
            style={{
              marginTop: "2px",
              fontSize: "0.49rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#A44E36",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
              fontWeight: 700,
            }}
          >
            VILLA REUNION · TEGEL ALMANAC
          </div>
          <div
            style={{
              marginTop: "5px",
              paddingTop: "4px",
              borderTop: "1px solid rgba(182, 141, 74, 0.34)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              fontSize: "0.44rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#6C5B4B",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
              fontWeight: 600,
            }}
          >
            <span>TERRACOTTA CLAY</span>
            <span style={{ color: "#B68D4A" }}>✦</span>
            <span>BOTANICAL OLIVE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
