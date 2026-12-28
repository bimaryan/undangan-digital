"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ChateauChandelierLampSvg,
  ChateauIronPillar,
  RoyalAmethystSealSvg,
  WisteriaSideCascadeSvg,
  WisteriaValanceSvg,
} from "./RoyalAmethystOrnamentsSvg";

type RoyalAmethystCathedralOverlayProps = {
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

type StagePhase = "unseal" | "veil-open" | "dive" | "mist" | "fadeout";

/**
 * Signature 4-Stage Royal Amethyst Living Gate Dive-In — "Le Portail d'Améthyste":
 *
 * 1. "unseal" (0–900ms):
 *    The centered Royal Amethyst & Antique Gold Fleur-de-Lis Wax Seal gleams, rises, and blossoms
 *    into a luminous crystal ring to unlock the château garden gate!
 * 2. "veil-open" (900–2100ms):
 *    Couple typography & schedule dissolve gently; the sheer cream-lavender silk veil fades open,
 *    revealing the sunlit French Wisteria Pergola & Château Dawn (`ra-chateau-dawn.jpg`) behind it.
 *    Simultaneously, both Medici stone urns (`ra-urn-left.png` & `ra-urn-right.png`) brighten from
 *    twilight shadow into lush botanical color and glide gracefully outward!
 * 3. "dive" (2100–3400ms):
 *    Full-bleed multi-layer flat 2D GPU parallax plunge: the wrought-iron amethyst gate crown,
 *    iron pilasters, swaying wisteria cascades, crystal chandelier, twin floral urns, and stone
 *    balustrade rush smoothly past the camera edges while the sunlit Château Promenade zooms in
 *    (`scale(1.72)`, zero blur).
 * 4. "mist" -> "fadeout" (3400–4120ms):
 *    A warm cream-lavender morning mist veil rises over the climax, mounts Section 1 seamlessly
 *    underneath, and dissolves cleanly onto Salam Pembuka!
 */
function RoyalAmethystOpeningSequence({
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

    const tVeil = window.setTimeout(() => setPhase("veil-open"), 900);
    const tDive = window.setTimeout(() => setPhase("dive"), 2100);
    const tMist = window.setTimeout(() => setPhase("mist"), 3240);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3460);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3580);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4120);

    return () => {
      window.clearTimeout(tVeil);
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
        "ra-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Photorealistic Sunlit Wisteria Pergola & French Château Dawn World */}
      <div className="ra-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/royal-amethyst/ra-chateau-dawn.jpg"
          alt=""
          decoding="sync"
          className="ra-open-world-img"
        />
        <div className="ra-open-sunbeams" />
      </div>

      {/* Layer 2: Sheer Cream-Lavender Silk Veil (dissolves open in Stage 2!) */}
      <div className="ra-open-veil">
        <div className="ra-open-veil-copy">
          <div className="ra-veil-monogram">✦ LE PORTAIL D&apos;AMÉTHYSTE ✦</div>
          <div className="ra-veil-kicker">{judulSampul}</div>
          <div className="ra-veil-couple">{coupleDisplay}</div>
          <div className="ra-veil-date">{dateLabel}</div>
          <div className="ra-veil-sched">
            <div className="ra-veil-sched-col">
              <span className="ra-veil-sched-lbl">AKAD NIKAH</span>
              <span className="ra-veil-sched-time">{akadJam}</span>
            </div>
            <span className="ra-veil-sched-div" aria-hidden="true" />
            <div className="ra-veil-sched-col">
              <span className="ra-veil-sched-lbl">RESEPSI</span>
              <span className="ra-veil-sched-time">{resepsiJam}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Layer 3: Twin French Medici Floral Urns + Central Royal Amethyst Wax Seal */}
      <div className="ra-open-urns">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/royal-amethyst/ra-urn-left.png"
          alt=""
          decoding="sync"
          className="ra-open-urn is-left"
        />
        <div className="ra-open-seal-wrap">
          <span className="ra-open-prism-ring" />
          <RoyalAmethystSealSvg className="ra-open-seal-svg" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/royal-amethyst/ra-urn-right.png"
          alt=""
          decoding="sync"
          className="ra-open-urn is-right"
        />
      </div>

      {/* Layer 4: Hanging Antique Gold & Amethyst Crystal Chandelier */}
      <div className="ra-open-chandelier-wrap">
        <ChateauChandelierLampSvg className="ra-open-chandelier-svg" />
      </div>

      {/* Layer 5: Foreground Wrought-Iron Amethyst Gate Arch + Wisteria + Limestone Balustrade */}
      <div className="ra-open-proscenium">
        <div className="ra-open-gate-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/royal-amethyst/ra-gate-crown.png"
            alt=""
            decoding="sync"
            className="ra-gate-crown-img"
          />
          <WisteriaValanceSvg className="ra-wisteria-valance" />
        </div>

        <ChateauIronPillar side="left" />
        <ChateauIronPillar side="right" />
        <WisteriaSideCascadeSvg className="ra-wisteria-side is-left" />
        <WisteriaSideCascadeSvg className="ra-wisteria-side is-right" />

        <div className="ra-open-balustrade">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/royal-amethyst/ra-balustrade.jpg"
            alt=""
            decoding="sync"
            className="ra-balustrade-img"
          />
        </div>
      </div>

      {/* Layer 6: Warm Sunlit Cream-Lavender Mist Veil Dissolving Into Section 1 */}
      <div className="ra-open-mist-veil" />
    </div>
  );
}

export function RoyalAmethystCathedralOverlay({
  active,
  contained = false,
  judulSampul = "THE WEDDING OF",
  coupleDisplay = "Raka & Nadia",
  dateLabel = "Sabtu, 12 Desember 2026",
  akadJam = "Pukul 09.00 WIB",
  resepsiJam = "Pukul 11.00 WIB",
  onDoorsPeak,
  onComplete,
}: RoyalAmethystCathedralOverlayProps) {
  if (!active) return null;
  return (
    <RoyalAmethystOpeningSequence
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
