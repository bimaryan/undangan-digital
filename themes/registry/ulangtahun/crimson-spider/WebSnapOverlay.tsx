"use client";

import React, { useEffect, useState } from "react";

type WebSnapOverlayProps = {
  active: boolean;
  celebrantName: string;
  ageOrdinal: string;
  onReveal: () => void;
  onComplete: () => void;
};

type WebPhase = "idle" | "web-snap" | "web-swing" | "rooftop-zoom" | "fadeout";

const WEB_SPARKS = [
  { tx: "-138px", ty: "-114px", sz: "10px", c: "#E6ECF5", d: "0s" },
  { tx: "142px", ty: "-108px", sz: "10px", c: "#C81E2B", d: "0.02s" },
  { tx: "-158px", ty: "-8px", sz: "11px", c: "#C81E2B", d: "0.04s" },
  { tx: "160px", ty: "6px", sz: "11px", c: "#E6ECF5", d: "0.03s" },
  { tx: "-104px", ty: "96px", sz: "9px", c: "#60A5FA", d: "0.05s" },
  { tx: "108px", ty: "92px", sz: "10px", c: "#C81E2B", d: "0.04s" },
  { tx: "0px", ty: "-152px", sz: "12px", c: "#FFFFFF", d: "0.01s" },
  { tx: "-56px", ty: "-130px", sz: "9px", c: "#E6ECF5", d: "0.03s" },
  { tx: "60px", ty: "-124px", sz: "9px", c: "#60A5FA", d: "0.02s" },
  { tx: "-32px", ty: "118px", sz: "9px", c: "#C81E2B", d: "0.06s" },
  { tx: "36px", ty: "114px", sz: "9px", c: "#E6ECF5", d: "0.05s" },
];

/**
 * Dynamic ~2.55s "Silver Web-Snap & Rooftop Swing Zoom" opening animation:
 *   1. web-snap     (0 - 460ms)    : Crimson spider wax seal fires 4 metallic silver web-lines to corners & snaps open
 *   2. web-swing    (460 - 1100ms) : Full-body Spider-Man cameo swings forward, balloon pedestals swing apart, web arch rises
 *   3. rooftop-zoom (1100 - 1960ms): Rapid zoom down the illuminated Midtown rooftop deck toward glowing twilight skyscrapers
 *   4. fadeout      (1960 - 2550ms): Crisp silver-pearl atmospheric dissolve into the invitation folio
 */
export function WebSnapOverlay({
  active,
  celebrantName,
  ageOrdinal,
  onReveal,
  onComplete,
}: WebSnapOverlayProps) {
  const [phase, setPhase] = useState<WebPhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("web-snap"), 16);
    const t1 = window.setTimeout(() => setPhase("web-swing"), 460);
    const t2 = window.setTimeout(() => setPhase("rooftop-zoom"), 1100);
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
    <div className={`cs-ws-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Glowing Twilight Midtown Rooftop Deck World (Zoom-In!) */}
      <div className="cs-ws-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/crimson-spider/cs-midtown-world.jpg"
          alt=""
          className="cs-ws-world-img"
        />
        <div className="cs-ws-city-glow" />
      </div>

      {/* Layer 2: Shooting Silver Web Lines to Viewport Corners */}
      <svg className="cs-ws-weblines" viewBox="0 0 100 100" preserveAspectRatio="none">
        <line x1="50" y1="50" x2="0" y2="0" />
        <line x1="50" y1="50" x2="100" y2="0" />
        <line x1="50" y1="50" x2="0" y2="100" />
        <line x1="50" y1="50" x2="100" y2="100" />
      </svg>

      {/* Layer 3: Sculpted Gunmetal-Navy & Spider Shield Arch Crown (Rises Upward) */}
      <div className="cs-ws-arch-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/crimson-spider/cs-web-arch.png"
          alt=""
          className="cs-ws-arch-img"
        />
      </div>

      {/* Layer 4: Full-Body Spider-Man Hero Shield Cameo Swinging Dynamically! */}
      <div className="cs-ws-hero-wrap">
        <div className="cs-ws-hero-shield">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/crimson-spider/cs-spider-hero.jpg"
            alt=""
            className="cs-ws-hero-img"
          />
        </div>
      </div>

      {/* Layer 5: Twin Crimson-Navy Balloon Pedestals Swinging Outward */}
      <div className="cs-ws-props">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/crimson-spider/cs-spider-prop-left.png"
          alt=""
          className="cs-ws-prop is-left"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/crimson-spider/cs-spider-prop-right.png"
          alt=""
          className="cs-ws-prop is-right"
        />
      </div>

      {/* Layer 6: Center Crimson Spider Wax Seal + Silver-Crimson Spark Burst */}
      <div className="cs-ws-center">
        <div className="cs-ws-seal-badge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/crimson-spider-wax-seal.png"
            alt=""
            className="cs-ws-seal-img"
          />
          <div className="cs-ws-sparks">
            {WEB_SPARKS.map((sp, i) => (
              <span
                key={i}
                className="cs-ws-spark"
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

        <div className="cs-ws-title-pill">
          <span className="cs-ws-kicker">WEB-SLINGING PARTY MISSION!</span>
          <span className="cs-ws-name">
            {celebrantName} · {ageOrdinal}
          </span>
        </div>
      </div>

      {/* Layer 7: Crisp Silver-White Flash Wash */}
      <div className="cs-ws-flash-wash" />
    </div>
  );
}
