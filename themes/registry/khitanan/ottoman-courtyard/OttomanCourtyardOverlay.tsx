"use client";

import React, { useEffect, useRef, useState } from "react";

type OttomanCourtyardOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
  heroImage?: string;
};

type Stage = "idle" | "latch" | "swing" | "fadeout";

/**
 * Signature Ottoman Courtyard Opening — True 3D Hinged Topkapi Imperial Walnut,
 * Mother-of-Pearl & Iznik Ceramic Double Palace Doors.
 *
 * 100% distinct architectural mechanic from Marrakech Mosaic (4-way Zellige diamond iris)
 * and Olive Grove & Lantern (3D approaching brass Fanoos lantern):
 * 1. "latch" (0–420ms): Razor-sharp photographic Ottoman Imperial walnut double doors inlaid
 *    with cobalt Iznik tulip tiles & gilded rosette seal cleanly along the vertical astragal,
 *    with warm Bosphorus golden morning light glowing along the center seam.
 * 2. "swing" (420–1560ms): Section 2 mounts behind the closed doors (500ms), then both solid
 *    3D hinged palace door leaves with carved walnut/brass thickness slabs swing wide open on
 *    true left & right hinges in 1450px 3D perspective, streaming sunlit Bosphorus morning light
 *    straight onto the opened Porcelain White khitanan sheet.
 * 3. "fadeout" (1560–1940ms): Golden doorway light dissolves cleanly and unmounts.
 *
 * Mounts inner stage only while active & uses useRef callbacks so 1-second countdown
 * re-renders NEVER cancel timers.
 */
export function OttomanCourtyardOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: OttomanCourtyardOverlayProps) {
  if (!active) return null;

  return (
    <OttomanPalaceDoorsStage
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function OttomanPalaceDoorsStage({
  onDoorsPeak,
  onComplete,
}: {
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [stage, setStage] = useState<Stage>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const raf = window.requestAnimationFrame(() => setStage("swing"));
      const tPeak = window.setTimeout(() => peakRef.current?.(), 140);
      const tFade = window.setTimeout(() => setStage("fadeout"), 240);
      const tDone = window.setTimeout(() => completeRef.current?.(), 460);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const raf = window.requestAnimationFrame(() => setStage("latch"));
    const tSwing = window.setTimeout(() => setStage("swing"), 420);
    // Mount opened Section 2 right behind the closed Topkapi doors as they begin swinging open!
    const tPeak = window.setTimeout(() => peakRef.current?.(), 480);
    const tFade = window.setTimeout(() => setStage("fadeout"), 1560);
    const tDone = window.setTimeout(() => completeRef.current?.(), 1940);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(tSwing);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`otc-doors-overlay is-${stage}`}
      aria-hidden="true"
      role="presentation"
    >
      {/* Golden Bosphorus Dawn Light Streaming Through the Center Seam As Doors Unlatch */}
      <div className="otc-doors-dawn-beam" />

      {/* 3D Perspective Hinged Palace Gate Stage */}
      <div className="otc-doors-portal">
        {/* Left Carved Walnut & Iznik Ceramic Hinged Door Leaf */}
        <div className="otc-door-leaf is-left">
          <div className="otc-door-face is-left" />
          <div className="otc-door-shade" />
          <div className="otc-door-thickness is-left" />
        </div>

        {/* Right Carved Walnut & Iznik Ceramic Hinged Door Leaf */}
        <div className="otc-door-leaf is-right">
          <div className="otc-door-face is-right" />
          <div className="otc-door-shade" />
          <div className="otc-door-thickness is-right" />
        </div>
      </div>

      {/* Sculpted Travertine Marble Palace Doorjamb Columns Framing Left & Right Hinges */}
      <div className="otc-door-jamb is-left" />
      <div className="otc-door-jamb is-right" />

      {/* Vertical Gilded Sunlight Crack Flare At Unlatch Moment */}
      <div className="otc-doors-seam-flare" />
    </div>
  );
}
