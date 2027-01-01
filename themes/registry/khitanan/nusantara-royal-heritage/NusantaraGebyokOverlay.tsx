"use client";

import React, { useEffect, useState } from "react";

type NusantaraGebyokOverlayProps = {
  active: boolean;
  childName: string;
  eventTitle: string;
  onReveal: () => void;
  onComplete: () => void;
};

type GebyokPhase = "idle" | "roobyong-glow" | "gebyok-pass" | "pendopo-zoom" | "fadeout";

const GOLDEN_MELATI_SPARKS = [
  { tx: "-126px", ty: "-88px", sz: "7px", c: "#FFF8E4", d: "0s" },
  { tx: "130px", ty: "-84px", sz: "6px", c: "#E5C374", d: "0.03s" },
  { tx: "-148px", ty: "16px", sz: "8px", c: "#F4DDA1", d: "0.05s" },
  { tx: "152px", ty: "18px", sz: "7px", c: "#C69A4B", d: "0.04s" },
  { tx: "-92px", ty: "94px", sz: "6px", c: "#FFF8E4", d: "0.07s" },
  { tx: "96px", ty: "88px", sz: "7px", c: "#E5C374", d: "0.06s" },
  { tx: "0px", ty: "-132px", sz: "8px", c: "#FFFFFF", d: "0.02s" },
  { tx: "-56px", ty: "-116px", sz: "5px", c: "#F4DDA1", d: "0.04s" },
  { tx: "60px", ty: "-112px", sz: "6px", c: "#E5C374", d: "0.03s" },
];

/**
 * Distinct Khitanan ~2.70s "Roobyong Golden Glow & Gebyok Pendopo Step-Through":
 *   1. roobyong-glow (0 - 540ms)    : Hanging Javanese Roobyong brass chandelier illuminates with warm golden sparks & Bismillah blessing
 *   2. gebyok-pass   (540 - 1260ms) : Carved teak Gebyok doorway crowned with golden Gunungan scales past the camera while emerald urn & brass Bokor glide outward
 *   3. pendopo-zoom  (1260 - 2080ms): Regal morning dolly zoom down the stone walkway into the sunlit royal Nusantara Pendopo Joglo
 *   4. fadeout       (2080 - 2700ms): Warm golden-emerald sunlit glow dissolves cleanly into the Nusantara Royal Heritage folio
 */
export function NusantaraGebyokOverlay({
  active,
  childName,
  eventTitle,
  onReveal,
  onComplete,
}: NusantaraGebyokOverlayProps) {
  const [phase, setPhase] = useState<GebyokPhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("roobyong-glow"), 16);
    const t1 = window.setTimeout(() => setPhase("gebyok-pass"), 540);
    const t2 = window.setTimeout(() => setPhase("pendopo-zoom"), 1260);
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
    <div className={`nrh-go-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Sunlit Nusantara Royal Pendopo Joglo Courtyard (Morning Dolly Zoom!) */}
      <div className="nrh-go-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nusantara-royal-heritage/nrh-pendopo-world.jpg"
          alt=""
          className="nrh-go-world-img"
        />
        <div className="nrh-go-sunlight" />
      </div>

      {/* Layer 2: Carved Teak Gebyok Portal Arch with Gunungan & Melati (Fly-Through!) */}
      <div className="nrh-go-gebyok-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nusantara-royal-heritage/nrh-gebyok-portal.png"
          alt=""
          className="nrh-go-gebyok-img"
        />
      </div>

      {/* Layer 3: Left Emerald Batik Guci & Right Brass Bokor Gliding Outward */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/nusantara-royal-heritage/nrh-guci-left.png"
        alt=""
        className="nrh-go-prop is-left"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/nusantara-royal-heritage/nrh-bokor-right.png"
        alt=""
        className="nrh-go-prop is-right"
      />

      {/* Layer 4: Swinging Brass Keraton Lampu Roobyong + Golden Sparks */}
      <div className="nrh-go-roobyong-stage">
        <div className="nrh-go-roobyong-glow" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nusantara-royal-heritage/nrh-roobyong-lantern.png"
          alt=""
          className="nrh-go-roobyong-img"
        />
        <div className="nrh-go-sparks">
          {GOLDEN_MELATI_SPARKS.map((sp, i) => (
            <span
              key={i}
              className="nrh-go-spark"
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

      {/* Layer 5: Blessing Calligraphy & Celebrant Name Caption */}
      <div className="nrh-go-caption">
        <span className="nrh-go-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
        <span className="nrh-go-kicker">{eventTitle}</span>
        <span className="nrh-go-name">{childName}</span>
      </div>

      {/* Layer 6: Warm Emerald-Gold Dissolve Wash */}
      <div className="nrh-go-wash" />
    </div>
  );
}
