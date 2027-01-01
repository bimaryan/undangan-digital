"use client";

import React, { useEffect, useState } from "react";

type TropicalSunburstOverlayProps = {
  active: boolean;
  celebrantName: string;
  ageOrdinal: string;
  onReveal: () => void;
  onComplete: () => void;
};

type SunburstPhase = "idle" | "sunburst" | "kampung-open" | "kampung-zoom" | "fadeout";

const CONFETTI_BURST = [
  { tx: "-126px", ty: "-116px", sz: "11px", c: "#F7C927", d: "0s" },
  { tx: "128px", ty: "-110px", sz: "10px", c: "#4FA9E3", d: "0.03s" },
  { tx: "-148px", ty: "-14px", sz: "11px", c: "#E85D4A", d: "0.05s" },
  { tx: "150px", ty: "-8px", sz: "11px", c: "#2E8B57", d: "0.04s" },
  { tx: "-96px", ty: "96px", sz: "10px", c: "#4FA9E3", d: "0.06s" },
  { tx: "104px", ty: "90px", sz: "11px", c: "#F7C927", d: "0.05s" },
  { tx: "0px", ty: "-146px", sz: "12px", c: "#FFE168", d: "0.02s" },
  { tx: "-52px", ty: "-126px", sz: "9px", c: "#2E8B57", d: "0.04s" },
  { tx: "58px", ty: "-120px", sz: "9px", c: "#E85D4A", d: "0.03s" },
  { tx: "-34px", ty: "118px", sz: "9px", c: "#E85D4A", d: "0.07s" },
  { tx: "36px", ty: "114px", sz: "10px", c: "#2E8B57", d: "0.06s" },
];

/**
 * Playful ~2.65s "Tropical Sunshine Burst & Kampung Gate Zoom" opening animation:
 *   1. sunburst     (0 - 480ms)    : Golden U&I wax seal bounces open with tropical star & confetti burst
 *   2. kampung-open (480 - 1140ms) : Upin & Ipin beckon joyfully ("Ayo masuk!"), rattan balloon stools swing out, bamboo arch rises
 *   3. kampung-zoom (1140 - 2020ms): Camera zooms down the sunny kampung stone pathway toward the wooden stilt house
 *   4. fadeout      (2020 - 2650ms): Bright warm sunshine cream dissolve into the invitation folio
 */
export function TropicalSunburstOverlay({
  active,
  celebrantName,
  ageOrdinal,
  onReveal,
  onComplete,
}: TropicalSunburstOverlayProps) {
  const [phase, setPhase] = useState<SunburstPhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("sunburst"), 16);
    const t1 = window.setTimeout(() => setPhase("kampung-open"), 480);
    const t2 = window.setTimeout(() => setPhase("kampung-zoom"), 1140);
    const tReveal = window.setTimeout(() => onReveal(), 1780);
    const t3 = window.setTimeout(() => setPhase("fadeout"), 2020);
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
    <div className={`cui-sb-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Sunlit Kampung Durian Wooden Stilt House World (Zoom-In!) */}
      <div className="cui-sb-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ceria-upin-ipin/cui-kampung-world.jpg"
          alt=""
          className="cui-sb-world-img"
        />
        <div className="cui-sb-sunrays" />
      </div>

      {/* Layer 2: Carved Bamboo & Hibiscus Arch Crown (Rises Upward) */}
      <div className="cui-sb-arch-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ceria-upin-ipin/cui-tropical-arch.png"
          alt=""
          className="cui-sb-arch-img"
        />
      </div>

      {/* Layer 3: Upin & Ipin Beckoning Joyfully ("Ayo Masuk Pesta!") */}
      <div className="cui-sb-characters-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ceria-upin-ipin-beckon.png"
          alt=""
          className="cui-sb-characters-img"
        />
      </div>

      {/* Layer 4: Twin Tropical Rattan Balloon Stools (Slide Joyfully Outward) */}
      <div className="cui-sb-props">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ceria-upin-ipin/cui-party-prop-left.png"
          alt=""
          className="cui-sb-prop is-left"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ceria-upin-ipin/cui-party-prop-right.png"
          alt=""
          className="cui-sb-prop is-right"
        />
      </div>

      {/* Layer 5: Center Golden U&I Wax Seal Bounce + Confetti Burst */}
      <div className="cui-sb-center">
        <div className="cui-sb-seal-badge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ceria-upin-ipin-wax-seal.png"
            alt=""
            className="cui-sb-seal-img"
          />
          <div className="cui-sb-sparks">
            {CONFETTI_BURST.map((sp, i) => (
              <span
                key={i}
                className="cui-sb-spark"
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

        <div className="cui-sb-title-pill">
          <span className="cui-sb-kicker">Betul! Betul! Betul! Ayo Masuk!</span>
          <span className="cui-sb-name">
            {celebrantName} · {ageOrdinal}
          </span>
        </div>
      </div>

      {/* Layer 6: Warm Golden Sunshine Cream Wash */}
      <div className="cui-sb-sun-wash" />
    </div>
  );
}
