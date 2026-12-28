"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BlencongLampSvg,
  GebyokCarvedPillar,
  RonceanMelatiSideSvg,
  RonceanMelatiValanceSvg,
} from "./WayangOrnaments";

type WayangStageOverlayProps = {
  active: boolean;
  contained?: boolean;
  judulSampul: string;
  coupleDisplay: string;
  dateLabel: string;
  akadJam: string;
  resepsiJam: string;
  onOpeningPeak?: () => void;
  onComplete?: () => void;
};

type StagePhase = "dalang" | "illuminate" | "dive" | "veil" | "fadeout";

/**
 * Signature 4-Stage Wayang Kulit Heritage Living Stage Dive-In:
 *
 * 1. "dalang" (0–920ms):
 *    The master dalang lifts & sweeps the central Gunungan / Kayon off to the left
 *    to open the wedding lakon while the backlit Gading kelir glows under the Blencong lamp.
 * 2. "illuminate" (920–2120ms):
 *    Couple typography fades; the Gading kelir cotton screen becomes translucent and dissolves,
 *    unveiling the photorealistic sunlit Javanese Pendopo Agung Joglo (`pendopo-dawn.jpg`) behind it.
 *    Simultaneously, both shadow-puppet silhouettes transform into full-color genuine buffalo-hide
 *    & 24K Prada Gold Wayang Kulit (Rama & Shinta) and part gracefully to the sides!
 * 3. "dive" (2120–3420ms):
 *    Cinematic multi-layer parallax camera plunge: the carved Gebyok Garuda crown, teak pillars,
 *    swaying Roncean Melati, Blencong brass oil lamp, Wayang puppets, and Debog Pisang rush outward
 *    past the viewport edges while the sunlit Pendopo Agung zooms forward (`scale(1.68)`, flat 2D GPU).
 * 4. "veil" -> "fadeout" (3420–4120ms):
 *    A warm Gading sunlit mist veil rises over the climax, mounts Section 1 (Salam Pembuka) cleanly
 *    underneath, and dissolves seamlessly into the invitation!
 */
function WayangOpeningSequence({
  contained,
  judulSampul,
  coupleDisplay,
  dateLabel,
  akadJam,
  resepsiJam,
  onOpeningPeak,
  onComplete,
}: {
  contained: boolean;
  judulSampul: string;
  coupleDisplay: string;
  dateLabel: string;
  akadJam: string;
  resepsiJam: string;
  onOpeningPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<StagePhase>("dalang");
  const peakRef = useRef(onOpeningPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onOpeningPeak;
    completeRef.current = onComplete;
  }, [onOpeningPeak, onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const tPeak = window.setTimeout(() => peakRef.current?.(), 160);
      const tFade = window.setTimeout(() => setPhase("fadeout"), 240);
      const tDone = window.setTimeout(() => completeRef.current?.(), 520);
      return () => {
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const tIllum = window.setTimeout(() => setPhase("illuminate"), 920);
    const tDive = window.setTimeout(() => setPhase("dive"), 2120);
    const tVeil = window.setTimeout(() => setPhase("veil"), 3260);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3480);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3600);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4140);

    return () => {
      window.clearTimeout(tIllum);
      window.clearTimeout(tDive);
      window.clearTimeout(tVeil);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "wk-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Photorealistic Sunlit Pendopo Agung Joglo World behind the Kelir */}
      <div className="wk-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/wayang-kulit/pendopo-dawn.jpg"
          alt=""
          decoding="sync"
          className="wk-open-world-img"
        />
        <div className="wk-open-sunbeams" />
      </div>

      {/* Layer 2: Backlit Gading Kelir Cotton Screen (dissolves open in Stage 2!) */}
      <div className="wk-open-kelir">
        <div className="wk-open-kelir-copy">
          <div className="wk-aksara-jawa">ꦱꦸꦒꦼꦁ ꦫꦮꦸꦃ</div>
          <div className="wk-kelir-kicker">{judulSampul}</div>
          <div className="wk-kelir-couple">{coupleDisplay}</div>
          <div className="wk-kelir-date">{dateLabel}</div>
          <div className="wk-kelir-sched">
            <div className="wk-kelir-sched-col">
              <span className="wk-kelir-sched-lbl">AKAD NIKAH</span>
              <span className="wk-kelir-sched-time">{akadJam}</span>
            </div>
            <span className="wk-kelir-sched-div" aria-hidden="true" />
            <div className="wk-kelir-sched-col">
              <span className="wk-kelir-sched-lbl">RESEPSI</span>
              <span className="wk-kelir-sched-time">{resepsiJam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Living Wayang Kulit Puppets (Shadow -> Full-Color Gilded Leather -> Part Outward!) */}
      <div className="wk-open-puppets">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/wayang-kulit/wayang-rama.png"
          alt=""
          decoding="sync"
          className="wk-open-puppet is-rama"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/keraton-heritage-gunungan.png"
          alt=""
          decoding="sync"
          className="wk-open-gunungan"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/wayang-kulit/wayang-shinta.png"
          alt=""
          decoding="sync"
          className="wk-open-puppet is-shinta"
        />
      </div>

      {/* Layer 4: Hanging Glowing Blencong Oil Lamp (glides up & overhead during dive!) */}
      <div className="wk-open-blencong-wrap">
        <BlencongLampSvg className="wk-open-blencong-svg" />
      </div>

      {/* Layer 5: Foreground Carved Gebyok Arch + Roncean Melati + Stacked Debog Pisang (zooms past lens!) */}
      <div className="wk-open-proscenium">
        <div className="wk-open-gebyok-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wayang-kulit/gebyok-garuda.png"
            alt=""
            decoding="sync"
            className="wk-gebyok-crown-img"
          />
          <RonceanMelatiValanceSvg className="wk-melati-valance" />
        </div>

        <GebyokCarvedPillar side="left" />
        <GebyokCarvedPillar side="right" />
        <RonceanMelatiSideSvg className="wk-melati-side is-left" />
        <RonceanMelatiSideSvg className="wk-melati-side is-right" />

        <div className="wk-open-debog">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wayang-kulit/debog-stage.jpg"
            alt=""
            decoding="sync"
            className="wk-debog-img"
          />
        </div>
      </div>

      {/* Layer 6: Warm Gading Sunlit Mist Veil dissolving seamlessly onto Section 1 */}
      <div className="wk-open-gading-veil" />
    </div>
  );
}

export function WayangStageOverlay({
  active,
  contained = false,
  judulSampul,
  coupleDisplay,
  dateLabel,
  akadJam,
  resepsiJam,
  onOpeningPeak,
  onComplete,
}: WayangStageOverlayProps) {
  if (!active) return null;
  return (
    <WayangOpeningSequence
      contained={contained}
      judulSampul={judulSampul}
      coupleDisplay={coupleDisplay}
      dateLabel={dateLabel}
      akadJam={akadJam}
      resepsiJam={resepsiJam}
      onOpeningPeak={onOpeningPeak}
      onComplete={onComplete}
    />
  );
}
