import React from "react";

/**
 * Authentic Event Category Catalog Card Silhouette — "Event Stage Ticket & Recessed Diorama Stub"
 * Deeply personalized for Morning Wellness (Women's Morning Yoga, Breathwork & Mindful Living):
 * - Full-bleed Sage Eucalyptus & Muted-Gold Arched Window + Sunrise foil backdrop
 * - Top-Left Sage Eucalyptus & Soft Ivory "● MINDFUL YOGA" tag (top-right 100% clear for DEMO AKTIF)
 * - Upper Recessed Widescreen Sunlit Minimalist Yoga Studio frame in champagne oat & sage bevel
 * - Signature Event Ticket Perforation Seam with left/right semicircular stub notches
 * - Lower Soft Ivory Cotton Ticket Stub plaque with miniature eucalyptus & sunrise emblem,
 *   single-line headline, studio subtitle, Sage Eucalyptus date pill,
 *   and overlapping Muted-Gold Botanical Leaf & Sunrise Wax Seal.
 */
export default function MorningWellnessCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#708878",
        backgroundImage: 'url("/images/morning-wellness-sage-tile.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "10px",
      }}
    >
      {/* Soft Morning Sunlight Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(150deg, rgba(255,252,244,0.16) 0%, rgba(112,136,120,0.04) 48%, rgba(56,74,62,0.3) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Precision Muted-Gold Outer Hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 5,
          borderRadius: 10,
          border: "0.8px solid rgba(251, 243, 228, 0.56)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* Top-Left Mindful Yoga Tag (Top-Right stays 100% clear for DEMO AKTIF) */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "2.5px 8px",
            borderRadius: 999,
            background: "rgba(74, 96, 82, 0.92)",
            border: "0.8px solid rgba(251, 243, 228, 0.88)",
            fontFamily: '"Cinzel", Georgia, serif',
            fontSize: 5.0,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#FCF9F2",
            boxShadow: "0 3px 8px rgba(42, 58, 48, 0.3)",
          }}
        >
          <span
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#F5DFB8",
              boxShadow: "0 0 6px #F5DFB8",
              display: "inline-block",
            }}
          />
          <span>MINDFUL YOGA</span>
        </span>
      </div>

      {/* Upper Recessed Widescreen Sunlit Minimalist Yoga Studio Frame */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: "100%",
          flex: "1 1 auto",
          minHeight: 0,
          margin: "6px 0 0",
          padding: 3.5,
          borderRadius: "8px 8px 3px 3px",
          background:
            "linear-gradient(145deg, #FAF1DF 0%, #D4B584 44%, #829A8A 78%, #546A5B 100%)",
          boxShadow: "0 10px 22px rgba(44, 58, 49, 0.32)",
          display: "flex",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: "5px 5px 1px 1px",
            overflow: "hidden",
            background: "#DDD3C4",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/morning-wellness-editorial-cover.jpg"
            alt="Morning Wellness — Studio Yoga Pagi Minimalis Bermandikan Cahaya Matahari"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 52%",
              display: "block",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(255,252,245,0.05) 0%, transparent 56%, rgba(56,72,61,0.22) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Signature Event Ticket Perforation Seam with Semicircular Stub Notches */}
      <div
        aria-hidden="true"
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          height: 11,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#FCF9F3",
          borderLeft: "1px solid rgba(196, 168, 120, 0.78)",
          borderRight: "1px solid rgba(196, 168, 120, 0.78)",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#6A8272",
            border: "0.8px solid rgba(251, 243, 228, 0.84)",
          }}
        />
        <span
          style={{
            width: "82%",
            borderTop: "1px dashed rgba(122, 148, 130, 0.6)",
          }}
        />
        <span
          style={{
            position: "absolute",
            right: -5,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "#6A8272",
            border: "0.8px solid rgba(251, 243, 228, 0.84)",
          }}
        />
      </div>

      {/* Lower Soft Ivory Ticket Stub Plaque + Muted-Gold Botanical Leaf & Sunrise Wax Seal */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          borderRadius: "0 0 8px 8px",
          background: "linear-gradient(180deg, #FDFBF6 0%, #F4ECE0 100%)",
          border: "1px solid rgba(196, 168, 120, 0.82)",
          borderTop: "none",
          boxShadow: "0 8px 18px rgba(44, 58, 49, 0.28)",
          padding: "7px 9px 8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left",
          gap: 2.5,
        }}
      >
        {/* Embossed Muted-Gold Botanical Leaf & Sunrise Wax Seal on Top-Right Stub Seam */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/morning-wellness-wax-seal.png"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            right: 7,
            top: -19,
            width: 32,
            height: 32,
            objectFit: "contain",
            filter: "drop-shadow(0 4px 7px rgba(54, 68, 58, 0.34))",
          }}
        />

        {/* Mini Eucalyptus & Sunrise Kicker */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            maxWidth: "80%",
          }}
        >
          <svg
            viewBox="0 0 20 14"
            width="13"
            height="9"
            fill="none"
            aria-hidden="true"
            style={{ flexShrink: 0 }}
          >
            <path d="M2 11 H18" stroke="#B8955E" strokeWidth="1.15" />
            <path d="M6 11 A4 4 0 0 1 14 11" fill="#DFC498" stroke="#B8955E" strokeWidth="1" />
            <path d="M10 2 V5 M4.8 5 L6.5 6.8 M15.2 5 L13.5 6.8" stroke="#6E8575" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
          <span
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontSize: 4.8,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "#577060",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            YOGA PAGI · KHUSUS WANITA
          </span>
        </div>

        {/* Crisp Single-Line Theme Headline */}
        <div
          style={{
            fontFamily: '"Cinzel", "Cormorant Garamond", Georgia, serif',
            fontSize: 8.6,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: "#324337",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "82%",
          }}
        >
          MORNING WELLNESS
        </div>

        {/* Studio Subtitle & Sage Eucalyptus Date Pill */}
        <div
          style={{
            width: "100%",
            marginTop: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
          }}
        >
          <span
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontStyle: "italic",
              fontSize: 6.9,
              fontWeight: 600,
              color: "#677268",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Sanctuary Studio · Jakarta
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "2px 6.5px",
              borderRadius: 4,
              background: "linear-gradient(135deg, #6E8575 0%, #4E6455 100%)",
              border: "0.6px solid rgba(251, 243, 228, 0.88)",
              fontSize: 5.2,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: "#FCF9F2",
              whiteSpace: "nowrap",
            }}
          >
            <span>30 JAN 2027</span>
          </span>
        </div>
      </div>
    </div>
  );
}
