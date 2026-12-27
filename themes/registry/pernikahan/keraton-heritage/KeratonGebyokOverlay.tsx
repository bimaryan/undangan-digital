"use client";

import React, { useEffect, useState } from "react";

type KeratonGebyokOverlayProps = {
  open: boolean;
  contained?: boolean;
  onComplete?: () => void;
};

const MELATI_GOLD_PARTICLES = [
  { id: 1, left: "44%", top: "36%", dx: "-86px", dy: "-48px", delay: "0.14s", size: 9, rot: "-38deg", tone: "melati" },
  { id: 2, left: "56%", top: "38%", dx: "92px", dy: "-42px", delay: "0.18s", size: 8, rot: "44deg", tone: "gold" },
  { id: 3, left: "48%", top: "52%", dx: "-68px", dy: "44px", delay: "0.22s", size: 10, rot: "-60deg", tone: "prada" },
  { id: 4, left: "52%", top: "48%", dx: "78px", dy: "36px", delay: "0.26s", size: 9, rot: "30deg", tone: "melati" },
  { id: 5, left: "46%", top: "62%", dx: "-104px", dy: "-14px", delay: "0.3s", size: 7, rot: "72deg", tone: "gold" },
  { id: 6, left: "54%", top: "60%", dx: "98px", dy: "-22px", delay: "0.34s", size: 8, rot: "-24deg", tone: "prada" },
  { id: 7, left: "50%", top: "42%", dx: "-34px", dy: "-86px", delay: "0.2s", size: 6, rot: "18deg", tone: "gold" },
  { id: 8, left: "50%", top: "56%", dx: "42px", dy: "78px", delay: "0.38s", size: 7, rot: "-48deg", tone: "melati" },
];

function KeratonGebyokInner({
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
        "kh-door-overlay",
        contained ? "is-contained" : "",
        isSwing ? "is-swing" : "",
        isFade ? "is-fade" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Warm golden Pendopo chandelier light spill expanding behind the Gebyok doors */}
      <div className="kh-door-lightspill" />

      {/* Center antique gold seam gleam */}
      <div className="kh-door-seam-gleam" />

      {/* 3D Perspective Stage */}
      <div className="kh-door-stage">
        {/* Left Carved Teakwood & Prada Gold Gebyok Leaf */}
        <div className="kh-door-leaf kh-door-leaf-left">
          <div className="kh-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-doors-hd.jpg"
              alt=""
              className="kh-door-photo kh-door-photo-left"
            />
            <div className="kh-door-shade" />
          </div>
          <div className="kh-door-edge kh-door-edge-left" />
        </div>

        {/* Right Carved Teakwood & Prada Gold Gebyok Leaf */}
        <div className="kh-door-leaf kh-door-leaf-right">
          <div className="kh-door-face">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-doors-hd.jpg"
              alt=""
              className="kh-door-photo kh-door-photo-right"
            />
            <div className="kh-door-shade" />
          </div>
          <div className="kh-door-edge kh-door-edge-right" />
        </div>
      </div>

      {/* Drifting Melati petals & Prada Gold flakes */}
      <div className="kh-door-particles">
        {MELATI_GOLD_PARTICLES.map((p) => (
          <span
            key={p.id}
            className={`kh-door-particle is-${p.tone}`}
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

export function KeratonGebyokOverlay({
  open,
  contained = false,
  onComplete,
}: KeratonGebyokOverlayProps) {
  if (!open) return null;
  return <KeratonGebyokInner contained={contained} onComplete={onComplete} />;
}
