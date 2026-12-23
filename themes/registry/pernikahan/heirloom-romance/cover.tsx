import React from "react";

export default function HeirloomRomanceCover({ className }: { className?: string }) {
  return (
    <div
      className={`hr-cat-stage${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#240306",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 12px 14px",
        textAlign: "center",
      }}
    >
      {/* Scoped keyframes so the velvet drapes, light beam & candlelight motes live-animate on the catalog grid */}
      <style>{`
        @keyframes hrCatSwayL {
          0%, 100% { transform: translateX(0px) skewX(0deg) scaleX(1); }
          45% { transform: translateX(-3px) skewX(1.3deg) scaleX(0.99); }
          75% { transform: translateX(1px) skewX(-0.7deg) scaleX(1.01); }
        }
        @keyframes hrCatSwayR {
          0%, 100% { transform: translateX(0px) skewX(0deg) scaleX(1); }
          50% { transform: translateX(3px) skewX(-1.3deg) scaleX(0.99); }
          78% { transform: translateX(-1px) skewX(0.7deg) scaleX(1.01); }
        }
        @keyframes hrCatSheen {
          0%, 100% { opacity: 0.45; transform: translateX(-12%); }
          50% { opacity: 0.85; transform: translateX(12%); }
        }
        @keyframes hrCatMote {
          0% { opacity: 0; transform: translateY(10px) scale(0.6); }
          35% { opacity: 0.9; }
          100% { opacity: 0; transform: translateY(-28px) scale(1.1); }
        }
        @keyframes hrCatLocket {
          0%, 100% { transform: translateY(0px) rotate(-0.8deg); }
          50% { transform: translateY(-2.5px) rotate(0.8deg); }
        }
        .hr-cat-curtain-l { animation: hrCatSwayL 5.4s ease-in-out infinite; transform-origin: top left; }
        .hr-cat-curtain-r { animation: hrCatSwayR 5.8s ease-in-out -1.1s infinite; transform-origin: top right; }
        .hr-cat-sheen { animation: hrCatSheen 6.2s ease-in-out infinite; }
        .hr-cat-locket { animation: hrCatLocket 4.8s ease-in-out infinite; transform-origin: top center; }
        .hr-cat-mote { animation: hrCatMote 4.2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .hr-cat-curtain-l, .hr-cat-curtain-r, .hr-cat-sheen, .hr-cat-locket, .hr-cat-mote {
            animation: none !important;
          }
        }
      `}</style>

      {/* Warm Candlelit Golden Aperture Glowing Behind the Slightly Parted Center Seam */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          background:
            "radial-gradient(ellipse 36% 76% at 50% 42%, #FFF3DA 0%, #E7BF7A 26%, #7A141E 62%, #240306 100%)",
        }}
      />

      {/* Left Live-Swaying Real Crushed Burgundy Velvet Curtain with Braided Gold Hem */}
      <div
        aria-hidden="true"
        className="hr-cat-curtain-l"
        style={{
          position: "absolute",
          top: 7,
          bottom: -4,
          left: -4,
          width: "50.5%",
          zIndex: 1,
          overflow: "hidden",
          boxShadow: "6px 0 18px rgba(10, 0, 2, 0.72)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heirloom-curtain-left.jpg"
          alt=""
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "right center",
            display: "block",
          }}
        />
      </div>

      {/* Right Live-Swaying Real Crushed Burgundy Velvet Curtain with Braided Gold Hem */}
      <div
        aria-hidden="true"
        className="hr-cat-curtain-r"
        style={{
          position: "absolute",
          top: 7,
          bottom: -4,
          right: -4,
          width: "50.5%",
          zIndex: 1,
          overflow: "hidden",
          boxShadow: "-6px 0 18px rgba(10, 0, 2, 0.72)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heirloom-curtain-right.jpg"
          alt=""
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "left center",
            display: "block",
          }}
        />
      </div>

      {/* Deep Velvet Fold Shadow Ripple (multiply only — zero milky wash) */}
      <div
        aria-hidden="true"
        className="hr-cat-sheen"
        style={{
          position: "absolute",
          inset: "-10%",
          zIndex: 2,
          pointerEvents: "none",
          background:
            "linear-gradient(104deg, rgba(255, 255, 255, 1) 20%, rgba(185, 140, 145, 0.76) 46%, rgba(255, 255, 255, 1) 62%, rgba(175, 130, 136, 0.72) 82%, rgba(255, 255, 255, 1) 96%)",
          mixBlendMode: "multiply",
        }}
      />

      {/* Crisp Dark Proscenium Edge Vignette (Keeps Velvet Deep & Sharp) */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 84% 78% at 50% 46%, transparent 40%, rgba(12, 1, 3, 0.68) 100%)",
        }}
      />

      {/* Brushed Antique-Brass Curtain Rod & Metallic Rings at Very Top */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 15,
          zIndex: 4,
          background: "linear-gradient(180deg, rgba(16, 1, 3, 0.92) 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 4,
            left: 0,
            right: 0,
            height: 4,
            background:
              "linear-gradient(180deg, #F6E3B4 0%, #CCA459 46%, #7C5821 84%, #3D2608 100%)",
            boxShadow: "0 3px 8px rgba(8, 0, 2, 0.82)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 2,
            left: "5%",
            right: "5%",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={`cr-${i}`}
              style={{
                width: 6,
                height: 8,
                borderRadius: 999,
                border: "1.3px solid #DFBD75",
                boxShadow: "0 1px 3px rgba(8, 0, 2, 0.75)",
              }}
            />
          ))}
        </div>
      </div>

      {/* Floating Golden Candlelight Dust Motes */}
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}>
        {[
          { left: "24%", top: "64%", size: 3.5, delay: "0s" },
          { left: "74%", top: "58%", size: 3, delay: "1.1s" },
          { left: "38%", top: "36%", size: 2.5, delay: "2.1s" },
          { left: "64%", top: "32%", size: 3, delay: "0.7s" },
          { left: "50%", top: "74%", size: 2.5, delay: "1.7s" },
        ].map((m, idx) => (
          <span
            key={`mote-${idx}`}
            className="hr-cat-mote"
            style={{
              position: "absolute",
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              borderRadius: "50%",
              background: "#F9E7BA",
              boxShadow: "0 0 6px 1.5px rgba(244, 212, 146, 0.78)",
              animationDelay: m.delay,
            }}
          />
        ))}
      </div>

      {/* Top-Left Subtle Theatre Playbill Edition Tag (Top-Right stays 100% clear for DEMO AKTIF!) */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          paddingTop: 2,
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "2px 7px",
            borderRadius: 999,
            background: "rgba(24, 2, 5, 0.62)",
            border: "1px solid rgba(235, 206, 150, 0.45)",
            color: "#F3DCB0",
            fontSize: 5.2,
            fontWeight: 700,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
          }}
        >
          <span style={{ width: 3.5, height: 3.5, borderRadius: "50%", background: "#E5C170" }} />
          VELVET EDITION
        </span>
      </div>

      {/* Centerpiece: Suspended 3D Heirloom Twin-Heart Gold & Ruby Locket Medallion */}
      <div
        className="hr-cat-locket"
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginTop: -6,
        }}
      >
        <svg
          viewBox="0 0 180 112"
          style={{
            width: "84%",
            maxWidth: 164,
            height: "auto",
            display: "block",
            filter: "drop-shadow(0 10px 16px rgba(10, 0, 2, 0.78))",
          }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="hr-playbill-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF0C6" />
              <stop offset="45%" stopColor="#D6AE5E" />
              <stop offset="100%" stopColor="#8E6421" />
            </linearGradient>
            <radialGradient id="hr-playbill-ruby" cx="34%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#C12B39" />
              <stop offset="52%" stopColor="#7C121C" />
              <stop offset="100%" stopColor="#3B0409" />
            </radialGradient>
            <radialGradient id="hr-playbill-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255, 232, 184, 0.42)" />
              <stop offset="100%" stopColor="rgba(255, 232, 184, 0)" />
            </radialGradient>
          </defs>

          {/* Soft golden halo behind suspended medallion */}
          <circle cx="90" cy="64" r="46" fill="url(#hr-playbill-glow)" />

          {/* Hanging antique pearl-gold chains from curtain rod */}
          <path
            d="M 52 -4 Q 68 24 81 36 M 128 -4 Q 112 24 99 36"
            fill="none"
            stroke="url(#hr-playbill-gold)"
            strokeWidth="2"
            strokeDasharray="1.8 3.2"
            strokeLinecap="round"
          />

          {/* Ornate Scalloped Gold Cameo Halo Ring */}
          <circle
            cx="90"
            cy="64"
            r="35"
            fill="rgba(36, 4, 8, 0.76)"
            stroke="url(#hr-playbill-gold)"
            strokeWidth="1.8"
          />
          <circle
            cx="90"
            cy="64"
            r="30.5"
            fill="none"
            stroke="rgba(248, 228, 178, 0.55)"
            strokeWidth="0.9"
            strokeDasharray="2.5 2.5"
          />

          {/* Twin Interlocking Sculpted Ruby-Enamel & Gold Hearts inside Cameo */}
          <g transform="translate(79, 64) rotate(-10)">
            <path
              d="M0 17 C-19 5 -20 -12 -9 -14 C-3 -15 0 -8 0 -5 C0 -8 3 -15 9 -14 C20 -12 19 5 0 17 Z"
              fill="url(#hr-playbill-ruby)"
              stroke="url(#hr-playbill-gold)"
              strokeWidth="1.6"
            />
          </g>
          <g transform="translate(101, 66) rotate(10)">
            <path
              d="M0 17 C-19 5 -20 -12 -9 -14 C-3 -15 0 -8 0 -5 C0 -8 3 -15 9 -14 C20 -12 19 5 0 17 Z"
              fill="url(#hr-playbill-ruby)"
              stroke="url(#hr-playbill-gold)"
              strokeWidth="1.6"
            />
          </g>

          {/* Center Ivory Monogram Seal */}
          <circle cx="90" cy="65" r="10.5" fill="#FBF3E4" stroke="url(#hr-playbill-gold)" strokeWidth="1.4" />
          <text
            x="90"
            y="68.8"
            textAnchor="middle"
            fill="#680F17"
            fontFamily="Pinyon Script, Georgia, serif"
            fontSize="12.5"
          >
            R&amp;N
          </text>
        </svg>
      </div>

      {/* Cinematic Floating Playbill Typography directly over the Candlelit Velvet */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          width: "100%",
          paddingBottom: 6,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 3,
        }}
      >
        <span
          style={{
            fontSize: 5.8,
            fontWeight: 700,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "#E8CB92",
            textShadow: "0 1px 6px rgba(10, 0, 2, 0.9)",
          }}
        >
          THE WEDDING OF
        </span>

        <div
          style={{
            fontFamily: '"Pinyon Script", "Cormorant Garamond", cursive',
            fontSize: 27,
            lineHeight: 0.96,
            color: "#FFF7EA",
            textShadow: "0 3px 14px rgba(10, 0, 2, 0.92), 0 0 18px rgba(232, 198, 134, 0.32)",
          }}
        >
          Raka <span style={{ color: "#E5C170", fontSize: 21 }}>&amp;</span> Nadia
        </div>

        {/* Fine antique-gold theatrical hairline with ruby diamond */}
        <div
          aria-hidden="true"
          style={{
            width: "72%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            margin: "2px 0",
          }}
        >
          <span
            style={{
              flex: 1,
              height: 1,
              background: "linear-gradient(90deg, transparent, rgba(232, 203, 146, 0.78))",
            }}
          />
          <span
            style={{
              width: 5,
              height: 5,
              transform: "rotate(45deg)",
              background: "#E8CB92",
              boxShadow: "0 0 6px rgba(232, 203, 146, 0.7)",
            }}
          />
          <span
            style={{
              flex: 1,
              height: 1,
              background: "linear-gradient(90deg, rgba(232, 203, 146, 0.78), transparent)",
            }}
          />
        </div>

        <span
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: 8.5,
            fontWeight: 600,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#F2DEC0",
            textShadow: "0 1px 8px rgba(10, 0, 2, 0.92)",
          }}
        >
          20 DESEMBER 2026
        </span>
      </div>

      {/* Delicate Translucent Antique Cream Scalloped Lace Hem Accent along Bottom Edge */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          zIndex: 5,
          backgroundImage:
            "radial-gradient(circle at 6px 0, rgba(247, 239, 227, 0.82) 4.5px, transparent 5px)",
          backgroundSize: "12px 8px",
          backgroundRepeat: "repeat-x",
          opacity: 0.55,
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
