"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type PortalOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type HarvestHearthOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: PortalOriginRect | null;
  subtitle?: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type LightMote = {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  size: number;
  delay: number;
  tone: "gold" | "ivory" | "amber";
};

// Pure GPU translate3d coordinates (vw/vh deltas from center) — zero layout reflow!
const GOLDEN_MOTES: LightMote[] = [
  { id: 1, x: 46, y: 44, tx: -36, ty: -30, size: 5, delay: 0.14, tone: "gold" },
  { id: 2, x: 54, y: 42, tx: 36, ty: -28, size: 5, delay: 0.2, tone: "ivory" },
  { id: 3, x: 44, y: 52, tx: -40, ty: 16, size: 6, delay: 0.26, tone: "amber" },
  { id: 4, x: 56, y: 50, tx: 40, ty: 12, size: 5, delay: 0.18, tone: "gold" },
  { id: 5, x: 48, y: 55, tx: -28, ty: 38, size: 6, delay: 0.32, tone: "amber" },
  { id: 6, x: 53, y: 54, tx: 30, ty: 36, size: 6, delay: 0.28, tone: "gold" },
  { id: 7, x: 42, y: 46, tx: -42, ty: -12, size: 4, delay: 0.36, tone: "ivory" },
  { id: 8, x: 58, y: 45, tx: 42, ty: -14, size: 4, delay: 0.24, tone: "gold" },
  { id: 9, x: 50, y: 39, tx: -2, ty: -36, size: 5, delay: 0.3, tone: "ivory" },
  { id: 10, x: 51, y: 53, tx: 4, ty: 42, size: 6, delay: 0.4, tone: "gold" },
];

/**
 * Signature Harvest & Hearth Opening — Butter-Smooth Pure-GPU Portal Zoom-In.
 *
 * Architectural guarantee for ZERO blur & locked 60/120fps smoothness:
 * 1. Full-resolution pre-sized frame (`min(1120px, 100vw) × 100vh`) from frame 0 —
 *    NEVER animates width/height/top/left, so Chromium/WebKit rasterizes the photograph
 *    at full native HD pixel density instead of stretching a tiny cover thumbnail.
 * 2. Caps final image scale cleanly at `1.18x` on a max `1120px` cinema veranda canvas
 *    (virtually 1:1 native pixel sharpness for the 1200×1500 cover photo — ZERO upscaling
 *    softness, ZERO filter animation, ZERO milky washout!).
 * 3. Uses ONE single continuous GPU `@keyframes` curve (`transform`, `clip-path`, `opacity`)
 *    with foreground smoked-oak archway & golden wheat stalks rushing outward in 3D parallax,
 *    creating unmistakable forward immersion into the sunlit harvest valley.
 */
