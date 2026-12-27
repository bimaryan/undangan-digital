"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type AuditoriumOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type ModernAuditoriumOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: AuditoriumOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "powerup" | "enter" | "fadeout";

/**
 * Signature Modern Auditorium Opening — "Architectural Louver Parting & Electric Cobalt Power-Up":
 *
 * Distinct from Acoustic Slate (spotlight soundcheck) & Alabaster Ribbon (sheer silk drapes):
 * 1. "awake" (0–660ms):
 *    The 4:3 HD Oak & Electric Cobalt Auditorium expands behind twin solid Architectural
 *    Acoustic Louver Panels (vertical brushed-aluminum & charcoal slats with cobalt seam)
 *    locked at center by the embossed Brushed-Aluminum Amphitheater Wax Seal.
 * 2. "powerup" (660–1900ms):
 *    - An Electric Cobalt horizontal scanline flashes outward as the aluminum seal unlocks;
 *    - The twin Acoustic Louver Panels slide smoothly apart to left & right;
 *    - Warm-white ceiling linear LEDs, Electric Cobalt balcony strips, vertical cobalt stage
 *      bars, and the overhead keynote podium spotlight ignite sequentially while the native-HD
 *      auditorium glides smoothly forward (zero preserve-3d blur!).
 * 3. "enter" -> "fadeout" (1900–2580ms):
 *    The Crisp White & Electric Cobalt Conference Plaque rises cleanly as Section 2 mounts.
 */
export function ModernAuditoriumOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: ModernAuditoriumOverlayProps) {
  if (!active) return null;

  return (
    <AuditoriumLivingStage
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

function AuditoriumLivingStage({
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
  originRect: AuditoriumOriginRect | null;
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
        "--mad-dx": "0px",
        "--mad-dy": "-4vh",
        "--mad-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--mad-dx": `${dx.toFixed(1)}px`,
      "--mad-dy": `${dy.toFixed(1)}px`,
      "--mad-start-scale": startScale.toFixed(3),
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

    const tPower = window.setTimeout(() => setPhase("powerup"), 660);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1880);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1980);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2100);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2580);

    return () => {
      window.clearTimeout(tPower);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`mad-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Architectural Charcoal Slate & Electric Cobalt Ambient Surround */}
      <div className="mad-living-surround" />

      {/* Aspect-Locked 4:3 Modern Auditorium Cinema Frame */}
      <div className="mad-living-camera">
        <div className="mad-living-stage">
          {/* Flat Razor-Sharp Stage Layer (ZERO preserve-3d blur!) */}
          <div className="mad-stage-motion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`mad-stage-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 48%" }}
            />

            {/* Calibrated Living Architectural Lighting Layers */}
            {!isCustomPhoto ? (
              <>
                {/* Warm-White Ceiling Linear LED Beams */}
                <div className="mad-ceiling-led-glow" />

                {/* Electric Cobalt Left & Right Balcony Linear Strips */}
                <div className="mad-balcony-cobalt is-left" />
                <div className="mad-balcony-cobalt is-right" />

                {/* Electric Cobalt Vertical Stage Backdrop Bars */}
                <span className="mad-stage-cobalt-bar b-left" />
                <span className="mad-stage-cobalt-bar b-right" />

                {/* Overhead Keynote Podium Spotlight Beam */}
                <div className="mad-podium-spotlight" />
              </>
            ) : null}
          </div>

          {/* Twin Solid Architectural Acoustic Louver Panels Sliding Open */}
          <div className="mad-louver is-left">
            <div className="mad-louver-slats" />
          </div>
          <div className="mad-louver is-right">
            <div className="mad-louver-slats" />
          </div>

          {/* Electric Cobalt Horizontal Scanline Pulse + Aluminum Amphitheater Seal */}
          <div className="mad-cobalt-scan" />
          <div className="mad-seal-medallion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/modern-auditorium-wax-seal.png"
              alt=""
              className="mad-seal-medallion-img"
            />
          </div>

          <div className="mad-living-vignette" />
        </div>
      </div>

      {/* Crisp White & Electric Cobalt Keynote Conference Plaque */}
      <div className="mad-greeting-plaque">
        <span className="mad-greeting-kicker">
          <span className="mad-live-dot" />
          <span>{judulSampul}</span>
        </span>
        <strong className="mad-greeting-title">{namaEvent}</strong>
        <span className="mad-greeting-venue">{tempatSingkat}</span>
      </div>
    </div>
  );
}
