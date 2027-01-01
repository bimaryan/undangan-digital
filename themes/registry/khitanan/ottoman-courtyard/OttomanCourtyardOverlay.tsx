"use client";

import React, { useEffect, useRef, useState } from "react";

type OttomanCourtyardOverlayProps = {
  active: boolean;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Stage = "idle" | "glow" | "part" | "fadeout";

/**
 * Signature Ottoman Courtyard 7-Asset Opening (~2.75s):
 * "Mosaic Lantern Illumination & Iznik Courtyard Glide"
 *
 * 1. "glow" (0–540ms): The sunlit Ottoman palace courtyard stands framed inside the
 *    hand-painted Iznik ceramic pointed arch, flanked by the coral-tulip Iznik vase &
 *    brass Turkish ibrik tray. At the arch apex, the Turkish mosaic lantern illuminates
 *    with a radiant turquoise-and-gold morning halo.
 * 2. "part" (540–2080ms): Section 1 mounts cleanly behind the portal at 720ms while the
 *    mosaic lantern ascends in a warm Bosphorus sunrise burst, the Iznik ceramic arch
 *    scales smoothly past the camera, and the foreground vase & ibrik part wide to reveal
 *    the marble courtyard & Blue Mosque domes.
 * 3. "fadeout" (2080–2750ms): Morning golden haze dissolves cleanly to unveil the opened
 *    Ottoman Courtyard invitation sheet.
 */
export function OttomanCourtyardOverlay({
  active,
  onDoorsPeak,
  onComplete,
}: OttomanCourtyardOverlayProps) {
  if (!active) return null;

  return <OttomanIznikPortalStage onDoorsPeak={onDoorsPeak} onComplete={onComplete} />;
}

function OttomanIznikPortalStage({
  onDoorsPeak,
  onComplete,
}: {
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [stage, setStage] = useState<Stage>("idle");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const raf = window.requestAnimationFrame(() => setStage("part"));
      const tPeak = window.setTimeout(() => peakRef.current?.(), 140);
      const tFade = window.setTimeout(() => setStage("fadeout"), 280);
      const tDone = window.setTimeout(() => completeRef.current?.(), 540);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const raf = window.requestAnimationFrame(() => setStage("glow"));
    const tPart = window.setTimeout(() => setStage("part"), 540);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 720);
    const tFade = window.setTimeout(() => setStage("fadeout"), 2080);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2750);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(tPart);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div className={`otc-portal-overlay is-${stage}`} aria-hidden="true" role="presentation">
      {/* Sunlit Ottoman Courtyard & Blue Mosque World Zooming Into Clarity */}
      <div className="otc-ov-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ottoman-courtyard/oc-courtyard-world.jpg"
          alt=""
          className="otc-ov-world-img"
        />
        <div className="otc-ov-world-veil" />
      </div>

      {/* Luminous Bosphorus Dawn & Turquoise Starlight Burst */}
      <div className="otc-ov-sunburst" />

      {/* Center Stage Framing the Iznik Arch Portal + Swinging Mosaic Lantern + Foreground Props */}
      <div className="otc-ov-stage">
        {/* Swinging Turkish Mosaic Chandelier Lantern at Arch Apex */}
        <div className="otc-ov-lantern-wrap">
          <div className="otc-ov-lantern-halo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ottoman-courtyard/oc-mosaic-lantern.png"
            alt=""
            className="otc-ov-lantern-img"
          />
        </div>

        {/* Hand-Painted Iznik Ceramic Pointed Arch Portal Scaling Past Camera */}
        <div className="otc-ov-arch-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ottoman-courtyard/oc-iznik-portal.png"
            alt=""
            className="otc-ov-arch-img"
          />
        </div>

        {/* Left Foreground Prop: Iznik Vase & Coral Ottoman Tulips */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ottoman-courtyard/oc-iznik-vase-left.png"
          alt=""
          className="otc-ov-prop-left"
        />

        {/* Right Foreground Prop: Engraved Brass Ibrik, Mosaic Lantern & Tulips */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ottoman-courtyard/oc-ibrik-lantern-right.png"
          alt=""
          className="otc-ov-prop-right"
        />
      </div>

      {/* Morning Sunlight Wash for Seamless Unveil */}
      <div className="otc-ov-wash" />
    </div>
  );
}
