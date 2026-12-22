"use client";

import React, { useEffect, useState } from "react";

type VerdantGlasshouseOverlayProps = {
  open: boolean;
  contained?: boolean;
  onComplete?: () => void;
};

const LEAF_PARTICLES = [
  { id: 1, left: "44%", top: "36%", dx: "-86px", dy: "-48px", delay: "0.14s", size: 9, rot: "-38deg", tone: "sage" },
  { id: 2, left: "56%", top: "38%", dx: "92px", dy: "-42px", delay: "0.18s", size: 8, rot: "44deg", tone: "gold" },
  { id: 3, left: "48%", top: "52%", dx: "-64px", dy: "44px", delay: "0.22s", size: 10, rot: "-62deg", tone: "emerald" },
  { id: 4, left: "52%", top: "48%", dx: "74px", dy: "36px", delay: "0.26s", size: 9, rot: "28deg", tone: "sage" },
  { id: 5, left: "46%", top: "62%", dx: "-104px", dy: "-14px", delay: "0.3s", size: 7, rot: "72deg", tone: "gold" },
  { id: 6, left: "54%", top: "60%", dx: "98px", dy: "-20px", delay: "0.34s", size: 8, rot: "-24deg", tone: "emerald" },
  { id: 7, left: "50%", top: "42%", dx: "-36px", dy: "-82px", delay: "0.2s", size: 6, rot: "16deg", tone: "gold" },
  { id: 8, left: "50%", top: "56%", dx: "42px", dy: "78px", delay: "0.38s", size: 7, rot: "-50deg", tone: "sage" },
];

function VerdantGlasshouseDoorsInner({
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
        "vm-door-overlay",
        contained ? "is-contained" : "",
        isSwing ? "is-swing" : "",
        isFade ? "is-fade" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Crisp sunlit botanical conservatory light spill expanding behind the doors */}
      <div className="vm-door-lightspill" />

      {/* Center champagne-gold optical seam gleam just before the leaves swing apart */}
      <div className="vm-door-seam-gleam" />

      {/* 3D Perspective Stage */}
      <div className="vm-door-stage">
        {/* Left Emerald Steel & Glass Door Leaf */}
        <div className="vm-door-leaf vm-door-leaf-left">
          <div className="vm-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/verdant-minimalist-doors-hd.jpg"
              alt=""
              className="vm-door-photo vm-door-photo-left"
            />
            <div className="vm-door-shade" />
          </div>
          <div className="vm-door-edge vm-door-edge-left" />
        </div>

        {/* Right Emerald Steel & Glass Door Leaf */}
        <div className="vm-door-leaf vm-door-leaf-right">
          <div className="vm-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/verdant-minimalist-doors-hd.jpg"
              alt=""
              className="vm-door-photo vm-door-photo-right"
            />
            <div className="vm-door-shade" />
          </div>
          <div className="vm-door-edge vm-door-edge-right" />
        </div>
      </div>

      {/* Floating botanical eucalyptus & champagne-gold leaf flecks */}
      <div className="vm-door-particles">
        {LEAF_PARTICLES.map((p) => (
          <span
            key={p.id}
            className={`vm-door-particle is-${p.tone}`}
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 1.45)}px`,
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

export function VerdantGlasshouseOverlay({
  open,
  contained = false,
  onComplete,
}: VerdantGlasshouseOverlayProps) {
  if (!open) return null;
  return <VerdantGlasshouseDoorsInner contained={contained} onComplete={onComplete} />;
}
