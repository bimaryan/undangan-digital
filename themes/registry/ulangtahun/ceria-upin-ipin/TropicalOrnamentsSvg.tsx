import React from "react";

/**
 * Sky-Blue Envelope Inner Liner patterned with Tropical Banana, Monstera & Fern Leaves
 * (Matches the sunny yellow envelope liner in the reference 1:1!)
 */
export function TropicalSkyLinerSvg() {
  return (
    <svg
      viewBox="0 0 300 190"
      fill="none"
      style={{ width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
    >
      <rect width="300" height="190" fill="#A9DCF8" />
      {/* Soft sky clouds */}
      <circle cx="150" cy="110" r="76" fill="#C4E9FD" opacity="0.55" />

      {/* Left Tropical Banana & Monstera Leaves */}
      <g fill="#499E5E">
        <path d="M22 185 C30 120, 72 86, 128 92 C98 128, 72 158, 22 185 Z" />
        <path d="M44 130 C56 76, 98 40, 148 52 C116 86, 86 112, 44 130 Z" fill="#5CB46E" />
        <path d="M80 186 C100 140, 132 120, 168 134 C144 162, 118 178, 80 186 Z" fill="#37854B" />
      </g>

      {/* Right Tropical Banana & Palm Fronds */}
      <g fill="#499E5E">
        <path d="M278 185 C268 122, 228 84, 172 90 C204 128, 230 158, 278 185 Z" />
        <path d="M254 132 C240 76, 200 38, 152 50 C184 86, 212 114, 254 132 Z" fill="#5CB46E" />
        <path d="M218 186 C202 142, 168 122, 134 136 C160 162, 184 178, 218 186 Z" fill="#37854B" />
      </g>

      {/* Top Apex Leaf Accents */}
      <path d="M150 18 C136 46, 124 68, 118 86 C138 72, 148 52, 150 18 Z" fill="#3F9154" />
      <path d="M150 18 C164 46, 176 68, 182 86 C162 72, 152 52, 150 18 Z" fill="#58B06A" />

      {/* Leaf vein highlights */}
      <g stroke="#8EE09E" strokeWidth="1.2" opacity="0.55" strokeLinecap="round">
        <line x1="48" y1="126" x2="132" y2="58" />
        <line x1="250" y1="128" x2="168" y2="56" />
        <line x1="28" y1="178" x2="116" y2="98" />
        <line x1="272" y1="178" x2="184" y2="96" />
      </g>
    </svg>
  );
}

/**
 * Crisp Vector Tropical Leaf + Coral/Yellow Hibiscus Corner Garland
 * (Banana leaf, monstera, fern fronds & vibrant hibiscus matching the die-cut reference card!)
 */
export function TropicalCornerGarlandSvg({
  hibiscusColor = "coral",
  className,
}: {
  hibiscusColor?: "coral" | "yellow";
  className?: string;
}) {
  const petalMain = hibiscusColor === "yellow" ? "#F7C927" : "#EB5E4B";
  const petalCenter = hibiscusColor === "yellow" ? "#E85D4A" : "#B82A1E";
  const stamenCol = hibiscusColor === "yellow" ? "#FFF2B2" : "#FFD447";

  return (
    <svg
      viewBox="0 0 130 130"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Sweeping Banana Leaf stretching right */}
      <path
        d="M22 20 C56 6, 98 10, 124 26 C94 36, 56 38, 22 20 Z"
        fill="#4EA85E"
        stroke="#2E7D41"
        strokeWidth="1.2"
      />
      <path d="M28 21 Q74 16 116 25" stroke="#9EE0A6" strokeWidth="1.2" opacity="0.7" />

      {/* Monstera Leaf stretching down */}
      <path
        d="M24 30 C8 60, 10 98, 26 122 C44 102, 50 66, 36 34 Z"
        fill="#398F4F"
        stroke="#226835"
        strokeWidth="1.2"
      />
      {/* Monstera leaf notches */}
      <path d="M12 68 L24 70 M15 88 L26 86 M42 74 L30 76" stroke="#FAF4E8" strokeWidth="2.4" strokeLinecap="round" />

      {/* Fern Frond diagonal accent */}
      <path
        d="M32 34 C58 46, 78 68, 86 90 C64 78, 44 58, 32 34 Z"
        fill="#66BC6D"
        opacity="0.92"
      />

      {/* 5-Petal Tropical Hibiscus Blossom */}
      <g transform="translate(38, 38)">
        <circle cx="0" cy="-16" r="13" fill={petalMain} />
        <circle cx="15" cy="-5" r="13" fill={petalMain} />
        <circle cx="9.5" cy="13" r="13" fill={petalMain} />
        <circle cx="-9.5" cy="13" r="13" fill={petalMain} />
        <circle cx="-15" cy="-5" r="13" fill={petalMain} />
        {/* Deep blossom throat */}
        <circle cx="0" cy="0" r="8.5" fill={petalCenter} opacity="0.78" />
        {/* Glowing Hibiscus Stamen */}
        <line x1="0" y1="0" x2="11" y2="-13" stroke={stamenCol} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="12" cy="-14" r="3" fill={stamenCol} />
        <circle cx="8.5" cy="-12" r="2" fill="#FFF7D4" />
      </g>
    </svg>
  );
}
