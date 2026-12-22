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
        backgroundColor: "#3D4F3B",
        backgroundImage:
          "radial-gradient(circle at 50% 38%, rgba(255, 238, 186, 0.24) 0%, rgba(30, 44, 31, 0.42) 100%), url('/images/olive-grove-twilight-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "10px 10px 9px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        color: "#283B2C",
      }}
    >
      {/* Subtle Gilded Brass Corner Filigree Frame (Top-right stays calm for DEMO AKTIF) */}
      <svg
        viewBox="0 0 240 300"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 1,
        }}
      >
        <rect
          x="5.5"
          y="5.5"
          width="229"
          height="289"
          rx="7"
          fill="none"
          stroke="rgba(232, 202, 134, 0.56)"
          strokeWidth="1.1"
        />
        <rect
          x="9"
          y="9"
          width="222"
          height="282"
          rx="4.5"
          fill="none"
          stroke="rgba(250, 245, 232, 0.28)"
          strokeWidth="0.7"
          strokeDasharray="3.5 3"
        />
      </svg>

      {/* Top-Left Warm Sanctuary Tag (Keeps top-right clear for DEMO AKTIF badge) */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 4,
          paddingLeft: 4,
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
          fontSize: 4.9,
          fontWeight: 700,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "#F8E8BE",
          textShadow: "0 1px 4px rgba(18, 28, 18, 0.55)",
        }}
      >
        <span style={{ color: "#E9C77B" }}>☪</span>
        <span>OLIVE SANCTUARY</span>
      </div>

      {/* Center Layered Warm-Ivory Beveled Pointed Mihrab Arch + Glowing Fanoos Courtyard */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          flex: "1 1 0",
          minHeight: 0,
          width: "100%",
          margin: "4px 0 -10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Outer Warm Cream-Ivory & Brushed-Gold Pointed Mihrab Bezel */}
        <div
          style={{
            position: "relative",
            width: "88%",
            height: "100%",
            borderRadius: "120px 120px 10px 10px",
            padding: 4,
            background: "linear-gradient(155deg, #FBF6EA 0%, #DFC07A 52%, #FAF3E3 100%)",
            boxShadow:
              "0 12px 24px rgba(16, 26, 16, 0.44), 0 0 22px rgba(242, 206, 128, 0.24)",
          }}
        >
          {/* Inner Warm Sage Hairline Rim */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: "116px 116px 7px 7px",
              overflow: "hidden",
              border: "1.5px solid #5B6F4F",
              background: "#354733",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/olive-grove-editorial-cover.jpg"
              alt="Lentera Fanoos & Taman Zaitun Olive Grove & Lantern"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 38%",
                transform: "scale(1.06)",
                display: "block",
              }}
            />

            {/* Soft Warm Candlelight Screen Glow Centered on the Hanging Brass Lantern */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "50%",
                top: "42%",
                width: 82,
                height: 82,
                transform: "translate(-50%, -50%)",
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(255, 244, 194, 0.56) 0%, rgba(224, 174, 78, 0.18) 52%, rgba(224, 174, 78, 0) 78%)",
                mixBlendMode: "screen",
                pointerEvents: "none",
              }}
            />
          </div>

          {/* Sculpted Botanical Fruiting Olive Branch Accent Hugging Top-Left Arch Shoulder */}
          <svg
            viewBox="0 0 76 58"
            aria-hidden="true"
            style={{
              position: "absolute",
              left: -10,
              top: 6,
              width: 48,
              height: "auto",
              zIndex: 5,
              pointerEvents: "none",
              filter: "drop-shadow(0 2px 4px rgba(18, 28, 18, 0.36))",
            }}
          >
            <path
              d="M4 50 C 20 34, 38 20, 68 8"
              fill="none"
              stroke="#536847"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <ellipse cx="22" cy="34" rx="9" ry="3.8" transform="rotate(-38 22 34)" fill="#8FA379" stroke="#425539" strokeWidth="0.8" />
            <ellipse cx="36" cy="24" rx="9" ry="3.8" transform="rotate(22 36 24)" fill="#748962" stroke="#425539" strokeWidth="0.8" />
            <ellipse cx="50" cy="14" rx="8" ry="3.4" transform="rotate(-30 50 14)" fill="#9EB288" stroke="#425539" strokeWidth="0.8" />
            <circle cx="30" cy="36" r="4.2" fill="#A6B77E" stroke="#3E5035" strokeWidth="0.9" />
            <circle cx="44" cy="24" r="3.6" fill="#9BB074" stroke="#3E5035" strokeWidth="0.9" />
          </svg>
        </div>
      </div>

      {/* Warm Sunlit Cream-Parchment & Brushed-Brass Lower Sanctuary Pedestal Card */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          flexShrink: 0,
          margin: "0 2px",
          padding: "11px 9px 7px",
          borderRadius: 10,
          background: "linear-gradient(180deg, #FDFBF4 0%, #F4ECDC 64%, #EAE0CA 100%)",
          border: "1.3px solid #C69E4B",
          boxShadow:
            "0 8px 20px rgba(16, 26, 16, 0.42), inset 0 0 0 2.5px rgba(255, 253, 248, 0.86)",
          textAlign: "center",
        }}
      >
        {/* Gleaming 3D Antique-Brass Fanoos Wax Seal Pinned on Top-Left Corner of Pedestal */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 8,
            top: -14,
            width: 28,
            height: 28,
            objectFit: "contain",
            zIndex: 6,
            filter: "drop-shadow(0 3px 6px rgba(22, 32, 20, 0.42))",
          }}
        />

        {/* Delicate 8-Point Brass Star Crown Centered on Top Rim */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: -8,
            transform: "translateX(-50%)",
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: "#FDFBF4",
            border: "1px solid #C69E4B",
            display: "grid",
            placeItems: "center",
            fontSize: 8.5,
            color: "#9A7431",
            lineHeight: 1,
          }}
        >
          ✦
        </div>

        {/* Crisp Arabic Blessing Calligraphy in Deep Forest Olive */}
        <div
          lang="ar"
          dir="rtl"
          style={{
            fontFamily: '"Amiri", "Scheherazade New", Georgia, serif',
            fontSize: 11.5,
            fontWeight: 700,
            lineHeight: 1.15,
            color: "#314634",
          }}
        >
          بَارَكَ اللَّهُ فِيكُمْ
        </div>

        <div
          style={{
            marginTop: 1.5,
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 10.4,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: "0.05em",
            color: "#8A6220",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          IBRAHIM ZAYN AL-GHIFARI
        </div>

        <div
          style={{
            marginTop: 2.5,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            padding: "1.5px 7px",
            borderRadius: 999,
            background: "rgba(110, 127, 94, 0.14)",
            border: "0.7px solid rgba(110, 127, 94, 0.36)",
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 4.8,
            fontWeight: 700,
            letterSpacing: "0.13em",
            textTransform: "uppercase",
            color: "#3B5038",
            whiteSpace: "nowrap",
          }}
        >
          <span>19 SEP 2026</span>
          <span style={{ color: "#B38A42" }}>✦</span>
          <span>WALIMATUL KHITAN</span>
        </div>
      </div>
    </div>
  );
}
