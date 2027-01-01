"use client";

import React, { useEffect, useState } from "react";

type SonicBoomOverlayProps = {
  active: boolean;
  celebrantName: string;
  ageOrdinal: string;
  onReveal: () => void;
  onComplete: () => void;
};

type SonicPhase = "idle" | "sonic-charge" | "sky-launch" | "metro-zoom" | "fadeout";

const SONIC_SPARKS = [
  { tx: "-142px", ty: "-108px", sz: "11px", c: "#FFD13B", d: "0s" },
  { tx: "146px", ty: "-102px", sz: "10px", c: "#6FD3F7", d: "0.02s" },
  { tx: "-162px", ty: "-6px", sz: "11px", c: "#D9202B", d: "0.04s" },
  { tx: "164px", ty: "6px", sz: "11px", c: "#FFD13B", d: "0.03s" },
  { tx: "-108px", ty: "96px", sz: "10px", c: "#6FD3F7", d: "0.05s" },
  { tx: "112px", ty: "92px", sz: "11px", c: "#D9202B", d: "0.04s" },
  { tx: "0px", ty: "-156px", sz: "12px", c: "#FFFFFF", d: "0.01s" },
  { tx: "-58px", ty: "-134px", sz: "9px", c: "#FFD13B", d: "0.03s" },
  { tx: "62px", ty: "-128px", sz: "9px", c: "#6FD3F7", d: "0.02s" },
  { tx: "-32px", ty: "122px", sz: "9px", c: "#FFD13B", d: "0.06s" },
  { tx: "34px", ty: "118px", sz: "10px", c: "#D9202B", d: "0.05s" },
];

/**
 * Super-energetic ~2.55s "Sonic Boom Sky-Launch & Metropolis Zoom" opening sequence:
 *   1. sonic-charge (0 - 460ms)    : Red-gold S wax seal triggers expanding Sonic Boom shockwave rings
 *   2. sky-launch   (460 - 1100ms) : Superman rockets upward, steel balloon pedestals blast apart, arch rises
 *   3. metro-zoom   (1100 - 1960ms): Supersonic zoom down the crystal sky-bridge toward Metropolis golden tower
 *   4. fadeout      (1960 - 2550ms): Bright sky-gold flash cleanly opens the invitation folio
 */
export function SonicBoomOverlay({
  active,
  celebrantName,
  ageOrdinal,
  onReveal,
  onComplete,
}: SonicBoomOverlayProps) {
  const [phase, setPhase] = useState<SonicPhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("sonic-charge"), 16);
    const t1 = window.setTimeout(() => setPhase("sky-launch"), 460);
    const t2 = window.setTimeout(() => setPhase("metro-zoom"), 1100);
    const tReveal = window.setTimeout(() => onReveal(), 1720);
    const t3 = window.setTimeout(() => setPhase("fadeout"), 1960);
    const tDone = window.setTimeout(() => {
      setPhase("idle");
      onComplete();
    }, 2550);

    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(tReveal);
      window.clearTimeout(t3);
      window.clearTimeout(tDone);
    };
  }, [active, onReveal, onComplete]);

  if (!active && phase === "idle") return null;

  return (
    <div className={`mos-sb-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Sunlit Metropolis Skyline Above the Clouds (Supersonic Zoom!) */}
      <div className="mos-sb-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/man-of-steel-junior/mos-metropolis-world.jpg"
          alt=""
          className="mos-sb-world-img"
        />
        <div className="mos-sb-sky-flare" />
      </div>

      {/* Layer 2: Sculpted Brushed-Steel & Gold Arch Crown (Rockets Upward) */}
      <div className="mos-sb-arch-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/man-of-steel-junior/mos-hero-arch.png"
          alt=""
          className="mos-sb-arch-img"
        />
      </div>

      {/* Layer 3: Superman Metropolis Emblem Launching Skyward! */}
      <div className="mos-sb-hero-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/man-of-steel-junior/mos-superman-emblem.png"
          alt=""
          className="mos-sb-hero-img"
        />
      </div>

      {/* Layer 4: Twin Steel Balloon Pedestals Blasting Outward */}
      <div className="mos-sb-props">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/man-of-steel-junior/mos-hero-prop-left.png"
          alt=""
          className="mos-sb-prop is-left"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/man-of-steel-junior/mos-hero-prop-right.png"
          alt=""
          className="mos-sb-prop is-right"
        />
      </div>

      {/* Layer 5: Center Red-Gold S Wax Seal + Expanding Sonic Boom Shockwave Rings */}
      <div className="mos-sb-center">
        <div className="mos-sb-seal-badge">
          <span className="mos-sb-ring is-outer" />
          <span className="mos-sb-ring is-inner" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/man-of-steel-wax-seal.png"
            alt=""
            className="mos-sb-seal-img"
          />
          <div className="mos-sb-sparks">
            {SONIC_SPARKS.map((sp, i) => (
              <span
                key={i}
                className="mos-sb-spark"
                style={
                  {
                    "--tx": sp.tx,
                    "--ty": sp.ty,
                    "--sz": sp.sz,
                    "--col": sp.c,
                    animationDelay: sp.d,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        <div className="mos-sb-title-pill">
          <span className="mos-sb-kicker">UP, UP AND AWAY! MISI DIMULAI</span>
          <span className="mos-sb-name">
            {celebrantName} · {ageOrdinal}
          </span>
        </div>
      </div>

      {/* Layer 6: Bright Sky-White Golden Flash Wash */}
      <div className="mos-sb-flash-wash" />
    </div>
  );
}
