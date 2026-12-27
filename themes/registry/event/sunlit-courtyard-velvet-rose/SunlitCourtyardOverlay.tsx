"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type SunlitOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type SunlitCourtyardOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: SunlitOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "sunlit" | "enter" | "fadeout";

/**
 * Signature Sunlit Courtyard & Velvet Rose Opening — "Sunlit Velvet Drapes, Morning Sunbeams & Rose Petals":
 *
 * Distinct daytime luxury animation completely contrasting Rooftop & Fireworks Gala:
 * 1. "awake" (0–660ms):
 *    The aspect-locked 4:3 HD sunlit Indonesian school courtyard expands cleanly behind sunlit
 *    Velvet Rose drapes edged in champagne rose-gold, sealed by the Blooming Rose Wax Seal.
 * 2. "sunlit" (660–1940ms):
 *    - A warm morning champagne-rose sunflare blooms as the wax seal dissolves;
 *    - Twin Velvet Rose courtyard drapes glide smoothly outward left & right;
 *    - Diagonal golden morning sunbeams stream across the travertine school courtyard,
 *      the 3 crystal chandeliers catch sparkling daylight glints along the center axis (28.5%, 43.2%, 49.5%),
 *      fresh crimson & blush rose petals drift across the sunlit promenade, and the flat HD camera
 *      glides smoothly toward the floral graduation stage arch with ZERO blur!
 * 3. "enter" -> "fadeout" (1940–2620ms):
 *    The Soft Pearl, Velvet Rose & Rose-Gold Graduation Plaque rises before Section 2 mounts.
 */
export function SunlitCourtyardOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: SunlitCourtyardOverlayProps) {
  if (!active) return null;

  return (
    <SunlitLivingCourtyardStage
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      judulSampul={judulSampul}
      namaEvent={namaEvent}
      tempatSingkat={tempatSingkat}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function SunlitLivingCourtyardStage({
  photoSrc,
  isCustomPhoto,
  originRect,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: {
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: SunlitOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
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
        "--scv-dx": "0px",
        "--scv-dy": "-4vh",
        "--scv-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--scv-dx": `${dx.toFixed(1)}px`,
      "--scv-dy": `${dy.toFixed(1)}px`,
      "--scv-start-scale": startScale.toFixed(3),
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

    const tSunlit = window.setTimeout(() => setPhase("sunlit"), 660);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1920);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2020);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2140);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2620);

    return () => {
      window.clearTimeout(tSunlit);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`scv-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Sunlit Warm Travertine & Dusty Velvet-Rose Surround */}
      <div className="scv-living-surround" />

      {/* Aspect-Locked 4:3 Sunlit Indonesian School Courtyard Cinema Frame */}
      <div className="scv-living-camera">
        <div className="scv-living-stage">
          {/* Flat Razor-Sharp Sunlit Courtyard Motion Layer (ZERO preserve-3d blur!) */}
          <div className="scv-stage-motion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`scv-stage-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 48%" }}
            />

            {/* Calibrated Diagonal Morning Sunbeams, 3 Daylight Crystal Glints & Floating Rose Petals */}
            {!isCustomPhoto ? (
              <>
                {/* Diagonal Morning Sunbeams Streaming Across the Courtyard */}
                <div className="scv-sunbeam-sweep is-beam1" />
                <div className="scv-sunbeam-sweep is-beam2" />

                {/* 3 Aligned Crystal Chandeliers Glinting in Bright Morning Sunlight */}
                <span className="scv-crystal-glint c1" />
                <span className="scv-crystal-glint c2" />
                <span className="scv-crystal-glint c3" />

                {/* Warm Daylight Bloom on Floral Graduation Stage Arch */}
                <div className="scv-stage-arch-glow" />

                {/* Floating Fresh Crimson & Blush Rose Petals Drifting in Daylight */}
                <span className="scv-stage-petal p1" />
                <span className="scv-stage-petal p2" />
                <span className="scv-stage-petal p3" />
                <span className="scv-stage-petal p4" />
                <span className="scv-stage-petal p5" />
                <span className="scv-stage-petal p6" />
              </>
            ) : null}
          </div>

          {/* Twin Sunlit Velvet Rose Drapes Parting Outward */}
          <div className="scv-velvet-wing is-left" />
          <div className="scv-velvet-wing is-right" />

          {/* Champagne Rose-Gold Morning Sunflare + Blooming Rose Wax Seal */}
          <div className="scv-seal-hub">
            <span className="scv-rose-burst" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/sunlit-courtyard-wax-seal.png"
              alt=""
              className="scv-seal-medallion-img"
            />
          </div>

          <div className="scv-living-vignette" />
        </div>
      </div>

      {/* Soft Pearl, Velvet Rose & Rose-Gold Daytime Graduation Plaque */}
      <div className="scv-greeting-plaque">
        <span className="scv-greeting-kicker">
          <span className="scv-live-dot" />
          <span>{judulSampul}</span>
        </span>
        <strong className="scv-greeting-title">{namaEvent}</strong>
        <span className="scv-greeting-venue">{tempatSingkat}</span>
      </div>
    </div>
  );
}
