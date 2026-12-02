import React from "react";

export default function HeirloomRomanceCover() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "radial-gradient(circle at 50% 35%, #5C0F16 0%, #3E060A 100%)",
        padding: 11,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Antique cream scalloped lace doily frame */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 12,
          padding: 9,
          background:
            "radial-gradient(circle at 50% 50%, #F4E9D6 0%, #E7D7BC 100%)",
          boxShadow:
            "0 8px 22px rgba(24, 2, 4, 0.45), inset 0 0 0 2px rgba(255, 252, 245, 0.72), inset 0 0 0 5px rgba(124, 20, 29, 0.14)",
          border: "2px dashed rgba(248, 239, 224, 0.9)",
          display: "flex",
        }}
      >
        {/* Warm cream inner card */}
        <div
          style={{
            position: "relative",
            flex: 1,
            borderRadius: 6,
            background: "linear-gradient(180deg, #FAF3E7 0%, #F4E8D5 100%)",
            border: "1px solid rgba(124, 20, 29, 0.16)",
            padding: "10px 10px 10px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            overflow: "hidden",
            textAlign: "center",
            color: "#520E14",
          }}
        >
          {/* Draped beaded chain & twin maroon heart lockets */}
          <svg
            viewBox="0 0 200 72"
            style={{ width: "100%", height: 64, display: "block", flexShrink: 0 }}
            aria-hidden="true"
          >
            {/* Beaded chain */}
            <path
              d="M 8 -4 Q 44 20 82 18 M 114 -4 Q 108 16 112 22 M 120 -4 Q 145 22 196 10"
              fill="none"
              stroke="#6F111A"
              strokeWidth="2.2"
              strokeDasharray="1.8 3.2"
              strokeLinecap="round"
            />
            {/* Left heart locket */}
            <g transform="translate(80, 39) rotate(-8)">
              <path
                d="M0 19 C-22 5 -23 -14 -10 -15 C-3 -15 0 -8 0 -5 C0 -8 3 -15 10 -15 C23 -14 22 5 0 19 Z"
                fill="#73111A"
                stroke="#EFE1CC"
                strokeWidth="1.2"
              />
              <circle cx="0" cy="-1" r="8" fill="#F4E7D3" stroke="#9B4C52" strokeWidth="0.9" />
              <circle cx="0" cy="-3" r="2.7" fill="#73111A" opacity="0.55" />
              <path d="M-5 5 C-4 1 4 1 5 5" fill="#73111A" opacity="0.55" />
            </g>
            {/* Right heart locket */}
            <g transform="translate(115, 42) rotate(9)">
              <path
                d="M0 19 C-22 5 -23 -14 -10 -15 C-3 -15 0 -8 0 -5 C0 -8 3 -15 10 -15 C23 -14 22 5 0 19 Z"
                fill="#73111A"
                stroke="#EFE1CC"
                strokeWidth="1.2"
              />
              <circle cx="0" cy="-1" r="8" fill="#F4E7D3" stroke="#9B4C52" strokeWidth="0.9" />
              <circle cx="0" cy="-3" r="2.7" fill="#73111A" opacity="0.55" />
              <path d="M-5 5 C-4 1 4 1 5 5" fill="#73111A" opacity="0.55" />
            </g>
          </svg>

          {/* Staggered romantic calligraphy */}
          <div style={{ width: "100%", marginTop: -4 }}>
            <div
              style={{
                fontFamily: '"Pinyon Script", cursive',
                fontSize: 25,
                lineHeight: 0.95,
                color: "#6B1119",
                textAlign: "left",
                paddingLeft: 14,
              }}
            >
              Raka
            </div>
            <div
              style={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontSize: 11,
                fontStyle: "italic",
                color: "#8E4B50",
                lineHeight: 1,
                margin: "1px 0",
              }}
            >
              &amp;
            </div>
            <div
              style={{
                fontFamily: '"Pinyon Script", cursive',
                fontSize: 25,
                lineHeight: 0.95,
                color: "#6B1119",
                textAlign: "right",
                paddingRight: 14,
              }}
            >
              Nadia
            </div>
          </div>

          {/* Mini calendar & twin burgundy heart badges */}
          <div
            style={{
              width: "100%",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 6,
              paddingTop: 4,
            }}
          >
            <div style={{ textAlign: "left" }}>
              <div
                style={{
                  fontSize: 6.5,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#7C141D",
                  textTransform: "uppercase",
                }}
              >
                20 DES 2026
              </div>
              <div
                style={{
                  marginTop: 3,
                  display: "grid",
                  gridTemplateColumns: "repeat(5, 1fr)",
                  gap: 2,
                  fontSize: 5.5,
                  color: "#7E5357",
                }}
              >
                {["16", "17", "18", "19", "♥"].map((d) => (
                  <span
                    key={d}
                    style={{
                      color: d === "♥" ? "#7C141D" : undefined,
                      fontWeight: d === "♥" ? 700 : 500,
                    }}
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
              <svg viewBox="0 0 44 40" width="32" height="29" aria-hidden="true">
                <path
                  d="M22 37 C5 25 2 10 12 5 C17 3 21 7 22 10 C23 7 27 3 32 5 C42 10 39 25 22 37 Z"
                  fill="#6E1119"
                />
                <text x="22" y="19" textAnchor="middle" fill="#FAF2E4" fontSize="5.2" fontWeight="700">
                  AKAD
                </text>
                <text x="22" y="25" textAnchor="middle" fill="#E8D3B8" fontSize="4.6">
                  08:00
                </text>
              </svg>
              <svg viewBox="0 0 44 40" width="34" height="31" style={{ marginBottom: 4 }} aria-hidden="true">
                <path
                  d="M22 37 C5 25 2 10 12 5 C17 3 21 7 22 10 C23 7 27 3 32 5 C42 10 39 25 22 37 Z"
                  fill="#7C141D"
                />
                <text x="22" y="19" textAnchor="middle" fill="#FAF2E4" fontSize="4.7" fontWeight="700">
                  RESEPSI
                </text>
                <text x="22" y="25" textAnchor="middle" fill="#E8D3B8" fontSize="4.6">
                  11:00
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
