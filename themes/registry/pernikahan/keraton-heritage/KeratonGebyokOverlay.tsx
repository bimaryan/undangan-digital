"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  KeratonRobyongLampSvg,
  KeratonRoyalSealSvg,
  KeratonSokoGuruPillarSvg,
} from "./KeratonOrnamentsSvg";

type KeratonGebyokOverlayProps = {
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

type StagePhase = "mustaka" | "open-gebyok" | "dive" | "cahaya" | "fadeout";

/**
 * Signature 4-Stage Keraton Heritage Living Pendopo Opening — "Pahargyan Pendopo Agung":
 *
 * 1. "mustaka" (0–880ms):
 *    The centered 24K Prada Gold Royal Javanese Mustaka Seal awakens with concentric prada-gold
 *    kawung rings to unlatch the carved dark teakwood Gebyok Palace Doors!
 * 2. "open-gebyok" (880–2060ms):
 *    Twin Carved Dark Teakwood & Prada Gold Gebyok Palace Doors part gracefully left & right,
 *    revealing the warm golden Pendopo Agung Joglo (`kh-pendopo-hall.jpg`) glowing with antique
 *    brass robyong lamps while both Kembar Mayang & Bokor Kuningan pillars
 *    (`kh-kembar-mayang-left.png` & `kh-kembar-mayang-right.png`) illuminate and glide outward!
 * 3. "dive" (2060–3340ms):
 *    Full-bleed multi-layer flat 2D GPU camera plunge: the carved teak Gebyok & Ronce Melati crown
 *    (`kh-gebyok-crown.png`), Soko Guru pilasters, hanging brass Lampu Robyong, twin Kembar Mayang
 *    pillars, and carved Kawung teak balustrade (`kh-teak-ledge.jpg`) sweep past the viewport edges
 *    while the Pendopo Agung zooms straight down the marble aisle toward the ceremonial pelaminan
 *    (`scale(1.76)`, zero `preserve-3d` blur).
 * 4. "cahaya" -> "fadeout" (3340–4080ms):
 *    A warm amber-prada lantern radiance rises gently over the climax, mounts Section 1 cleanly
 *    underneath (`onDoorsPeak`), and dissolves seamlessly into the Grand Regol & Pendopo Stage!
 */
function KeratonOpeningSequence({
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
  const [phase, setPhase] = useState<StagePhase>("mustaka");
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

    const tOpen = window.setTimeout(() => setPhase("open-gebyok"), 880);
    const tDive = window.setTimeout(() => setPhase("dive"), 2060);
    const tCahaya = window.setTimeout(() => setPhase("cahaya"), 3220);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3440);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3560);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4080);

    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tDive);
      window.clearTimeout(tCahaya);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "kh-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Photorealistic Pendopo Agung Keraton Joglo World */}
      <div className="kh-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          decoding="sync"
          className={`kh-open-world-img${isCustomPhoto ? " is-custom-photo" : ""}`}
        />
        <div className="kh-open-robyong-glow" />
      </div>

      {/* Layer 2: Twin Carved Dark Teakwood & Prada Gold Gebyok Palace Doors */}
      <div className="kh-open-doors">
        <div className="kh-open-door is-left" />
        <div className="kh-open-door is-right" />
        <div className="kh-open-door-copy">
          <div className="kh-door-emblem">✦ PAHARGYAN PENDOPO AGUNG ✦</div>
          <div className="kh-door-kicker">{judulSampul}</div>
          <div className="kh-door-couple">{coupleDisplay}</div>
          <div className="kh-door-date">{dateLabel}</div>
          <div className="kh-door-sched">
            <div className="kh-door-sched-col">
              <span className="kh-door-sched-lbl">AKAD NIKAH</span>
              <span className="kh-door-sched-time">{akadJam}</span>
            </div>
            <span className="kh-door-sched-div" aria-hidden="true" />
            <div className="kh-door-sched-col">
              <span className="kh-door-sched-lbl">RESEPSI</span>
              <span className="kh-door-sched-time">{resepsiJam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Twin Carved Teak Kembar Mayang & Bokor Pillars + Central Mustaka Seal */}
      <div className="kh-open-pillars-pair">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/keraton-heritage/kh-kembar-mayang-left.png"
          alt=""
          decoding="sync"
          className="kh-open-kembar is-left"
        />
        <div className="kh-open-seal-wrap">
          <span className="kh-open-prada-ring" />
          <span className="kh-open-prada-ring is-outer" />
          <KeratonRoyalSealSvg className="kh-open-seal-svg" monogram={monogram} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/keraton-heritage/kh-kembar-mayang-right.png"
          alt=""
          decoding="sync"
          className="kh-open-kembar is-right"
        />
      </div>

      {/* Layer 4: Hanging Antique Brass Lampu Robyong */}
      <div className="kh-open-lamp-wrap">
        <KeratonRobyongLampSvg className="kh-open-lamp-svg" />
      </div>

      {/* Layer 5: Foreground Gebyok & Ronce Melati Crown + Soko Guru Pilasters + Teak Kawung Ledge */}
      <div className="kh-open-proscenium">
        <div className="kh-open-crown-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/keraton-heritage/kh-gebyok-crown.png"
            alt=""
            decoding="sync"
            className="kh-open-crown-img"
          />
        </div>

        <KeratonSokoGuruPillarSvg side="left" className="kh-open-soko is-left" />
        <KeratonSokoGuruPillarSvg side="right" className="kh-open-soko is-right" />

        <div className="kh-open-ledge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/keraton-heritage/kh-teak-ledge.jpg"
            alt=""
            decoding="sync"
            className="kh-open-ledge-img"
          />
        </div>
      </div>

      {/* Layer 6: Warm Prada Gold Lantern Radiance Climax */}
      <div className="kh-open-cahaya-veil" />
    </div>
  );
}

export function KeratonGebyokOverlay({
  active,
  contained = false,
  photoSrc = "/images/keraton-heritage/kh-pendopo-hall.jpg",
  isCustomPhoto = false,
  monogram = "R&S",
  judulSampul = "THE ROYAL WEDDING OF",
  coupleDisplay = "Rama & Shinta",
  dateLabel = "Sabtu, 12 Desember 2026",
  akadJam = "Pukul 09.00 WIB",
  resepsiJam = "Pukul 11.00 WIB",
  onDoorsPeak,
  onComplete,
}: KeratonGebyokOverlayProps) {
  if (!active) return null;
  return (
    <KeratonOpeningSequence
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
