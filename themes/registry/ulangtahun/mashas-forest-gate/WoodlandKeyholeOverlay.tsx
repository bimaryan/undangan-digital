"use client";

import React, { useEffect, useState } from "react";
import { WoodlandKeyholeMedallionSvg } from "./WoodlandOrnamentsSvg";

type WoodlandKeyholeOverlayProps = {
  active: boolean;
  celebrantName: string;
  ageOrdinal: string;
  onReveal: () => void;
  onComplete: () => void;
};

type OpeningPhase = "idle" | "unlock" | "props-swing" | "cottage-zoom" | "fadeout";

const KEYHOLE_SPARKS = [
  { tx: "-105px", ty: "-88px", s: "10px", c: "#F6C844", d: "0s" },
  { tx: "108px", ty: "-92px", s: "9px", c: "#DF428D", d: "0.03s" },
  { tx: "-132px", ty: "-10px", s: "11px", c: "#6B9467", d: "0.05s" },
  { tx: "134px", ty: "8px", s: "10px", c: "#F6C844", d: "0.04s" },
  { tx: "-82px", ty: "82px", s: "9px", c: "#C92A76", d: "0.07s" },
  { tx: "88px", ty: "78px", s: "10px", c: "#4D734E", d: "0.06s" },
  { tx: "0px", ty: "-128px", s: "11px", c: "#FFE17D", d: "0.02s" },
  { tx: "-48px", ty: "-114px", s: "8px", c: "#E8649F", d: "0.05s" },
  { tx: "52px", ty: "-110px", s: "8px", c: "#F6C844", d: "0.04s" },
  { tx: "-18px", ty: "108px", s: "8px", c: "#E5544B", d: "0.06s" },
  { tx: "28px", ty: "102px", s: "9px", c: "#6B9467", d: "0.05s" },
];

/**
 * Snappy, playful ~2.75s "Woodland Keyhole Unlock & Cottage Zoom" opening sequence:
 *   1. unlock       (0 - 520ms)    : Keyhole brass crest clicks open with berry & honey sparkles
 *   2. props-swing  (520 - 1180ms) : Balloon stumps swing joyfully apart, oak arch rises, Masha & Bear greet
 *   3. cottage-zoom (1180 - 2080ms): Camera zooms down the sunlit stone path into the woodland cottage
 *   4. fadeout      (2080 - 2750ms): Warm golden-ivory sunlit dissolve into the invitation folio
 */
export function WoodlandKeyholeOverlay({
  active,
  celebrantName,
  ageOrdinal,
  onReveal,
  onComplete,
}: WoodlandKeyholeOverlayProps) {
  const [phase, setPhase] = useState<OpeningPhase>("idle");

  useEffect(() => {
    if (!active) {
      return;
    }

    const t0 = window.setTimeout(() => setPhase("unlock"), 16);
    const t1 = window.setTimeout(() => setPhase("props-swing"), 520);
    const t2 = window.setTimeout(() => setPhase("cottage-zoom"), 1180);
    const tReveal = window.setTimeout(() => onReveal(), 1820);
    const t3 = window.setTimeout(() => setPhase("fadeout"), 2080);
    const tDone = window.setTimeout(() => {
      setPhase("idle");
      onComplete();
    }, 2750);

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
    <div
      className={`mfg-ko-overlay is-${phase}`}
      role="presentation"
      aria-hidden="true"
    >
      {/* Layer 1: Living Sunlit Woodland Cottage World (zooms in toward the door!) */}
      <div className="mfg-ko-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mashas-forest-gate/mfg-cottage-world.jpg"
          alt=""
          className="mfg-ko-world-img"
        />
        <div className="mfg-ko-sunbeam" />
      </div>

      {/* Layer 2: Carved Honey-Oak Arch Crown (lifts upward to open the woodland portal) */}
      <div className="mfg-ko-arch-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mashas-forest-gate/mfg-forest-arch.png"
          alt=""
          className="mfg-ko-arch-img"
        />
      </div>

      {/* Layer 3: Masha & The Bear greeting at the wooden gate foreground */}
      <div className="mfg-ko-characters-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mashas-forest-gate/mfg-characters.png"
          alt=""
          className="mfg-ko-characters-img"
        />
      </div>

      {/* Layer 4: Twin Woodland Balloon Stumps (swing cheerfully apart) */}
      <div className="mfg-ko-props">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mashas-forest-gate/mfg-woodland-prop-left.png"
          alt=""
          className="mfg-ko-prop is-left"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/mashas-forest-gate/mfg-woodland-prop-right.png"
          alt=""
          className="mfg-ko-prop is-right"
        />
      </div>

      {/* Layer 5: Center Antique Brass Keyhole Unlock Medallion + Sparkle Burst */}
      <div className="mfg-ko-center">
        <div className="mfg-ko-keyhole-badge">
          <WoodlandKeyholeMedallionSvg className="mfg-ko-keyhole-svg" />
          <div className="mfg-ko-sparks">
            {KEYHOLE_SPARKS.map((sp, i) => (
              <span
                key={i}
                className="mfg-ko-spark"
                style={
                  {
                    "--tx": sp.tx,
                    "--ty": sp.ty,
                    "--sz": sp.s,
                    "--col": sp.c,
                    animationDelay: sp.d,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>
        <div className="mfg-ko-title-pill">
          <span className="mfg-ko-kicker">Selamat Datang di Pesta Hutan</span>
          <span className="mfg-ko-name">
            {celebrantName} · {ageOrdinal}
          </span>
        </div>
      </div>

      {/* Layer 6: Warm Golden Sunlight Wash on Final Reveal */}
      <div className="mfg-ko-golden-wash" />
    </div>
  );
}
