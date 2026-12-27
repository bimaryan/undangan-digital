"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type FigOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type FigHearthOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: FigOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "open" | "enter" | "fadeout";

/**
 * Engraved Ivory Cotton Gatefold Wing Artwork (Left / Right mirror):
 * Faithfully echoes the Fig & Hearth Suite reference flat-lay:
 * - Upper Islamic 8-point star spandrel curving into a half-arch column
 * - Lower fig-branch & purple-fig fruit botanical engraving
 * - Bottom geometric star plinth in Aged Bronze (#9C7840) & Fig Plum (#5A2843)
 */
function GatefoldWingArt({ side }: { side: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 260 400"
      preserveAspectRatio="none"
      className="fhs-wing-svg"
      style={side === "right" ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      {/* Outer & Inner Aged-Bronze Frame Lines */}
      <rect x="12" y="14" width="236" height="372" fill="none" stroke="#9C7840" strokeWidth="1.4" strokeOpacity="0.82" />
      <rect x="18" y="20" width="224" height="360" fill="none" stroke="#B68B4C" strokeWidth="0.9" strokeOpacity="0.62" />

      {/* Upper Islamic 8-Point Star Spandrel & Arch Curve */}
      <path
        d="M18 20 H242 V168 C242 108 190 78 122 72 L18 72 Z"
        fill="rgba(180, 134, 72, 0.08)"
      />
      <path
        d="M18 78 C98 78 176 92 214 148 L214 338"
        fill="none"
        stroke="#9C7840"
        strokeWidth="1.6"
        strokeOpacity="0.85"
      />
      <path
        d="M18 88 C94 88 168 102 204 152 L204 338"
        fill="none"
        stroke="#B68B4C"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />

      {/* Geometric 8-Point Star Medallions in Spandrel */}
      <g stroke="#9C7840" strokeWidth="1.15" fill="none" opacity="0.82">
        <g transform="translate(174 52)">
          <rect x="-15" y="-15" width="30" height="30" />
          <rect x="-15" y="-15" width="30" height="30" transform="rotate(45)" />
          <circle cx="0" cy="0" r="5" stroke="#5A2843" strokeOpacity="0.6" />
        </g>
        <g transform="translate(114 48)">
          <rect x="-11" y="-11" width="22" height="22" />
          <rect x="-11" y="-11" width="22" height="22" transform="rotate(45)" />
        </g>
        <g transform="translate(212 92)">
          <rect x="-10" y="-10" width="20" height="20" />
          <rect x="-10" y="-10" width="20" height="20" transform="rotate(45)" />
        </g>
        <g transform="translate(56 48)">
          <rect x="-9" y="-9" width="18" height="18" />
          <rect x="-9" y="-9" width="18" height="18" transform="rotate(45)" />
        </g>
      </g>

      {/* Subtle Fluted Arch Column Pillar Details */}
      <g stroke="#9C7840" strokeOpacity="0.45" strokeWidth="0.85">
        <line x1="222" y1="154" x2="222" y2="334" />
        <line x1="229" y1="154" x2="229" y2="334" />
        <rect x="200" y="148" width="36" height="10" rx="2" fill="#F4EDE0" stroke="#9C7840" />
        <rect x="200" y="330" width="36" height="10" rx="2" fill="#F4EDE0" stroke="#9C7840" />
      </g>

      {/* Lower Fig-Branch & Purple-Fig Botanical Engraving */}
      <g opacity="0.88">
        <path
          d="M34 328 Q78 294 128 242 M74 298 Q112 292 154 274 M94 276 Q88 248 102 224"
          stroke="#8A6736"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
        {/* Fig Leaves */}
        <path
          d="M126 240 C138 222 158 220 156 238 C166 244 156 260 140 256 C132 254 126 248 126 240 Z"
          fill="rgba(125, 142, 102, 0.28)"
          stroke="#6C7C56"
          strokeWidth="1.05"
        />
        <path
          d="M52 292 C38 278 42 260 58 264 C66 254 80 264 74 278 C70 286 60 294 52 292 Z"
          fill="rgba(125, 142, 102, 0.25)"
          stroke="#6C7C56"
          strokeWidth="1.05"
        />
        {/* Fig Fruits in Velvet Plum */}
        <path
          d="M104 268 C114 278 115 294 104 300 C93 294 94 278 104 268 Z"
          fill="rgba(90, 40, 67, 0.34)"
          stroke="#5A2843"
          strokeWidth="1.15"
        />
        <path
          d="M150 272 C158 280 158 292 150 297 C142 292 142 280 150 272 Z"
          fill="rgba(180, 96, 66, 0.32)"
          stroke="#984C31"
          strokeWidth="1.1"
        />
      </g>

      {/* Bottom Geometric Star Plinth Strip */}
      <rect x="18" y="340" width="224" height="40" fill="rgba(180, 134, 72, 0.08)" stroke="#9C7840" strokeWidth="1" />
      <g stroke="#9C7840" strokeWidth="1" fill="none" opacity="0.78">
        {[48, 96, 144, 192].map((cx) => (
          <g key={cx} transform={`translate(${cx} 360)`}>
            <rect x="-9" y="-9" width="18" height="18" />
            <rect x="-9" y="-9" width="18" height="18" transform="rotate(45)" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * Signature Fig & Hearth Suite Opening — 3D Ivory Cotton Gatefold Archway &
 * Living Terracotta Brick Fig Homecoming Courtyard.
 *
 * Completely distinct from every other Syukuran theme:
 * 1. "awake" (0–680ms):
 *    The 4:3 HD stage expands smoothly from the cover arch while the twin 100% solid
 *    Ivory Cotton Gatefold wings rest closed, sealed by the embossed Aged-Bronze Fig Leaf
 *    & Crescent Wax Seal in the exact center seam.
 * 2. "open" (680–1880ms):
 *    The bronze wax seal gleams and unseals; the twin Gatefold wings swing smoothly outward
 *    in 3D (`rotateY(±112deg)`) — revealing the living baked-terracotta brick fig archway &
 *    warm family banquet courtyard where hanging brass lanterns & table candles flicker warmly,
 *    sunset twilight warms behind the mosque dome & crescent, and the camera glides gently
 *    forward at native HD sharpness (zero blur!).
 * 3. "enter" -> "fadeout" (1880–2540ms):
 *    The Ivory Cotton & Fig Plum Greeting Plaque rises softly as Section 2 mounts beneath
 *    and transitions cleanly into the invitation.
 */
export function FigHearthOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaUtama,
  namaTuanRumah,
  onDoorsPeak,
  onComplete,
}: FigHearthOverlayProps) {
  if (!active) return null;

  return (
    <FigLivingGatefoldStage
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      judulSampul={judulSampul}
      namaUtama={namaUtama}
      namaTuanRumah={namaTuanRumah}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function FigLivingGatefoldStage({
  photoSrc,
  isCustomPhoto,
  originRect,
  judulSampul,
  namaUtama,
  namaTuanRumah,
  onDoorsPeak,
  onComplete,
}: {
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: FigOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("awake");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect) {
      return {
        "--fhs-dx": "0px",
        "--fhs-dy": "-4vh",
        "--fhs-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--fhs-dx": `${dx.toFixed(1)}px`,
      "--fhs-dy": `${dy.toFixed(1)}px`,
      "--fhs-start-scale": startScale.toFixed(3),
    } as React.CSSProperties;
  }, [originRect]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const tPeak = window.setTimeout(() => peakRef.current?.(), 160);
      const tFade = window.setTimeout(() => setPhase("fadeout"), 240);
      const tDone = window.setTimeout(() => completeRef.current?.(), 500);
      return () => {
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const tOpen = window.setTimeout(() => setPhase("open"), 680);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1860);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1960);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2080);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2560);

    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`fhs-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Velvet Fig-Plum & Warm Hearth Ambient Surround */}
      <div className="fhs-living-surround" />

      {/* Aspect-Locked 4:3 Homecoming Courtyard Cinema Frame */}
      <div className="fhs-living-camera">
        <div className="fhs-living-stage">
          {/* Flat Sharp Courtyard Layer (Scales cleanly with ZERO preserve-3d blur) */}
          <div className="fhs-courtyard-motion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`fhs-courtyard-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 52%" }}
            />

            {/* Living Lighting Layer: Apricot Sunset, Mosque Crescent, Hanging Brass Lanterns & Banquet Candles */}
            {!isCustomPhoto ? (
              <>
                <div className="fhs-sunset-glow" />
                <div className="fhs-crescent-glint" />
                <span className="fhs-lantern-glow l1" />
                <span className="fhs-lantern-glow l2" />
                <span className="fhs-lantern-glow l3" />
                <span className="fhs-lantern-glow l4" />
                <span className="fhs-lantern-glow l5" />
                <div className="fhs-banquet-candlelight" />
              </>
            ) : null}
          </div>

          {/* 3D Ivory Cotton Gatefold Wings Swinging Outward from Center Seam */}
          <div className="fhs-gatefold-doors">
            <div className="fhs-gatefold-wing is-left">
              <GatefoldWingArt side="left" />
            </div>
            <div className="fhs-gatefold-wing is-right">
              <GatefoldWingArt side="right" />
            </div>

            {/* Embossed Aged-Bronze Fig Leaf & Crescent Wax Seal Unsealing at Center */}
            <div className="fhs-gatefold-seal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/fig-hearth-wax-seal.png"
                alt=""
                className="fhs-gatefold-seal-img"
              />
            </div>
          </div>

          <div className="fhs-living-vignette" />
        </div>
      </div>

      {/* Ivory Cotton & Fig Plum Greeting Plaque Rising as Gatefold Opens */}
      <div className="fhs-greeting-plaque">
        <span className="fhs-greeting-arabic">الْحَمْدُ لِلَّهِ</span>
        <span className="fhs-greeting-kicker">{judulSampul}</span>
        <strong className="fhs-greeting-title">{namaUtama}</strong>
        <span className="fhs-greeting-host">{namaTuanRumah}</span>
      </div>
    </div>
  );
}
