"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CrystalSealSvg,
  IceCrystalPillarSvg,
  SnowflakeChandelierSvg,
} from "./FrostOrnamentsSvg";

type IceShatterOverlayProps = {
  active: boolean;
  contained?: boolean;
  photoSrc?: string;
  initial?: string;
  age?: string;
  judulSampul?: string;
  celebrantName?: string;
  labelAcara?: string;
  dateLabel?: string;
  timeLabel?: string;
  onPeak?: () => void;
  onComplete?: () => void;
};

type StagePhase = "sparkle" | "frost-lift" | "plunge" | "aurora" | "fadeout";

/**
 * Snappy, Joyful Kid-Friendly 4-Stage Princess Elsa Opening (~2.82s) — "Crystal Portal Plunge":
 *
 * 1. "sparkle" (0–540ms):
 *    The central Crystal Snowflake Seal illuminates with glacier-blue & lavender magic rings.
 * 2. "frost-lift" (540–1360ms):
 *    The frosted snow-vellum screen clears swiftly like swirling winter magic while BOTH festive
 *    balloon-and-snow-pine ice pedestals (`pe-frost-prop-left.png` & `pe-frost-prop-right.png`)
 *    bounce cheerfully outward, revealing the glowing Crystal Ice Palace Bridge (`pe-ice-palace-world.jpg`)!
 * 3. "plunge" (1360–2260ms):
 *    Joyful 2D GPU multi-layer camera zoom straight across the sparkling ice bridge into the
 *    glowing Ice Palace doorway (`scale(1.74)`, zero `preserve-3d` blur) while the ice tiara arch
 *    (`pe-ice-arch.png`), crystal pilasters, snowflake chandelier, balloon pedestals, and snow
 *    organza ledge (`pe-snow-stage-ledge.jpg`) sweep smoothly past the viewport edges!
 * 4. "aurora" -> "fadeout" (2260–2820ms):
 *    A bright snow-white & pastel aurora mist blooms gently, mounts Section 1 underneath (`onPeak`),
 *    and dissolves seamlessly into the Princess Elsa birthday folio!
 */
function IcePortalSequence({
  contained,
  photoSrc,
  initial,
  age,
  judulSampul,
  celebrantName,
  labelAcara,
  dateLabel,
  timeLabel,
  onPeak,
  onComplete,
}: {
  contained: boolean;
  photoSrc: string;
  initial: string;
  age: string;
  judulSampul: string;
  celebrantName: string;
  labelAcara: string;
  dateLabel: string;
  timeLabel: string;
  onPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<StagePhase>("sparkle");
  const peakRef = useRef(onPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onPeak;
    completeRef.current = onComplete;
  }, [onPeak, onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const tPeak = window.setTimeout(() => peakRef.current?.(), 140);
      const tFade = window.setTimeout(() => setPhase("fadeout"), 220);
      const tDone = window.setTimeout(() => completeRef.current?.(), 460);
      return () => {
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const tLift = window.setTimeout(() => setPhase("frost-lift"), 540);
    const tPlunge = window.setTimeout(() => setPhase("plunge"), 1360);
    const tAurora = window.setTimeout(() => setPhase("aurora"), 2180);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2360);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2460);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2840);

    return () => {
      window.clearTimeout(tLift);
      window.clearTimeout(tPlunge);
      window.clearTimeout(tAurora);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "pe-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Sparkling Crystal Ice Palace Bridge World */}
      <div className="pe-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          decoding="sync"
          className="pe-open-world-img"
        />
        <div className="pe-open-aurora-glow" />
      </div>

      {/* Layer 2: Frosted Snow-Vellum Screen (Clears Swiftly in Stage 2!) */}
      <div className="pe-open-frost">
        <div className="pe-open-frost-copy">
          <div className="pe-open-emblem">❄ WINTER WONDERLAND ❄</div>
          <div className="pe-open-kicker">{judulSampul}</div>
          <div className="pe-open-name">{celebrantName}</div>
          <div className="pe-open-age-pill">{labelAcara}</div>
          <div className="pe-open-date">
            {dateLabel} · {timeLabel}
          </div>
        </div>
      </div>

      {/* Layer 3: Twin Festive Ice Balloon & Snow Pine Props + Central Crystal Seal */}
      <div className="pe-open-props-pair">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/princess-elsa/pe-frost-prop-left.png"
          alt=""
          decoding="sync"
          className="pe-open-prop-img is-left"
        />
        <div className="pe-open-seal-wrap">
          <span className="pe-open-magic-ring" />
          <span className="pe-open-magic-ring is-outer" />
          <CrystalSealSvg className="pe-open-seal-svg" initial={initial} age={age} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/princess-elsa/pe-frost-prop-right.png"
          alt=""
          decoding="sync"
          className="pe-open-prop-img is-right"
        />
      </div>

      {/* Layer 4: Hanging Sparkling Snowflake Crystal Chandelier */}
      <div className="pe-open-lamp-wrap">
        <SnowflakeChandelierSvg className="pe-open-lamp-svg" />
      </div>

      {/* Layer 5: Foreground Crystal Ice Tiara Arch + Pilasters + Snow Organza Ledge */}
      <div className="pe-open-proscenium">
        <div className="pe-open-arch-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/princess-elsa/pe-ice-arch.png"
            alt=""
            decoding="sync"
            className="pe-open-arch-img"
          />
        </div>

        <IceCrystalPillarSvg side="left" className="pe-open-pilaster is-left" />
        <IceCrystalPillarSvg side="right" className="pe-open-pilaster is-right" />

        <div className="pe-open-ledge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/princess-elsa/pe-snow-stage-ledge.jpg"
            alt=""
            decoding="sync"
            className="pe-open-ledge-img"
          />
        </div>
      </div>

      {/* Layer 6: Bright Snow-White & Pastel Aurora Mist Climax Veil */}
      <div className="pe-open-aurora-veil" />
    </div>
  );
}

export function IceShatterOverlay({
  active,
  contained = false,
  photoSrc = "/images/princess-elsa/pe-ice-palace-world.jpg",
  initial = "E",
  age = "6",
  judulSampul = "YOU ARE INVITED TO",
  celebrantName = "ELSA",
  labelAcara = "6th Royal Birthday",
  dateLabel = "Sabtu, 19 Desember 2026",
  timeLabel = "Pukul 15.00 WIB",
  onPeak,
  onComplete,
}: IceShatterOverlayProps) {
  if (!active) return null;
  return (
    <IcePortalSequence
      contained={contained}
      photoSrc={photoSrc}
      initial={initial}
      age={age}
      judulSampul={judulSampul}
      celebrantName={celebrantName}
      labelAcara={labelAcara}
      dateLabel={dateLabel}
      timeLabel={timeLabel}
      onPeak={onPeak}
      onComplete={onComplete}
    />
  );
}
