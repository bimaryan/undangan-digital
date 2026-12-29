"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CelestialAstrolabeSealSvg,
  CelestialLanternPendantSvg,
  CelestialObservatoryPillarSvg,
} from "./CelestialOrnamentsSvg";

type CelestialTideOverlayProps = {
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

type StagePhase = "align" | "part-charts" | "dive" | "starlight" | "fadeout";

/**
 * Signature 4-Stage Celestial Tide Living Observatory Opening — "Astrolabe & Moonlit Tide":
 *
 * 1. "align" (0–880ms):
 *    The centered 24K Gold Celestial Astrolabe & Crescent Moon Seal rotates gracefully into
 *    alignment with expanding star-chart meridian rings!
 * 2. "part-charts" (880–2060ms):
 *    Twin Midnight-Navy Star-Chart Atlas Doors sweep open left & right, revealing the moonlit
 *    coastal wedding pavilion (`ct-moonlit-pavilion.jpg`) shimmering over the night sea while
 *    both fluted marble lantern & delphinium pillars (`ct-lantern-pillar-left.png` &
 *    `ct-lantern-pillar-right.png`) glow softly and glide gently outward!
 * 3. "dive" (2060–3340ms):
 *    Full-bleed multi-layer flat 2D GPU parallax camera plunge: the celestial astrolabe & ocean
 *    pearl arch crown (`ct-astrolabe-arch.png`), navy-and-gold observatory pilasters, hanging
 *    brass maritime lantern, twin lantern pillars, and midnight-navy marble compass balustrade
 *    (`ct-marble-ledge.jpg`) sweep smoothly past the viewport edges while the moonlit pavilion
 *    zooms straight down the reflective marble aisle toward the oceanfront floral arch
 *    (`scale(1.76)`, zero `preserve-3d` blur).
 * 4. "starlight" -> "fadeout" (3340–4080ms):
 *    A luminous pale-gold & pearl moonlight veil rises gently over the climax, mounts Section 1
 *    cleanly underneath (`onDoorsPeak`), and dissolves seamlessly into the Cliffside Observatory!
 */
function CelestialOpeningSequence({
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
  const [phase, setPhase] = useState<StagePhase>("align");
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

    const tPart = window.setTimeout(() => setPhase("part-charts"), 880);
    const tDive = window.setTimeout(() => setPhase("dive"), 2060);
    const tStar = window.setTimeout(() => setPhase("starlight"), 3220);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3440);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3560);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4080);

    return () => {
      window.clearTimeout(tPart);
      window.clearTimeout(tDive);
      window.clearTimeout(tStar);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "ct-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Photorealistic Moonlit Coastal Pavilion World */}
      <div className="ct-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          decoding="sync"
          className={`ct-open-world-img${isCustomPhoto ? " is-custom-photo" : ""}`}
        />
        <div className="ct-open-moon-glow" />
      </div>

      {/* Layer 2: Twin Midnight-Navy Star-Chart Atlas Doors */}
      <div className="ct-open-doors">
        <div className="ct-open-door is-left" />
        <div className="ct-open-door is-right" />
        <div className="ct-open-door-copy">
          <div className="ct-door-emblem">☽ L&apos;OBSERVATOIRE MARITIME ☾</div>
          <div className="ct-door-kicker">{judulSampul}</div>
          <div className="ct-door-couple">{coupleDisplay}</div>
          <div className="ct-door-date">{dateLabel}</div>
          <div className="ct-door-sched">
            <div className="ct-door-sched-col">
              <span className="ct-door-sched-lbl">AKAD NIKAH</span>
              <span className="ct-door-sched-time">{akadJam}</span>
            </div>
            <span className="ct-door-sched-div" aria-hidden="true" />
            <div className="ct-door-sched-col">
              <span className="ct-door-sched-lbl">RESEPSI</span>
              <span className="ct-door-sched-time">{resepsiJam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Twin Fluted Marble Lantern Pillars + Central Astrolabe Seal */}
      <div className="ct-open-lanterns">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-tide/ct-lantern-pillar-left.png"
          alt=""
          decoding="sync"
          className="ct-open-lantern is-left"
        />
        <div className="ct-open-seal-wrap">
          <span className="ct-open-orbit-ring" />
          <span className="ct-open-orbit-ring is-outer" />
          <CelestialAstrolabeSealSvg className="ct-open-seal-svg" monogram={monogram} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/celestial-tide/ct-lantern-pillar-right.png"
          alt=""
          decoding="sync"
          className="ct-open-lantern is-right"
        />
      </div>

      {/* Layer 4: Hanging Brass Maritime Star-Lantern */}
      <div className="ct-open-pendant-wrap">
        <CelestialLanternPendantSvg className="ct-open-pendant-svg" />
      </div>

      {/* Layer 5: Foreground Astrolabe & Pearl Arch + Pilasters + Midnight Marble Compass Ledge */}
      <div className="ct-open-proscenium">
        <div className="ct-open-arch-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/celestial-tide/ct-astrolabe-arch.png"
            alt=""
            decoding="sync"
            className="ct-open-arch-img"
          />
        </div>

        <CelestialObservatoryPillarSvg side="left" className="ct-open-pillar is-left" />
        <CelestialObservatoryPillarSvg side="right" className="ct-open-pillar is-right" />

        <div className="ct-open-ledge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/celestial-tide/ct-marble-ledge.jpg"
            alt=""
            decoding="sync"
            className="ct-open-ledge-img"
          />
        </div>
      </div>

      {/* Layer 6: Luminous Moonlight & Pearl Starlight Radiance Climax */}
      <div className="ct-open-starlight-veil" />
    </div>
  );
}

export function CelestialTideOverlay({
  active,
  contained = false,
  photoSrc = "/images/celestial-tide/ct-moonlit-pavilion.jpg",
  isCustomPhoto = false,
  monogram = "A&A",
  judulSampul = "THE WEDDING OF",
  coupleDisplay = "Ananda & Amira",
  dateLabel = "Sabtu, 12 Desember 2026",
  akadJam = "Pukul 09.00 WIB",
  resepsiJam = "Pukul 11.00 WIB",
  onDoorsPeak,
  onComplete,
}: CelestialTideOverlayProps) {
  if (!active) return null;
  return (
    <CelestialOpeningSequence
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
