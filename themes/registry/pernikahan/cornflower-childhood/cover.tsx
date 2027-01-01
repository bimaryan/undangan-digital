import React from "react";

/**
 * Katalog Card Sampul — Cornflower Childhood (3D Gatefold Shadow-Box & Twin Keepsake Edition)
 * - Latar luar biru cornflower-slate dalam (`#2A4668`) bertekstur linen agar panggung gatefold
 *   kertas katun ivory & pita sutra buttercup tampil kontras, mewah, dan langsung mencolok di katalog.
 * - Mahkota pita sutra buttercup + segel lilin angsa kembar (`cc-keepsake-crown.png`) duduk di puncak
 *   membingkai jendela diorama 3D dua pondok & angsa kembar (`cc-diorama-lake.jpg`) dalam warna penuh.
 * - Dua sayap gatefold deckle-edge (`cc-gatefold-left.png` & `cc-gatefold-right.png`) dengan bayangan
 *   lipatan realistis di sisi kiri–kanan.
 * - Dua potret masa kecil mempelai pria & wanita berdampingan dalam bingkai liontin oval kuningan antik,
 *   di atas plakat ivory dengan nama mempelai 1 baris rapi dan strip biru Keepsake Pass.
 * - Pojok kanan atas dijaga bersih untuk lencana katalog "DEMO AKTIF".
 */
