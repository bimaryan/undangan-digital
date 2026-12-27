"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type IndustrialOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type IndustrialOpenAirOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: IndustrialOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "drop" | "enter" | "fadeout";

/**
 * Signature Industrial Open-Air Opening — "Steel Truss Rig Lift & Dual-Neon Laser Sweep":
 *
 * Distinct from Acoustic Slate, Alabaster Ribbon & Modern Auditorium:
 * 1. "awake" (0–660ms):
 *    The 4:3 HD Industrial Open-Air Stage expands smoothly behind a massive top Brushed-Steel
 *    Truss Rig Gate and a bottom Raw Concrete Sub-Stage Deck, sealed at center by the embossed
 *    Brushed-Steel Festival Stage Wax Seal.
 * 2. "drop" (660–1900ms):
 *    - Dual concentric neon rings (Electric Cobalt & Neon Magenta) burst outward from the steel seal;
 *    - The Steel Truss Rig lifts smoothly upward while the Concrete Deck drops downward, unveiling
 *      the full open-air concert stage;
 *    - Crossing Electric-Cobalt & Neon-Magenta laser beams sweep dramatically across the stage haze,
 *      upper truss strobe heads flash warmly, and the stage glides forward in crisp native HD (zero blur!).
 * 3. "enter" -> "fadeout" (1900–2580ms):
 *    The Obsidian & Dual-Neon Festival Stage Plaque rises cleanly before crossfading into Section 2.
 */
export function IndustrialOpenAirOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: IndustrialOpenAirOverlayProps) {
  if (!active) return null;

  return (
    <IndustrialLivingFestivalStage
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

function IndustrialLivingFestivalStage({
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
  originRect: IndustrialOriginRect | null;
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
        "--ioa-dx": "0px",
        "--ioa-dy": "-4vh",
        "--ioa-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--ioa-dx": `${dx.toFixed(1)}px`,
      "--ioa-dy": `${dy.toFixed(1)}px`,
      "--ioa-start-scale": startScale.toFixed(3),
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

    const tDrop = window.setTimeout(() => setPhase("drop"), 660);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1880);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1980);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2100);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2580);

    return () => {
      window.clearTimeout(tDrop);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`ioa-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Deep Obsidian Night Sky & Dual-Neon Surround */}
      <div className="ioa-living-surround" />

      {/* Aspect-Locked 4:3 Industrial Open-Air Stage Cinema Frame */}
      <div className="ioa-living-camera">
        <div className="ioa-living-stage">
          {/* Flat Razor-Sharp Stage Motion Layer (ZERO preserve-3d blur!) */}
          <div className="ioa-stage-motion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`ioa-stage-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 52%" }}
            />

            {/* Calibrated Living Festival Laser Sweep & Concert Haze Layers */}
            {!isCustomPhoto ? (
              <>
                <div className="ioa-laser-beam is-cobalt-1" />
                <div className="ioa-laser-beam is-cobalt-2" />
                <div className="ioa-laser-beam is-magenta-1" />
                <div className="ioa-laser-beam is-magenta-2" />
                <span className="ioa-truss-strobe s1" />
                <span className="ioa-truss-strobe s2" />
                <span className="ioa-truss-strobe s3" />
                <span className="ioa-truss-strobe s4" />
                <div className="ioa-stage-haze" />
              </>
            ) : null}
          </div>

          {/* Top Brushed-Steel Truss Rig Gate & Bottom Concrete Deck Lifting Apart */}
          <div className="ioa-rig-gate is-top">
            <div className="ioa-rig-crossbar" />
          </div>
          <div className="ioa-rig-gate is-bottom">
            <div className="ioa-rig-crossbar" />
          </div>

          {/* Dual-Neon Pulse Rings + Brushed-Steel Festival Stage Wax Seal */}
          <div className="ioa-drop-hub">
            <span className="ioa-neon-ring r-cobalt" />
            <span className="ioa-neon-ring r-magenta" />
            <span className="ioa-neon-ring r-steel" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/industrial-open-air-wax-seal.png"
              alt=""
              className="ioa-drop-seal"
            />
          </div>

          <div className="ioa-living-vignette" />
        </div>
      </div>

      {/* Obsidian Charcoal & Dual-Neon Live Festival Plaque */}
      <div className="ioa-greeting-plaque">
        <span className="ioa-greeting-kicker">
          <span className="ioa-live-dot" />
          <span>{judulSampul}</span>
        </span>
        <strong className="ioa-greeting-title">{namaEvent}</strong>
        <span className="ioa-greeting-venue">{tempatSingkat}</span>
      </div>
    </div>
  );
}
