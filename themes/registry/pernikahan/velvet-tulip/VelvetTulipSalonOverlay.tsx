"use client";

import React, { useEffect, useRef, useState } from "react";

type VelvetTulipSalonOverlayProps = {
  active: boolean;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const TULIP_PETALS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  kind: i % 3 === 0 ? "champagne" : "petal",
  left: `${14 + ((i * 37) % 72)}%`,
  top: `${16 + ((i * 29) % 66)}%`,
  size: i % 3 === 0 ? 5.5 + (i % 3) * 2 : 8.5 + (i % 4) * 2.2,
  delay: `${0.36 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 10))}px`,
  driftY: `${i % 3 === 0 ? -22 - (i % 4) * 12 : 22 + (i % 4) * 14}px`,
  rot: `${(i * 41) % 360}deg`,
}));

/**
 * Cinema-Grade HD 3D Hinged Perspective Parisian Dusty-Rose Salon French Double Doors:
 * - Preloads the dead-center symmetrical 1:1 edge-to-edge architectural photograph
 *   (`/images/velvet-tulip-doors-hd.jpg`) on mount.
 * - Splits the photograph mathematically down the exact 50.0% vertical centerline across
 *   Left & Right 3D perspective hinged leaves (`perspective: 1700px`, `rotateY(±108deg)`).
 * - Phase 1 (0 -> 450ms): Closed HD dusty-rose & champagne-gold Haussmann salon doors glide
 *   into frame with warm champagne daylight shimmering down the center seam; fires `onDoorsPeak()`.
 * - Phase 2 (450 -> 1640ms): Both French salon doors swing wide open on their hinges as
 *   warm Parisian daylight, velvet dusty-pink tulip petals, and champagne glints drift inward.
 * - Phase 3 (1640 -> 1980ms): Soft rosy-champagne sheen dissolves cleanly into the Salon Folio.
 */
export function VelvetTulipSalonOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: VelvetTulipSalonOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Preload HD dusty-rose Parisian Haussmann salon French double doors on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/velvet-tulip-doors-hd.jpg";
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
    <div className={`vt-door-stage is-${phase}`} aria-hidden="true">
      {/* Warm Rosy-Champagne Parisian Daylight Spill Through Opening French Doors */}
      <div className="vt-door-light-spill" />
      <div className="vt-door-seam-glow" />

      {/* True 3D Perspective Hinged Dusty-Rose Parisian Salon Double Doors */}
      <div className="vt-door-portal">
        {/* LEFT HINGED SALON DOOR LEAF (Exact [0%..50%]) */}
        <div className="vt-door-leaf is-left">
          <div className="vt-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/velvet-tulip-doors-hd.jpg"
              alt=""
              className="vt-door-img is-left"
              decoding="sync"
            />
            <div className="vt-door-shade" />
          </div>
          <div className="vt-door-gold-edge is-left" />
        </div>

        {/* RIGHT HINGED SALON DOOR LEAF (Exact [50%..100%]) */}
        <div className="vt-door-leaf is-right">
          <div className="vt-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/velvet-tulip-doors-hd.jpg"
              alt=""
              className="vt-door-img is-right"
              decoding="sync"
            />
            <div className="vt-door-shade" />
          </div>
          <div className="vt-door-gold-edge is-right" />
        </div>
      </div>

      {/* Drifting Dusty-Rose Tulip Petals & Champagne Gold Glints */}
      <div className="vt-door-petals">
        {TULIP_PETALS.map((pt) => (
          <span
            key={pt.id}
            className={`vt-door-petal is-${pt.kind}`}
            style={
              {
                left: pt.left,
                top: pt.top,
                width: `${pt.size}px`,
                height: pt.kind === "petal" ? `${Math.round(pt.size * 0.72)}px` : `${pt.size}px`,
                animationDelay: pt.delay,
                "--vt-dx": pt.driftX,
                "--vt-dy": pt.driftY,
                "--vt-rot": pt.rot,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
