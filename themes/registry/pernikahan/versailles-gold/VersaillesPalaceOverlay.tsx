"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  VersaillesChandelierPendantSvg,
  VersaillesGildedPillarSvg,
  VersaillesSunKingSealSvg,
} from "./VersaillesOrnamentsSvg";

type VersaillesPalaceOverlayProps = {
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

type StagePhase = "unseal" | "part-drapes" | "dive" | "radiance" | "fadeout";

/**
 * Signature 4-Stage Versailles Gold Living Palace Opening — "Illumination de la Galerie des Glaces":
 *
 * 1. "unseal" (0–880ms):
 *    The centered 24K Gold Sun King (Roi Soleil) Royal Seal ignites with concentric starburst
 *    gold rings & crystal chandelier sparkles to unlock the Jet-Black Velvet Palace Portières!
 * 2. "part-drapes" (880–2060ms):
 *    Twin Jet-Black Velvet & 24K Damask Palace Drapes sweep smoothly apart left & right,
 *    unveiling the glowing candlelit Hall of Mirrors (`vg-hall-of-mirrors.jpg`) behind them while
 *    both fluted ivory marble & 24K gold candelabra pedestals (`vg-candelabra-left.png` &
 *    `vg-candelabra-right.png`) illuminate with warm amber flame halos and glide outward!
 * 3. "dive" (2060–3340ms):
 *    Full-bleed multi-layer flat 2D GPU parallax camera plunge: the 24K Sun King Baroque archway
 *    crown (`vg-arch-crown.png`), gilded pilasters, hanging crystal chandelier, twin candelabras,
 *    and Nero Marquina black marble balustrade rush smoothly past the viewport edges while the
 *    Hall of Mirrors zooms forward straight down the marble aisle toward the glowing floral arch
 *    (`scale(1.76)`, zero `preserve-3d` blur).
 * 4. "radiance" -> "fadeout" (3340–4080ms):
 *    A luminous 24K champagne-gold candlelit shimmer veil rises over the climax, mounts Section 1
 *    cleanly underneath (`onDoorsPeak`), and dissolves seamlessly into the Palace Opening Stage!
 */
function VersaillesOpeningSequence({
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

    const tPart = window.setTimeout(() => setPhase("part-drapes"), 880);
    const tDive = window.setTimeout(() => setPhase("dive"), 2060);
    const tRadiance = window.setTimeout(() => setPhase("radiance"), 3220);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3440);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3560);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4080);

    return () => {
      window.clearTimeout(tPart);
      window.clearTimeout(tDive);
      window.clearTimeout(tRadiance);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "vg-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Photorealistic Candlelit Hall of Mirrors Living World */}
      <div className="vg-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          decoding="sync"
          className={`vg-open-world-img${isCustomPhoto ? " is-custom-photo" : ""}`}
        />
        <div className="vg-open-chandelier-glow" />
      </div>

      {/* Layer 2: Twin Jet-Black Velvet & 24K Gold Damask Portière Drapes */}
      <div className="vg-open-drapes">
        <div className="vg-open-drape is-left" />
        <div className="vg-open-drape is-right" />
        <div className="vg-open-drape-copy">
          <div className="vg-drape-emblem">✦ LA GALERIE D&apos;OR ✦</div>
          <div className="vg-drape-kicker">{judulSampul}</div>
          <div className="vg-drape-couple">{coupleDisplay}</div>
          <div className="vg-drape-date">{dateLabel}</div>
          <div className="vg-drape-sched">
            <div className="vg-drape-sched-col">
              <span className="vg-drape-sched-lbl">AKAD NIKAH</span>
              <span className="vg-drape-sched-time">{akadJam}</span>
            </div>
            <span className="vg-drape-sched-div" aria-hidden="true" />
            <div className="vg-drape-sched-col">
              <span className="vg-drape-sched-lbl">RESEPSI</span>
              <span className="vg-drape-sched-time">{resepsiJam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Twin Fluted Marble & 24K Gold Candelabras + Central Sun King Seal */}
      <div className="vg-open-candelabras">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/versailles-gold/vg-candelabra-left.png"
          alt=""
          decoding="sync"
          className="vg-open-candelabra is-left"
        />
        <div className="vg-open-seal-wrap">
          <span className="vg-open-gold-ring" />
          <span className="vg-open-gold-ring is-outer" />
          <VersaillesSunKingSealSvg className="vg-open-seal-svg" monogram={monogram} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/versailles-gold/vg-candelabra-right.png"
          alt=""
          decoding="sync"
          className="vg-open-candelabra is-right"
        />
      </div>

      {/* Layer 4: Hanging Baroque Crystal Chandelier */}
      <div className="vg-open-chandelier-wrap">
        <VersaillesChandelierPendantSvg className="vg-open-chandelier-svg" />
      </div>

      {/* Layer 5: Foreground 24K Sun King Baroque Arch + Gilded Pilasters + Nero Marquina Balustrade */}
      <div className="vg-open-proscenium">
        <div className="vg-open-arch-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/versailles-gold/vg-arch-crown.png"
            alt=""
            decoding="sync"
            className="vg-open-arch-img"
          />
        </div>

        <VersaillesGildedPillarSvg side="left" className="vg-open-pillar is-left" />
        <VersaillesGildedPillarSvg side="right" className="vg-open-pillar is-right" />

        <div className="vg-open-balustrade">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/versailles-gold/vg-marble-balustrade.jpg"
            alt=""
            decoding="sync"
            className="vg-open-balustrade-img"
          />
        </div>
      </div>

      {/* Layer 6: 24K Gold Candlelight Shimmer Radiance Climax */}
      <div className="vg-open-radiance-veil" />
    </div>
  );
}

export function VersaillesPalaceOverlay({
  active,
  contained = false,
  photoSrc = "/images/versailles-gold/vg-hall-of-mirrors.jpg",
  isCustomPhoto = false,
  monogram = "A&A",
  judulSampul = "THE ROYAL WEDDING OF",
  coupleDisplay = "Ananda & Amira",
  dateLabel = "Sabtu, 12 Desember 2026",
  akadJam = "Pukul 09.00 WIB",
  resepsiJam = "Pukul 11.00 WIB",
  onDoorsPeak,
  onComplete,
}: VersaillesPalaceOverlayProps) {
  if (!active) return null;
  return (
    <VersaillesOpeningSequence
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
