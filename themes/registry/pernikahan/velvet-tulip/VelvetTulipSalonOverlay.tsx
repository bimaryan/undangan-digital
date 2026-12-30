"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  VelvetBoiseriePillarSvg,
  VelvetChandelierSvg,
  VelvetTulipSealSvg,
} from "./VelvetTulipOrnamentsSvg";

type VelvetTulipSalonOverlayProps = {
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

type StagePhase = "unribbon" | "unveil-silk" | "dive" | "blush-mist" | "fadeout";

/**
 * Signature 4-Stage Velvet Tulip Living Salon Opening — "Atelier Tulipe · Le Salon de Velours":
 *
 * 1. "unribbon" (0–880ms):
 *    The centered Dusty-Rose Velvet & Champagne Gold Tulip Cameo Seal glows with expanding satin
 *    shimmer rings to unfasten the sheer Parisian silk salon curtains!
 * 2. "unveil-silk" (880–2060ms):
 *    Twin Warm Ivory & Dusty-Blush Silk Salon Portières glide smoothly open left & right,
 *    revealing the sunlit Parisian Haussmann Bridal Salon (`vt-paris-salon.jpg`) while both
 *    fluted limestone tulip urn pedestals (`vt-tulip-urn-left.png` & `vt-tulip-urn-right.png`)
 *    bathe in morning light and glide gently outward!
 * 3. "dive" (2060–3340ms):
 *    Full-bleed multi-layer flat 2D GPU parallax camera plunge: the champagne-gold boiserie
 *    tulip arch crown (`vt-salon-arch.png`), cream boiserie pilasters, crystal chandelier, twin
 *    tulip urns, and cream limestone balustrade (`vt-linen-ledge.jpg`) rush past the viewport
 *    edges while the sunlit Parisian Salon zooms smoothly down the herringbone oak floor toward
 *    the floral tulip arch (`scale(1.74)`, zero `preserve-3d` blur).
 * 4. "blush-mist" -> "fadeout" (3340–4080ms):
 *    A luminous warm ivory-blush morning veil rises over the climax, mounts Section 1 cleanly
 *    underneath (`onDoorsPeak`), and dissolves seamlessly into the Grand Orangerie Stage!
 */
function VelvetSalonOpeningSequence({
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
  const [phase, setPhase] = useState<StagePhase>("unribbon");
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

    const tUnveil = window.setTimeout(() => setPhase("unveil-silk"), 880);
    const tDive = window.setTimeout(() => setPhase("dive"), 2060);
    const tMist = window.setTimeout(() => setPhase("blush-mist"), 3220);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3440);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3560);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4080);

    return () => {
      window.clearTimeout(tUnveil);
      window.clearTimeout(tDive);
      window.clearTimeout(tMist);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "vt-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Sunlit Parisian Haussmann Bridal Salon World */}
      <div className="vt-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          decoding="sync"
          className={`vt-open-world-img${isCustomPhoto ? " is-custom-photo" : ""}`}
        />
        <div className="vt-open-sunlight" />
      </div>

      {/* Layer 2: Twin Dusty-Blush & Ivory Silk Salon Curtains */}
      <div className="vt-open-curtains">
        <div className="vt-open-curtain is-left" />
        <div className="vt-open-curtain is-right" />
        <div className="vt-open-curtain-copy">
          <div className="vt-curtain-emblem">❀ ATELIER TULIPE ❀</div>
          <div className="vt-curtain-kicker">{judulSampul}</div>
          <div className="vt-curtain-couple">{coupleDisplay}</div>
          <div className="vt-curtain-date">{dateLabel}</div>
          <div className="vt-curtain-sched">
            <div className="vt-curtain-sched-col">
              <span className="vt-curtain-sched-lbl">AKAD NIKAH</span>
              <span className="vt-curtain-sched-time">{akadJam}</span>
            </div>
            <span className="vt-curtain-sched-div" aria-hidden="true" />
            <div className="vt-curtain-sched-col">
              <span className="vt-curtain-sched-lbl">RESEPSI</span>
              <span className="vt-curtain-sched-time">{resepsiJam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Twin Fluted Limestone Tulip Urns + Central Cameo Seal */}
      <div className="vt-open-urns">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/velvet-tulip/vt-tulip-urn-left.png"
          alt=""
          decoding="sync"
          className="vt-open-urn is-left"
        />
        <div className="vt-open-seal-wrap">
          <span className="vt-open-silk-ring" />
          <span className="vt-open-silk-ring is-outer" />
          <VelvetTulipSealSvg className="vt-open-seal-svg" monogram={monogram} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/velvet-tulip/vt-tulip-urn-right.png"
          alt=""
          decoding="sync"
          className="vt-open-urn is-right"
        />
      </div>

      {/* Layer 4: Hanging Parisian Crystal Chandelier */}
      <div className="vt-open-chandelier-wrap">
        <VelvetChandelierSvg className="vt-open-chandelier-svg" />
      </div>

      {/* Layer 5: Foreground Boiserie Tulip Arch + Pilasters + Limestone Ledge */}
      <div className="vt-open-proscenium">
        <div className="vt-open-arch-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/velvet-tulip/vt-salon-arch.png"
            alt=""
            decoding="sync"
            className="vt-open-arch-img"
          />
        </div>

        <VelvetBoiseriePillarSvg side="left" className="vt-open-pillar is-left" />
        <VelvetBoiseriePillarSvg side="right" className="vt-open-pillar is-right" />

        <div className="vt-open-ledge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/velvet-tulip/vt-linen-ledge.jpg"
            alt=""
            decoding="sync"
            className="vt-open-ledge-img"
          />
        </div>
      </div>

      {/* Layer 6: Luminous Warm Ivory-Blush Morning Mist Climax */}
      <div className="vt-open-mist-veil" />
    </div>
  );
}

export function VelvetTulipSalonOverlay({
  active,
  contained = false,
  photoSrc = "/images/velvet-tulip/vt-paris-salon.jpg",
  isCustomPhoto = false,
  monogram = "A&A",
  judulSampul = "THE WEDDING OF",
  coupleDisplay = "Ananda & Amira",
  dateLabel = "Sabtu, 12 Desember 2026",
  akadJam = "Pukul 09.00 WIB",
  resepsiJam = "Pukul 11.00 WIB",
  onDoorsPeak,
  onComplete,
}: VelvetTulipSalonOverlayProps) {
  if (!active) return null;
  return (
    <VelvetSalonOpeningSequence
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
