"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type BurgundyOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type BurgundyVelvetOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: BurgundyOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "open" | "enter" | "fadeout";

/**
 * Signature Burgundy Velvet Opening — Living Mahogany Heritage Study & 100% Solid French Double Doors.
 *
 * Uses the exact `4:3` (1600×1200) architectural cinema architecture:
 * - 100% SOLID mahogany French double doors (`left: 38.94%..60.98%, top: 31.51%..78.87%`) swing
 *   smoothly inward (`rotateY(±78deg)`) flush inside their mahogany jamb — and behind the real
 *   foreground tufted leather armchair for true cinematic depth!
 * 1. "awake" (0–740ms):
 *    The mahogany study expands smoothly from `originRect` while the antique brass table lamp
 *    (76.9%, 53.2%) illuminates warmly and the crescent moon gleams in the arched transom.
 * 2. "open" (740–1840ms):
 *    Both solid mahogany French doors swing open cleanly into the golden sunset garden, flooding
 *    the study with warm amber sunlight as the camera glides gently toward the garden archway!
 * 3. "enter" -> "fadeout" (1840–2520ms):
 *    The Parchment Cream & Deep Burgundy greeting plaque illuminates softly while Section 2 mounts
 *    beneath and transitions seamlessly into the opened invitation sheet.
 */
export function BurgundyVelvetOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaUtama,
  namaTuanRumah,
  onDoorsPeak,
  onComplete,
}: BurgundyVelvetOverlayProps) {
  if (!active) return null;

  return (
    <BurgundyLivingStudyStage
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      judulSampul={judulSampul}
      namaUtama={namaUtama}
      namaTuanRumah={namaTuanRumah}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function BurgundyLivingStudyStage({
  photoSrc,
  isCustomPhoto,
  originRect,
  judulSampul,
  namaUtama,
  namaTuanRumah,
  onDoorsPeak,
  onComplete,
}: {
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: BurgundyOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("awake");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect) {
      return {
        "--bgv-dx": "0px",
        "--bgv-dy": "-4vh",
        "--bgv-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--bgv-dx": `${dx.toFixed(1)}px`,
      "--bgv-dy": `${dy.toFixed(1)}px`,
      "--bgv-start-scale": startScale.toFixed(3),
    } as React.CSSProperties;
  }, [originRect]);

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

    const tOpen = window.setTimeout(() => setPhase("open"), 740);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1840);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1940);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2060);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2540);

    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`bgv-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Deep Wine Burgundy & Espresso Surround */}
      <div className="bgv-living-surround" />

      {/* Aspect-Locked 4:3 Heritage Mahogany Study Stage */}
      <div className="bgv-living-camera">
        {isCustomPhoto ? (
          <div className="bgv-living-custom-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoSrc} alt="" decoding="sync" className="bgv-living-custom-photo" />
            <div className="bgv-living-vignette" />
          </div>
        ) : (
          <div className="bgv-living-stage">
            {/* Exact Recessed French Doorway Aperture (38.94..60.98%, 31.51..78.87%) */}
            <div className="bgv-door-aperture">
              {/* Layer 1: Luminous Golden Sunset Estate Garden Behind the French Doors */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/burgundy-living-garden.jpg"
                alt=""
                decoding="sync"
                className="bgv-door-garden"
              />
              <div className="bgv-door-sunset-spill" />
              <div className="bgv-door-jamb-shadow" />

              {/* Layer 2: 100% SOLID Mahogany French Double Doors Swinging Inward Flush */}
              <div className="bgv-door-leaf is-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/burgundy-living-door-left.png"
                  alt=""
                  decoding="sync"
                  className="bgv-door-leaf-img"
                />
              </div>

              <div className="bgv-door-leaf is-right">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/burgundy-living-door-right.png"
                  alt=""
                  decoding="sync"
                  className="bgv-door-leaf-img"
                />
              </div>
            </div>

            {/* Layer 3 (Front): Intact Mahogany Study, Armchair, Bookshelves & Velvet Drapes */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/burgundy-living-facade.png"
              alt=""
              decoding="sync"
              className="bgv-facade-img"
            />

            {/* Living Study Lights: Warm Antique Brass Table Lamp & Arched Transom Crescent */}
            <div className="bgv-lamp-glow" />
            <div className="bgv-crescent-glint" />
            <div className="bgv-living-vignette" />
          </div>
        )}
      </div>

      {/* Parchment Cream & Deep Burgundy Greeting Plaque Rising as the French Doors Open */}
      <div className="bgv-greeting-plaque">
        <span className="bgv-greeting-arabic">الْحَمْدُ لِلَّهِ</span>
        <span className="bgv-greeting-kicker">{judulSampul}</span>
        <strong className="bgv-greeting-title">{namaUtama}</strong>
        <span className="bgv-greeting-host">{namaTuanRumah}</span>
      </div>
    </div>
  );
}
