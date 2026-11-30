import React from "react";

export default function BiruLavenderCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "linear-gradient(165deg, #EDF2FA 0%, #E2EBF8 55%, #D8E4F5 100%)",
        color: "#2B2F5E",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "30px 16px 14px",
        textAlign: "center",
      }}
    >
      {/* Top-right watercolor floral */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-tr.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -12,
          right: -14,
          width: 110,
          height: 110,
          objectFit: "contain",
          opacity: 0.72,
          pointerEvents: "none",
        }}
      />
      {/* Bottom-left watercolor floral */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-bl.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: -14,
          left: -16,
          width: 116,
          height: 116,
          objectFit: "contain",
          opacity: 0.75,
          pointerEvents: "none",
        }}
      />
      {/* Floating delicate petals */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/petal-blue.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 56,
          left: 16,
          width: 18,
          height: 18,
          opacity: 0.65,
          transform: "rotate(-20deg)",
          pointerEvents: "none",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/petal-lilac.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: 58,
          right: 18,
          width: 16,
          height: 16,
          opacity: 0.65,
          transform: "rotate(24deg)",
          pointerEvents: "none",
        }}
      />

      {/* Header */}
      <div style={{ position: "relative", zIndex: 1 }}>
        <div
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.26em",
            textTransform: "uppercase",
            color: "#2B2F5E",
          }}
        >
          UNDANGAN
        </div>
        <div
          style={{
            marginTop: 2,
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 10.5,
            fontStyle: "italic",
            color: "#4A5078",
          }}
        >
          Rabu, 18 November 2026
        </div>
      </div>

      {/* Arch Photo Placeholder Composition matching Biru Lavender layout */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: 148,
          height: 152,
          margin: "2px auto",
        }}
      >
        {/* Slate offset backplate */}
        <div
          style={{
            position: "absolute",
            left: 12,
            top: 8,
            width: 100,
            height: 128,
            borderRadius: "999px 999px 10px 10px",
            background: "#93A8BA",
            opacity: 0.52,
          }}
        />
        {/* Clean arch photo frame */}
        <div
          style={{
            position: "absolute",
            left: 22,
            top: 2,
            width: 100,
            height: 128,
            borderRadius: "999px 999px 10px 10px",
            overflow: "hidden",
            border: "2.5px solid #FFFFFF",
            boxShadow: "0 8px 18px rgba(43, 47, 94, 0.14)",
            background: "linear-gradient(160deg, #F5F8FD 0%, #D9E4F4 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
            color: "#5D6C8F",
          }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ opacity: 0.72 }}
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="10" r="1.8" />
            <path d="M21 16l-5-5-9 9" />
          </svg>
          <span
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 10,
              fontStyle: "italic",
              opacity: 0.8,
            }}
          >
            Foto Utama
          </span>
        </div>
        {/* Small floral accent hugging arch bottom-left */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/flora-bl.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 4,
            bottom: 8,
            width: 56,
            height: 56,
            objectFit: "contain",
            pointerEvents: "none",
          }}
        />
        {/* Staggered calligraphy sample name */}
        <div
          style={{
            position: "absolute",
            right: -4,
            bottom: 0,
            textAlign: "left",
            fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
            fontSize: 22,
            lineHeight: 0.92,
            textShadow: "0 1px 6px rgba(232, 238, 248, 0.95)",
          }}
        >
          <span style={{ display: "block", color: "#1B1F4A" }}>Rafa</span>
          <span style={{ display: "block", marginLeft: 10, color: "#232A8C" }}>Pratama</span>
        </div>
      </div>

      {/* Footer mini guest pill */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 5,
        }}
      >
        <span
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 10,
            color: "#4A5078",
          }}
        >
          Kepada Yth. Tamu Undangan
        </span>
        <span
          style={{
            display: "inline-block",
            padding: "4px 14px",
            borderRadius: 999,
            background: "#2B2F5E",
            color: "#FFFFFF",
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.06em",
          }}
        >
          Buka Undangan
        </span>
      </div>
    </div>
  );
}
