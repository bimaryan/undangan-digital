"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type SovereignOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type SovereignSlateOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: SovereignOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "open" | "enter" | "fadeout";

/**
 * Signature Sovereign Slate Opening — Living Twilight Atelier & Pixel-Exact 3D Brass Double Doors.
 *
 * Uses the exact `4:3` (1600×1200) architectural facade cutout system so the real brushed-brass
 * glass double doors on the photograph swing open inward cleanly with zero floating edges and zero blur:
 * 1. "awake" (0–780ms):
 *    The symmetrical dark-slate atelier expands smoothly from `originRect`; both real hanging
 *    brass lanterns (36.6%, 63.4%) and warm amber archway light awaken softly under the crescent.
 * 2. "open" (780–1860ms):
 *    The exact left & right brushed-brass glass doors (`left: 45.39%..54.61%, top: 57.15%..76.15%`)
 *    swing inward (`rotateY(±78deg)`) inside the recessed jamb, unveiling the real warm-lit teak
 *    sanctuary interior hall while the camera glides smoothly toward the doorway!
 * 3. "enter" -> "fadeout" (1860–2480ms):
 *    The Warm-Ivory & Brushed-Brass invitation greeting illuminates cleanly while Section 2 mounts
 *    beneath and the obsidian doorway dissolves seamlessly into the opened invitation sheet.
 *
 * 100% pure GPU compositor (`transform`, `opacity`) — React 19 clean (`useRef` callbacks).
 */
export function SovereignSlateOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaUtama,
  namaTuanRumah,
  onDoorsPeak,
  onComplete,
}: SovereignSlateOverlayProps) {
  if (!active) return null;

  return (
    <SovereignLivingDoorStage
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

function SovereignLivingDoorStage({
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
  originRect: SovereignOriginRect | null;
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
        "--svs-dx": "0px",
        "--svs-dy": "-4vh",
        "--svs-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1160, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--svs-dx": `${dx.toFixed(1)}px`,
      "--svs-dy": `${dy.toFixed(1)}px`,
      "--svs-start-scale": startScale.toFixed(3),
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
    const tEnter = window.setTimeout(() => setPhase("enter"), 1820);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1920);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2040);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2520);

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
      className={`svs-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Deep Obsidian Twilight Surround */}
      <div className="svs-living-surround" />

      {/* Aspect-Locked 4:3 Architectural Stage (Pixel-Exact Alignment on All Viewports!) */}
      <div className="svs-living-camera">
        {isCustomPhoto ? (
          <div className="svs-living-custom-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoSrc} alt="" decoding="sync" className="svs-living-custom-photo" />
            <div className="svs-living-vignette" />
          </div>
        ) : (
          <div className="svs-living-stage">
            {/* Exact Recessed Architectural Doorway Opening (x: 45.39..54.61%, y: 57.15..76.15%) */}
            <div className="svs-door-aperture">
              {/* Warm-Lit Real Interior Sanctuary Hall Behind the Doors */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/sovereign-living-interior.jpg"
                alt=""
                decoding="sync"
                className="svs-door-interior"
              />
              <div className="svs-door-amber-spill" />
              <div className="svs-door-jamb-shadow" />

              {/* Left Real Brushed-Brass Glass Door Leaf Swinging Inward */}
              <div className="svs-door-leaf is-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/sovereign-living-door-left.png"
                  alt=""
                  decoding="sync"
                  className="svs-door-leaf-img"
                />
              </div>

              {/* Right Real Brushed-Brass Glass Door Leaf Swinging Inward */}
              <div className="svs-door-leaf is-right">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/sovereign-living-door-right.png"
                  alt=""
                  decoding="sync"
                  className="svs-door-leaf-img"
                />
              </div>
            </div>

            {/* Front Architectural Facade With Pixel-Exact Transparent Doorway Cutout */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/sovereign-living-facade.png"
              alt=""
              decoding="sync"
              className="svs-facade-img"
            />

            {/* Living Twilight Lights: Left & Right Real Hanging Antique Brass Lanterns */}
            <div className="svs-lantern-glow is-left" />
            <div className="svs-lantern-glow is-right" />
            <div className="svs-arch-amber-halo" />
            <div className="svs-crescent-glint" />
            <div className="svs-living-vignette" />
          </div>
        )}
      </div>

      {/* Illuminated Warm-Ivory & Brushed-Brass Greeting Plaque Rising as the Doors Open */}
      <div className="svs-greeting-plaque">
        <span className="svs-greeting-arabic">الْحَمْدُ لِلَّهِ</span>
        <span className="svs-greeting-kicker">{judulSampul}</span>
        <strong className="svs-greeting-title">{namaUtama}</strong>
        <span className="svs-greeting-host">{namaTuanRumah}</span>
      </div>
    </div>
  );
}
