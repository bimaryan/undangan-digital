"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  HeirloomChandelierLampSvg,
  HeirloomWalnutPillarSvg,
  HeirloomWaxSealSvg,
} from "./HeirloomOrnamentsSvg";

type HeirloomCurtainOverlayProps = {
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

type StagePhase = "unclasp" | "parting" | "plunge" | "candlelight" | "fadeout";

/**
 * Signature 4-Stage Heirloom Romance Opening — "Candlelit Burgundy Velvet Parting & Manor Plunge":
 *
 * 1. "unclasp" (0–840ms):
 *    The central Crimson & Antique Brass Heirloom Wax Seal illuminates with golden candlelight
 *    rings and unclasps the velvet drapery meeting seam.
 * 2. "parting" (840–2120ms):
 *    Heavy crushed burgundy velvet curtains (`heirloom-curtain-left.jpg` & `heirloom-curtain-right.jpg`)
 *    glide smoothly open to left & right, trailed 160ms behind by antique ivory champagne lace
 *    sheer curtains for realistic multi-layer velvet physics, revealing the glowing Candlelit
 *    Heirloom Manor Gallery (`hr-manor-ballroom.jpg`) & twin brass-urn rose pedestals gliding apart!
 * 3. "plunge" (2120–3340ms):
 *    Pure flat 2D GPU multi-layer camera plunge: the carved walnut & burgundy velvet proscenium
 *    arch (`hr-velvet-arch.png`), dark walnut pilasters, brass candelabra chandelier, twin travertine
 *    rose pedestals (`hr-rose-pillar-left/right.png`), and carved walnut & lace ledge (`hr-mantle-ledge.jpg`)
 *    sweep past the edges while the candlelit manor gallery zooms smoothly into the central floral
 *    velvet archway (`scale(1.74)`, zero `preserve-3d` blur).
 * 4. "candlelight" -> "fadeout" (3340–4100ms):
 *    A warm champagne-ivory candlelight veil blooms gently over the climax, mounts Section 1
 *    underneath (`onDoorsPeak`), and dissolves seamlessly into the Heirloom Lace Folio!
 */
function HeirloomOpeningSequence({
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
  const [phase, setPhase] = useState<StagePhase>("unclasp");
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

    const tPart = window.setTimeout(() => setPhase("parting"), 840);
    const tPlunge = window.setTimeout(() => setPhase("plunge"), 2120);
    const tGlow = window.setTimeout(() => setPhase("candlelight"), 3240);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3460);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3580);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4100);

    return () => {
      window.clearTimeout(tPart);
      window.clearTimeout(tPlunge);
      window.clearTimeout(tGlow);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "hr-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Candlelit Heirloom Manor Grand Gallery World */}
      <div className="hr-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          decoding="sync"
          className={`hr-open-world-img${isCustomPhoto ? " is-custom-photo" : ""}`}
        />
        <div className="hr-open-amber-glow" />
      </div>

      {/* Layer 2: Trailing Antique Ivory Champagne Lace Sheer Curtains */}
      <div className="hr-open-sheer is-left" />
      <div className="hr-open-sheer is-right" />

      {/* Layer 3: Real Crushed Burgundy Velvet Curtains Parting Smoothly */}
      <div className="hr-open-curtain is-left">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heirloom-curtain-left.jpg"
          alt=""
          decoding="sync"
          className="hr-open-curtain-img"
        />
        <div className="hr-open-curtain-trim is-right-edge" />
      </div>
      <div className="hr-open-curtain is-right">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heirloom-curtain-right.jpg"
          alt=""
          decoding="sync"
          className="hr-open-curtain-img"
        />
        <div className="hr-open-curtain-trim is-left-edge" />
      </div>

      {/* Layer 4: Center Typography Plaque & Crimson Wax Seal Unclasp */}
      <div className="hr-open-center-plaque">
        <div className="hr-open-emblem">✦ HEIRLOOM ROMANCE ✦</div>
        <div className="hr-open-kicker">{judulSampul}</div>
        <div className="hr-open-couple">{coupleDisplay}</div>
        <div className="hr-open-date">{dateLabel}</div>
        <div className="hr-open-sched">
          <div className="hr-open-sched-col">
            <span className="hr-open-sched-lbl">AKAD NIKAH</span>
            <span className="hr-open-sched-time">{akadJam}</span>
          </div>
          <span className="hr-open-sched-div" aria-hidden="true" />
          <div className="hr-open-sched-col">
            <span className="hr-open-sched-lbl">RESEPSI</span>
            <span className="hr-open-sched-time">{resepsiJam}</span>
          </div>
        </div>
        <div className="hr-open-seal-wrap">
          <span className="hr-open-gold-ring" />
          <span className="hr-open-gold-ring is-outer" />
          <HeirloomWaxSealSvg className="hr-open-seal-svg" monogram={monogram} />
        </div>
      </div>

      {/* Layer 5: Twin Fluted Travertine & Brass-Urn Rose Pedestals */}
      <div className="hr-open-pillars-pair">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heirloom-romance/hr-rose-pillar-left.png"
          alt=""
          decoding="sync"
          className="hr-open-pillar-img is-left"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/heirloom-romance/hr-rose-pillar-right.png"
          alt=""
          decoding="sync"
          className="hr-open-pillar-img is-right"
        />
      </div>

      {/* Layer 6: Hanging Brass Candelabra Chandelier */}
      <div className="hr-open-lamp-wrap">
        <HeirloomChandelierLampSvg className="hr-open-lamp-svg" />
      </div>

      {/* Layer 7: Foreground Carved Walnut Velvet Arch + Pilasters + Lace Mantle Ledge */}
      <div className="hr-open-proscenium">
        <div className="hr-open-arch-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/heirloom-romance/hr-velvet-arch.png"
            alt=""
            decoding="sync"
            className="hr-open-arch-img"
          />
        </div>

        <HeirloomWalnutPillarSvg side="left" className="hr-open-mullion is-left" />
        <HeirloomWalnutPillarSvg side="right" className="hr-open-mullion is-right" />

        <div className="hr-open-ledge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/heirloom-romance/hr-mantle-ledge.jpg"
            alt=""
            decoding="sync"
            className="hr-open-ledge-img"
          />
        </div>
      </div>

      {/* Layer 8: Warm Champagne-Gold Candlelight Climax Veil */}
      <div className="hr-open-candlelight-veil" />
    </div>
  );
}

export function HeirloomCurtainOverlay({
  active,
  contained = false,
  photoSrc = "/images/heirloom-romance/hr-manor-ballroom.jpg",
  isCustomPhoto = false,
  monogram = "A&A",
  judulSampul = "THE WEDDING OF",
  coupleDisplay = "Ananda & Amira",
  dateLabel = "Sabtu, 12 Desember 2026",
  akadJam = "Pukul 09.00 WIB",
  resepsiJam = "Pukul 11.00 WIB",
  onDoorsPeak,
  onComplete,
}: HeirloomCurtainOverlayProps) {
  if (!active) return null;
  return (
    <HeirloomOpeningSequence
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
