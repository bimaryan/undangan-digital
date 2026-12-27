"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type WellnessOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type MorningWellnessOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: WellnessOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "breathe" | "enter" | "fadeout";

/**
 * Signature Morning Wellness Opening — "Singing Bowl Resonance, Sheer Linen Drapes & Morning Sunrise":
 *
 * Distinct calm, mindful opening animation completing all 8 Event themes:
 * 1. "awake" (0–660ms):
 *    The aspect-locked 4:3 HD sunlit minimalist yoga studio expands behind soft Sage-Eucalyptus
 *    & Raw-Linen drapes sealed by the Muted-Gold Botanical Leaf & Sunrise Wax Seal.
 * 2. "breathe" (660–1940ms):
 *    - Soft mindful breath resonance rings radiate outward as the botanical wax seal dissolves;
 *    - Twin Sage & Linen drapes part serenely left and right;
 *    - Inside the studio (razor-sharp native HD, ZERO blur): radiant morning sunrise pours through
 *      the centered arched French window (50%, 41%), three concentric brass sound-wave ripples
 *      expand gently from the foreground Tibetan singing bowl (50%, 81.8%), and sunlit dust-motes
 *      float peacefully as the flat HD camera glides calmly forward into the studio!
 * 3. "enter" -> "fadeout" (1940–2640ms):
 *    The Soft Ivory, Sage Eucalyptus & Muted-Gold Wellness Plaque rises before Section 2 mounts.
 */
export function MorningWellnessOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: MorningWellnessOverlayProps) {
  if (!active) return null;

  return (
    <WellnessLivingSanctuaryStage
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

function WellnessLivingSanctuaryStage({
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
  originRect: WellnessOriginRect | null;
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
        "--mwl-dx": "0px",
        "--mwl-dy": "-4vh",
        "--mwl-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--mwl-dx": `${dx.toFixed(1)}px`,
      "--mwl-dy": `${dy.toFixed(1)}px`,
      "--mwl-start-scale": startScale.toFixed(3),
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

    const tBreathe = window.setTimeout(() => setPhase("breathe"), 660);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1940);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2040);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2160);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2640);

    return () => {
      window.clearTimeout(tBreathe);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`mwl-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Warm Sand Linen & Sage Eucalyptus Surround */}
      <div className="mwl-living-surround" />

      {/* Aspect-Locked 4:3 Sunlit Minimalist Yoga Studio Cinema Frame */}
      <div className="mwl-living-camera">
        <div className="mwl-living-stage">
          {/* Flat Razor-Sharp Studio Motion Layer (ZERO preserve-3d blur!) */}
          <div className="mwl-stage-motion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`mwl-stage-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 52%" }}
            />

            {/* Calibrated Arched Window Sunrise, Singing Bowl Ripples & Morning Motes */}
            {!isCustomPhoto ? (
              <>
                {/* Radiant Morning Sunrise Through Centered Arched French Window (50%, 41%) */}
                <div className="mwl-window-sunrise" />
                <div className="mwl-floor-sunray" />

                {/* 3 Concentric Brass Singing-Bowl Sound Ripples From Foreground Bowl (50%, 81.8%) */}
                <span className="mwl-bowl-ripple r1" />
                <span className="mwl-bowl-ripple r2" />
                <span className="mwl-bowl-ripple r3" />

                {/* Calm Floating Morning Sunlit Dust-Motes */}
                <span className="mwl-studio-mote m1" />
                <span className="mwl-studio-mote m2" />
                <span className="mwl-studio-mote m3" />
                <span className="mwl-studio-mote m4" />
                <span className="mwl-studio-mote m5" />
                <span className="mwl-studio-mote m6" />
              </>
            ) : null}
          </div>

          {/* Twin Sage Eucalyptus & Raw-Linen Studio Drapes Parting Serenely */}
          <div className="mwl-linen-wing is-left" />
          <div className="mwl-linen-wing is-right" />

          {/* Mindful Breath Resonance Rings + Muted-Gold Botanical Wax Seal */}
          <div className="mwl-seal-hub">
            <span className="mwl-breath-ring b1" />
            <span className="mwl-breath-ring b2" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/morning-wellness-wax-seal.png"
              alt=""
              className="mwl-seal-medallion-img"
            />
          </div>

          <div className="mwl-living-vignette" />
        </div>
      </div>

      {/* Soft Ivory, Sage Eucalyptus & Muted-Gold Morning Wellness Plaque */}
      <div className="mwl-greeting-plaque">
        <span className="mwl-greeting-kicker">
          <span className="mwl-live-dot" />
          <span>{judulSampul}</span>
        </span>
        <strong className="mwl-greeting-title">{namaEvent}</strong>
        <span className="mwl-greeting-venue">{tempatSingkat}</span>
      </div>
    </div>
  );
}
