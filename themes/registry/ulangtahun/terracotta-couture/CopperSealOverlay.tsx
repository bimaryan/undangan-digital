"use client";

import React, { useEffect, useState } from "react";

type CopperSealOverlayProps = {
  active: boolean;
  celebrantName: string;
  occasionLabel: string;
  onReveal: () => void;
  onComplete: () => void;
};

type TuscanPhase = "idle" | "seal-glow" | "velvet-unfurl" | "courtyard-zoom" | "fadeout";

const GOLDEN_EMBERS = [
  { tx: "-130px", ty: "-96px", sz: "7px", c: "#E6C37E", d: "0s" },
  { tx: "134px", ty: "-92px", sz: "6px", c: "#C85A26", d: "0.03s" },
  { tx: "-152px", ty: "-10px", sz: "8px", c: "#C99A4E", d: "0.05s" },
  { tx: "154px", ty: "8px", sz: "7px", c: "#E6C37E", d: "0.04s" },
  { tx: "-98px", ty: "88px", sz: "6px", c: "#B5481C", d: "0.07s" },
  { tx: "104px", ty: "82px", sz: "7px", c: "#C99A4E", d: "0.06s" },
  { tx: "0px", ty: "-138px", sz: "8px", c: "#FFF1C9", d: "0.02s" },
  { tx: "-52px", ty: "-120px", sz: "6px", c: "#C85A26", d: "0.04s" },
  { tx: "58px", ty: "-114px", sz: "6px", c: "#E6C37E", d: "0.03s" },
];

/**
 * Warm, editorial ~2.65s "Copper Seal Break & Tuscan Sunburst Zoom" opening sequence:
 *   1. seal-glow      (0 - 500ms)    : Sculptural antique copper sunburst cosmos medallion glows with golden embers
 *   2. velvet-unfurl  (500 - 1180ms) : Top & bottom linen-terracotta shutters part VERTICALLY (up & down) as TL/BR florals glide out
 *   3. courtyard-zoom (1180 - 2040ms): Golden-hour dolly zoom down the travertine aisle of the Tuscan stone villa courtyard
 *   4. fadeout        (2040 - 2650ms): Sunlit warm linen-amber dissolve cleanly reveals the editorial folio
 */
export function CopperSealOverlay({
  active,
  celebrantName,
  occasionLabel,
  onReveal,
  onComplete,
}: CopperSealOverlayProps) {
  const [phase, setPhase] = useState<TuscanPhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("seal-glow"), 16);
    const t1 = window.setTimeout(() => setPhase("velvet-unfurl"), 500);
    const t2 = window.setTimeout(() => setPhase("courtyard-zoom"), 1180);
    const tReveal = window.setTimeout(() => onReveal(), 1800);
    const t3 = window.setTimeout(() => setPhase("fadeout"), 2040);
    const tDone = window.setTimeout(() => {
      setPhase("idle");
      onComplete();
    }, 2650);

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
    <div className={`tc-cs-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Sun-Drenched Tuscan Stone Villa Courtyard World (Golden Dolly Zoom!) */}
      <div className="tc-cs-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/terracotta-couture/tc-courtyard-world.jpg"
          alt=""
          className="tc-cs-world-img"
        />
        <div className="tc-cs-sunlight" />
      </div>

      {/* Layer 2: Horizontal Warm Linen & Terracotta Velvet Shutters Parting UP & DOWN */}
      <div className="tc-cs-shutter is-top" />
      <div className="tc-cs-shutter is-bottom" />

      {/* Layer 3: Diagonal Top-Left & Bottom-Right Terracotta Floral Clusters Gliding Apart */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/terracotta-couture/tc-floral-corner-tl.png"
        alt=""
        className="tc-cs-floral is-tl"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/terracotta-couture/tc-floral-corner-br.png"
        alt=""
        className="tc-cs-floral is-br"
      />

      {/* Layer 4: Center Sculptural Antique Copper Sunburst Medallion + Sun Embers */}
      <div className="tc-cs-center">
        <div className="tc-cs-emblem">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/terracotta-couture/tc-copper-emblem.png"
            alt=""
            className="tc-cs-emblem-img"
          />
          <div className="tc-cs-embers">
            {GOLDEN_EMBERS.map((em, i) => (
              <span
                key={i}
                className="tc-cs-ember"
                style={
                  {
                    "--tx": em.tx,
                    "--ty": em.ty,
                    "--sz": em.sz,
                    "--col": em.c,
                    animationDelay: em.d,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        <div className="tc-cs-caption">
          <span className="tc-cs-kicker">{occasionLabel}</span>
          <span className="tc-cs-name">{celebrantName}</span>
        </div>
      </div>

      {/* Layer 5: Warm Sunlit Linen-Gold Dissolve Wash */}
      <div className="tc-cs-linen-wash" />
    </div>
  );
}
