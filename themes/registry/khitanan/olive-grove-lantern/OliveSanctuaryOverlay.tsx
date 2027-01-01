"use client";

import React, { useEffect, useState } from "react";

type OliveSanctuaryOverlayProps = {
  active: boolean;
  childName: string;
  eventTitle: string;
  onReveal: () => void;
  onComplete: () => void;
};

type SanctuaryPhase = "idle" | "fanoos-ignite" | "mihrab-pass" | "grove-zoom" | "fadeout";

const AMBER_MOTES = [
  { tx: "-134px", ty: "-88px", sz: "7px", c: "#FFF3CE", d: "0s" },
  { tx: "138px", ty: "-84px", sz: "6px", c: "#DFB86B", d: "0.03s" },
  { tx: "-152px", ty: "16px", sz: "8px", c: "#F7DF9C", d: "0.05s" },
  { tx: "156px", ty: "20px", sz: "7px", c: "#C49A4B", d: "0.04s" },
  { tx: "-96px", ty: "96px", sz: "6px", c: "#FFF3CE", d: "0.07s" },
  { tx: "102px", ty: "90px", sz: "7px", c: "#DFB86B", d: "0.06s" },
  { tx: "0px", ty: "-138px", sz: "8px", c: "#FFFFFF", d: "0.02s" },
  { tx: "-58px", ty: "-118px", sz: "5px", c: "#F7DF9C", d: "0.04s" },
  { tx: "62px", ty: "-114px", sz: "6px", c: "#DFB86B", d: "0.03s" },
];

/**
 * Distinct Islamic Sanctuary ~2.75s "Fanoos Lantern Approach & Mihrab Step-Through":
 *   1. fanoos-ignite (0 - 660ms)    : Hanging pierced-brass Fanoos ignites with warm golden candlelight & glides closer to viewer above Bismillah
 *   2. mihrab-pass   (660 - 1400ms) : Sculpted limestone scalloped Mihrab Portal scales PAST camera while olive tree & floor lanterns glide outward
 *   3. grove-zoom    (1400 - 2120ms): Serene golden-twilight dolly zoom down the stone walkway beneath ancient olive trees & hanging Fanoos lanterns
 *   4. fadeout       (2120 - 2750ms): Warm amber-olive twilight dissolve reveals the Olive Grove & Lantern folio
 */
export function OliveSanctuaryOverlay({
  active,
  childName,
  eventTitle,
  onReveal,
  onComplete,
}: OliveSanctuaryOverlayProps) {
  const [phase, setPhase] = useState<SanctuaryPhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("fanoos-ignite"), 16);
    const t1 = window.setTimeout(() => setPhase("mihrab-pass"), 660);
    const t2 = window.setTimeout(() => setPhase("grove-zoom"), 1400);
    const tReveal = window.setTimeout(() => onReveal(), 1960);
    const t3 = window.setTimeout(() => setPhase("fadeout"), 2120);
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
    <div className={`ogl-so-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Tranquil Twilight Olive Grove Sanctuary Courtyard (Twilight Dolly Zoom!) */}
      <div className="ogl-so-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-lantern/ogl-courtyard-world.jpg"
          alt=""
          className="ogl-so-world-img"
        />
        <div className="ogl-so-twilight" />
      </div>

      {/* Layer 2: Sculpted Limestone Scalloped Mihrab Portal Arch (Fly-Through!) */}
      <div className="ogl-so-mihrab-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-lantern/ogl-mihrab-portal.png"
          alt=""
          className="ogl-so-mihrab-img"
        />
      </div>

      {/* Layer 3: Left Potted Olive Tree & Right Glowing Floor Fanoos Pair Gliding Outward */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/olive-grove-lantern/ogl-olive-tree-left.png"
        alt=""
        className="ogl-so-prop is-left"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/olive-grove-lantern/ogl-lanterns-right.png"
        alt=""
        className="ogl-so-prop is-right"
      />

      {/* Layer 4: Hanging Pierced-Brass Fanoos Approaching & Illuminating */}
      <div className="ogl-so-fanoos-stage">
        <div className="ogl-so-fanoos-glow" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/olive-grove-lantern/ogl-hanging-fanoos.png"
          alt=""
          className="ogl-so-fanoos-img"
        />
        <div className="ogl-so-motes">
          {AMBER_MOTES.map((m, i) => (
            <span
              key={i}
              className="ogl-so-mote"
              style={
                {
                  "--tx": m.tx,
                  "--ty": m.ty,
                  "--sz": m.sz,
                  "--col": m.c,
                  animationDelay: m.d,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {/* Layer 5: Blessing Calligraphy & Celebrant Name Caption */}
      <div className="ogl-so-caption">
        <span className="ogl-so-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
        <span className="ogl-so-kicker">{eventTitle}</span>
        <span className="ogl-so-name">{childName}</span>
      </div>

      {/* Layer 6: Warm Olive-Amber Dissolve Wash */}
      <div className="ogl-so-wash" />
    </div>
  );
}
