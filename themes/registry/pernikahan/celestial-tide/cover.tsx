import React from "react";

/**
 * Katalog Card Sampul — Celestial Tide (Pernikahan)
 * Format: Midnight Ocean Star-Chart & Moonlit Seaside Pavilion Atlas
 *
 * - Bingkai deep midnight-navy berlapis garis astrolabe emas & titik bintang/mutiara.
 * - Jendela lengkung observatorium samudra menampilkan foto HD paviliun pernikahan tepi laut
 *   bermandikan bulan sabit emas, bintang malam, bunga delphinium biru-ivory, dan lentera lilin.
 * - Segel lilin emas antik bermotif kipas laut membelah pangkal lengkungan menuju tipografi
 *   kaligrafi mempelai & plakat ringkas Akad / Resepsi.
 * - Pojok kanan atas dijaga bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function CelestialTideCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(165deg, #0D1B30 0%, #142844 52%, #091425 100%)",
        padding: "8px",
        boxSizing: "border-box",
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        userSelect: "none",
      }}
    >
      {/* Subtle Celestial Meridian & Starlight Dot Texture */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 18% 14%, rgba(243, 217, 151, 0.22) 0 1px, transparent 1.6px), radial-gradient(circle at 82% 24%, rgba(250, 249, 245, 0.25) 0 1px, transparent 1.6px), radial-gradient(circle at 26% 86%, rgba(216, 178, 98, 0.2) 0 1px, transparent 1.6px)",
          pointerEvents: "none",
        }}
      />

      {/* Gilded Celestial Star-Chart Inner Frame */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: "8px",
          border: "1.2px solid rgba(216, 178, 98, 0.7)",
          background: "linear-gradient(180deg, rgba(16, 33, 57, 0.94) 0%, rgba(10, 21, 38, 0.98) 100%)",
          boxShadow:
            "inset 0 0 0 3px rgba(10, 22, 39, 0.88), inset 0 0 0 4px rgba(243, 217, 151, 0.22), 0 10px 24px rgba(3, 8, 18, 0.55)",
          display: "flex",
          flexDirection: "column",
          padding: "7px 8px 8px",
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        {/* Top-Left Celestial Crest Pill (Top-Right intentionally kept clear for DEMO AKTIF) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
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
              borderRadius: "999px",
              background: "rgba(216, 178, 98, 0.14)",
              border: "1px solid rgba(216, 178, 98, 0.44)",
              fontSize: "0.45rem",
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#F3D997",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
            }}
          >
            <span style={{ color: "#FAF9F5" }}>☽</span>
            CELESTIAL TIDE
          </span>
        </div>

        {/* Arched Moonlit Seaside Wedding Pavilion Window */}
        <div
          style={{
            position: "relative",
            flex: "1 1 auto",
            minHeight: 0,
            borderRadius: "999px 999px 10px 10px",
            overflow: "hidden",
            border: "1.5px solid rgba(216, 178, 98, 0.8)",
            boxShadow:
              "0 8px 20px rgba(3, 9, 20, 0.55), inset 0 0 0 2px rgba(243, 217, 151, 0.28)",
            background: "#0E1F36",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/celestial-tide-editorial-cover.jpg"
            alt="Paviliun Pernikahan Tepi Laut Malam Berbintang Celestial Tide"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 44%",
              display: "block",
            }}
          />

          {/* Soft bottom gradient for clean gold wax seal separation */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(9, 20, 38, 0.04) 0%, rgba(9, 20, 38, 0.02) 64%, rgba(9, 19, 34, 0.44) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Delicate gilded inner arch filigree */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "4px",
              borderRadius: "999px 999px 6px 6px",
              border: "1px solid rgba(243, 217, 151, 0.48)",
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Antique Gold Sea-Fan Wax Seal flanked by Luminous Pearl Accents */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            marginTop: "-17px",
            marginBottom: "2px",
            zIndex: 4,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: "5px",
              height: "5px",
              borderRadius: "50%",
              background: "radial-gradient(circle at 30% 30%, #FFFFFF, #D7D2C6)",
              boxShadow: "0 0 6px rgba(250, 249, 245, 0.65)",
            }}
          />
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              background: "radial-gradient(circle, #10223A 56%, rgba(16, 34, 58, 0) 76%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              filter: "drop-shadow(0 4px 8px rgba(3, 8, 18, 0.68))",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-tide-seal.png"
              alt="Segel Lilin Emas Kipas Laut"
              style={{
                width: "31px",
                height: "31px",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>
          <span
            aria-hidden="true"
            style={{
              width: "5px",
              height: "5px",
              borderRadius: "50%",
              background: "radial-gradient(circle at 30% 30%, #FFFFFF, #D7D2C6)",
              boxShadow: "0 0 6px rgba(250, 249, 245, 0.65)",
            }}
          />
        </div>

        {/* Gilded Midnight-Navy Wedding Title & Maritime Schedule Footer */}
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
              color: "#A8BCD6",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
              fontWeight: 600,
            }}
          >
            THE WEDDING OF
          </div>
          <div
            style={{
              fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
              fontSize: "1.18rem",
              lineHeight: 1.05,
              color: "#F3D997",
              marginTop: "1px",
            }}
          >
            Ananda &amp; Amira
          </div>
          <div
            style={{
              marginTop: "4px",
              paddingTop: "4px",
              borderTop: "1px solid rgba(216, 178, 98, 0.34)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              fontSize: "0.44rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#DCE5F2",
              fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
              fontWeight: 600,
            }}
          >
            <span>MIDNIGHT NAVY</span>
            <span style={{ color: "#D8B262" }}>✦</span>
            <span>MOONLIT TIDE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
