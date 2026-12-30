"use client";

import React, { useEffect, useRef, useState } from "react";
import { MarrakechStarHaloSvg } from "./MarrakechOrnamentsSvg";

type MarrakechMosaicOverlayProps = {
  active: boolean;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Stage = "idle" | "prism" | "glide" | "fadeout";

/**
 * Signature Marrakech Mosaic 7-Asset Opening (~2.75s):
 * "Stained-Glass Prism & Moorish Keyhole Glide"
 *
 * 1. "prism" (0–560ms): Sunlit Moroccan Riad courtyard gleams behind the carved Tadelakt
 *    Moorish horseshoe keyhole portal, flanked by the kumquat orange tree and mint tea tray.
 *    At the arch apex, the stained-glass Moroccan lantern illuminates inside a rotating
 *    8-point Zellige prism halo in turquoise, saffron, and warm apricot.
 * 2. "glide" (560–2080ms): Section 1 mounts seamlessly behind the portal at 740ms while the
 *    Zellige prism expands and dissolves, the stained-glass lantern rises gently, the Moorish
 *    keyhole portal glides past the camera, and the citrus tree & tea tray part wide.
 * 3. "fadeout" (2080–2750ms): Sunlit sandy-ivory haze dissolves cleanly to reveal the opened
 *    Marrakech Mosaic invitation sheet.
 */
export function MarrakechMosaicOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: MarrakechMosaicOverlayProps) {
  if (!active) return null;

  return <MarrakechKeyholePortalStage onDoorsPeak={onDoorsPeak} onComplete={onComplete} />;
}

function MarrakechKeyholePortalStage({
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
      const raf = window.requestAnimationFrame(() => setStage("glide"));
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

    const raf = window.requestAnimationFrame(() => setStage("prism"));
    const tGlide = window.setTimeout(() => setStage("glide"), 560);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 740);
    const tFade = window.setTimeout(() => setStage("fadeout"), 2080);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2750);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(tGlide);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div className={`mrm-portal-overlay is-${stage}`} aria-hidden="true" role="presentation">
      {/* Sunlit Moroccan Riad Courtyard & Zellige Reflecting Pool */}
      <div className="mrm-ov-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/marrakech-mosaic/mm-riad-world.jpg"
          alt=""
          className="mrm-ov-world-img"
        />
        <div className="mrm-ov-world-veil" />
      </div>

      {/* Rotating 8-Point Zellige Geometric Prism Burst */}
      <div className="mrm-ov-prism-burst">
        <MarrakechStarHaloSvg className="mrm-ov-prism-svg" />
      </div>

      {/* Center Stage Framing the Moorish Keyhole Arch + Stained-Glass Lantern + Foreground Props */}
      <div className="mrm-ov-stage">
        {/* Hanging Moroccan Stained-Glass Lantern */}
        <div className="mrm-ov-lantern-wrap">
          <div className="mrm-ov-lantern-halo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/marrakech-mosaic/mm-stained-lantern.png"
            alt=""
            className="mrm-ov-lantern-img"
          />
        </div>

        {/* Carved Tadelakt & Zellige Moorish Horseshoe Keyhole Portal */}
        <div className="mrm-ov-arch-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/marrakech-mosaic/mm-keyhole-portal.png"
            alt=""
            className="mrm-ov-arch-img"
          />
        </div>

        {/* Left Foreground Prop: Moroccan Kumquat Orange Tree in Zellige Pot */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/marrakech-mosaic/mm-orange-tree-left.png"
          alt=""
          className="mrm-ov-prop-left"
        />

        {/* Right Foreground Prop: Moroccan Mint Tea Set & Stained-Glass Table Lantern */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/marrakech-mosaic/mm-tea-tray-right.png"
          alt=""
          className="mrm-ov-prop-right"
        />
      </div>

      {/* Sunlit Warm Apricot-Ivory Unveil Wash */}
      <div className="mrm-ov-wash" />
    </div>
  );
}
