"use client";

import React, { useEffect, useRef, useState } from "react";

type AtriumGlassOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const PLATINUM_GLINTS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${16 + ((i * 37) % 68)}%`,
  top: `${14 + ((i * 29) % 68)}%`,
  size: 5 + (i % 4) * 2.4,
  delay: `${0.36 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (15 + (i % 5) * 9))}px`,
  driftY: `${-22 - (i % 4) * 14}px`,
}));

/**
 * Cinema-Grade HD 3D Hinged Perspective Modern Corporate Glass Atrium Doors Engine:
 * - Preloads the hyper-realistic 1:1 edge-to-edge straight-on brushed-platinum & glass
 *   corporate atrium double doors (`/images/atrium-silver-doors-hd.jpg`) on mount.
 * - Splits the photograph mathematically down the exact 50.0% vertical centerline across
 *   Left & Right 3D perspective hinged leaves (`perspective: 1700px`, `rotateY(±108deg)`).
 * - Phase 1 (0 -> 450ms): Closed HD glass & brushed-silver doors glide crisply into view
 *   with a bright daylight platinum glint along the center seam; fires `onDoorsPeak()`.
 * - Phase 2 (450 -> 1640ms): Both modern glass doors swing wide open in true 3D perspective
 *   as crisp architectural daylight & subtle platinum glints flood the threshold.
 * - Phase 3 (1640 -> 1980ms): Bright daylight sheen dissolves cleanly into the Summit Dossier.
 */
export function AtriumGlassOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: AtriumGlassOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Preload HD brushed-silver corporate glass atrium doors on mount for instant reveal
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/atrium-silver-doors-hd.jpg";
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
    <div className={`ass-door-stage is-${phase}`} aria-hidden="true">
      {/* Crisp Bright Architectural Daylight Bloom Spilling Through Parting Glass Doors */}
      <div className="ass-door-light-spill" />
      <div className="ass-door-seam-glow" />

      {/* True 3D Perspective Hinged Corporate Glass Atrium Double Doors */}
      <div className="ass-door-portal">
        {/* LEFT HINGED BRUSHED-SILVER & GLASS DOOR LEAF (Exact [0%..50%]) */}
        <div className="ass-door-leaf is-left">
          <div className="ass-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/atrium-silver-doors-hd.jpg"
              alt=""
              className="ass-door-img is-left"
              decoding="sync"
            />
            <div className="ass-door-shade" />
          </div>
          <div className="ass-door-silver-edge is-left" />
        </div>

        {/* RIGHT HINGED BRUSHED-SILVER & GLASS DOOR LEAF (Exact [50%..100%]) */}
        <div className="ass-door-leaf is-right">
          <div className="ass-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/atrium-silver-doors-hd.jpg"
              alt=""
              className="ass-door-img is-right"
              decoding="sync"
            />
            <div className="ass-door-shade" />
          </div>
          <div className="ass-door-silver-edge is-right" />
        </div>
      </div>

      {/* Subtle Drifting Crisp Silver-Daylight Sun Glints */}
      <div className="ass-door-sparks">
        {PLATINUM_GLINTS.map((sp) => (
          <span
            key={sp.id}
            className="ass-door-spark"
            style={
              {
                left: sp.left,
                top: sp.top,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
                "--ass-dx": sp.driftX,
                "--ass-dy": sp.driftY,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
