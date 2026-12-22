"use client";

import React, { useEffect, useRef, useState } from "react";

type CelestialPrinceOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

function CelestialPrinceDoorsInner({
  onDoorsPeak,
  onComplete,
}: {
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [stage, setStage] = useState<"closed" | "opening" | "fadeout">("closed");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  });

  useEffect(() => {
    const tOpen = window.setTimeout(() => setStage("opening"), 60);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 480);
    const tFade = window.setTimeout(() => setStage("fadeout"), 1260);
    const tDone = window.setTimeout(() => completeRef.current?.(), 1680);

    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`cpg-door-overlay${stage === "opening" ? " is-opening" : ""}${
        stage === "fadeout" ? " is-fadeout" : ""
      }`}
      aria-hidden="true"
    >
      {/* Warm champagne-gold starlight emerging behind the parting royal palace doors */}
      <div className="cpg-door-radiance" />

      {/* Left Starlit Palace Door Wing */}
      <div className="cpg-door-wing is-left">
        <div className="cpg-door-face" />
        <div className="cpg-door-gold-trim" />
      </div>

      {/* Right Starlit Palace Door Wing */}
      <div className="cpg-door-wing is-right">
        <div className="cpg-door-face" />
        <div className="cpg-door-gold-trim" />
      </div>
    </div>
  );
}

export function CelestialPrinceOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: CelestialPrinceOverlayProps) {
  if (!active) return null;
  return <CelestialPrinceDoorsInner onDoorsPeak={onDoorsPeak} onComplete={onComplete} />;
}
