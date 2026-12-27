"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type PendopoOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type PendopoSyukurOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: PendopoOriginRect | null;
  judulSampul?: string;
  namaUtama?: string;
  namaTuanRumah?: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "open" | "enter" | "fadeout";

/**
 * Signature Pendopo Syukur Opening — Solid Carved Teak Joglo Double Doors & Sunlit Courtyard.
 *
 * Mirrors the exact aspect-locked architectural cinema architecture of Sovereign Slate:
 * - Aspect-locked 4:5 (1200×1500) stage with pixel-aligned facade cutout (`pendopo-living-facade.png?v=3`)
 *   and 100% SOLID opaque carved teak double doors (`pendopo-living-door-left/right.png?v=3`) —
 *   ZERO transparent margins, ZERO translucent dark rectangles, ZERO floating or clipped edges!
 * 1. "awake" (0–740ms):
 *    The sunlit Joglo Pendopo glides smoothly from `originRect` into center stage while the two
 *    real antique hanging lanterns flanking the veranda illuminate warmly.
 * 2. "open" (740–1840ms):
 *    The solid curved carved teak double doors swing cleanly inward (`rotateY(±78deg)`) flush
 *    inside the doorway jamb, unveiling the real sunlit Pendopo interior hall & distant mosque dome
 *    while the camera glides smoothly forward toward the doorway!
 * 3. "enter" -> "fadeout" (1840–2520ms):
 *    The warm ivory & sogan greeting plaque illuminates softly while Section 2 mounts beneath
 *    and transitions seamlessly into the opened invitation sheet.
 */
export function PendopoSyukurOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul = "WALIMATUL SYUKUR",
  namaUtama = "",
  namaTuanRumah = "",
  onDoorsPeak,
  onComplete,
}: PendopoSyukurOverlayProps) {
  if (!active) return null;

  return (
    <PendopoLivingDoorStage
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

function PendopoLivingDoorStage({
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
  originRect: PendopoOriginRect | null;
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
        "--pds-dx": "0px",
        "--pds-dy": "-4vh",
        "--pds-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(760, vw * 0.96, (vh * 0.92 * 4) / 5);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(280, stageW)));

    return {
      "--pds-dx": `${dx.toFixed(1)}px`,
      "--pds-dy": `${dy.toFixed(1)}px`,
      "--pds-start-scale": startScale.toFixed(3),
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
      className={`pds-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Warm Sogan & Marigold Surround */}
      <div className="pds-living-surround" />

      {/* Aspect-Locked 4:5 Architectural Joglo Stage (Pixel-Exact Alignment on All Viewports) */}
      <div className="pds-living-camera">
        {isCustomPhoto ? (
          <div className="pds-living-custom-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoSrc} alt="" decoding="sync" className="pds-living-custom-photo" />
            <div className="pds-living-vignette" />
          </div>
        ) : (
          <div className="pds-living-stage">
            {/* Exact Recessed Joglo Doorway Aperture (43.4167%, 59.0000%, 13.1667%, 16.0667%) */}
            <div className="pds-door-aperture">
              {/* Layer 1: REAL Sunlit Javanese Pendopo Interior Hall Photograph */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/pendopo-living-interior.jpg"
                alt=""
                decoding="sync"
                className="pds-door-interior"
              />
              <div className="pds-door-warm-spill" />
              <div className="pds-door-jamb-shadow" />

              {/* Layer 2: 100% SOLID Carved Teak Double Doors Swinging Inward Flush Inside Jamb */}
              <div className="pds-door-leaf is-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/pendopo-living-door-left.png?v=3"
                  alt=""
                  decoding="sync"
                  className="pds-door-leaf-img"
                />
              </div>

              <div className="pds-door-leaf is-right">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/pendopo-living-door-right.png?v=3"
                  alt=""
                  decoding="sync"
                  className="pds-door-leaf-img"
                />
              </div>
            </div>

            {/* Layer 3 (Front): Intact Sunlit Joglo Facade, Ronce Melati & Tumpeng With Exact Arch Punch */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/pendopo-living-facade.png?v=3"
              alt=""
              decoding="sync"
              className="pds-facade-img"
            />

            {/* Warm Glowing Veranda Lanterns Flanking the Joglo Doorway */}
            <div className="pds-lantern-glow is-left" />
            <div className="pds-lantern-glow is-right" />
            <div className="pds-living-vignette" />
          </div>
        )}
      </div>

      {/* Warm Ivory & Royal Marigold Greeting Plaque Rising as the Joglo Doors Open */}
      {namaUtama ? (
        <div className="pds-greeting-plaque">
          <span className="pds-greeting-arabic">بَارَكَ اللهُ فِيْكُمْ</span>
          <span className="pds-greeting-kicker">{judulSampul}</span>
          <strong className="pds-greeting-title">{namaUtama}</strong>
          {namaTuanRumah ? <span className="pds-greeting-host">{namaTuanRumah}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
