"use client";

import React, { useEffect, useRef, useState } from "react";

type NoirBallroomOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsClosed?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const CHANDELIER_SPARKS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${18 + ((i * 37) % 64)}%`,
  top: `${14 + ((i * 29) % 68)}%`,
  size: 5 + (i % 4) * 2.5,
  delay: `${0.38 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 10))}px`,
  driftY: `${-26 - (i % 4) * 16}px`,
}));

/**
 * Cinema-Grade HD 3D Hinged Perspective Art Deco Grand Ballroom Doors Engine:
 * - Preloads the hyper-realistic 1:1 straight-on HD Art Deco double-door photograph
 *   (`/images/noir-gala-doors-hd.jpg`) so frame 1 is instant with zero flash.
 * - Splits the image mathematically down the exact 50.0% vertical centerline across
 *   Left & Right 3D perspective door leaves (`perspective: 1700px`, `rotateY(±108deg)`).
 * - Phase 1 (0 -> 450ms): Closed HD obsidian-and-brass doors glide crisply into full-screen
 *   with a glowing golden hairline light seal; fires `onDoorsClosed()` so Section 2 mounts behind.
 * - Phase 2 (470 -> 1660ms): Both heavy doors swing open in true 3D perspective as volumetric
 *   warm golden chandelier light spills through the widening ballroom portal & sparkles drift.
 * - Phase 3 (1660 -> 1980ms): Golden veil dissolves cleanly into the illuminated Gala Programme.
 */
export function NoirBallroomOverlay({
  active,
  onDoorsClosed,
  onComplete,
}: NoirBallroomOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const onClosedRef = useRef(onDoorsClosed);
  const onDoneRef = useRef(onComplete);

  useEffect(() => {
    onClosedRef.current = onDoorsClosed;
    onDoneRef.current = onComplete;
  }, [onDoorsClosed, onComplete]);

  // Preload HD Art Deco ballroom door texture ahead of click for instant 60–120fps reveal
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/noir-gala-doors-hd.jpg";
  }, []);

  useEffect(() => {
    if (!active) return;

    const rafStart = window.requestAnimationFrame(() => {
      setPhase("closing");
    });

    const tClosed = window.setTimeout(() => {
      onClosedRef.current?.();
      setPhase("opening");
    }, 450);

    const tFade = window.setTimeout(() => {
      setPhase("fading");
    }, 1640);

    const tDone = window.setTimeout(() => {
      setPhase("idle");
      onDoneRef.current?.();
    }, 1980);

    return () => {
      window.cancelAnimationFrame(rafStart);
      window.clearTimeout(tClosed);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, [active]);

  if (!active || phase === "idle") return null;

  return (
    <div
      className={`ngs-door-stage is-${phase}`}
      aria-hidden="true"
    >
      {/* Warm Volumetric Golden Ballroom Chandelier Light Spill Behind Parting Doors */}
      <div className="ngs-door-light-spill" />
      <div className="ngs-door-seam-glow" />

      {/* 3D Perspective Hinged Double Doors Container */}
      <div className="ngs-door-portal">
        {/* LEFT HINGED DOOR LEAF (Exact [0%..50%] of HD Symmetrical Art Deco Doors) */}
        <div className="ngs-door-leaf is-left">
          <div className="ngs-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/noir-gala-doors-hd.jpg"
              alt=""
              className="ngs-door-img is-left"
              decoding="sync"
            />
            <div className="ngs-door-shade" />
          </div>
          <div className="ngs-door-brass-edge is-left" />
        </div>

        {/* RIGHT HINGED DOOR LEAF (Exact [50%..100%] of HD Symmetrical Art Deco Doors) */}
        <div className="ngs-door-leaf is-right">
          <div className="ngs-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/noir-gala-doors-hd.jpg"
              alt=""
              className="ngs-door-img is-right"
              decoding="sync"
            />
            <div className="ngs-door-shade" />
          </div>
          <div className="ngs-door-brass-edge is-right" />
        </div>
      </div>

      {/* Floating Crystal Chandelier Champagne-Gold Bokeh Sparkles */}
      <div className="ngs-door-sparks">
        {CHANDELIER_SPARKS.map((sp) => (
          <span
            key={sp.id}
            className="ngs-door-spark"
            style={
              {
                left: sp.left,
                top: sp.top,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
                "--ngs-dx": sp.driftX,
                "--ngs-dy": sp.driftY,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
