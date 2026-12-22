import React from "react";
import { BiruLavenderWaxSealSvg } from "./BiruLavenderOrnamentsSvg";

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
        color: "#1B1F4A",
      }}
    >
      {/* Full-Bleed Sunlit Limestone Archway & Glass Conservatory Dome Scene (ZERO card-in-a-card!) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/biru-lavender-editorial-cover.jpg"
        alt="Taman Konservatori Biru Lavender"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "78%",
          objectFit: "cover",
          objectPosition: "center 34%",
          display: "block",
        }}
      />

      {/* Soft Morning Sky Clarity Gradient (keeps top-right completely clear for DEMO AKTIF) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(27,31,74,0.14) 0%, rgba(255,255,255,0) 24%, rgba(236,240,252,0.18) 54%, rgba(247,244,252,0.92) 74%, #F7F5FC 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Top-Left Vertical Lilac Silk Bookmark Ribbon Suspending the Wax Seal */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 16,
          width: 24,
          height: "62%",
          zIndex: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          pointerEvents: "none",
        }}
      >
        {/* Sheer pleated lavender silk ribbon */}
        <div
          style={{
            width: 14,
            flex: 1,
            background:
              "linear-gradient(90deg, rgba(139,126,200,0.88) 0%, rgba(196,184,234,0.92) 45%, rgba(114,104,178,0.88) 100%)",
            borderLeft: "0.7px solid rgba(255,255,255,0.65)",
            borderRight: "0.7px solid rgba(255,255,255,0.45)",
            boxShadow: "0 4px 10px rgba(27, 31, 74, 0.28)",
          }}
        />
        {/* Suspended 3D Periwinkle-Lavender Wax Seal Medallion */}
        <div
          style={{
            width: 34,
            height: 34,
            marginTop: -12,
            filter: "drop-shadow(0 5px 10px rgba(27, 31, 74, 0.36))",
          }}
        >
          <BiruLavenderWaxSealSvg />
        </div>
      </div>

      {/* Drifting Botanical Petals Across the Morning Sky */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/petal-blue.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 44,
          left: 46,
          width: 16,
          height: 16,
          opacity: 0.85,
          transform: "rotate(-18deg)",
          zIndex: 2,
          pointerEvents: "none",
          filter: "drop-shadow(0 2px 4px rgba(27,31,74,0.18))",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/petal-lilac.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 92,
          right: 22,
          width: 15,
          height: 15,
          opacity: 0.86,
          transform: "rotate(26deg)",
          zIndex: 2,
          pointerEvents: "none",
          filter: "drop-shadow(0 2px 4px rgba(27,31,74,0.18))",
        }}
      />

      {/* Sweeping Asymmetric Botanical Wave Apron (Distinct Khitanan Storybook Silhouette) */}
      <svg
        viewBox="0 0 300 130"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          width: "100%",
          height: "43%",
          zIndex: 2,
          display: "block",
          filter: "drop-shadow(0 -6px 14px rgba(27, 31, 74, 0.16))",
        }}
      >
        <defs>
          <linearGradient id="bl-apron-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDFCFE" />
            <stop offset="55%" stopColor="#F4F1FA" />
            <stop offset="100%" stopColor="#E6ECF8" />
          </linearGradient>
        </defs>
        {/* Asymmetric gentle dome-wave rising softly toward the right */}
        <path
          d="M0 32 C 62 56, 134 8, 224 18 C 258 22, 282 28, 300 22 L300 130 L0 130 Z"
          fill="url(#bl-apron-fill)"
        />
        {/* Delicate periwinkle-silver outer trim along wave crest */}
        <path
          d="M0 32 C 62 56, 134 8, 224 18 C 258 22, 282 28, 300 22"
          fill="none"
          stroke="#7A8CC2"
          strokeWidth="1.6"
        />
        {/* Stitched rose-lavender inner accent line */}
        <path
          d="M0 37 C 62 61, 134 13, 224 23 C 258 27, 282 33, 300 27"
          fill="none"
          stroke="#B8164F"
          strokeWidth="0.9"
          strokeDasharray="3.5 3.2"
          opacity="0.58"
        />
      </svg>

      {/* Signature Watercolor Dusty-Blue Rose & Lavender Bouquet Tucked at Bottom-Left */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-bl.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          left: -14,
          bottom: -14,
          width: 102,
          height: 102,
          objectFit: "contain",
          zIndex: 4,
          pointerEvents: "none",
          filter: "drop-shadow(0 4px 8px rgba(27, 31, 74, 0.16))",
        }}
      />

      {/* Bottom Right-Balanced Storybook Khitanan Typography Block */}
      <div
        style={{
          position: "absolute",
          left: 56,
          right: 12,
          bottom: 11,
          zIndex: 5,
          textAlign: "right",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "2px 7px",
            borderRadius: 999,
            background: "rgba(184, 22, 79, 0.1)",
            border: "0.7px solid rgba(184, 22, 79, 0.34)",
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 5.5,
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#B8164F",
            whiteSpace: "nowrap",
          }}
        >
          WALIMATUL KHITAN
        </span>

        <div
          style={{
            marginTop: 4,
            fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
            fontSize: 24,
            fontWeight: 400,
            lineHeight: 0.98,
            color: "#1B1F4A",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "100%",
          }}
        >
          Rafa <span style={{ color: "#2D3691" }}>Pratama</span>
        </div>

        <div
          style={{
            marginTop: 3,
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            fontSize: 5.6,
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#4F5A86",
            whiteSpace: "nowrap",
          }}
        >
          <span>18 NOV 2026</span>
          <span style={{ color: "#8C7BB8" }}>✦</span>
          <span>BIRU LAVENDER</span>
        </div>
      </div>
    </div>
  );
}
