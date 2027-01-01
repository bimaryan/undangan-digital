"use client";

import React, { useEffect, useState } from "react";
import { HeritageCrestMedallion } from "./GentlemensCrestSvg";

type EmeraldVaultOverlayProps = {
  active: boolean;
  celebrantName: string;
  occasionLabel: string;
  initial: string;
  age: string;
  onReveal: () => void;
  onComplete: () => void;
};

type VaultPhase = "idle" | "dial-unlock" | "vault-part" | "rooftop-zoom" | "fadeout";

const COPPER_SPARKS = [
  { tx: "-126px", ty: "-98px", sz: "7px", c: "#F0C298", d: "0s" },
  { tx: "132px", ty: "-92px", sz: "6px", c: "#D99464", d: "0.03s" },
  { tx: "-154px", ty: "-8px", sz: "8px", c: "#E6A979", d: "0.05s" },
  { tx: "156px", ty: "12px", sz: "7px", c: "#F5CFA8", d: "0.04s" },
  { tx: "-96px", ty: "92px", sz: "6px", c: "#B8764C", d: "0.07s" },
  { tx: "102px", ty: "88px", sz: "7px", c: "#E6A979", d: "0.06s" },
  { tx: "0px", ty: "-142px", sz: "8px", c: "#FFF2DC", d: "0.02s" },
  { tx: "-58px", ty: "-124px", sz: "6px", c: "#D99464", d: "0.04s" },
  { tx: "62px", ty: "-118px", sz: "6px", c: "#F0C298", d: "0.03s" },
];

/**
 * Distinct ~2.65s "Chronograph Crest Unlock & Emerald Rooftop Zoom" opening sequence:
 *   1. dial-unlock  (0 - 520ms)    : Mechanical copper chronograph dial rotates & unlocks around the 3D Emerald Shield Crest
 *   2. vault-part   (520 - 1200ms) : Diagonal beveled Emerald-Slate Vault Doors slide apart (top-left & bottom-right) with copper foliage
 *   3. rooftop-zoom (1200 - 2040ms): Smooth cinematic dolly zoom down the twilight glasshouse rooftop aisle toward city skyline
 *   4. fadeout      (2040 - 2650ms): Warm emerald-amber glow dissolves cleanly into the main Young Gentleman editorial folio
 */
export function EmeraldVaultOverlay({
  active,
  celebrantName,
  occasionLabel,
  initial,
  age,
  onReveal,
  onComplete,
}: EmeraldVaultOverlayProps) {
  const [phase, setPhase] = useState<VaultPhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("dial-unlock"), 16);
    const t1 = window.setTimeout(() => setPhase("vault-part"), 520);
    const t2 = window.setTimeout(() => setPhase("rooftop-zoom"), 1200);
    const tReveal = window.setTimeout(() => onReveal(), 1820);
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
    <div className={`gh-ev-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Twilight Emerald Rooftop Glasshouse Lounge World (Cinematic Dolly Zoom!) */}
      <div className="gh-ev-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/gentlemens-heritage/gh-rooftop-world.jpg"
          alt=""
          className="gh-ev-world-img"
        />
        <div className="gh-ev-twilight-glow" />
      </div>

      {/* Layer 2: Diagonal Chamfered Emerald-Slate Vault Doors sliding diagonally TL / BR */}
      <div className="gh-ev-door is-tl" />
      <div className="gh-ev-door is-br" />
      <div className="gh-ev-seam-glow" />

      {/* Layer 3: Diagonal Copper Oak & Eucalyptus Foliage Clusters Gliding Outward */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/gentlemens-heritage/gh-foliage-corner-tl.png"
        alt=""
        className="gh-ev-foliage is-tl"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/gentlemens-heritage/gh-foliage-corner-br.png"
        alt=""
        className="gh-ev-foliage is-br"
      />

      {/* Layer 4: Center Rotating Mechanical Copper Chronograph Dial + 3D Emerald Shield Crest */}
      <div className="gh-ev-center">
        <div className="gh-ev-lock-stage">
          <svg viewBox="0 0 220 220" className="gh-ev-dial-ring" fill="none" aria-hidden="true">
            <circle
              cx="110"
              cy="110"
              r="98"
              stroke="rgba(228,167,119,0.52)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />
            <circle
              cx="110"
              cy="110"
              r="86"
              stroke="rgba(217,148,100,0.85)"
              strokeWidth="1.6"
            />
            <polygon
              points="110,8 115,20 105,20"
              fill="#F0C298"
            />
            <polygon
              points="110,212 115,200 105,200"
              fill="#F0C298"
            />
            <polygon
              points="8,110 20,105 20,115"
              fill="#D99464"
            />
            <polygon
              points="212,110 200,105 200,115"
              fill="#D99464"
            />
          </svg>

          <div className="gh-ev-crest-wrap">
            <HeritageCrestMedallion initial={initial} age={age} size={118} />
          </div>

          <div className="gh-ev-sparks">
            {COPPER_SPARKS.map((sp, i) => (
              <span
                key={i}
                className="gh-ev-spark"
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

        <div className="gh-ev-caption">
          <span className="gh-ev-kicker">{occasionLabel}</span>
          <span className="gh-ev-name">{celebrantName}</span>
        </div>
      </div>

      {/* Layer 5: Deep Emerald-Amber Dissolve Wash */}
      <div className="gh-ev-wash" />
    </div>
  );
}
