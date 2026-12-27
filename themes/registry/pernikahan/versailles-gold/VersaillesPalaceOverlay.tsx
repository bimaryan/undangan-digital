"use client";

import React, { useEffect, useRef, useState } from "react";

type VersaillesPalaceOverlayProps = {
  active: boolean;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const GOLD_LEAF_SPARKS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${14 + ((i * 37) % 72)}%`,
  top: `${14 + ((i * 29) % 68)}%`,
  size: 5 + (i % 4) * 2.4,
  delay: `${0.36 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 10))}px`,
  driftY: `${-24 - (i % 4) * 14}px`,
}));

/**
 * Cinema-Grade HD 3D Hinged Perspective Jet-Black & 24K Gold Versailles Palace Double Doors:
 * - Preloads the dead-center symmetrical 1:1 edge-to-edge architectural photograph
 *   (`/images/versailles-gold-doors-hd.jpg`) on mount.
 * - Splits the photograph mathematically down the exact 50.0% vertical centerline across
 *   Left & Right 3D perspective hinged leaves (`perspective: 1700px`, `rotateY(±108deg)`).
 * - Phase 1 (0 -> 450ms): Closed HD jet-black & sculpted 24K gold Baroque palace doors glide
 *   into frame with radiant chandelier gold shimmering down the center seam; fires `onDoorsPeak()`.
 * - Phase 2 (450 -> 1640ms): Both palace doors swing wide open on their hinges as grand
 *   golden chandelier light & floating 24K gold leaf dust spill into the Hall of Mirrors.
 * - Phase 3 (1640 -> 1980ms): Radiant golden veil dissolves cleanly into the Royal Folio.
 */
export function VersaillesPalaceOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: VersaillesPalaceOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Preload HD jet-black & 24K gold Versailles palace double doors on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/versailles-gold-doors-hd.jpg";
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
    <div className={`vg-door-stage is-${phase}`} aria-hidden="true">
      {/* Radiant 24K Chandelier Gold Light Bloom Spilling Between Opening Palace Doors */}
      <div className="vg-door-light-spill" />
      <div className="vg-door-seam-glow" />

      {/* True 3D Perspective Hinged Versailles Palace Double Doors */}
      <div className="vg-door-portal">
        {/* LEFT HINGED PALACE DOOR LEAF (Exact [0%..50%]) */}
        <div className="vg-door-leaf is-left">
          <div className="vg-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/versailles-gold-doors-hd.jpg"
              alt=""
              className="vg-door-img is-left"
              decoding="sync"
            />
            <div className="vg-door-shade" />
          </div>
          <div className="vg-door-gold-edge is-left" />
        </div>

        {/* RIGHT HINGED PALACE DOOR LEAF (Exact [50%..100%]) */}
        <div className="vg-door-leaf is-right">
          <div className="vg-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/versailles-gold-doors-hd.jpg"
              alt=""
              className="vg-door-img is-right"
              decoding="sync"
            />
            <div className="vg-door-shade" />
          </div>
          <div className="vg-door-gold-edge is-right" />
        </div>
      </div>

      {/* Floating 24K Gold Leaf Dust & Chandelier Shimmer */}
      <div className="vg-door-sparks">
        {GOLD_LEAF_SPARKS.map((sp) => (
          <span
            key={sp.id}
            className="vg-door-spark"
            style={
              {
                left: sp.left,
                top: sp.top,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
                "--vg-dx": sp.driftX,
                "--vg-dy": sp.driftY,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
