"use client";

import React, { useEffect, useRef, useState } from "react";

type CelestialTideOverlayProps = {
  active: boolean;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const CELESTIAL_SPARKS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  kind: i % 3 === 0 ? "pearl" : "star",
  left: `${14 + ((i * 37) % 72)}%`,
  top: `${14 + ((i * 29) % 68)}%`,
  size: i % 3 === 0 ? 5.5 + (i % 3) * 1.8 : 6 + (i % 4) * 2.2,
  delay: `${0.36 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 10))}px`,
  driftY: `${-24 - (i % 4) * 14}px`,
}));

/**
 * Cinema-Grade HD 3D Hinged Perspective Midnight-Navy & Gilded-Gold Seaside Pavilion Doors:
 * - Preloads the dead-center symmetrical 1:1 edge-to-edge architectural photograph
 *   (`/images/celestial-tide-doors-hd.jpg`) on mount.
 * - Splits the photograph mathematically down the exact 50.0% vertical centerline across
 *   Left & Right 3D perspective hinged leaves (`perspective: 1700px`, `rotateY(±108deg)`).
 * - Phase 1 (0 -> 450ms): Closed HD midnight-navy & brass compass double doors glide into
 *   frame as warm starlight-gold shimmers down the center seam; fires `onDoorsPeak()`.
 * - Phase 2 (450 -> 1640ms): Both pavilion doors swing wide open on their hinges while
 *   luminous moonlight-gold spill, stardust, and pearlescent glints wash across the threshold.
 * - Phase 3 (1640 -> 1980ms): Moonlit sheen dissolves cleanly into the Wedding Folio.
 */
export function CelestialTideOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: CelestialTideOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Preload HD midnight-navy & brass seaside pavilion doors on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/celestial-tide-doors-hd.jpg";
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
    <div className={`ct-door-stage is-${phase}`} aria-hidden="true">
      {/* Luminous Starlight-Gold & Moonlit Ocean Bloom Spilling Between Opening Doors */}
      <div className="ct-door-light-spill" />
      <div className="ct-door-seam-glow" />

      {/* True 3D Perspective Hinged Midnight-Navy & Brass Seaside Pavilion Double Doors */}
      <div className="ct-door-portal">
        {/* LEFT HINGED DOOR LEAF (Exact [0%..50%]) */}
        <div className="ct-door-leaf is-left">
          <div className="ct-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-tide-doors-hd.jpg"
              alt=""
              className="ct-door-img is-left"
              decoding="sync"
            />
            <div className="ct-door-shade" />
          </div>
          <div className="ct-door-gold-edge is-left" />
        </div>

        {/* RIGHT HINGED DOOR LEAF (Exact [50%..100%]) */}
        <div className="ct-door-leaf is-right">
          <div className="ct-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-tide-doors-hd.jpg"
              alt=""
              className="ct-door-img is-right"
              decoding="sync"
            />
            <div className="ct-door-shade" />
          </div>
          <div className="ct-door-gold-edge is-right" />
        </div>
      </div>

      {/* Drifting Celestial Gold Stardust & Luminous Pearl Motes */}
      <div className="ct-door-sparks">
        {CELESTIAL_SPARKS.map((sp) => (
          <span
            key={sp.id}
            className={`ct-door-spark is-${sp.kind}`}
            style={
              {
                left: sp.left,
                top: sp.top,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
                "--ct-dx": sp.driftX,
                "--ct-dy": sp.driftY,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
