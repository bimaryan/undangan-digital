"use client";

import React, { useEffect, useRef, useState } from "react";
import { SkywardCompassDialRingSvg } from "./SkywardOrnamentsSvg";

type SkywardCompassOverlayProps = {
  active: boolean;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Stage = "idle" | "lock" | "takeoff" | "fadeout";

/**
 * Signature Skyward & Brass 7-Asset Opening (~2.75s):
 * "Compass Lock & Biplane Skyward Takeoff"
 *
 * 1. "lock" (0–560ms): Sunlit mountain & cloud pavilion terrace shines through the
 *    riveted brass truss & cognac leather hangar arch, flanked by cognac aviator trunks
 *    and the antique brass globe & pocket compass. Behind the biplane, the 360° brass
 *    compass bearing ring illuminates and locks heading.
 * 2. "takeoff" (560–2080ms): Section 1 mounts cleanly underneath at 740ms while the
 *    vintage slate-blue & brass biplane climbs gracefully skyward across the arch, the
 *    compass dial spins outward, the riveted brass hangar portal scales past the viewer,
 *    and the aviator trunks & brass globe glide wide to unveil the sunlit sky horizon.
 * 3. "fadeout" (2080–2750ms): Golden cloud-break light dissolves cleanly to unveil the
 *    opened Skyward & Brass invitation sheet.
 */
export function SkywardCompassOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: SkywardCompassOverlayProps) {
  if (!active) return null;

  return <SkywardTakeoffStage onDoorsPeak={onDoorsPeak} onComplete={onComplete} />;
}

function SkywardTakeoffStage({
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
      const raf = window.requestAnimationFrame(() => setStage("takeoff"));
      const tPeak = window.setTimeout(() => peakRef.current?.(), 140);
      const tFade = window.setTimeout(() => setStage("fadeout"), 280);
      const tDone = window.setTimeout(() => completeRef.current?.(), 540);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const raf = window.requestAnimationFrame(() => setStage("lock"));
    const tTakeoff = window.setTimeout(() => setStage("takeoff"), 560);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 740);
    const tFade = window.setTimeout(() => setStage("fadeout"), 2080);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2750);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(tTakeoff);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div className={`swb-portal-overlay is-${stage}`} aria-hidden="true" role="presentation">
      {/* Sunlit Mountain Horizon & Golden Morning Clouds World */}
      <div className="swb-ov-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/skyward-brass/sb-skyward-world.jpg"
          alt=""
          className="swb-ov-world-img"
        />
        <div className="swb-ov-world-veil" />
      </div>

      {/* Rotating 360° Vintage Brass Compass Bearing Dial */}
      <div className="swb-ov-compass-ring">
        <SkywardCompassDialRingSvg className="swb-ov-compass-svg" />
      </div>

      {/* Center Stage: Riveted Brass Hangar Portal + Soaring Vintage Biplane + Aviator Props */}
      <div className="swb-ov-stage">
        {/* Riveted Antique Brass & Cognac Leather Hangar Arch */}
        <div className="swb-ov-arch-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/skyward-brass/sb-hangar-portal.png"
            alt=""
            className="swb-ov-arch-img"
          />
        </div>

        {/* Hero Centerpiece: Classic Slate-Blue & Brass Biplane Climbing Skyward */}
        <div className="swb-ov-biplane-wrap">
          <div className="swb-ov-biplane-glow" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/skyward-brass/sb-vintage-biplane.png"
            alt=""
            className="swb-ov-biplane-img"
          />
        </div>

        {/* Left Foreground Prop: Cognac Leather Aviator Trunks & Goggles */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/skyward-brass/sb-leather-trunk-left.png"
          alt=""
          className="swb-ov-prop-left"
        />

        {/* Right Foreground Prop: Antique Brass Globe, Spyglass & Pocket Compass */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/skyward-brass/sb-brass-globe-right.png"
          alt=""
          className="swb-ov-prop-right"
        />
      </div>

      {/* Golden Morning Cloud-Break Unveil Wash */}
      <div className="swb-ov-wash" />
    </div>
  );
}
