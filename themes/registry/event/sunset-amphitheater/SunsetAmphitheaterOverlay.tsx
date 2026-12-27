"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type SunsetOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type SunsetAmphitheaterOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: SunsetOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "goldenhour" | "enter" | "fadeout";

/**
 * Signature Sunset Amphitheater Opening — "Golden Hour Horizon Bloom & Festoon Lights Ignition":
 *
 * Distinct from Acoustic Slate, Alabaster Ribbon, Modern Auditorium & Industrial Open-Air:
 * 1. "awake" (0–660ms):
 *    The 4:3 HD Ubud Sunset Amphitheater expands cleanly behind sculpted Twilight-Indigo &
 *    Sand-Gold horizon veil wings sealed at center by the Antique-Bronze Sunset Stage Wax Seal.
 * 2. "goldenhour" (660–1900ms):
 *    - A radial sand-gold sunburst blooms outward as the antique-bronze wax seal unseals;
 *    - The Twilight-Indigo horizon curtains sweep apart, unveiling the open-air Ubud hillside;
 *    - The setting golden sun at exact center horizon (50%, 41.2%) radiates warm amber light,
 *      8 festoon Edison bulbs along the left & right string arcs ignite sequentially, and the
 *      wooden stage deck glows warmly as the camera glides smoothly forward in crisp native HD!
 * 3. "enter" -> "fadeout" (1900–2580ms):
 *    The Sand Cream, Terracotta & Twilight Indigo Festival Plaque rises before Section 2 mounts.
 */
export function SunsetAmphitheaterOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: SunsetAmphitheaterOverlayProps) {
  if (!active) return null;

  return (
    <SunsetLivingAmphitheaterStage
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

function SunsetLivingAmphitheaterStage({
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
  originRect: SunsetOriginRect | null;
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
        "--sat-dx": "0px",
        "--sat-dy": "-4vh",
        "--sat-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--sat-dx": `${dx.toFixed(1)}px`,
      "--sat-dy": `${dy.toFixed(1)}px`,
      "--sat-start-scale": startScale.toFixed(3),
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

    const tGolden = window.setTimeout(() => setPhase("goldenhour"), 660);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1880);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1980);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2100);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2580);

    return () => {
      window.clearTimeout(tGolden);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`sat-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Twilight Indigo to Warm Terracotta Dusk Surround */}
      <div className="sat-living-surround" />

      {/* Aspect-Locked 4:3 Ubud Sunset Amphitheater Cinema Frame */}
      <div className="sat-living-camera">
        <div className="sat-living-stage">
          {/* Flat Razor-Sharp Amphitheater Motion Layer (ZERO preserve-3d blur!) */}
          <div className="sat-stage-motion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`sat-stage-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 52%" }}
            />

            {/* Calibrated Golden-Hour Sun Bloom, 8 Festoon Bulbs & Warm Timber Stage Glow */}
            {!isCustomPhoto ? (
              <>
                <div className="sat-sun-horizon-bloom" />
                <div className="sat-stage-warm-wash" />
                <span className="sat-festoon-bulb b1" />
                <span className="sat-festoon-bulb b2" />
                <span className="sat-festoon-bulb b3" />
                <span className="sat-festoon-bulb b4" />
                <span className="sat-festoon-bulb b5" />
                <span className="sat-festoon-bulb b6" />
                <span className="sat-festoon-bulb b7" />
                <span className="sat-festoon-bulb b8" />
              </>
            ) : null}
          </div>

          {/* Twin Twilight Indigo & Sand-Gold Horizon Curtains Opening Outward */}
          <div className="sat-dusk-wing is-left" />
          <div className="sat-dusk-wing is-right" />

          {/* Golden Sunburst Burst + Antique-Bronze Sunset Stage Wax Seal */}
          <div className="sat-seal-hub">
            <span className="sat-sunburst-burst" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/sunset-amphitheater-wax-seal.png"
              alt=""
              className="sat-seal-medallion-img"
            />
          </div>

          <div className="sat-living-vignette" />
        </div>
      </div>

      {/* Sand Cream, Terracotta & Twilight Indigo Festival Plaque */}
      <div className="sat-greeting-plaque">
        <span className="sat-greeting-kicker">
          <span className="sat-live-dot" />
          <span>{judulSampul}</span>
        </span>
        <strong className="sat-greeting-title">{namaEvent}</strong>
        <span className="sat-greeting-venue">{tempatSingkat}</span>
      </div>
    </div>
  );
}
