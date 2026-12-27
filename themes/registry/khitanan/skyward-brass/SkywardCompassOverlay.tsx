"use client";

import React, { useEffect, useRef, useState } from "react";

type SkywardCompassOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

function SkywardBiplaneFlightInner({
  origin,
  onDoorsPeak,
  onComplete,
}: {
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [stage, setStage] = useState<"ignite" | "approach" | "fadeout">("ignite");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  });

  useEffect(() => {
    // 0–320ms: Engine ignition, propeller revs up to full blur, subtle airframe rumble
    const tApproach = window.setTimeout(() => setStage("approach"), 320);
    // 1340ms: Peak fly-past right across the camera — mount Section 2 cleanly underneath
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1340);
    // 1540ms: Part sunlit clouds & fade overlay smoothly out
    const tFade = window.setTimeout(() => setStage("fadeout"), 1540);
    // 2020ms: Unmount cleanly
    const tDone = window.setTimeout(() => completeRef.current?.(), 2020);

    return () => {
      window.clearTimeout(tApproach);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  const originStyle = origin
    ? ({
        "--swb-origin-x": `${origin.x}px`,
        "--swb-origin-y": `${origin.y}px`,
      } as React.CSSProperties)
    : undefined;

  return (
    <div
      className={`swb-flight-overlay is-${stage}`}
      style={originStyle}
      aria-hidden="true"
    >
      {/* Dynamic Golden-Hour Sky & Mountain Horizon Backdrop That Rushes Past */}
      <div className="swb-flight-sky" />

      {/* Warm Sunlit Golden Glare Bursting From Behind the Biplane */}
      <div className="swb-flight-sunburst" />

      {/* Parting Volumetric Cloud Banks (Left & Right) */}
      <div className="swb-cloud-bank is-left" />
      <div className="swb-cloud-bank is-right" />

      {/* 3D Perspective Stage for the Living Vintage Biplane Approaching the Camera */}
      <div className="swb-plane-stage">
        <div className="swb-plane-flight-rig">
          <div className="swb-plane-rumble-wrap">
            {/* Twin Silky Wingtip Vapor Contrails Streaming Behind */}
            <span className="swb-contrail is-left" />
            <span className="swb-contrail is-right" />

            {/* Razor-Sharp Isolated Vintage Cream-Linen & Antique-Brass Biplane */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/skyward-brass-biplane-fly.png"
              alt=""
              className="swb-plane-sprite"
            />

            {/* Live High-Speed Spinning Brass & Wood Propeller Motion-Blur Disc */}
            <div className="swb-propeller-hub">
              <svg viewBox="0 0 120 120" className="swb-propeller-svg" aria-hidden="true">
                <defs>
                  <radialGradient id="swb-prop-disc" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(255, 245, 215, 0.9)" />
                    <stop offset="18%" stopColor="rgba(196, 152, 74, 0.55)" />
                    <stop offset="68%" stopColor="rgba(246, 224, 174, 0.24)" />
                    <stop offset="92%" stopColor="rgba(255, 248, 228, 0.42)" />
                    <stop offset="100%" stopColor="rgba(255, 248, 228, 0)" />
                  </radialGradient>
                </defs>
                {/* Soft circular motion-blur disc */}
                <circle cx="60" cy="60" r="56" fill="url(#swb-prop-disc)" />
                {/* Blurred high-RPM wooden blade streaks */}
                <path
                  d="M60 6 C66 28, 65 48, 60 60 C55 48, 54 28, 60 6 Z"
                  fill="rgba(128, 72, 34, 0.62)"
                />
                <path
                  d="M60 114 C54 92, 55 72, 60 60 C65 72, 66 92, 60 114 Z"
                  fill="rgba(128, 72, 34, 0.62)"
                />
                <path
                  d="M14 34 C32 42, 48 52, 60 60 C46 56, 28 48, 14 34 Z"
                  fill="rgba(255, 242, 206, 0.45)"
                />
                <path
                  d="M106 86 C88 78, 72 68, 60 60 C74 64, 92 72, 106 86 Z"
                  fill="rgba(255, 242, 206, 0.45)"
                />
                {/* Gleaming brass spinner cone center */}
                <circle cx="60" cy="60" r="7" fill="#D4AA5A" stroke="#FFF4D2" strokeWidth="1.5" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Warm Cloud-Light Veil at Fly-Past Peak Before Clean Reveal */}
      <div className="swb-flight-veil" />
    </div>
  );
}

export function SkywardCompassOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: SkywardCompassOverlayProps) {
  if (!active) return null;
  return (
    <SkywardBiplaneFlightInner
      origin={origin}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}
