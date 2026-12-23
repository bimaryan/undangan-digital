"use client";

import React, { useEffect, useRef, useState } from "react";

type HarvestHearthOverlayProps = {
  active: boolean;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Stage = "idle" | "seal" | "unfold" | "fadeout";

/**
 * Signature Harvest & Hearth Opening — Vertical 3D Forest-Moss Wax-Sealed Gratitude
 * Envelope Unfold & Warm Golden Hearth Glow.
 *
 * 100% unique mechanic across ALL categories & themes:
 * 1. "seal" (0–460ms): A textured matte Forest-Moss gratitude envelope closes cleanly over
 *    the smoked-oak tabletop, sealed dead-center by the real studio-photographed Antique-Gold
 *    Wheat Sheaf & Crescent Wax Seal glowing with warm hearth amber light.
 * 2. "unfold" (460–1520ms): The embossed gold wheat wax seal unlocks with warm honey-gold
 *    hearth radiance; the upper triangular Forest-Moss envelope flap flips UPWARD in true 3D
 *    (`rotateX(165deg)`, `perspective: 1200px`) revealing its gilded geometric wheat-star
 *    liner while the lower moss pocket glides DOWNWARD, uncovering Section 2 cleanly underneath.
 * 3. "fadeout" (1520–1880ms): Warm golden hearth light dissolves cleanly and unmounts.
 *
 * Mounts inner stage only while active & stores callbacks in useRef so 1-second countdown
 * re-renders NEVER cancel timers.
 */
export function HarvestHearthOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: HarvestHearthOverlayProps) {
  if (!active) return null;

  return (
    <HarvestEnvelopeStage
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function HarvestEnvelopeStage({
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
      const raf = window.requestAnimationFrame(() => setStage("unfold"));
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

    const raf = window.requestAnimationFrame(() => setStage("seal"));
    const tUnfold = window.setTimeout(() => setStage("unfold"), 460);
    // Mount Section 2 right behind the folded envelope just as the top flap & bottom pocket part
    const tPeak = window.setTimeout(() => peakRef.current?.(), 540);
    const tFade = window.setTimeout(() => setStage("fadeout"), 1520);
    const tDone = window.setTimeout(() => completeRef.current?.(), 1880);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(tUnfold);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`hvh-env-overlay is-${stage}`}
      aria-hidden="true"
      role="presentation"
    >
      {/* Warm Golden Hearth Candlelight Radiance Behind the Unfolding Envelope */}
      <div className="hvh-env-hearth-glow" />

      {/* 3D Perspective Stage for Vertical Envelope Unfold */}
      <div className="hvh-env-stage">
        {/* Lower Forest-Moss Matte Envelope Pocket Gliding Downward */}
        <div className="hvh-env-pocket">
          <div className="hvh-env-pocket-trim" />
          <svg
            viewBox="0 0 600 180"
            preserveAspectRatio="none"
            className="hvh-env-pocket-filigree"
            aria-hidden="true"
          >
            <path
              d="M0 10 L300 132 L600 10"
              stroke="#E4B55A"
              strokeWidth="1.8"
              strokeOpacity="0.65"
              fill="none"
            />
            <path
              d="M0 24 L300 144 L600 24"
              stroke="#F3D68D"
              strokeWidth="0.9"
              strokeDasharray="6 6"
              strokeOpacity="0.45"
              fill="none"
            />
          </svg>
        </div>

        {/* Upper Forest-Moss Matte Envelope Flap Flipping Upward in 3D (rotateX) */}
        <div className="hvh-env-flap-hinge">
          <div className="hvh-env-flap-outer">
            {/* Delicate Gilded Wheat & Geometric Star Foil Pattern Along Flap */}
            <svg
              viewBox="0 0 600 320"
              preserveAspectRatio="none"
              className="hvh-env-flap-svg"
              aria-hidden="true"
            >
              <polygon
                points="0,0 600,0 300,305"
                fill="url(#hvhFlapMoss)"
                stroke="#DFB054"
                strokeWidth="2.5"
              />
              <polygon
                points="22,8 578,8 300,286"
                fill="none"
                stroke="#F3D68D"
                strokeWidth="1.1"
                strokeDasharray="6 6"
                strokeOpacity="0.62"
              />
              <defs>
                <linearGradient id="hvhFlapMoss" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#263B2A" />
                  <stop offset="52%" stopColor="#324B36" />
                  <stop offset="100%" stopColor="#1E3022" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          {/* Inner Backside of Flap: Honey-Gold Geometric Star & Wheat Envelope Liner */}
          <div className="hvh-env-flap-liner" />
        </div>

        {/* Real Studio-Photographed Antique-Gold Wheat Sheaf & Crescent Wax Seal */}
        <div className="hvh-env-seal-rig">
          <div className="hvh-env-seal-halo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/harvest-hearth-wax-seal.png"
            alt=""
            className="hvh-env-seal-photo"
          />
          <span className="hvh-env-seal-caption">الْحَمْدُ لِلَّهِ</span>
        </div>
      </div>
    </div>
  );
}
