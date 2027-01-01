"use client";

import React, { useEffect, useState } from "react";

type SisingaanPayungOverlayProps = {
  active: boolean;
  childName: string;
  eventTitle: string;
  onReveal: () => void;
  onComplete: () => void;
};

type PayungPhase = "idle" | "payung-bloom" | "gapura-pass" | "courtyard-zoom" | "fadeout";

const FESTIVE_SPARKS = [
  { tx: "-142px", ty: "-92px", sz: "8px", c: "#FFE99E", d: "0s" },
  { tx: "146px", ty: "-88px", sz: "7px", c: "#F2AE26", d: "0.03s" },
  { tx: "-162px", ty: "16px", sz: "8px", c: "#FFFDF7", d: "0.05s" },
  { tx: "164px", ty: "20px", sz: "7px", c: "#E87A48", d: "0.04s" },
  { tx: "-104px", ty: "102px", sz: "6px", c: "#FFE99E", d: "0.07s" },
  { tx: "108px", ty: "96px", sz: "7px", c: "#F2AE26", d: "0.06s" },
  { tx: "0px", ty: "-146px", sz: "8px", c: "#FFFFFF", d: "0.02s" },
  { tx: "-62px", ty: "-122px", sz: "6px", c: "#F2AE26", d: "0.04s" },
  { tx: "66px", ty: "-118px", sz: "6px", c: "#FFFDF7", d: "0.03s" },
];

/**
 * Dominant Sundanese ~2.80s "Arak-Arakan Sisingaan & Payung Mas Procession":
 *   1. payung-bloom   (0 - 780ms)    : Sisingaan Subang parades proudly right at CENTER STAGE sheltered under the blooming 3-Tier Payung Kebesaran Mas + golden sparks & Bismillah
 *   2. gapura-pass    (780 - 1500ms) : Festive bamboo-janur Gapura Sunda scales PAST camera while Sisingaan marches forward into the spotlight & Kendang glides aside
 *   3. courtyard-zoom (1500 - 2200ms): Bright morning dolly zoom down the penjor-lined Sundanese courtyard toward the sunlit pendopo
 *   4. fadeout        (2200 - 2800ms): Warm sunlit marigold-ivory glow dissolves cleanly into the Sisingaan & Payung Mas folio
 */
export function SisingaanPayungOverlay({
  active,
  childName,
  eventTitle,
  onReveal,
  onComplete,
}: SisingaanPayungOverlayProps) {
  const [phase, setPhase] = useState<PayungPhase>("idle");

  useEffect(() => {
    if (!active) return;

    const t0 = window.setTimeout(() => setPhase("payung-bloom"), 16);
    const t1 = window.setTimeout(() => setPhase("gapura-pass"), 780);
    const t2 = window.setTimeout(() => setPhase("courtyard-zoom"), 1500);
    const tReveal = window.setTimeout(() => onReveal(), 2020);
    const t3 = window.setTimeout(() => setPhase("fadeout"), 2200);
    const tDone = window.setTimeout(() => {
      setPhase("idle");
      onComplete();
    }, 2800);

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
    <div className={`spm-po-overlay is-${phase}`} role="presentation" aria-hidden="true">
      {/* Layer 1: Sunlit Festive Sundanese Courtyard World (Morning Dolly Zoom!) */}
      <div className="spm-po-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sisingaan-payung-mas/spm-courtyard-world.jpg"
          alt=""
          className="spm-po-world-img"
        />
        <div className="spm-po-sunlight" />
      </div>

      {/* Layer 2: Festive Bamboo & Janur Kuning Gapura Sunda (Fly-Through!) */}
      <div className="spm-po-gapura-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sisingaan-payung-mas/spm-gapura-portal.png"
          alt=""
          className="spm-po-gapura-img"
        />
      </div>

      {/* Layer 3: Kendang & Angklung Accompanying on Lower-Right */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/sisingaan-payung-mas/spm-kendang-right.png"
        alt=""
        className="spm-po-prop is-right"
      />

      {/* Layer 4: HERO CENTERPIECE DUO — Sisingaan Subang Sheltered Under Blooming 3-Tier Payung Mas! */}
      <div className="spm-po-duo-stage">
        <div className="spm-po-duo-glow" />

        {/* 3-Tier Payung Kebesaran Mas Sheltering from Above-Right */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sisingaan-payung-mas/spm-payung-mas.png"
          alt=""
          className="spm-po-payung-img"
        />

        {/* Dominant Sisingaan Subang Lion Palanquin Parading Front & Center! */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sisingaan-payung-mas/spm-sisingaan-left.png"
          alt=""
          className="spm-po-sisingaan-img"
        />

        <div className="spm-po-sparks">
          {FESTIVE_SPARKS.map((sp, i) => (
            <span
              key={i}
              className="spm-po-spark"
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
      <div className="spm-po-caption">
        <span className="spm-po-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
        <span className="spm-po-kicker">{eventTitle}</span>
        <span className="spm-po-name">{childName}</span>
      </div>

      {/* Layer 6: Warm Sunlit Marigold-Ivory Dissolve Wash */}
      <div className="spm-po-wash" />
    </div>
  );
}
