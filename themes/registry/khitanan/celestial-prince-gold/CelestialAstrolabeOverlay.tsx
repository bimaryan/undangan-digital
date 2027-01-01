"use client";

import React, { useEffect, useState } from "react";

type CelestialAstrolabeOverlayProps = {
  active: boolean;
  childName: string;
  eventTitle: string;
  onReveal: () => void;
  onComplete: () => void;
};

type AstrolabePhase = "idle" | "crescent-glow" | "orbital-spin" | "courtyard-zoom" | "fadeout";

const STARLIGHT_SPARKS = [
  { tx: "-128px", ty: "-90px", sz: "7px", c: "#FFF5D6", d: "0s" },
  { tx: "132px", ty: "-84px", sz: "6px", c: "#E5C67E", d: "0.03s" },
  { tx: "-148px", ty: "14px", sz: "8px", c: "#F4DC9F", d: "0.05s" },
  { tx: "152px", ty: "20px", sz: "7px", c: "#C5A059", d: "0.04s" },
  { tx: "-92px", ty: "96px", sz: "6px", c: "#FFF5D6", d: "0.07s" },
  { tx: "98px", ty: "90px", sz: "7px", c: "#E5C67E", d: "0.06s" },
  { tx: "0px", ty: "-136px", sz: "8px", c: "#FFFFFF", d: "0.02s" },
  { tx: "-56px", ty: "-116px", sz: "5px", c: "#F4DC9F", d: "0.04s" },
  { tx: "60px", ty: "-112px", sz: "6px", c: "#E5C67E", d: "0.03s" },
];

/**
 * Distinct Khitanan ~2.70s "Astrolabe Ring Spin & Starlit Portal Zoom":
 *   1. crescent-glow  (0 - 540ms)    : Hanging golden crescent & prince crown illuminates with starlight sparks & Bismillah shimmer
 *   2. orbital-spin   (540 - 1260ms) : Circular golden Astrolabe Portal Ring ROTATES & expands past camera (orbital fly-through!) while telescope & armillary sphere part outward
 *   3. courtyard-zoom (1260 - 2080ms): Magical twilight dolly zoom down the golden lantern aisle toward the starlit domed pavilion
 *   4. fadeout        (2080 - 2700ms): Warm starlight-midnight dissolve cleanly reveals the Celestial Prince editorial folio
 */
export function CelestialAstrolabeOverlay({
  active,
  childName,
  eventTitle,
  onReveal,
  onComplete,
}: CelestialAstrolabeOverlayProps) {
  const [phase, setPhase] = useState<AstrolabePhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("crescent-glow"), 16);
    const t1 = window.setTimeout(() => setPhase("orbital-spin"), 540);
    const t2 = window.setTimeout(() => setPhase("courtyard-zoom"), 1260);
    const tReveal = window.setTimeout(() => onReveal(), 1880);
    const t3 = window.setTimeout(() => setPhase("fadeout"), 2080);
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
    <div className={`cpg-ao-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Starlit Royal Observatory Courtyard World (Twilight Dolly Zoom!) */}
      <div className="cpg-ao-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-prince-gold/cpg-starlit-world.jpg"
          alt=""
          className="cpg-ao-world-img"
        />
        <div className="cpg-ao-starlight" />
      </div>

      {/* Layer 2: Circular Golden Astrolabe Portal Ring (Rotates & Scales Past Camera!) */}
      <div className="cpg-ao-ring-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-prince-gold/cpg-astrolabe-ring.png"
          alt=""
          className="cpg-ao-ring-img"
        />
      </div>

      {/* Layer 3: Left Telescope-Books & Right Armillary-Lantern Gliding Outward */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/celestial-prince-gold/cpg-prop-left.png"
        alt=""
        className="cpg-ao-prop is-left"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/celestial-prince-gold/cpg-prop-right.png"
        alt=""
        className="cpg-ao-prop is-right"
      />

      {/* Layer 4: Swinging Gold Crescent & Prince Crown at Portal Apex + Starlight Sparks */}
      <div className="cpg-ao-crescent-stage">
        <div className="cpg-ao-crescent-glow" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-prince-gold/cpg-hanging-crescent.png"
          alt=""
          className="cpg-ao-crescent-img"
        />
        <div className="cpg-ao-sparks">
          {STARLIGHT_SPARKS.map((sp, i) => (
            <span
              key={i}
              className="cpg-ao-spark"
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

      {/* Layer 5: Blessing Calligraphy & Young Prince Name Caption */}
      <div className="cpg-ao-caption">
        <span className="cpg-ao-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
        <span className="cpg-ao-kicker">{eventTitle}</span>
        <span className="cpg-ao-name">{childName}</span>
      </div>

      {/* Layer 6: Starlit Midnight-Gold Dissolve Wash */}
      <div className="cpg-ao-wash" />
    </div>
  );
}
