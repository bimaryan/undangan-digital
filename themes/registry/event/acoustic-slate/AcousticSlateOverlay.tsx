"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type AcousticOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type AcousticSlateOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: AcousticOriginRect | null;
  judulSampul: string;
  namaEvent: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "ignite" | "enter" | "fadeout";

/**
 * Signature Acoustic Slate Opening — "Studio Soundcheck, Tube-Amp Warm-Up & 3-Spotlight Ignition":
 *
 * Distinct from every animation across Syukuran, Pernikahan, Khitanan, Ulang Tahun & Reuni:
 * 1. "awake" (0–680ms):
 *    The 4:3 HD Listening Room expands from the Pocket-Folder diorama in atmospheric pre-show dim
 *    framed by sleek anodized obsidian letterbox bars while the Brushed-Silver Waveform Wax Seal
 *    rests centered.
 * 2. "ignite" (680–1920ms):
 *    - The silver waveform wax seal radiates 3 expanding concentric brushed-silver acoustic pulse rings
 *      and dissolves cleanly;
 *    - Pre-show dim lifts & anodized bars retract;
 *    - The vacuum-tube amplifier (left: 11.2%, top: 61.8%) warms up with pulsing amber filament radiance;
 *    - 3 ceiling track spotlights (33.6%, 50%, 66.8%) ignite sequentially, casting translucent volumetric
 *      warm-amber light beams down onto the turntable, vintage chrome mic & acoustic guitar;
 *    - The sculpted walnut waveform wall pulses with warm backlit acoustic resonance while the flat HD
 *      stage glides gently forward (zero preserve-3d blur!).
 * 3. "enter" -> "fadeout" (1920–2580ms):
 *    The Anodized Obsidian & Brushed-Aluminum Event Stage Plaque rises smoothly as Section 2 mounts
 *    and crossfades cleanly into the event agenda.
 */
export function AcousticSlateOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaEvent,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: AcousticSlateOverlayProps) {
  if (!active) return null;

  return (
    <AcousticLivingStage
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

function AcousticLivingStage({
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
  originRect: AcousticOriginRect | null;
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
        "--acs-dx": "0px",
        "--acs-dy": "-4vh",
        "--acs-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--acs-dx": `${dx.toFixed(1)}px`,
      "--acs-dy": `${dy.toFixed(1)}px`,
      "--acs-start-scale": startScale.toFixed(3),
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

    const tIgnite = window.setTimeout(() => setPhase("ignite"), 660);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1900);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2000);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2120);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2600);

    return () => {
      window.clearTimeout(tIgnite);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`acs-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Deep Obsidian Charcoal & Subtle Warm Amber Surround */}
      <div className="acs-living-surround" />

      {/* Aspect-Locked 4:3 Acoustic Listening Room Stage */}
      <div className="acs-living-camera">
        <div className="acs-living-stage">
          {/* Flat Razor-Sharp Stage Motion Layer (Zero preserve-3d blur!) */}
          <div className="acs-stage-motion">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt=""
              decoding="sync"
              className={`acs-stage-photo${isCustomPhoto ? " is-custom" : ""}`}
              style={{ objectPosition: isCustomPhoto ? "center 26%" : "center 48%" }}
            />

            {/* Pre-show Dim Veil that Lifts Smoothly as Spotlights & Tube Amp Ignite */}
            <div className="acs-stage-dim" />

            {/* Living Stage Lighting Calibrated to Photo Coordinates */}
            {!isCustomPhoto ? (
              <>
                {/* 3 Ceiling Track Spotlights + Volumetric Warm Amber Light Cones */}
                <div className="acs-spot-cone c1" />
                <div className="acs-spot-cone c2" />
                <div className="acs-spot-cone c3" />
                <span className="acs-spot-bulb b1" />
                <span className="acs-spot-bulb b2" />
                <span className="acs-spot-bulb b3" />

                {/* Sculpted Walnut Waveform Wall Backlit Acoustic Resonance */}
                <div className="acs-waveform-halo" />

                {/* Left Cabinet Vacuum-Tube Amplifier Warm Filament Glow */}
                <div className="acs-tube-amp-glow" />
              </>
            ) : null}
          </div>

          {/* Sleek Anodized Top & Bottom Acoustic Shutters */}
          <div className="acs-shutter is-top" />
          <div className="acs-shutter is-bottom" />

          {/* Brushed-Silver Waveform Wax Seal + Expanding Concentric Acoustic Pulse Rings */}
          <div className="acs-soundcheck-hub">
            <span className="acs-wave-ring r1" />
            <span className="acs-wave-ring r2" />
            <span className="acs-wave-ring r3" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/acoustic-slate-wax-seal.png"
              alt=""
              className="acs-soundcheck-seal"
            />
          </div>

          <div className="acs-living-vignette" />
        </div>
      </div>

      {/* Anodized Obsidian & Brushed Aluminum Live Event Plaque */}
      <div className="acs-greeting-plaque">
        <span className="acs-greeting-live">
          <span className="acs-live-dot" />
          <span>{judulSampul}</span>
        </span>
        <strong className="acs-greeting-title">{namaEvent}</strong>
        <span className="acs-greeting-venue">{tempatSingkat}</span>
      </div>
    </div>
  );
}
