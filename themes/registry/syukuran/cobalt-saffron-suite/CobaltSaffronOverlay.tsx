"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type CobaltOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type CobaltSaffronOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: CobaltOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "awake" | "part" | "enter" | "fadeout";

/**
 * Signature Cobalt & Saffron Suite Opening — Living Saffron Stained-Glass Skylight,
 * Sliding Architectural Mashrabiya Screens & Shimmering Cobalt Reflecting Pool.
 *
 * Distinct from all door/book/folio animations in the Syukuran collection:
 * 1. "awake" (0–720ms):
 *    The sunlit limestone Islamic courtyard expands cleanly on an aspect-locked 4:3 HD stage
 *    while warm saffron-amber volumetric sunbeams stream down from the overhead stained-glass
 *    skylight and subtle water ripples shimmer across the cobalt reflecting pool.
 * 2. "part" (720–1860ms):
 *    Twin solid Cobalt & Brushed-Silver geometric Mashrabiya lattice screens slide smoothly open
 *    from the center (`translate3d(±102%, 0, 0)`) as the camera glides smoothly forward along the
 *    shimmering cobalt reflecting pool toward the white mosque dome & crescent!
 * 3. "enter" -> "fadeout" (1860–2520ms):
 *    The Crisp Chalk Ivory & Cobalt greeting plaque rises softly beneath the saffron skylight
 *    while Section 2 mounts beneath and transitions seamlessly into the invitation.
 */
export function CobaltSaffronOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaUtama,
  namaTuanRumah,
  onDoorsPeak,
  onComplete,
}: CobaltSaffronOverlayProps) {
  if (!active) return null;

  return (
    <CobaltLivingCourtyardStage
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

function CobaltLivingCourtyardStage({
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
  originRect: CobaltOriginRect | null;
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
        "--css-dx": "0px",
        "--css-dy": "-4vh",
        "--css-start-scale": "0.52",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(1140, vw * 0.98, (vh * 0.92 * 4) / 3);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(320, stageW)));

    return {
      "--css-dx": `${dx.toFixed(1)}px`,
      "--css-dy": `${dy.toFixed(1)}px`,
      "--css-start-scale": startScale.toFixed(3),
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

    const tPart = window.setTimeout(() => setPhase("part"), 700);
    const tEnter = window.setTimeout(() => setPhase("enter"), 1840);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1940);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2060);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2540);

    return () => {
      window.clearTimeout(tPart);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`css-living-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Deep Cobalt Navy & Saffron Ambient Surround */}
      <div className="css-living-surround" />

      {/* Aspect-Locked 4:3 Sunlit Mosque Courtyard Stage */}
      <div className="css-living-camera">
        <div className="css-living-stage">
          {/* Crisp Native HD Courtyard Photograph */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt=""
            decoding="sync"
            className={`css-courtyard-photo${isCustomPhoto ? " is-custom" : ""}`}
            style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 50%" }}
          />

          {/* Living Layer 1: Warm Saffron-Amber Overhead Skylight & Angled Sunbeams */}
          {!isCustomPhoto ? (
            <>
              <div className="css-skylight-glow" />
              <div className="css-saffron-rays" />
              <div className="css-crescent-glint" />
            </>
          ) : null}

          {/* Living Layer 2: Shimmering Cobalt-Blue Reflecting Pool Ripples */}
          {!isCustomPhoto ? (
            <div className="css-pool-shimmer">
              <span className="css-pool-ripple r1" />
              <span className="css-pool-ripple r2" />
              <span className="css-pool-ripple r3" />
              <span className="css-pool-ripple r4" />
            </div>
          ) : null}

          {/* Living Layer 3: Twin Solid Cobalt & Brushed-Silver Mashrabiya Sliding Screens */}
          <div className="css-mashrabiya-panel is-left">
            <div className="css-mashrabiya-inner" />
          </div>
          <div className="css-mashrabiya-panel is-right">
            <div className="css-mashrabiya-inner" />
          </div>

          <div className="css-living-vignette" />
        </div>
      </div>

      {/* Crisp Chalk Ivory & Cobalt Blue Greeting Plaque Rising as Screens Part */}
      <div className="css-greeting-plaque">
        <span className="css-greeting-arabic">الْحَمْدُ لِلَّهِ</span>
        <span className="css-greeting-kicker">{judulSampul}</span>
        <strong className="css-greeting-title">{namaUtama}</strong>
        <span className="css-greeting-host">{namaTuanRumah}</span>
      </div>
    </div>
  );
}
