"use client";

import React, { useEffect, useRef, useState } from "react";

type NusantaraPendopoOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

function NusantaraPendopoDoorsInner({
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
      className={`nrh-door-overlay${stage === "opening" ? " is-opening" : ""}${
        stage === "fadeout" ? " is-fadeout" : ""
      }`}
      aria-hidden="true"
    >
      {/* Warm antique-gold pendopo lantern glow behind the parting emerald doors */}
      <div className="nrh-door-radiance" />

      {/* Left Emerald & Carved Teak Keraton Door Wing */}
      <div className="nrh-door-wing is-left">
        <div className="nrh-door-face" />
        <div className="nrh-door-gold-trim" />
      </div>

      {/* Right Emerald & Carved Teak Keraton Door Wing */}
      <div className="nrh-door-wing is-right">
        <div className="nrh-door-face" />
        <div className="nrh-door-gold-trim" />
      </div>
    </div>
  );
}

export function NusantaraPendopoOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: NusantaraPendopoOverlayProps) {
  if (!active) return null;
  return <NusantaraPendopoDoorsInner onDoorsPeak={onDoorsPeak} onComplete={onComplete} />;
}
