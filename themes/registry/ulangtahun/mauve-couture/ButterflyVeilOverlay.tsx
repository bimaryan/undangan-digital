"use client";

import React, { useEffect, useState } from "react";

type ButterflyVeilOverlayProps = {
  active: boolean;
  celebrantName: string;
  occasionLabel: string;
  onReveal: () => void;
  onComplete: () => void;
};

type CouturePhase = "idle" | "ribbon-untie" | "atelier-part" | "salon-zoom" | "fadeout";

const PEARL_MIST = [
  { tx: "-124px", ty: "-106px", sz: "7px", d: "0s" },
  { tx: "128px", ty: "-102px", sz: "6px", d: "0.04s" },
  { tx: "-148px", ty: "-12px", sz: "8px", d: "0.06s" },
  { tx: "152px", ty: "10px", sz: "7px", d: "0.05s" },
  { tx: "-96px", ty: "92px", sz: "6px", d: "0.08s" },
  { tx: "102px", ty: "86px", sz: "7px", d: "0.07s" },
  { tx: "0px", ty: "-142px", sz: "8px", d: "0.02s" },
  { tx: "-56px", ty: "-124px", sz: "5px", d: "0.05s" },
  { tx: "60px", ty: "-118px", sz: "5px", d: "0.04s" },
];

/**
 * Graceful, high-fashion ~2.70s "Gilded Butterfly Unfurl & Silk Ribbon Veil Zoom":
 *   1. ribbon-untie (0 - 540ms)    : Mauve wax seal & 3D gilded butterfly lift smoothly with drifting pearl dust
 *   2. atelier-part (540 - 1240ms) : Asymmetric top-right orchids & bottom-left satin bow glide outward as silk veils part
 *   3. salon-zoom   (1240 - 2100ms): Smooth cinematic dolly zoom down the candlelit Parisian marble conservatory aisle
 *   4. fadeout      (2100 - 2700ms): Warm champagne-pearl atmospheric dissolve into the haute couture folio
 */
export function ButterflyVeilOverlay({
  active,
  celebrantName,
  occasionLabel,
  onReveal,
  onComplete,
}: ButterflyVeilOverlayProps) {
  const [phase, setPhase] = useState<CouturePhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("ribbon-untie"), 16);
    const t1 = window.setTimeout(() => setPhase("atelier-part"), 540);
    const t2 = window.setTimeout(() => setPhase("salon-zoom"), 1240);
    const tReveal = window.setTimeout(() => onReveal(), 1840);
    const t3 = window.setTimeout(() => setPhase("fadeout"), 2100);
    const tDone = window.setTimeout(() => {
      setPhase("idle");
      onComplete();
    }, 2700);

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
    <div className={`mc-bv-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Candlelit Parisian Glass Conservatory World (Smooth Dolly Zoom!) */}
      <div className="mc-bv-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mauve-couture/mc-atelier-world.jpg"
          alt=""
          className="mc-bv-world-img"
        />
        <div className="mc-bv-candlelight" />
      </div>

      {/* Layer 2: Translucent Ivory-Blush Silk Chiffon Veils Parting Softly */}
      <div className="mc-bv-veil is-left" />
      <div className="mc-bv-veil is-right" />

      {/* Layer 3: Asymmetric Haute Couture Florals Gliding to Opposite Corners */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/mauve-couture/mc-floral-crown-tr.png"
        alt=""
        className="mc-bv-floral is-tr"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/mauve-couture/mc-floral-corner-bl.png"
        alt=""
        className="mc-bv-floral is-bl"
      />

      {/* Layer 4: Center Gilded Butterfly Unfurl + Pearl Mist + Editorial Title */}
      <div className="mc-bv-center">
        <div className="mc-bv-emblem">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/mauve-couture/mc-gilded-butterfly.png"
            alt=""
            className="mc-bv-butterfly-img"
          />
          <div className="mc-bv-pearls">
            {PEARL_MIST.map((p, i) => (
              <span
                key={i}
                className="mc-bv-pearl"
                style={
                  {
                    "--tx": p.tx,
                    "--ty": p.ty,
                    "--sz": p.sz,
                    animationDelay: p.d,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        <div className="mc-bv-caption">
          <span className="mc-bv-kicker">{occasionLabel}</span>
          <span className="mc-bv-name">{celebrantName}</span>
        </div>
      </div>

      {/* Layer 5: Warm Pearl-Ivory Atmospheric Dissolve */}
      <div className="mc-bv-pearl-wash" />
    </div>
  );
}
