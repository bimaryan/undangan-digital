"use client";

import React, { useEffect, useRef, useState } from "react";

type TwilightSkylineOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onSkylinePeak?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const FAIRY_LIGHTS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${16 + ((i * 37) % 68)}%`,
  top: `${14 + ((i * 29) % 68)}%`,
  size: 5 + (i % 4) * 2.6,
  delay: `${0.36 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 10))}px`,
  driftY: `${-26 - (i % 4) * 16}px`,
}));

/**
 * Cinema-Grade HD 3D Hinged Perspective Penthouse Rooftop Terrace Doors Engine:
 * - Preloads the hyper-realistic 1:1 straight-on HD beveled glass & brushed-brass
 *   penthouse French double doors (`/images/twilight-skyline-doors-hd.jpg`) on mount
 *   so frame 1 is instant & tack-sharp.
 * - Splits the image mathematically down the exact 50.0% vertical centerline across
 *   Left & Right 3D perspective door leaves (`perspective: 1700px`, `rotateY(±108deg)`).
 * - Phase 1 (0 -> 450ms): Closed HD glass & brass penthouse doors glide crisply into
 *   view with a warm twilight amber glint along the center seam; fires `onSkylinePeak()`.
 * - Phase 2 (450 -> 1640ms): Both architectural French doors swing wide open in true 3D
 *   perspective as warm golden sunset/citylight glow and rooftop fairy-light bokeh spill out.
 * - Phase 3 (1640 -> 1980ms): Warm twilight glow dissolves cleanly into the Night Guide.
 */
export function TwilightSkylineOverlay({
  active,
  onSkylinePeak,
  onComplete,
}: TwilightSkylineOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const peakRef = useRef(onSkylinePeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onSkylinePeak;
    completeRef.current = onComplete;
  }, [onSkylinePeak, onComplete]);

  // Eagerly preload HD penthouse doors texture on mount for instant zero-flash opening
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/twilight-skyline-doors-hd.jpg";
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
    <div className={`tsg-door-stage is-${phase}`} aria-hidden="true">
      {/* Warm Golden Twilight Sunset & Citylight Bloom Spilling Through Parting Doors */}
      <div className="tsg-door-light-spill" />
      <div className="tsg-door-seam-glow" />

      {/* True 3D Perspective Hinged Penthouse Double Doors */}
      <div className="tsg-door-portal">
        {/* LEFT HINGED GLASS & BRASS DOOR LEAF (Exact [0%..50%]) */}
        <div className="tsg-door-leaf is-left">
          <div className="tsg-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/twilight-skyline-doors-hd.jpg"
              alt=""
              className="tsg-door-img is-left"
              decoding="sync"
            />
            <div className="tsg-door-shade" />
          </div>
          <div className="tsg-door-brass-edge is-left" />
        </div>

        {/* RIGHT HINGED GLASS & BRASS DOOR LEAF (Exact [50%..100%]) */}
        <div className="tsg-door-leaf is-right">
          <div className="tsg-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/twilight-skyline-doors-hd.jpg"
              alt=""
              className="tsg-door-img is-right"
              decoding="sync"
            />
            <div className="tsg-door-shade" />
          </div>
          <div className="tsg-door-brass-edge is-right" />
        </div>
      </div>

      {/* Floating Warm Rooftop Fairy-Light Bokeh Motes */}
      <div className="tsg-door-sparks">
        {FAIRY_LIGHTS.map((sp) => (
          <span
            key={sp.id}
            className="tsg-door-spark"
            style={
              {
                left: sp.left,
                top: sp.top,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
                "--tsg-dx": sp.driftX,
                "--tsg-dy": sp.driftY,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
