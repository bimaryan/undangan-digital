"use client";

import React, { useEffect, useRef, useState } from "react";

type BiruLavenderDoorsOverlayProps = {
  open: boolean;
  contained?: boolean;
  onComplete: () => void;
};

function BiruLavenderDoorsInner({
  contained = false,
  onComplete,
}: {
  contained?: boolean;
  onComplete: () => void;
}) {
  const [stage, setStage] = useState<"closed" | "opening" | "fadeout">("closed");
  const completeRef = useRef(onComplete);

  useEffect(() => {
    completeRef.current = onComplete;
  });

  useEffect(() => {
    const tOpen = window.setTimeout(() => setStage("opening"), 60);
    const tFade = window.setTimeout(() => setStage("fadeout"), 1280);
    const tDone = window.setTimeout(() => completeRef.current(), 1680);

    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`bl-door-overlay${contained ? " is-contained" : ""}${
        stage === "opening" ? " is-opening" : ""
      }${stage === "fadeout" ? " is-fadeout" : ""}`}
      aria-hidden="true"
    >
      {/* Morning periwinkle-lavender sanctuary radiance emerging behind the parting conservatory doors */}
      <div className="bl-door-radiance" />

      {/* Left Conservatory Double Door Wing */}
      <div className="bl-door-wing is-left">
        <div className="bl-door-face" />
        <div className="bl-door-silver-trim" />
      </div>

      {/* Right Conservatory Double Door Wing */}
      <div className="bl-door-wing is-right">
        <div className="bl-door-face" />
        <div className="bl-door-silver-trim" />
      </div>
    </div>
  );
}

export function BiruLavenderDoorsOverlay({
  open,
  contained = false,
  onComplete,
}: BiruLavenderDoorsOverlayProps) {
  if (!open) return null;
  return <BiruLavenderDoorsInner contained={contained} onComplete={onComplete} />;
}
