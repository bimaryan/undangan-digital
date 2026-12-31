"use client";

import React, { useEffect, useRef, useState } from "react";
import { TwinSwanWaxSealSvg } from "./CornflowerOrnamentsSvg";

type CornflowerGatefoldOverlayProps = {
  active: boolean;
  contained?: boolean;
  dioramaSrc?: string;
  groomChildhoodSrc?: string;
  brideChildhoodSrc?: string;
  coupleDisplay?: string;
  dateLabel?: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type StagePhase = "unseal" | "unfold" | "part" | "dive" | "sunbeam" | "fadeout";

const BURST_PETALS = [
  { id: 1, x: -42, y: -34, rot: -65, delay: 0, color: "#6F95BF", size: 13 },
  { id: 2, x: 44, y: -30, rot: 72, delay: 60, color: "#F4DC8B", size: 12 },
  { id: 3, x: -54, y: 12, rot: -110, delay: 110, color: "#FFFDF8", size: 11 },
  { id: 4, x: 52, y: 16, rot: 95, delay: 90, color: "#6F95BF", size: 14 },
  { id: 5, x: -28, y: -48, rot: -40, delay: 140, color: "#E6C973", size: 10 },
  { id: 6, x: 30, y: -46, rot: 48, delay: 120, color: "#9CB7D6", size: 12 },
  { id: 7, x: -38, y: 36, rot: -135, delay: 170, color: "#F4DC8B", size: 11 },
  { id: 8, x: 40, y: 34, rot: 128, delay: 150, color: "#FFFDF8", size: 12 },
  { id: 9, x: -16, y: -56, rot: -25, delay: 200, color: "#6F95BF", size: 10 },
  { id: 10, x: 18, y: -54, rot: 35, delay: 220, color: "#E6C973", size: 11 },
  { id: 11, x: -60, y: -12, rot: -82, delay: 80, color: "#9CB7D6", size: 13 },
  { id: 12, x: 60, y: -10, rot: 88, delay: 130, color: "#F4DC8B", size: 13 },
];

/**
 * Signature Cinematic Cornflower Childhood Opening — "Storybook Gatefold Awakening":
 *
 * 1. "unseal" (0–780ms):
 *    Closed twin ivory cotton deckle-edge gatefold doors with a golden embossed center seam and
 *    the glowing silver-blue Twin-Swan Wax Seal unlocking with expanding buttercup-gold rings.
 * 2. "unfold" (780–2020ms):
 *    Both embossed floral gatefold wings glide smoothly open left & right, revealing the vivid
 *    sunlit 3D diorama (`cc-diorama-lake.jpg`) with diagonal morning sunbeams and a burst of
 *    cornflower, buttercup & chamomile petals — while the twin childhood portraits BLOOM LARGER
 *    into radiant heirloom gold-framed lockets floating side-by-side!
 * 3. "part" (2020–3100ms):
 *    The blooming childhood portraits glide gracefully apart left & right like living memory
 *    curtains while the buttercup silk bow crown rises, opening an unobstructed panoramic glide
 *    toward the two cottages and twin white swans on the lake.
 * 4. "dive" -> "sunbeam" -> "fadeout" (3100–4320ms):
 *    Smooth camera plunge into the storybook lake (`scale(1.54)`), warm buttercup-ivory morning
 *    veil mounts Section 1 seamlessly underneath (`onDoorsPeak`), then dissolves cleanly.
 */
function CornflowerOpeningSequence({
  contained,
  dioramaSrc,
  groomChildhoodSrc,
  brideChildhoodSrc,
  coupleDisplay,
  dateLabel,
  onDoorsPeak,
  onComplete,
}: {
  contained: boolean;
  dioramaSrc: string;
  groomChildhoodSrc: string;
  brideChildhoodSrc: string;
  coupleDisplay: string;
  dateLabel: string;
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
      const tPeak = window.setTimeout(() => peakRef.current?.(), 150);
      const tFade = window.setTimeout(() => setPhase("fadeout"), 240);
      const tDone = window.setTimeout(() => completeRef.current?.(), 480);
      return () => {
        window.clearTimeout(tPeak);
        window.clearTimeout(tFade);
        window.clearTimeout(tDone);
      };
    }

    const tUnfold = window.setTimeout(() => setPhase("unfold"), 780);
    const tPart = window.setTimeout(() => setPhase("part"), 2020);
    const tDive = window.setTimeout(() => setPhase("dive"), 2980);
    const tSun = window.setTimeout(() => setPhase("sunbeam"), 3540);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 3760);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 3860);
    const tDone = window.setTimeout(() => completeRef.current?.(), 4360);

    return () => {
      window.clearTimeout(tUnfold);
      window.clearTimeout(tPart);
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
        "cc-open-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Layer 1: Vivid 3D Recessed Diorama World + Diagonal Morning Sunbeams */}
      <div className="cc-open-world">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={dioramaSrc}
          alt=""
          decoding="sync"
          className="cc-open-world-img"
        />
        <div className="cc-open-sunrays" />
        <div className="cc-open-shimmer-sweep" />
      </div>

      {/* Layer 2: Floating Burst of Cornflower, Buttercup & Chamomile Petals */}
      <div className="cc-open-burst-layer">
        {BURST_PETALS.map((p) => (
          <span
            key={p.id}
            className="cc-open-burst-petal"
            style={
              {
                "--cc-bx": `${p.x}vw`,
                "--cc-by": `${p.y}vh`,
                "--cc-brot": `${p.rot}deg`,
                transitionDelay: `${p.delay}ms`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Layer 3: Twin Ivory Cotton Deckle-Edge Gatefold Doors */}
      <div className="cc-open-wing cc-open-wing-left">
        <div className="cc-open-wing-paper" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cornflower-childhood/cc-gatefold-left.png"
          alt=""
          decoding="sync"
          className="cc-open-wing-art"
        />
      </div>

      <div className="cc-open-wing cc-open-wing-right">
        <div className="cc-open-wing-paper" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cornflower-childhood/cc-gatefold-right.png"
          alt=""
          decoding="sync"
          className="cc-open-wing-art"
        />
      </div>

      {/* Layer 4: Top Buttercup Silk Bow & Twin-Swan Silver-Blue Wax Seal Crown */}
      <div className="cc-open-crown-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cornflower-childhood/cc-keepsake-crown.png"
          alt=""
          decoding="sync"
          className="cc-open-crown-img"
        />
      </div>

      {/* Layer 5: Center Wax Seal Unlocking Hub (Stage 1) */}
      <div className="cc-open-seal-stage">
        <div className="cc-open-seal-hub">
          <span className="cc-open-seal-ring" />
          <span className="cc-open-seal-ring is-second" />
          <TwinSwanWaxSealSvg size={72} className="cc-open-seal-svg" />
        </div>
        <p className="cc-open-seal-label">MEMBUKA KENANGAN</p>
      </div>

      {/* Layer 6: Blooming Full-Size Twin Childhood Portraits (Grow & Glide Open!) */}
      <div className="cc-open-memory-stage">
        <div className="cc-open-portraits">
          <div className="cc-open-bloom-frame is-left">
            <div className="cc-open-bloom-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={groomChildhoodSrc} alt="" decoding="sync" />
            </div>
          </div>

          <div className="cc-open-bloom-frame is-right">
            <div className="cc-open-bloom-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brideChildhoodSrc} alt="" decoding="sync" />
            </div>
          </div>
        </div>

        <div className="cc-open-title-plate">
          <p className="cc-open-couple">{coupleDisplay}</p>
          <p className="cc-open-date">{dateLabel}</p>
        </div>
      </div>

      {/* Layer 7: Warm Buttercup-Ivory Morning Sunbeam Veil */}
      <div className="cc-open-veil" />
    </div>
  );
}

export function CornflowerGatefoldOverlay({
  active,
  contained = false,
  dioramaSrc = "/images/cornflower-childhood/cc-diorama-lake.jpg",
  groomChildhoodSrc = "/images/cornflower-childhood/cc-childhood-groom.jpg",
  brideChildhoodSrc = "/images/cornflower-childhood/cc-childhood-bride.jpg",
  coupleDisplay = "Raka & Nadia",
  dateLabel = "Sabtu, 12 Desember 2026",
  onDoorsPeak,
  onComplete,
}: CornflowerGatefoldOverlayProps) {
  if (!active) return null;

  return (
    <CornflowerOpeningSequence
      contained={contained}
      dioramaSrc={dioramaSrc}
      groomChildhoodSrc={groomChildhoodSrc}
      brideChildhoodSrc={brideChildhoodSrc}
      coupleDisplay={coupleDisplay}
      dateLabel={dateLabel}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}
