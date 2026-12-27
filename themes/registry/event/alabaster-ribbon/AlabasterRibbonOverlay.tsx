"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type AlabasterOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type AlabasterRibbonOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: AlabasterOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "unveil" | "enter" | "fadeout";

/**
 * Signature Alabaster Ribbon Opening — "Sheer Alabaster Silk Veil Parting & 5-Lantern Gala Promenade":
 *
 * Distinct from Acoustic Slate's spotlight soundcheck and every Syukuran animation:
 * 1. "awake" (0–680ms):
 *    The 4:3 HD Alabaster Pillared Lantern Promenade expands cleanly behind twin luminous
 *    pleated sheer alabaster silk drapes tied together by a Dusty-Blue silk ribbon band
 *    and the embossed Pale-Gold Ribbon & Lantern Wax Seal.
 * 2. "unveil" (680–1900ms):
 *    - The Pale-Gold wax seal gleams & dissolves while the Dusty-Blue silk tie unties;
 *    - The twin sheer alabaster silk curtains sweep gracefully outward to left & right;
 *    - All 5 hanging golden glass lanterns ignite sequentially down the marble corridor,
 *      while delicate champagne stars twinkle in the Dusty-Blue twilight archway ahead;
 *    - The flat native-HD promenade glides smoothly forward (zero preserve-3d blur!).
 * 3. "enter" -> "fadeout" (1900–2560ms):
 *    The luminous Alabaster White & Pale-Gold Gala Plaque rises as Section 2 mounts beneath.
 */
export function AlabasterRibbonOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: AlabasterRibbonOverlayProps) {
  if (!active) return null;

  return (
    <AlabasterLivingPromenadeStage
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

function AlabasterLivingPromenadeStage({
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
  originRect: AlabasterOriginRect | null;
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
        "--alr-dx": "0px",
        "--alr-dy": "-4vh",
        "--alr-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--alr-dx": `${dx.toFixed(1)}px`,
      "--alr-dy": `${dy.toFixed(1)}px`,
      "--alr-start-scale": startScale.toFixed(3),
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

    const tUnveil = window.setTimeout(() => setPhase("unveil"), 660);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1880);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1980);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2100);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2580);

    return () => {
      window.clearTimeout(tUnveil);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`alr-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Serene Dusty-Blue Twilight Surround */}
      <div className="alr-living-surround" />

      {/* Aspect-Locked 4:3 Alabaster Gala Promenade Stage */}
      <div className="alr-living-camera">
        <div className="alr-living-stage">
          {/* Flat Razor-Sharp Promenade Motion Layer (ZERO preserve-3d blur!) */}
          <div className="alr-stage-motion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`alr-stage-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 44%" }}
            />

            {/* Calibrated 5 Golden Glass Hanging Lanterns + Dusty-Blue Starry Sky Twinkle */}
            {!isCustomPhoto ? (
              <>
                <span className="alr-lantern-glow l-center" />
                <span className="alr-lantern-glow l-left-front" />
                <span className="alr-lantern-glow l-right-front" />
                <span className="alr-lantern-glow l-left-back" />
                <span className="alr-lantern-glow l-right-back" />
                <div className="alr-twilight-shimmer" />
                <span className="alr-sky-star s1" />
                <span className="alr-sky-star s2" />
                <span className="alr-sky-star s3" />
                <span className="alr-sky-star s4" />
                <span className="alr-sky-star s5" />
              </>
            ) : null}
          </div>

          {/* Twin Sheer Pleated Alabaster Silk Curtains Parting Smoothly */}
          <div className="alr-silk-drape is-left" />
          <div className="alr-silk-drape is-right" />

          {/* Dusty-Blue Silk Ribbon Tie + Pale-Gold Ribbon & Lantern Wax Seal */}
          <div className="alr-ribbon-tie" />
          <div className="alr-seal-medallion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/alabaster-ribbon-wax-seal.png"
              alt=""
              className="alr-seal-medallion-img"
            />
          </div>

          <div className="alr-living-vignette" />
        </div>
      </div>

      {/* Luminous Alabaster White & Pale-Gold Gala Greeting Plaque */}
      <div className="alr-greeting-plaque">
        <span className="alr-greeting-kicker">
          <span className="alr-live-dot" />
          <span>{judulSampul}</span>
        </span>
        <strong className="alr-greeting-title">{namaEvent}</strong>
        <span className="alr-greeting-venue">{tempatSingkat}</span>
      </div>
    </div>
  );
}
