"use client";

import React, { useEffect, useRef, useState } from "react";

type ColonialShutterOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const COURTYARD_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  kind: i % 3 === 0 ? "brass" : "petal",
  left: `${14 + ((i * 37) % 72)}%`,
  top: `${16 + ((i * 29) % 66)}%`,
  size: i % 3 === 0 ? 5 + (i % 3) * 2.2 : 8 + (i % 4) * 2.2,
  delay: `${0.38 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 11))}px`,
  driftY: `${i % 3 === 0 ? -24 - (i % 4) * 14 : 26 + (i % 4) * 16}px`,
  rot: `${(i * 41) % 360}deg`,
}));

/**
 * Cinema-Grade HD 3D Hinged Perspective Colonial Villa Louvered & Glass Double Doors Engine:
 * - Preloads the straight-on symmetrical edge-to-edge olive-sage wooden krepyak & beveled-glass
 *   colonial double doors (`/images/colonial-garden-doors-hd.jpg`) on mount.
 * - Splits the photograph mathematically down the exact 50.0% vertical centerline across
 *   Left & Right 3D perspective hinged leaves (`perspective: 1700px`, `rotateY(±108deg)`).
 * - Phase 1 (0 -> 450ms): Closed HD olive-sage wooden colonial doors glide smoothly into view
 *   as warm brass veranda sunlight shimmers down the center seam; fires `onDoorsPeak()`.
 * - Phase 2 (450 -> 1640ms): Both colonial doors swing wide open on their brass hinges in true
 *   3D perspective while golden tropical courtyard daylight & bougainvillea petals spill inward.
 * - Phase 3 (1640 -> 1980ms): Warm sunlit veil dissolves cleanly into the Botanical Almanac.
 */
export function ColonialShutterOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: ColonialShutterOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Preload HD colonial olive-sage wooden double doors on mount for instant transition
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/colonial-garden-doors-hd.jpg";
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
    <div className={`cgr-door-stage is-${phase}`} aria-hidden="true">
      {/* Warm Golden Veranda Morning Sunlight Bloom Spilling Through Parting Doors */}
      <div className="cgr-door-light-spill" />
      <div className="cgr-door-seam-glow" />

      {/* True 3D Perspective Hinged Colonial Olive-Sage Double Doors */}
      <div className="cgr-door-portal">
        {/* LEFT HINGED COLONIAL DOOR LEAF (Exact [0%..50%]) */}
        <div className="cgr-door-leaf is-left">
          <div className="cgr-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/colonial-garden-doors-hd.jpg"
              alt=""
              className="cgr-door-img is-left"
              decoding="sync"
            />
            <div className="cgr-door-shade" />
          </div>
          <div className="cgr-door-brass-edge is-left" />
        </div>

        {/* RIGHT HINGED COLONIAL DOOR LEAF (Exact [50%..100%]) */}
        <div className="cgr-door-leaf is-right">
          <div className="cgr-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/colonial-garden-doors-hd.jpg"
              alt=""
              className="cgr-door-img is-right"
              decoding="sync"
            />
            <div className="cgr-door-shade" />
          </div>
          <div className="cgr-door-brass-edge is-right" />
        </div>
      </div>

      {/* Subtle Drifting Bougainvillea Petals & Warm Antique Brass Glints */}
      <div className="cgr-door-particles">
        {COURTYARD_PARTICLES.map((pt) => (
          <span
            key={pt.id}
            className={`cgr-door-particle is-${pt.kind}`}
            style={
              {
                left: pt.left,
                top: pt.top,
                width: `${pt.size}px`,
                height: pt.kind === "petal" ? `${Math.round(pt.size * 0.65)}px` : `${pt.size}px`,
                animationDelay: pt.delay,
                "--cgr-dx": pt.driftX,
                "--cgr-dy": pt.driftY,
                "--cgr-rot": pt.rot,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