export function HarvestHearthOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  subtitle = "Syukuran & Doa Bersama",
  onDoorsPeak,
  onComplete,
}: HarvestHearthOverlayProps) {
  if (!active) return null;

  return (
    <HarvestWorldPortalStage
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      subtitle={subtitle}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function HarvestWorldPortalStage({
  photoSrc,
  isCustomPhoto,
  originRect,
  subtitle,
  onDoorsPeak,
  onComplete,
}: {
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: PortalOriginRect | null;
  subtitle: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [fadingOut, setFadingOut] = useState(false);
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Compute exact FLIP transform & clip-path insets from cover viewport rect to full-res frame
  const portalCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect) {
      return {
        "--hvh-dx": "0px",
        "--hvh-dy": "-6vh",
        "--hvh-start-scale": "0.42",
        "--hvh-ct": "0px",
        "--hvh-cr": "0px",
        "--hvh-cb": "0px",
        "--hvh-cl": "0px",
        "--hvh-start-radius": "36px",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const frameW = Math.min(1120, vw);
    const frameH = vh;

    const frameCenterX = vw / 2;
    const frameCenterY = vh / 2;
    const originCenterX = originRect.left + originRect.width / 2;
    const originCenterY = originRect.top + originRect.height / 2;

    const dx = originCenterX - frameCenterX;
    const dy = originCenterY - frameCenterY;

    // Uniform scale so the image never distorts; clip-path trims only the aspect difference
    const scaleX = originRect.width / frameW;
    const scaleY = originRect.height / frameH;
    const startScale = Math.max(0.18, Math.max(scaleX, scaleY));

    const scaledW = frameW * startScale;
    const scaledH = frameH * startScale;
    const trimX = Math.max(0, (scaledW - originRect.width) / (2 * startScale));
    const trimY = Math.max(0, (scaledH - originRect.height) / (2 * startScale));
    const startRadius = Math.round(16 / startScale);

    return {
      "--hvh-dx": `${dx.toFixed(1)}px`,
      "--hvh-dy": `${dy.toFixed(1)}px`,
      "--hvh-start-scale": startScale.toFixed(4),
      "--hvh-ct": `${trimY.toFixed(1)}px`,
      "--hvh-cr": `${trimX.toFixed(1)}px`,
      "--hvh-cb": `${trimY.toFixed(1)}px`,
      "--hvh-cl": `${trimX.toFixed(1)}px`,
      "--hvh-start-radius": `${startRadius}px`,
    } as React.CSSProperties;
  }, [originRect]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const tPeak = window.setTimeout(() => peakRef.current?.(), 160);
      const tFade = window.setTimeout(() => setFadingOut(true), 220);
      const tDone = window.setTimeout(() => completeRef.current?.(), 500);
      return () => {
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    // Mount Section 2 right behind the portal just before the sunlit dissolve begins
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1260);
    const tFade = window.setTimeout(() => setFadingOut(true), 1340);
    const tDone = window.setTimeout(() => completeRef.current?.(), 1820);

    return () => {
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`hvh-portal-overlay${fadingOut ? " is-fadeout" : ""}`}
      style={portalCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Smoked-Oak Veranda Surround Veil */}
      <div className="hvh-portal-surround" />

      {/* Full-Resolution Pre-Sized GPU Portal Frame (NEVER changes width/height!) */}
      <div className="hvh-portal-frame">
        {/* Layer 1: Razor-Sharp Cover Photo (1:1 Native HD, max 1.18x, ZERO blur/filter) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          decoding="sync"
          className={`hvh-portal-photo${isCustomPhoto ? " is-custom" : ""}`}
          style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 42%" }}
        />

        {/* Layer 2: Subtle Warm Hearth Lantern Accent Glow (No Milky Center Washout) */}
        <div className="hvh-portal-lantern-glow" />

        {/* Layer 3: Pure GPU Translate3d Golden Pollen & Hearth Sparks Streaming Past */}
        <div className="hvh-portal-motes">
          {GOLDEN_MOTES.map((mote) => (
            <span
              key={mote.id}
              className={`hvh-portal-mote is-${mote.tone}`}
              style={
                {
                  left: `${mote.x}%`,
                  top: `${mote.y}%`,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  "--mote-tx": `${mote.tx}vw`,
                  "--mote-ty": `${mote.ty}vh`,
                  "--mote-delay": `${mote.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Layer 4: Foreground Smoked-Oak Veranda Archway Sweeping Past Overhead */}
        <div className="hvh-portal-arch-frame">
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="none"
            className="hvh-portal-arch-svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hvhOakFrameGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1F130A" stopOpacity="0.96" />
                <stop offset="56%" stopColor="#352213" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#1A1008" stopOpacity="0.62" />
              </linearGradient>
            </defs>
            <path
              d="M0 0 H1200 V800 H1126 V350 Q1126 134 600 40 Q74 134 74 350 V800 H0 Z"
              fill="url(#hvhOakFrameGrad)"
            />
            <path
              d="M78 796 V350 Q78 140 600 48 Q1122 140 1122 350 V796"
              fill="none"
              stroke="#E4B55A"
              strokeWidth="3"
              strokeOpacity="0.72"
            />
          </svg>
        </div>

        {/* Layer 5: Foreground Parallax Golden Wheat Stalks Parting Wide Left & Right */}
        <div className="hvh-portal-wheat hvh-portal-wheat-left">
          <WheatForegroundSilhouette side="left" />
        </div>
        <div className="hvh-portal-wheat hvh-portal-wheat-right">
          <WheatForegroundSilhouette side="right" />
        </div>

        {/* Layer 6: Floating Crisp Gratitude Crest in Upper Twilight Sky */}
        <div className="hvh-portal-crest">
          <span className="hvh-portal-crest-arabic">الْحَمْدُ لِلَّهِ</span>
          <span className="hvh-portal-crest-rule" />
          <span className="hvh-portal-crest-sub">{subtitle}</span>
        </div>
      </div>
    </div>
  );
}

function WheatForegroundSilhouette({ side }: { side: "left" | "right" }) {
  const isRight = side === "right";
  return (
    <svg
      viewBox="0 0 260 420"
      fill="none"
      className="hvh-portal-wheat-svg"
      style={isRight ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`hvhWheatGrad-${side}`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#26170A" />
          <stop offset="52%" stopColor="#8A5722" />
          <stop offset="100%" stopColor="#EFC670" />
        </linearGradient>
      </defs>
      <path
        d="M18 420 Q48 280 122 108"
        stroke={`url(#hvhWheatGrad-${side})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      {[
        { cx: 112, cy: 124, rx: 7, ry: 16, rot: -16 },
        { cx: 126, cy: 142, rx: 7, ry: 16, rot: 46 },
        { cx: 98, cy: 152, rx: 7.5, ry: 17, rot: -18 },
        { cx: 112, cy: 172, rx: 7.5, ry: 17, rot: 44 },
        { cx: 84, cy: 184, rx: 8, ry: 18, rot: -20 },
        { cx: 98, cy: 204, rx: 8, ry: 18, rot: 42 },
        { cx: 70, cy: 218, rx: 8, ry: 18, rot: -22 },
        { cx: 84, cy: 238, rx: 8, ry: 18, rot: 40 },
        { cx: 58, cy: 254, rx: 7.5, ry: 16, rot: -24 },
      ].map((grain, i) => (
        <ellipse
          key={i}
          cx={grain.cx}
          cy={grain.cy}
          rx={grain.rx}
          ry={grain.ry}
          fill={`url(#hvhWheatGrad-${side})`}
          transform={`rotate(${grain.rot} ${grain.cx} ${grain.cy})`}
        />
      ))}
      <path
        d="M122 108 L146 66 M112 124 L132 76 M98 152 L116 106 M126 142 L162 108 M112 172 L152 138"
        stroke="#F4D58B"
        strokeWidth="1.2"
        strokeOpacity="0.72"
        strokeLinecap="round"
      />
      <path
        d="M-6 420 Q100 326 206 202"
        stroke={`url(#hvhWheatGrad-${side})`}
        strokeWidth="3.6"
        strokeLinecap="round"
        opacity="0.92"
      />
      {[
        { cx: 194, cy: 214, rx: 6.5, ry: 15, rot: 12 },
        { cx: 180, cy: 236, rx: 6.5, ry: 15, rot: 66 },
        { cx: 168, cy: 242, rx: 7, ry: 16, rot: 14 },
        { cx: 154, cy: 266, rx: 7, ry: 16, rot: 68 },
        { cx: 140, cy: 274, rx: 7.5, ry: 16, rot: 16 },
        { cx: 124, cy: 298, rx: 7.5, ry: 16, rot: 70 },
      ].map((grain, i) => (
        <ellipse
          key={`s-${i}`}
          cx={grain.cx}
          cy={grain.cy}
          rx={grain.rx}
          ry={grain.ry}
          fill={`url(#hvhWheatGrad-${side})`}
          transform={`rotate(${grain.rot} ${grain.cx} ${grain.cy})`}
          opacity="0.9"
        />
      ))}
      <path
        d="M28 420 Q92 350 184 342 Q108 378 52 420 Z"
        fill="#3B2411"
        opacity="0.78"
      />
      <path
        d="M0 420 Q46 312 106 286 Q60 342 22 420 Z"
        fill="#2B1A0C"
        opacity="0.86"
      />
    </svg>
  );
}
