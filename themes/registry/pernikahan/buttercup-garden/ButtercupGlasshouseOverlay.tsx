"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type ButtercupOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type ButtercupGlasshouseOverlayProps = {
  active: boolean;
  contained?: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: ButtercupOriginRect | null;
  judulSampul?: string;
  coupleLabel?: string;
  tempatSingkat?: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "pressed" | "meadow" | "bloom" | "fadeout";

/* 2.5x Foreground Parallax Buttercup Petals, Chamomile Florets & Sunlit Pollen Fly-By */
const FOREGROUND_FLYBY = [
  { id: 1, x: "18%", y: "26%", tx: "-32vw", ty: "-20vh", size: 22, kind: "buttercup", delay: "0.02s" },
  { id: 2, x: "82%", y: "24%", tx: "32vw", ty: "-18vh", size: 20, kind: "chamomile", delay: "0.06s" },
  { id: 3, x: "22%", y: "76%", tx: "-36vw", ty: "24vh", size: 54, kind: "pollen", delay: "0.04s" },
  { id: 4, x: "78%", y: "74%", tx: "36vw", ty: "22vh", size: 50, kind: "pollen", delay: "0.09s" },
  { id: 5, x: "14%", y: "52%", tx: "-40vw", ty: "6vh", size: 24, kind: "buttercup", delay: "0.12s" },
  { id: 6, x: "86%", y: "48%", tx: "40vw", ty: "-4vh", size: 22, kind: "chamomile", delay: "0.15s" },
  { id: 7, x: "38%", y: "18%", tx: "-18vw", ty: "-26vh", size: 38, kind: "pollen", delay: "0.05s" },
  { id: 8, x: "62%", y: "20%", tx: "18vw", ty: "-24vh", size: 36, kind: "pollen", delay: "0.11s" },
];

const MEADOW_BREEZE = [
  { id: 1, left: "14%", top: "74%", dx: "40px", dy: "-158px", delay: "0.04s", size: 11, rot: "54deg", tone: "buttercup" },
  { id: 2, left: "24%", top: "82%", dx: "28px", dy: "-176px", delay: "0.14s", size: 9, rot: "-42deg", tone: "chamomile" },
  { id: 3, left: "32%", top: "68%", dx: "22px", dy: "-142px", delay: "0.22s", size: 10, rot: "38deg", tone: "sage" },
  { id: 4, left: "68%", top: "70%", dx: "-26px", dy: "-146px", delay: "0.10s", size: 11, rot: "-50deg", tone: "buttercup" },
  { id: 5, left: "78%", top: "80%", dx: "-38px", dy: "-170px", delay: "0.18s", size: 9, rot: "44deg", tone: "chamomile" },
  { id: 6, left: "86%", top: "72%", dx: "-44px", dy: "-152px", delay: "0.26s", size: 10, rot: "-36deg", tone: "sage" },
  { id: 7, left: "40%", top: "48%", dx: "24px", dy: "-104px", delay: "0.28s", size: 6.5, rot: "18deg", tone: "sunmote" },
  { id: 8, left: "60%", top: "50%", dx: "-22px", dy: "-110px", delay: "0.32s", size: 6.5, rot: "-22deg", tone: "sunmote" },
  { id: 9, left: "22%", top: "36%", dx: "48px", dy: "114px", delay: "0.16s", size: 10, rot: "64deg", tone: "buttercup" },
  { id: 10, left: "76%", top: "38%", dx: "-46px", dy: "118px", delay: "0.24s", size: 9, rot: "-56deg", tone: "chamomile" },
  { id: 11, left: "48%", top: "62%", dx: "16px", dy: "-126px", delay: "0.36s", size: 5.5, rot: "12deg", tone: "sunmote" },
  { id: 12, left: "54%", top: "34%", dx: "-18px", dy: "124px", delay: "0.30s", size: 9, rot: "48deg", tone: "buttercup" },
];

/**
 * Signature Buttercup Garden Full-Bleed Living World Dive-In:
 * "Sunlit English Orangery Meadow Walk & Wildflower Herbarium Postcard"
 *
 * Distinct from Keraton Heritage, Royal Amethyst, Heirloom Romance, Verdant Minimalist, & Celestial Tide:
 * 1. "pressed" (0–480ms):
 *    Breaks free from the cover's rectangular ivory herbarium photo mat (`originRect`) directly
 *    into a full-bleed 100vw x 100dvh sunlit English wildflower garden framed by dashed sage
 *    specimen corner brackets & the Vintage Scalloped Botanical Postage Stamp + Sage Leaf Seal.
 * 2. "meadow" (480–1900ms):
 *    - The scalloped postage stamp flutters upward like a lifted vintage postcard seal while
 *      the dashed specimen corner brackets expand off-screen;
 *    - Deep flat 2D GPU meadow-path plunge (`scale(1) -> scale(1.78)`) walks straight through
 *      the open sage French orangery doors (`50% 56%`) toward the sunlit buttercup floral altar;
 *    - 2.5x foreground parallax meadow beds, buttercup petals, chamomile florets & sunlit
 *      pollen bokeh rush past the lens;
 *    - Diagonal English morning sunbeams & curved Victorian glass dome glint bathe the walkway.
 * 3. "bloom" -> "fadeout" (1900–2560ms):
 *    Sunlit Dashed Botanical Specimen Plaque rises cleanly before dissolving into morning sunshine.
 */
