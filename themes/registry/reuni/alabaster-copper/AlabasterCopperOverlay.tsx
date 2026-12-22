"use client";

import React, { useEffect, useRef, useState } from "react";

type AlabasterCopperOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type DoorPhase = "idle" | "closing" | "opening" | "fading";

const COPPER_MOTES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${16 + ((i * 37) % 68)}%`,
  top: `${14 + ((i * 29) % 70)}%`,
  size: 5 + (i % 4) * 2.2,
  delay: `${0.36 + (i % 6) * 0.08}s`,
  driftX: `${((i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 10))}px`,
  driftY: `${-22 - (i % 4) * 14}px`,
}));

/**
 * Cinema-Grade 3D Hinged Perspective Contemporary Art Museum Double Doors Engine:
 * - Preloads the photorealistic architectural stone-grey panel surface
 *   (`/images/alabaster-copper-stone-panel.jpg`) on mount.
 * - Renders twin monumental stone-grey & brushed-copper exhibition double doors with
 *   recessed sculptural alabaster inlays, warm fluted amber gallery glass vision slits,
 *   twin sculpted 3D brushed-copper pull bars right along the 50.0% center seam, and
 *   3D metallic copper edge thickness swinging wide in `perspective: 1700px; rotateY(±108deg)`.
 * - Phase 1 (0 -> 450ms): Closed gallery double doors glide into view with a luminous
 *   brushed-copper seam shimmer; fires `onDoorsPeak()`.
 * - Phase 2 (450 -> 1640ms): Both exhibition doors swing wide open on their hinges as
 *   warm museum spotlight bloom & brushed-copper dust motes spill into the gallery.
 * - Phase 3 (1640 -> 1980ms): Warm exhibition glow dissolves cleanly into the Catalogue.
 */
export function AlabasterCopperOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: AlabasterCopperOverlayProps) {
  const [phase, setPhase] = useState<DoorPhase>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Preload architectural stone gallery panel texture on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = new window.Image();
    preload.src = "/images/alabaster-copper-stone-panel.jpg";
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
    <div className={`aac-door-stage is-${phase}`} aria-hidden="true">
      {/* Warm Ochre & Brushed-Copper Museum Spotlight Spill */}
      <div className="aac-door-light-spill" />
      <div className="aac-door-seam-glow" />

      {/* True 3D Perspective Hinged Contemporary Museum Exhibition Double Doors */}
      <div className="aac-door-portal">
        {/* LEFT HINGED STONE & BRUSHED-COPPER GALLERY DOOR LEAF */}
        <div className="aac-door-leaf is-left">
          <div className="aac-door-face is-left">
            <div className="aac-door-stone-tex" />
            <div className="aac-door-copper-frame is-left">
              <div className="aac-door-vision-slit is-left" />
              <div className="aac-door-relief-arch is-left" />
            </div>
            <div className="aac-door-handle is-left" />
            <div className="aac-door-shade" />
          </div>
          <div className="aac-door-copper-edge is-left" />
        </div>

        {/* RIGHT HINGED STONE & BRUSHED-COPPER GALLERY DOOR LEAF */}
        <div className="aac-door-leaf is-right">
          <div className="aac-door-face is-right">
            <div className="aac-door-stone-tex" />
            <div className="aac-door-copper-frame is-right">
              <div className="aac-door-vision-slit is-right" />
              <div className="aac-door-relief-arch is-right" />
            </div>
            <div className="aac-door-handle is-right" />
            <div className="aac-door-shade" />
          </div>
          <div className="aac-door-copper-edge is-right" />
        </div>
      </div>

      {/* Subtle Drifting Brushed-Copper Museum Spotlight Motes */}
      <div className="aac-door-sparks">
        {COPPER_MOTES.map((sp) => (
          <span
            key={sp.id}
            className="aac-door-spark"
            style={
              {
                left: sp.left,
                top: sp.top,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
                "--aac-dx": sp.driftX,
                "--aac-dy": sp.driftY,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
