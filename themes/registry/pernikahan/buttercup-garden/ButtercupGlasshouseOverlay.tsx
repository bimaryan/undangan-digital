"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ButtercupGardenLampSvg,
  ButtercupSagePillarSvg,
  ButtercupWaxSealSvg,
} from "./ButtercupOrnamentsSvg";

type ButtercupGlasshouseOverlayProps = {
  active: boolean;
  contained?: boolean;
  photoSrc?: string;
  isCustomPhoto?: boolean;
  monogram?: string;
  judulSampul?: string;
  coupleDisplay?: string;
  dateLabel?: string;
  akadJam?: string;
  resepsiJam?: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type StagePhase = "unseal" | "dew-clear" | "dive" | "sunbeam" | "fadeout";

/**
 * Signature 4-Stage Buttercup Garden Living Orangery Opening — "Sunlit Orangery Dew-Lift":
 *
 * 1. "unseal" (0–880ms):
 *    The centered Sage & Buttercup Gold Wax Seal blooms with warm sunlit rings to unseal the
 *    frosted butter-ivory herbarium glass screen!
 * 2. "dew-clear" (880–2060ms):
 *    The frosted morning-dew butter-ivory glass screen clears softly while couple typography
 *    fades, revealing the sunlit English Orangery & Buttercup Walkway (`bg-meadow-dawn.jpg`)
 *    behind it while both Cotswold buttercup pillars (`bg-flower-pillar-left.png` &
 *    `bg-flower-pillar-right.png`) illuminate in golden sunbeams and glide gently outward!
 * 3. "dive" (2060–3340ms):
 *    Full-bleed multi-layer flat 2D GPU camera plunge: the sage-green orangery fanlight arch
 *    crown (`bg-orangery-crown.png`), sage timber mullions, hanging brass lantern, twin Cotswold
 *    buttercup pillars, and sunlit Cotswold limestone ledge (`bg-cotswold-ledge.jpg`) sweep
 *    smoothly past the edges while the meadow walkway zooms toward the yellow-and-ivory floral
 *    arch (`scale(1.74)`, zero `preserve-3d` blur).
 * 4. "sunbeam" -> "fadeout" (3340–4080ms):
 *    A warm honeyed butter-ivory morning sunbeam veil rises over the climax, mounts Section 1
 *    cleanly underneath (`onDoorsPeak`), and dissolves seamlessly into the English Orangery Stage!
 */
function ButtercupOpeningSequence({
  contained,
  photoSrc,
  isCustomPhoto,
  monogram,
  judulSampul,
  coupleDisplay,
  dateLabel,
  akadJam,
  resepsiJam,
  onDoorsPeak,
  onComplete,
}: {
  contained: boolean;
  photoSrc: string;
  isCustomPhoto: boolean;
  monogram: string;
  judulSampul: string;
  coupleDisplay: string;
  dateLabel: string;
  akadJam: string;
  resepsiJam: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<StagePhase>("unseal");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const tPeak = window.setTimeout(() => peakRef.current?.(), 160);
      const tFade = window.setTimeout(() => setPhase("fadeout"), 240);
      const tDone = window.setTimeout(() => completeRef.current?.(), 500);
      return () => {
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const tClear = window.setTimeout(() => setPhase("dew-clear"), 880);
    const tDive = window.setTimeout(() => setPhase("dive"), 2060);
    const tSun = window.setTimeout(() => setPhase("sunbeam"), 3220);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3440);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3560);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4080);

    return () => {
      window.clearTimeout(tClear);
      window.clearTimeout(tDive);
      window.clearTimeout(tSun);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "bg-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Sunlit English Orangery & Buttercup Walkway World */}
      <div className="bg-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          decoding="sync"
          className={`bg-open-world-img${isCustomPhoto ? " is-custom-photo" : ""}`}
        />
        <div className="bg-open-sunrays" />
      </div>

      {/* Layer 2: Frosted Morning-Dew Butter-Ivory Herbarium Glass Panel */}
      <div className="bg-open-frost">
        <div className="bg-open-frost-copy">
          <div className="bg-frost-emblem">✿ BUTTERCUP GARDEN ✿</div>
          <div className="bg-frost-kicker">{judulSampul}</div>
          <div className="bg-frost-couple">{coupleDisplay}</div>
          <div className="bg-frost-date">{dateLabel}</div>
          <div className="bg-frost-sched">
            <div className="bg-frost-sched-col">
              <span className="bg-frost-sched-lbl">AKAD NIKAH</span>
              <span className="bg-frost-sched-time">{akadJam}</span>
            </div>
            <span className="bg-frost-sched-div" aria-hidden="true" />
            <div className="bg-frost-sched-col">
              <span className="bg-frost-sched-lbl">RESEPSI</span>
              <span className="bg-frost-sched-time">{resepsiJam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Twin Cotswold Buttercup Pillars + Central Wax Seal */}
      <div className="bg-open-pillars-pair">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/buttercup-garden/bg-flower-pillar-left.png"
          alt=""
          decoding="sync"
          className="bg-open-pillar-img is-left"
        />
        <div className="bg-open-seal-wrap">
          <span className="bg-open-sun-ring" />
          <span className="bg-open-sun-ring is-outer" />
          <ButtercupWaxSealSvg className="bg-open-seal-svg" monogram={monogram} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/buttercup-garden/bg-flower-pillar-right.png"
          alt=""
          decoding="sync"
          className="bg-open-pillar-img is-right"
        />
      </div>

      {/* Layer 4: Hanging Brass English Garden Lantern */}
      <div className="bg-open-lamp-wrap">
        <ButtercupGardenLampSvg className="bg-open-lamp-svg" />
      </div>

      {/* Layer 5: Foreground Sage Orangery Arch Crown + Mullions + Cotswold Limestone Ledge */}
      <div className="bg-open-proscenium">
        <div className="bg-open-arch-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/buttercup-garden/bg-orangery-crown.png"
            alt=""
            decoding="sync"
            className="bg-open-arch-img"
          />
        </div>

        <ButtercupSagePillarSvg side="left" className="bg-open-mullion is-left" />
        <ButtercupSagePillarSvg side="right" className="bg-open-mullion is-right" />

        <div className="bg-open-ledge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/buttercup-garden/bg-cotswold-ledge.jpg"
            alt=""
            decoding="sync"
            className="bg-open-ledge-img"
          />
        </div>
      </div>

      {/* Layer 6: Warm Honeyed Morning Sunbeam Veil Climax */}
      <div className="bg-open-sunbeam-veil" />
    </div>
  );
}

export function ButtercupGlasshouseOverlay({
  active,
  contained = false,
  photoSrc = "/images/buttercup-garden/bg-meadow-dawn.jpg",
  isCustomPhoto = false,
  monogram = "A&A",
  judulSampul = "THE WEDDING OF",
  coupleDisplay = "Ananda & Amira",
  dateLabel = "Sabtu, 12 Desember 2026",
  akadJam = "Pukul 09.00 WIB",
  resepsiJam = "Pukul 11.00 WIB",
  onDoorsPeak,
  onComplete,
}: ButtercupGlasshouseOverlayProps) {
  if (!active) return null;
  return (
    <ButtercupOpeningSequence
      contained={contained}
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      monogram={monogram}
      judulSampul={judulSampul}
      coupleDisplay={coupleDisplay}
      dateLabel={dateLabel}
      akadJam={akadJam}
      resepsiJam={resepsiJam}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}
