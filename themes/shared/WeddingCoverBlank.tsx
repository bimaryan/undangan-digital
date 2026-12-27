import React from "react";

export function isWeddingDemoPreview(
  data?: { slug?: string | null } | null,
  previewMode?: boolean
): boolean {
  if (previewMode) return true;
  const slug = typeof data?.slug === "string" ? data.slug.trim() : "";
  return !slug || slug.startsWith("demo-");
}

export function resolveWeddingCoverPhoto(options: {
  data?: { slug?: string | null; foto_cover?: string | null } | null;
  previewMode?: boolean;
  demoSrc: string;
}): {
  src: string | null;
  hasCustomPhoto: boolean;
  isDemo: boolean;
} {
  const custom =
    typeof options.data?.foto_cover === "string" && options.data.foto_cover.trim()
      ? options.data.foto_cover.trim()
      : "";
  const isDemo = isWeddingDemoPreview(options.data, options.previewMode);

  if (custom) {
    return { src: custom, hasCustomPhoto: true, isDemo };
  }
  if (isDemo) {
    return { src: options.demoSrc, hasCustomPhoto: false, isDemo: true };
  }
  return { src: null, hasCustomPhoto: false, isDemo: false };
}

type WeddingCoverBlankProps = {
  bg?: string;
  ink?: string;
  accent?: string;
  className?: string;
  label?: string;
  sublabel?: string;
};

/**
 * Clean, unmistakable blank photo placeholder shown on REAL (non-demo) wedding
 * invitations whenever `data.foto_cover` has not been uploaded yet.
 */
export function WeddingCoverBlank({
  bg = "linear-gradient(160deg, #F5F2EB 0%, #EAE4D8 100%)",
  ink = "#5E564C",
  accent = "#A9926E",
  className,
  label = "Foto Mempelai",
  sublabel = "Belum Diisi",
}: WeddingCoverBlankProps) {
  return (
    <div
      className={className}
      role="img"
      aria-label={`${label} — ${sublabel}`}
      style={{
        width: "100%",
        height: "100%",
        background: bg,
        color: ink,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "18px 14px",
        textAlign: "center",
        boxSizing: "border-box",
        position: "relative",
        userSelect: "none",
      }}
    >
      {/* Subtle dashed photo-slot guide */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 10,
          borderRadius: "inherit",
          border: `1.5px dashed ${accent}`,
          opacity: 0.45,
          pointerEvents: "none",
        }}
      />

      {/* Minimalist Camera / Portrait Frame Icon */}
      <svg
        width="38"
        height="38"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        style={{ marginBottom: 10, opacity: 0.82 }}
      >
        <rect
          x="6"
          y="10"
          width="36"
          height="28"
          rx="5"
          stroke={accent}
          strokeWidth="2"
          strokeDasharray="3 2.5"
        />
        <circle cx="19" cy="21" r="4" stroke={ink} strokeWidth="1.8" />
        <circle cx="29.5" cy="21.5" r="3.4" stroke={ink} strokeWidth="1.8" />
        <path
          d="M12.5 34C13.6 29.8 16.2 28 19 28C21.8 28 24.4 29.8 25.5 34"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M24.2 34C25.1 30.6 27.2 29 29.5 29C32 29 34.2 30.6 35.1 34"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>

      <span
        style={{
          fontSize: "0.68rem",
          fontWeight: 700,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: ink,
          lineHeight: 1.35,
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
        }}
      >
        {label}
      </span>
      <span
        style={{
          marginTop: 4,
          fontSize: "0.62rem",
          fontWeight: 600,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: accent,
          opacity: 0.92,
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
        }}
      >
        {sublabel}
      </span>
    </div>
  );
}

type WeddingCoverBlankSvgProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  clipPath: string;
  bg?: string;
  ink?: string;
  accent?: string;
  label?: string;
  sublabel?: string;
  compact?: boolean;
};

/**
 * SVG-clipped blank photo placeholder for sculpted SVG wedding frames
 * (Royal Amethyst Lancet Arch, Keraton Gunungan Arch, Heirloom Heart Locket).
 */
export function WeddingCoverBlankSvg({
  x,
  y,
  width,
  height,
  clipPath,
  bg = "#EFEAE0",
  ink = "#5E564C",
  accent = "#A9926E",
  label = "FOTO MEMPELAI",
  sublabel = "BELUM DIISI",
  compact = false,
}: WeddingCoverBlankSvgProps) {
  const cx = x + width / 2;
  const cy = y + height / 2 + (compact ? 4 : 8);
  const scale = compact ? 0.78 : 1;

  return (
    <g clipPath={clipPath}>
      <rect x={x} y={y} width={width} height={height} fill={bg} />

      {/* Minimalist couple portrait frame icon */}
      <g transform={`translate(${cx - 24 * scale}, ${cy - 36 * scale}) scale(${scale})`}>
        <rect
          x="4"
          y="6"
          width="40"
          height="30"
          rx="5"
          fill="none"
          stroke={accent}
          strokeWidth="2"
          strokeDasharray="3.5 2.8"
          opacity="0.78"
        />
        <circle cx="19" cy="18" r="4.2" fill="none" stroke={ink} strokeWidth="1.8" opacity="0.85" />
        <circle
          cx="30"
          cy="18.6"
          r="3.5"
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
          opacity="0.85"
        />
        <path
          d="M12.2 31.8 C 13.4 27.4 16.1 25.4 19 25.4 C 21.9 25.4 24.6 27.4 25.8 31.8"
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          d="M24.6 31.8 C 25.5 28.4 27.6 26.8 30 26.8 C 32.5 26.8 34.7 28.4 35.6 31.8"
          fill="none"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>

      <text
        x={cx}
        y={cy + (compact ? 18 : 22)}
        textAnchor="middle"
        fill={ink}
        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        fontSize={compact ? "8.5" : "10"}
        fontWeight="700"
        letterSpacing="1.6"
      >
        {label}
      </text>
      <text
        x={cx}
        y={cy + (compact ? 32 : 38)}
        textAnchor="middle"
        fill={accent}
        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        fontSize={compact ? "7.5" : "8.5"}
        fontWeight="700"
        letterSpacing="1.4"
      >
        {sublabel}
      </text>
    </g>
  );
}
