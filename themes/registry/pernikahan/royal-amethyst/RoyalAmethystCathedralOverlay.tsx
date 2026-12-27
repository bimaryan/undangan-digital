"use client";

import React, { useEffect, useState } from "react";

type RoyalAmethystCathedralOverlayProps = {
  open: boolean;
  contained?: boolean;
  onComplete?: () => void;
};

const WISTERIA_PARTICLES = [
  { id: 1, left: "44%", top: "36%", dx: "-88px", dy: "-48px", delay: "0.14s", size: 9, rot: "-38deg", tone: "wisteria" },
  { id: 2, left: "56%", top: "38%", dx: "92px", dy: "-44px", delay: "0.18s", size: 8, rot: "42deg", tone: "gold" },
  { id: 3, left: "48%", top: "52%", dx: "-68px", dy: "46px", delay: "0.22s", size: 10, rot: "-60deg", tone: "amethyst" },
  { id: 4, left: "52%", top: "48%", dx: "78px", dy: "38px", delay: "0.26s", size: 9, rot: "30deg", tone: "wisteria" },
  { id: 5, left: "46%", top: "62%", dx: "-104px", dy: "-14px", delay: "0.3s", size: 7, rot: "72deg", tone: "gold" },
  { id: 6, left: "54%", top: "60%", dx: "98px", dy: "-22px", delay: "0.34s", size: 8, rot: "-24deg", tone: "amethyst" },
  { id: 7, left: "50%", top: "42%", dx: "-34px", dy: "-86px", delay: "0.2s", size: 6, rot: "18deg", tone: "gold" },
  { id: 8, left: "50%", top: "56%", dx: "42px", dy: "78px", delay: "0.38s", size: 7, rot: "-48deg", tone: "wisteria" },
];

function RoyalAmethystDoorsInner({
  contained,
  onComplete,
}: {
  contained: boolean;
  onComplete?: () => void;
}) {
  const [stage, setStage] = useState<"mounted" | "swing" | "fade">("mounted");

  useEffect(() => {
    const tSwing = window.setTimeout(() => setStage("swing"), 60);
    const tFade = window.setTimeout(() => setStage("fade"), 1180);
    const tDone = window.setTimeout(() => {
      onComplete?.();
    }, 1580);

    return () => {
      window.clearTimeout(tSwing);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, [onComplete]);

  const isSwing = stage === "swing" || stage === "fade";
  const isFade = stage === "fade";

  return (
    <div
      className={[
        "ra-door-overlay",
        contained ? "is-contained" : "",
        isSwing ? "is-swing" : "",
        isFade ? "is-fade" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Luminous golden-lavender sanctuary light spill behind parting doors */}
      <div className="ra-door-lightspill" />

      {/* Vertical gilded seam gleam */}
      <div className="ra-door-seam-gleam" />

      {/* 3D Perspective Hinged Double Doors */}
      <div className="ra-door-stage">
        {/* Left Carved Plum-Amethyst & Gold Door Leaf */}
        <div className="ra-door-leaf ra-door-leaf-left">
          <div className="ra-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/royal-amethyst-doors-hd.jpg"
              alt=""
              className="ra-door-photo ra-door-photo-left"
            />
            <div className="ra-door-shade" />
          </div>
          <div className="ra-door-edge ra-door-edge-left" />
        </div>

        {/* Right Carved Plum-Amethyst & Gold Door Leaf */}
        <div className="ra-door-leaf ra-door-leaf-right">
          <div className="ra-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/royal-amethyst-doors-hd.jpg"
              alt=""
              className="ra-door-photo ra-door-photo-right"
            />
            <div className="ra-door-shade" />
          </div>
          <div className="ra-door-edge ra-door-edge-right" />
        </div>
      </div>

      {/* Drifting wisteria & gold blossom flecks */}
      <div className="ra-door-particles">
        {WISTERIA_PARTICLES.map((p) => (
          <span
            key={p.id}
            className={`ra-door-particle is-${p.tone}`}
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 1.4)}px`,
                "--dx": p.dx,
                "--dy": p.dy,
                "--rot": p.rot,
                animationDelay: p.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

export function RoyalAmethystCathedralOverlay({
  open,
  contained = false,
  onComplete,
}: RoyalAmethystCathedralOverlayProps) {
  if (!open) return null;
  return <RoyalAmethystDoorsInner contained={contained} onComplete={onComplete} />;
}