export default function CornflowerChildhoodCover({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#294566",
        backgroundImage:
          "radial-gradient(ellipse at 50% 38%, rgba(69, 107, 150, 0.52) 0%, rgba(28, 48, 74, 0.84) 100%), url('/images/cornflower-childhood/cc-keepsake-flatlay.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "9px 9px 8px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        userSelect: "none",
      }}
    >
      {/* Subtle warm buttercup glow behind stage */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 48%, rgba(245, 227, 168, 0.22) 0%, transparent 64%)",
          pointerEvents: "none",
        }}
      />

      {/* Top-left subtle micro-index (keeps top-right clear for DEMO AKTIF badge) */}
      <div
        style={{
          position: "relative",
          zIndex: 6,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 4,
          fontFamily: '"Cinzel", Georgia, serif',
          fontSize: 4.8,
          fontWeight: 700,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "#F8E8B4",
          paddingLeft: 2,
          marginBottom: 1,
        }}
      >
        <span
          style={{
            width: 4,
            height: 4,
            transform: "rotate(45deg)",
            background: "#F5DC8C",
            display: "inline-block",
          }}
        />
        <span>CORNFLOWER CHILDHOOD</span>
      </div>

      {/* Miniature 3D Open Gatefold & Recessed Diorama Stage */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          width: "95%",
          flex: "1 1 auto",
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Floating Buttercup Silk Bow & Twin-Swan Silver-Blue Wax Seal Crown */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cornflower-childhood/cc-keepsake-crown.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "relative",
            zIndex: 8,
            width: "84%",
            maxWidth: 132,
            height: "auto",
            display: "block",
            marginBottom: -14,
            filter: "drop-shadow(0 4px 8px rgba(17, 30, 48, 0.56))",
            pointerEvents: "none",
          }}
        />

        {/* 3-Panel Open Gatefold Folio */}
        <div
          style={{
            position: "relative",
            zIndex: 4,
            width: "100%",
            flex: "1 1 auto",
            minHeight: 0,
            borderRadius: "10px 10px 8px 8px",
            background: "linear-gradient(180deg, #FFFDF8 0%, #F5EFE2 100%)",
            border: "1px solid rgba(230, 201, 115, 0.72)",
            boxShadow:
              "0 12px 26px rgba(14, 26, 42, 0.52), inset 0 0 0 2px rgba(255, 253, 248, 0.9)",
            overflow: "hidden",
            display: "grid",
            gridTemplateColumns: "18% minmax(0, 1fr) 18%",
          }}
        >
          {/* Left Gatefold Wing */}
          <div
            style={{
              position: "relative",
              height: "100%",
              overflow: "hidden",
              background: "#F9F4E8",
              borderRight: "1px solid rgba(166, 138, 84, 0.36)",
              boxShadow: "inset -3px 0 6px rgba(34, 52, 75, 0.14)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/cornflower-childhood/cc-gatefold-left.png"
              alt=""
              aria-hidden="true"
              style={{
                width: "130%",
                height: "104%",
                objectFit: "cover",
                objectPosition: "left center",
                display: "block",
                marginLeft: "-6%",
                marginTop: "-2%",
              }}
            />
          </div>

          {/* Center Recessed 3D Diorama + Twin Childhood Lockets + Ivory Plinth */}
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "13px 5px 5px",
              background: "linear-gradient(180deg, #FFFDF8 0%, #F8F3E7 100%)",
              minWidth: 0,
            }}
          >
            {/* Recessed 3D Shadow-Box Diorama Window (Two Cottages & Twin Swans) */}
            <div
              style={{
                position: "relative",
                width: "100%",
                flex: "1 1 auto",
                minHeight: 54,
                borderRadius: "6px 6px 4px 4px",
                overflow: "hidden",
                border: "1px solid rgba(166, 138, 84, 0.55)",
                boxShadow:
                  "inset 0 4px 10px rgba(20, 35, 56, 0.38), 0 2px 6px rgba(34, 52, 75, 0.12)",
                background: "#DCE8F5",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cornflower-childhood/cc-diorama-lake.jpg"
                alt=""
                aria-hidden="true"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center 52%",
                  display: "block",
                }}
              />
              {/* Subtle inner recessed vignette */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  boxShadow: "inset 0 0 12px rgba(26, 44, 68, 0.32)",
                  background:
                    "linear-gradient(180deg, rgba(26, 44, 68, 0.12) 0%, transparent 45%, rgba(26, 44, 68, 0.22) 100%)",
                  pointerEvents: "none",
                }}
              />
            </div>

            {/* Twin Side-by-Side Childhood Portraits overlapping lower diorama border */}
            <div
              style={{
                position: "relative",
                zIndex: 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                marginTop: -22,
                marginBottom: 2,
              }}
            >
              {/* Groom Childhood Oval Locket */}
              <div
                style={{
                  width: 34,
                  height: 41,
                  padding: 2,
                  borderRadius: "20px 20px 7px 7px",
                  background: "linear-gradient(180deg, #FFFDF8 0%, #F5E6BC 100%)",
                  border: "1.2px solid #B5924C",
                  boxShadow: "0 4px 10px rgba(20, 34, 52, 0.38)",
                  transform: "rotate(-4deg)",
                  overflow: "hidden",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/cornflower-childhood/cc-childhood-groom.jpg"
                  alt=""
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 20%",
                    borderRadius: "17px 17px 5px 5px",
                    display: "block",
                  }}
                />
              </div>

              {/* Tiny Silver-Blue & Gold Keepsake Pin */}
              <span
                aria-hidden="true"
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: "radial-gradient(circle at 35% 30%, #BBD2E8, #6388B2)",
                  border: "1.2px solid #F6E2A3",
                  boxShadow: "0 2px 5px rgba(20, 34, 52, 0.42)",
                  margin: "0 -6px",
                  zIndex: 7,
                  flexShrink: 0,
                }}
              />

              {/* Bride Childhood Oval Locket */}
              <div
                style={{
                  width: 34,
                  height: 41,
                  padding: 2,
                  borderRadius: "20px 20px 7px 7px",
                  background: "linear-gradient(180deg, #FFFDF8 0%, #F5E6BC 100%)",
                  border: "1.2px solid #B5924C",
                  boxShadow: "0 4px 10px rgba(20, 34, 52, 0.38)",
                  transform: "rotate(4deg)",
                  overflow: "hidden",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/cornflower-childhood/cc-childhood-bride.jpg"
                  alt=""
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 20%",
                    borderRadius: "17px 17px 5px 5px",
                    display: "block",
                  }}
                />
              </div>
            </div>

            {/* Clean Editorial Couple Plinth — Strictly 1 Line */}
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 1,
              }}
            >
              <span
                style={{
                  fontFamily: '"Cinzel", Georgia, serif',
                  fontSize: 4.1,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: "#5E7EA3",
                }}
              >
                THE WEDDING OF
              </span>
              <div
                style={{
                  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: "#1F334B",
                  lineHeight: 1.05,
                  whiteSpace: "nowrap",
                }}
              >
                Raka{" "}
                <span style={{ color: "#B89348", fontStyle: "italic", fontWeight: 500 }}>
                  &amp;
                </span>{" "}
                Nadia
              </div>
              <span
                style={{
                  fontFamily: '"Cinzel", Georgia, serif',
                  fontSize: 4.4,
                  fontWeight: 600,
                  letterSpacing: "0.14em",
                  color: "#8C703B",
                }}
              >
                12 DES 2026
              </span>
            </div>
          </div>

          {/* Right Gatefold Wing */}
          <div
            style={{
              position: "relative",
              height: "100%",
              overflow: "hidden",
              background: "#F9F4E8",
              borderLeft: "1px solid rgba(166, 138, 84, 0.36)",
              boxShadow: "inset 3px 0 6px rgba(34, 52, 75, 0.14)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/cornflower-childhood/cc-gatefold-right.png"
              alt=""
              aria-hidden="true"
              style={{
                width: "130%",
                height: "104%",
                objectFit: "cover",
                objectPosition: "right center",
                display: "block",
                marginLeft: "-24%",
                marginTop: "-2%",
              }}
            />
          </div>
        </div>

        {/* Bottom Cornflower Leather-Stitched Keepsake Pass Plinth Bar */}
        <div
          style={{
            position: "relative",
            zIndex: 6,
            marginTop: -6,
            padding: "2.5px 11px",
            borderRadius: 999,
            background: "linear-gradient(135deg, #6E94BF 0%, #486C96 100%)",
            border: "1px solid rgba(245, 227, 168, 0.78)",
            boxShadow: "0 4px 10px rgba(14, 26, 42, 0.42)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 4.5,
            fontWeight: 700,
            letterSpacing: "0.16em",
            color: "#FFFDF6",
            whiteSpace: "nowrap",
          }}
        >
          KEEPSAKE PASS · GATEFOLD 3D
        </div>
      </div>
    </div>
  );
}
