"use client";

import React, { useEffect, useState } from "react";

type BiruLavenderPortalOverlayProps = {
  active: boolean;
  childName: string;
  eventTitle: string;
  onReveal: () => void;
  onComplete: () => void;
};

type PortalPhase = "idle" | "lantern-glow" | "portal-pass" | "garden-zoom" | "fadeout";

const MORNING_MOTES = [
  { tx: "-120px", ty: "-88px", sz: "7px", c: "#FFFFFF", d: "0s" },
  { tx: "126px", ty: "-82px", sz: "6px", c: "#C7BCEB", d: "0.04s" },
  { tx: "-142px", ty: "16px", sz: "7px", c: "#A4B8E4", d: "0.06s" },
  { tx: "148px", ty: "22px", sz: "8px", c: "#FFF5DC", d: "0.03s" },
  { tx: "-86px", ty: "96px", sz: "6px", c: "#D8CFF5", d: "0.07s" },
  { tx: "94px", ty: "92px", sz: "6px", c: "#A4B8E4", d: "0.05s" },
  { tx: "0px", ty: "-126px", sz: "8px", c: "#FFF9E8", d: "0.02s" },
  { tx: "-54px", ty: "-114px", sz: "5px", c: "#C7BCEB", d: "0.04s" },
  { tx: "58px", ty: "-108px", sz: "6px", c: "#FFFFFF", d: "0.03s" },
];

/**
 * Signature Khitanan ~2.70s "Morning Crystal Lantern Glow & Conservatory Portal Step-Through":
 *   1. lantern-glow (0 - 540ms)    : Hanging silver-crystal lantern illuminates with warm sunlit pearl glow & Bismillah blessing shimmer
 *   2. portal-pass  (540 - 1260ms) : Ivory limestone & dusty-blue iron Conservatory Arch scales PAST the camera (fly-through!) while left/right floral urns part outward
 *   3. garden-zoom  (1260 - 2080ms): Serene morning dolly zoom down the lavender-lined glass conservatory aisle toward the sunlit dome
 *   4. fadeout      (2080 - 2700ms): Soft pearl-periwinkle sunlit mist dissolves smoothly into the Walimatul Khitan folio
 */
export function BiruLavenderPortalOverlay({
  active,
  childName,
  eventTitle,
  onReveal,
  onComplete,
}: BiruLavenderPortalOverlayProps) {
  const [phase, setPhase] = useState<PortalPhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("lantern-glow"), 16);
    const t1 = window.setTimeout(() => setPhase("portal-pass"), 540);
    const t2 = window.setTimeout(() => setPhase("garden-zoom"), 1260);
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
    <div className={`bl-po-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Sunlit Lavender Botanical Glass Conservatory World (Morning Dolly Zoom!) */}
      <div className="bl-po-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/biru-lavender/bl-conservatory-world.jpg"
          alt=""
          className="bl-po-world-img"
        />
        <div className="bl-po-sunbeam" />
      </div>

      {/* Layer 2: Ivory Limestone & Dusty-Blue Iron Conservatory Portal Arch (Fly-Through Zoom!) */}
      <div className="bl-po-arch-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/biru-lavender/bl-portal-arch.png"
          alt=""
          className="bl-po-arch-img"
        />
      </div>

      {/* Layer 3: Left & Right Classical Limestone Floral Urns Gliding Outward in 3D Parallax */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/biru-lavender/bl-urn-left.png"
        alt=""
        className="bl-po-urn is-left"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/biru-lavender/bl-urn-right.png"
        alt=""
        className="bl-po-urn is-right"
      />

      {/* Layer 4: Swinging Silver Crystal Lantern at Portal Apex + Morning Light Motes */}
      <div className="bl-po-lantern-stage">
        <div className="bl-po-lantern-glow" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/biru-lavender/bl-hanging-lantern.png"
          alt=""
          className="bl-po-lantern-img"
        />
        <div className="bl-po-motes">
          {MORNING_MOTES.map((m, i) => (
            <span
              key={i}
              className="bl-po-mote"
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
      <div className="bl-po-caption">
        <span className="bl-po-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
        <span className="bl-po-kicker">{eventTitle}</span>
        <span className="bl-po-name">{childName}</span>
      </div>

      {/* Layer 6: Soft Pearl-Lavender Sunlit Mist Wash */}
      <div className="bl-po-mist-wash" />
    </div>
  );
}