function ButtercupLivingStage({
  contained,
  photoSrc,
  isCustomPhoto,
  originRect,
  judulSampul,
  coupleLabel,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: {
  contained: boolean;
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: ButtercupOriginRect | null;
  judulSampul: string;
  coupleLabel: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("pressed");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect || contained) {
      return {
        "--bg-dx": "0px",
        "--bg-dy": "-6vh",
        "--bg-start-scale": "0.42",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(
      0.26,
      Math.min(0.68, Math.max(originRect.width / vw, originRect.height / vh))
    );

    return {
      "--bg-dx": `${dx.toFixed(1)}px`,
      "--bg-dy": `${dy.toFixed(1)}px`,
      "--bg-start-scale": startScale.toFixed(3),
    } as React.CSSProperties;
  }, [originRect, contained]);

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

    const tMeadow = window.setTimeout(() => setPhase("meadow"), 480);
    const tBloom = window.setTimeout(() => setPhase("bloom"), 1880);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1980);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2100);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2560);

    return () => {
      window.clearTimeout(tMeadow);
      window.clearTimeout(tBloom);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "bg-living-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* FULL-BLEED 100vw x 100dvh Sunlit English Orangery Meadow World */}
      <div className="bg-living-stage" style={stageCssVars}>
        {/* Flat GPU 2D Deep Meadow Walk Plunge Layer — ZERO preserve-3d blur */}
        <div
          className={`bg-stage-motion${isCustomPhoto ? " is-custom-photo" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt=""
            decoding="sync"
            className="bg-living-photo"
            style={{
              objectPosition: isCustomPhoto ? "center 24%" : "center center",
            }}
          />

          {/* Soft golden-butter garden edge warmth */}
          <div className="bg-living-vignette" />

          {/* Living English Orangery Effects synced to /images/buttercup-garden-editorial-cover.jpg */}
          {!isCustomPhoto ? (
            <>
              <div className="bg-morning-sunbeam bg-morning-sunbeam-a" />
              <div className="bg-morning-sunbeam bg-morning-sunbeam-b" />
              <div className="bg-dome-glint" />
              <div className="bg-portal-sun-glow" />
              <div className="bg-meadow-bed-glow is-left" />
              <div className="bg-meadow-bed-glow is-right" />
            </>
          ) : (
            <div className="bg-custom-sunshine-veil" />
          )}

          {/* Rising Yellow Buttercup Petals, White Chamomile Florets, Sage Leaves & Sun Motes */}
          <div className="bg-breeze-layer">
            {MEADOW_BREEZE.map((p) => (
              <span
                key={p.id}
                className={`bg-breeze-particle is-${p.tone}`}
                style={
                  {
                    left: p.left,
                    top: p.top,
                    width: `${p.size}px`,
                    height:
                      p.tone === "sunmote" || p.tone === "chamomile"
                        ? `${p.size}px`
                        : `${Math.round(p.size * 0.78)}px`,
                    "--dx": p.dx,
                    "--dy": p.dy,
                    "--rot": p.rot,
                    animationDelay: p.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        {/* 2.5x Speed Foreground Parallax Wildflower Meadow & Sunlit Pollen Fly-By */}
        <div className="bg-fg-flyby">
          <div className="bg-fg-meadow is-left" />
          <div className="bg-fg-meadow is-right" />
          {FOREGROUND_FLYBY.map((item) => (
            <span
              key={item.id}
              className={`bg-fg-orb is-${item.kind}`}
              style={
                {
                  left: item.x,
                  top: item.y,
                  width: `${item.size}px`,
                  height:
                    item.kind === "buttercup"
                      ? `${Math.round(item.size * 0.82)}px`
                      : `${item.size}px`,
                  "--fg-tx": item.tx,
                  "--fg-ty": item.ty,
                  transitionDelay: item.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Pressed Botanical Herbarium Specimen Corner Brackets */}
        <div className="bg-herbarium-overlay">
          <span className="bg-spec-bracket is-tl" />
          <span className="bg-spec-bracket is-tr" />
          <span className="bg-spec-bracket is-bl" />
          <span className="bg-spec-bracket is-br" />
        </div>

        {/* Vintage Scalloped Botanical Postage Stamp + Sage Leaf Wax Seal Hub */}
        <div className="bg-stamp-hub">
          <span className="bg-stamp-sunring" />
          <div className="bg-stamp-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/buttercup-garden-seal.png"
              alt=""
              decoding="sync"
              className="bg-stamp-seal-img"
            />
            <span className="bg-stamp-caption">✿ {tempatSingkat}</span>
          </div>
        </div>

        {/* Sunlit Dashed Botanical Specimen Postage Plaque */}
        <div className="bg-specimen-plaque">
          <span className="bg-specimen-floret">✿</span>
          <span className="bg-specimen-kicker">{judulSampul}</span>
          <span className="bg-specimen-couple">{coupleLabel}</span>
          {tempatSingkat ? (
            <span className="bg-specimen-venue">{tempatSingkat}</span>
          ) : null}
        </div>
      </div>

      {/* Warm buttercup-ivory morning sunshine dissolution veil */}
      <div className="bg-living-climax-veil" />
    </div>
  );
}

export function ButtercupGlasshouseOverlay({
  active,
  contained = false,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul = "THE WEDDING OF",
  coupleLabel = "Ananda & Amira",
  tempatSingkat = "BOTANICAL GARDEN",
  onDoorsPeak,
  onComplete,
}: ButtercupGlasshouseOverlayProps) {
  if (!active) return null;
  return (
    <ButtercupLivingStage
      contained={contained}
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      judulSampul={judulSampul}
      coupleLabel={coupleLabel}
      tempatSingkat={tempatSingkat}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}
