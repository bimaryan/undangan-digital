"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BotanicalValanceSvg,
  ConservatoryGlassLampSvg,
  ConservatorySteelPillar,
  EucalyptusSideCascadeSvg,
  VerdantOliveSealSvg,
} from "./VerdantOrnamentsSvg";

type VerdantGlasshouseOverlayProps = {
  active: boolean;
  contained?: boolean;
  judulSampul?: string;
  coupleDisplay?: string;
  dateLabel?: string;
  akadJam?: string;
  resepsiJam?: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type StagePhase = "unseal" | "glass-clear" | "dive" | "mist" | "fadeout";

/**
 * Signature 4-Stage Verdant Minimalist Living Conservatory Dive-In — "The Emerald Conservatory":
 *
 * 1. "unseal" (0–900ms):
 *    The centered Sage-Emerald & Brushed-Brass Olive Wreath Seal gleams and expands in clean
 *    architectural concentric brass rings to unlock the glasshouse conservatory doors!
 * 2. "glass-clear" (900–2100ms):
 *    Couple typography & schedule fade softly; the frosted morning-dew glass panel clears cleanly,
 *    revealing the sunlit Emerald-Steel Glasshouse Conservatory interior (`vm-glasshouse-dawn.jpg`)
 *    behind it while both fluted travertine planters (`vm-planter-left.png` & `vm-planter-right.png`)
 *    illuminate in morning sun and glide gently outward!
 * 3. "dive" (2100–3400ms):
 *    Full-bleed multi-layer flat 2D GPU parallax camera plunge: the matte emerald conservatory arch
 *    crown, steel mullions, swaying eucalyptus vines, glass pendant lantern, fluted travertine
 *    planters, and travertine bench ledge rush smoothly past the camera edges while the sunlit
 *    Glasshouse Aisle zooms straight toward the white floral arch (`scale(1.72)`, zero blur).
 * 4. "mist" -> "fadeout" (3400–4120ms):
 *    A luminous warm alabaster-sage morning light veil rises over the climax, mounts Section 1
 *    cleanly underneath, and dissolves seamlessly into Salam Pembuka!
 */
function VerdantOpeningSequence({
  contained,
  judulSampul,
  coupleDisplay,
  dateLabel,
  akadJam,
  resepsiJam,
  onDoorsPeak,
  onComplete,
}: {
  contained: boolean;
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

    const tClear = window.setTimeout(() => setPhase("glass-clear"), 900);
    const tDive = window.setTimeout(() => setPhase("dive"), 2100);
    const tMist = window.setTimeout(() => setPhase("mist"), 3240);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3460);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3580);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4120);

    return () => {
      window.clearTimeout(tClear);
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
        "vm-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Photorealistic Sunlit Emerald Glasshouse Conservatory World */}
      <div className="vm-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/verdant-minimalist/vm-glasshouse-dawn.jpg"
          alt=""
          decoding="sync"
          className="vm-open-world-img"
        />
        <div className="vm-open-sunbeams" />
      </div>

      {/* Layer 2: Frosted Morning-Dew Alabaster Glass Veil (clears open in Stage 2!) */}
      <div className="vm-open-frost">
        <div className="vm-open-frost-copy">
          <div className="vm-frost-monogram">✦ THE EMERALD CONSERVATORY ✦</div>
          <div className="vm-frost-kicker">{judulSampul}</div>
          <div className="vm-frost-couple">{coupleDisplay}</div>
          <div className="vm-frost-date">{dateLabel}</div>
          <div className="vm-frost-sched">
            <div className="vm-frost-sched-col">
              <span className="vm-frost-sched-lbl">AKAD NIKAH</span>
              <span className="vm-frost-sched-time">{akadJam}</span>
            </div>
            <span className="vm-frost-sched-div" aria-hidden="true" />
            <div className="vm-frost-sched-col">
              <span className="vm-frost-sched-lbl">RESEPSI</span>
              <span className="vm-frost-sched-time">{resepsiJam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Twin Fluted Travertine Botanical Planters + Central Olive Wax Seal */}
      <div className="vm-open-planters">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/verdant-minimalist/vm-planter-left.png"
          alt=""
          decoding="sync"
          className="vm-open-planter is-left"
        />
        <div className="vm-open-seal-wrap">
          <span className="vm-open-brass-ring" />
          <VerdantOliveSealSvg className="vm-open-seal-svg" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/verdant-minimalist/vm-planter-right.png"
          alt=""
          decoding="sync"
          className="vm-open-planter is-right"
        />
      </div>

      {/* Layer 4: Minimalist Brushed-Brass & Glass Conservatory Pendant Lantern */}
      <div className="vm-open-lamp-wrap">
        <ConservatoryGlassLampSvg className="vm-open-lamp-svg" />
      </div>

      {/* Layer 5: Foreground Emerald-Steel Conservatory Arch + Eucalyptus + Travertine Ledge */}
      <div className="vm-open-proscenium">
        <div className="vm-open-arch-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/verdant-minimalist/vm-arch-crown.png"
            alt=""
            decoding="sync"
            className="vm-arch-crown-img"
          />
          <BotanicalValanceSvg className="vm-botanical-valance" />
        </div>

        <ConservatorySteelPillar side="left" />
        <ConservatorySteelPillar side="right" />
        <EucalyptusSideCascadeSvg className="vm-eucalyptus-side is-left" />
        <EucalyptusSideCascadeSvg className="vm-eucalyptus-side is-right" />

        <div className="vm-open-ledge">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/verdant-minimalist/vm-travertine-ledge.jpg"
            alt=""
            decoding="sync"
            className="vm-ledge-img"
          />
        </div>
      </div>

      {/* Layer 6: Warm Alabaster-Sage Morning Mist Veil Dissolving Into Section 1 */}
      <div className="vm-open-mist-veil" />
    </div>
  );
}

export function VerdantGlasshouseOverlay({
  active,
  contained = false,
  judulSampul = "THE WEDDING OF",
  coupleDisplay = "Raka & Nadia",
  dateLabel = "Sabtu, 12 Desember 2026",
  akadJam = "Pukul 09.00 WIB",
  resepsiJam = "Pukul 11.00 WIB",
  onDoorsPeak,
  onComplete,
}: VerdantGlasshouseOverlayProps) {
  if (!active) return null;
  return (
    <VerdantOpeningSequence
      contained={contained}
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
