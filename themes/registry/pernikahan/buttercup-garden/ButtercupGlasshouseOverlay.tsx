"use client";

import React, { useEffect, useRef, useState } from "react";

type ButtercupGlasshouseOverlayProps = {
  active: boolean;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const MEADOW_PETALS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  kind: i % 3 === 0 ? "leaf" : "buttercup",
  left: `${14 + ((i * 37) % 72)}%`,
  top: `${16 + ((i * 29) % 66)}%`,
  size: i % 3 === 0 ? 9 + (i % 3) * 2 : 7 + (i % 4) * 2.2,
  delay: `${0.36 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 10))}px`,
  driftY: `${18 + (i % 4) * 14}px`,
  rot: `${(i * 43) % 360}deg`,
}));

/**
 * Cinema-Grade HD 3D Hinged Perspective Sage-Green Botanical Conservatory Double Doors:
 * - Preloads the dead-center symmetrical 1:1 edge-to-edge architectural photograph
 *   (`/images/buttercup-garden-doors-hd.jpg`) on mount.
 * - Splits the photograph mathematically down the exact 50.0% vertical centerline across
 *   Left & Right 3D perspective hinged leaves (`perspective: 1700px`, `rotateY(±108deg)`).
 * - Phase 1 (0 -> 450ms): Closed HD sage-green Victorian conservatory French doors glide
 *   into frame with golden morning sunlight shimmering down the center seam; fires `onDoorsPeak()`.
 * - Phase 2 (450 -> 1640ms): Both conservatory doors swing wide open on their hinges as
 *   warm golden meadow daylight, buttercup petals, and sage leaves drift inward.
 * - Phase 3 (1640 -> 1980ms): Morning sunbeam veil dissolves cleanly into the Botanical Folio.
 */
export function ButtercupGlasshouseOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: ButtercupGlasshouseOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Preload HD sage-green English conservatory French double doors on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/buttercup-garden-doors-hd.jpg";
  }, []);

  useEffect(() => {
    if (!active) return;

    const rafStart = window.requestAnimationFrame(() => {
      setPhase("closing");
    });

    const tPeak = window.setTimeout(() => {
      peakRef.current?.();
      setPhase("opening");
    }, 450);

    const tFade = window.setTimeout(() => {
      setPhase("fading");
    }, 1640);

    const tDone = window.setTimeout(() => {
      setPhase("idle");
      completeRef.current?.();
    }, 1980);

    return () => {
      window.cancelAnimationFrame(rafStart);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, [active]);

  if (!active || phase === "idle") return null;

  return (
    <div className={`bg-door-stage is-${phase}`} aria-hidden="true">
      {/* Golden Morning Meadow Sunlight Bloom Spilling Through Parting Greenhouse Doors */}
      <div className="bg-door-light-spill" />
      <div className="bg-door-seam-glow" />

      {/* True 3D Perspective Hinged Sage-Green Conservatory Double Doors */}
      <div className="bg-door-portal">
        {/* LEFT HINGED CONSERVATORY DOOR LEAF (Exact [0%..50%]) */}
        <div className="bg-door-leaf is-left">
          <div className="bg-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/buttercup-garden-doors-hd.jpg"
              alt=""
              className="bg-door-img is-left"
              decoding="sync"
            />
            <div className="bg-door-shade" />
          </div>
          <div className="bg-door-sage-edge is-left" />
        </div>

        {/* RIGHT HINGED CONSERVATORY DOOR LEAF (Exact [50%..100%]) */}
        <div className="bg-door-leaf is-right">
          <div className="bg-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/buttercup-garden-doors-hd.jpg"
              alt=""
              className="bg-door-img is-right"
              decoding="sync"
            />
            <div className="bg-door-shade" />
          </div>
          <div className="bg-door-sage-edge is-right" />
        </div>
      </div>

      {/* Drifting Buttercup Yellow Petals & Soft Sage Botanical Leaves */}
      <div className="bg-door-petals">
        {MEADOW_PETALS.map((pt) => (
          <span
            key={pt.id}
            className={`bg-door-petal is-${pt.kind}`}
            style={
              {
                left: pt.left,
                top: pt.top,
                width: `${pt.size}px`,
                height: `${Math.round(pt.size * 0.72)}px`,
                animationDelay: pt.delay,
                "--bg-dx": pt.driftX,
                "--bg-dy": pt.driftY,
                "--bg-rot": pt.rot,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
