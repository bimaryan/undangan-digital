"use client";

import React, { useEffect, useRef, useState } from "react";

type NocturnePatioOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const EDISON_BOKEH = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${16 + ((i * 37) % 68)}%`,
  top: `${14 + ((i * 29) % 68)}%`,
  size: 5 + (i % 4) * 2.6,
  delay: `${0.36 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (15 + (i % 5) * 9))}px`,
  driftY: `${-24 - (i % 4) * 15}px`,
}));

/**
 * Cinema-Grade HD 3D Hinged Perspective European Bistro French Doors Engine:
 * - Preloads the hyper-realistic 1:1 straight-on HD dark walnut & antique-brass
 *   bistro French double doors (`/images/nocturne-cafe-doors-hd.jpg`) on mount
 *   so frame 1 is instant & tack-sharp.
 * - Splits the photograph mathematically down the exact 50.0% centerline across
 *   Left & Right 3D perspective hinged leaves (`perspective: 1700px`, `rotateY(±108deg)`).
 * - Phase 1 (0 -> 450ms): Closed HD bistro doors glide crisply into full-screen with
 *   warm Edison candlelight glowing along the center seam; fires `onDoorsPeak()`.
 * - Phase 2 (450 -> 1640ms): Both French doors swing wide open in true 3D perspective
 *   as warm amber bistro candlelight & Edison fairy-light bokeh drift across the threshold.
 * - Phase 3 (1640 -> 1980ms): Warm coffeehouse amber glow dissolves cleanly into Section 2.
 */
export function NocturnePatioOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: NocturnePatioOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Preload HD walnut & brass French bistro doors texture on mount for instant opening
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/nocturne-cafe-doors-hd.jpg";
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
    <div className={`ncp-door-stage is-${phase}`} aria-hidden="true">
      {/* Warm Candlelit Bistro Amber Glow Spilling Through Parting Doors */}
      <div className="ncp-door-light-spill" />
      <div className="ncp-door-seam-glow" />

      {/* True 3D Perspective Hinged French Bistro Double Doors */}
      <div className="ncp-door-portal">
        {/* LEFT HINGED WALNUT & BRASS DOOR LEAF (Exact [0%..50%]) */}
        <div className="ncp-door-leaf is-left">
          <div className="ncp-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nocturne-cafe-doors-hd.jpg"
              alt=""
              className="ncp-door-img is-left"
              decoding="sync"
            />
            <div className="ncp-door-shade" />
          </div>
          <div className="ncp-door-brass-edge is-left" />
        </div>

        {/* RIGHT HINGED WALNUT & BRASS DOOR LEAF (Exact [50%..100%]) */}
        <div className="ncp-door-leaf is-right">
          <div className="ncp-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/nocturne-cafe-doors-hd.jpg"
              alt=""
              className="ncp-door-img is-right"
              decoding="sync"
            />
            <div className="ncp-door-shade" />
          </div>
          <div className="ncp-door-brass-edge is-right" />
        </div>
      </div>

      {/* Floating Warm Edison Patio Fairy-Light Bokeh */}
      <div className="ncp-door-sparks">
        {EDISON_BOKEH.map((sp) => (
          <span
            key={sp.id}
            className="ncp-door-spark"
            style={
              {
                left: sp.left,
                top: sp.top,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
                "--ncp-dx": sp.driftX,
                "--ncp-dy": sp.driftY,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
