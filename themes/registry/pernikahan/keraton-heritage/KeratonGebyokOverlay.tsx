"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type KeratonOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type KeratonGebyokOverlayProps = {
  open: boolean;
  contained?: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: KeratonOriginRect | null;
  judulSampul?: string;
  coupleLabel?: string;
  tempatSingkat?: string;
  onPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "portal" | "dive" | "arrive" | "fadeout";

/**
 * Individual candlelight points mapped directly onto the brass Lampu Robyong
 * chandelier inside `/images/keraton-heritage-editorial-cover.jpg`.
 */
const ROBYONG_CANDLES = [
  { id: 1, left: "42.5%", top: "32.5%", delay: "0.04s", size: 26 },
  { id: 2, left: "45.8%", top: "28.2%", delay: "0.16s", size: 30 },
  { id: 3, left: "50.0%", top: "25.4%", delay: "0.02s", size: 34 },
  { id: 4, left: "54.2%", top: "28.2%", delay: "0.22s", size: 30 },
  { id: 5, left: "57.5%", top: "32.5%", delay: "0.10s", size: 26 },
  { id: 6, left: "50.0%", top: "32.8%", delay: "0.28s", size: 28 },
];

/**
 * Foreground depth-parallax bokeh orbs & melati petals that sweep past the camera
 * lens at 2.4x speed during the dive — creating a real 3D "flying into the world" feeling!
 */
const FOREGROUND_FLYBY = [
  { id: "fg1", left: "14%", top: "26%", tx: "-28vw", ty: "-14vh", size: 46, delay: "0.02s", tone: "bokeh" },
  { id: "fg2", left: "86%", top: "28%", tx: "28vw", ty: "-14vh", size: 44, delay: "0.06s", tone: "bokeh" },
  { id: "fg3", left: "22%", top: "74%", tx: "-32vw", ty: "22vh", size: 22, delay: "0.10s", tone: "melati" },
  { id: "fg4", left: "78%", top: "74%", tx: "32vw", ty: "22vh", size: 22, delay: "0.12s", tone: "melati" },
  { id: "fg5", left: "30%", top: "44%", tx: "-24vw", ty: "8vh", size: 32, delay: "0.18s", tone: "bokeh" },
  { id: "fg6", left: "70%", top: "44%", tx: "24vw", ty: "8vh", size: 32, delay: "0.20s", tone: "bokeh" },
];

/**
 * Rising Melati petals & Prada gold-leaf embers drifting through the living Pendopo air.
 */
const PENDOPO_MOTES = [
  { id: 1, left: "24%", top: "70%", dx: "26px", dy: "-155px", delay: "0.06s", size: 10, rot: "-38deg", tone: "melati" },
  { id: 2, left: "33%", top: "76%", dx: "-20px", dy: "-170px", delay: "0.14s", size: 8, rot: "46deg", tone: "gold" },
  { id: 3, left: "41%", top: "62%", dx: "30px", dy: "-135px", delay: "0.22s", size: 9, rot: "-54deg", tone: "prada" },
  { id: 4, left: "59%", top: "64%", dx: "-28px", dy: "-142px", delay: "0.10s", size: 10, rot: "42deg", tone: "melati" },
  { id: 5, left: "67%", top: "76%", dx: "24px", dy: "-164px", delay: "0.18s", size: 8, rot: "-32deg", tone: "gold" },
  { id: 6, left: "76%", top: "70%", dx: "-26px", dy: "-152px", delay: "0.26s", size: 9, rot: "58deg", tone: "melati" },
  { id: 7, left: "47%", top: "48%", dx: "-18px", dy: "-110px", delay: "0.30s", size: 7, rot: "22deg", tone: "gold" },
  { id: 8, left: "54%", top: "50%", dx: "20px", dy: "-116px", delay: "0.36s", size: 7, rot: "-24deg", tone: "prada" },
  { id: 9, left: "37%", top: "40%", dx: "16px", dy: "120px", delay: "0.24s", size: 9, rot: "64deg", tone: "melati" },
  { id: 10, left: "63%", top: "40%", dx: "-18px", dy: "124px", delay: "0.28s", size: 9, rot: "-50deg", tone: "melati" },
  { id: 11, left: "50%", top: "68%", dx: "-14px", dy: "-138px", delay: "0.32s", size: 6, rot: "18deg", tone: "gold" },
  { id: 12, left: "45%", top: "36%", dx: "22px", dy: "-94px", delay: "0.40s", size: 6, rot: "-28deg", tone: "gold" },
];

/**
 * Signature Keraton Heritage Living World Dive-In Opening:
 * "Menyelam ke Dunia Pendopo Agung Keraton (Full-Bleed Living World Portal Dive)"
 *
 * 1. "portal" (0–480ms):
 *    Expands straight from the cover's sculpted Gunungan window (`originRect`) all the way
 *    to FULL-BLEED 100vw x 100dvh, breaking out of the card into the living Pendopo world
 *    as the carved Prada-Gold Gunungan Kayon stands poised at center.
 * 2. "dive" (480–2040ms):
 *    - *Bedhol Kayon*: The ceremonial golden Gunungan lifts & arcs gracefully upward;
 *    - Deep Full-Bleed Camera Plunge (`scale(1.0) -> scale(1.74)`, flat 2D GPU, ZERO blur)
 *      glides deep down the polished marble aisle past the floral bokors toward the glowing
 *      Gunungan Gebyok altar (`50% 54%`);
 *    - Foreground Depth-Parallax Fly-By: Soft-focus teakwood side framing & warm bokeh/melati
 *      orbs sweep outward past the camera lens at 2.4x speed, creating an authentic 3D sensation
 *      of stepping right into the living Pendopo;
 *    - Living Chandelier & Altar Lighting: Overhead brass Lampu Robyong (`50% 28%`) blazes
 *      with 6 twinkling candle points & downward golden shafts, molten prada-gold sheen sweeps
 *      across the altar Gunungan (`50% 55%`), and the marble floor glows warmly (`50% 82%`).
 * 3. "arrive" -> "fadeout" (2040–2660ms):
 *    Golden light immersion + dark-sogan *Prasasti Pahargyan* rises cleanly while `onPeak`
 *    mounts Section 2 underneath (launching its choreographed Hero reveal seamlessly!).
 */
function KeratonLivingWorldStage({
  contained,
  photoSrc,
  isCustomPhoto,
  originRect,
  judulSampul,
  coupleLabel,
  tempatSingkat,
  onPeak,
  onComplete,
}: {
  contained: boolean;
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: KeratonOriginRect | null;
  judulSampul: string;
  coupleLabel: string;
  tempatSingkat: string;
  onPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("portal");
  const peakRef = useRef(onPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onPeak;
    completeRef.current = onComplete;
  }, [onPeak, onComplete]);

  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect || contained) {
      return {
        "--kh-dx": "0px",
        "--kh-dy": "-6vh",
        "--kh-start-scale": "0.42",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(
      0.28,
      Math.min(0.68, Math.max(originRect.width / vw, originRect.height / vh))
    );

    return {
      "--kh-dx": `${dx.toFixed(1)}px`,
      "--kh-dy": `${dy.toFixed(1)}px`,
      "--kh-start-scale": startScale.toFixed(3),
    } as React.CSSProperties;
  }, [originRect, contained]);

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

    const tDive = window.setTimeout(() => setPhase("dive"), 480);
    const tArrive = window.setTimeout(() => setPhase("arrive"), 2040);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2140);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2240);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2680);

    return () => {
      window.clearTimeout(tDive);
      window.clearTimeout(tArrive);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "kh-living-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Full-Bleed Living Pendopo World Viewport — expands from cover's Gunungan Arch */}
      <div className="kh-living-stage" style={stageCssVars}>
        {/* Deep Flat 2D GPU Camera Plunge Layer — razor-sharp HD, ZERO preserve-3d blur */}
        <div
          className={`kh-stage-motion${isCustomPhoto ? " is-custom-photo" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt=""
            decoding="sync"
            className="kh-living-photo"
            style={{
              objectPosition: isCustomPhoto ? "center 22%" : "center 48%",
            }}
          />

          {/* Warm Pendopo amber atmospheric depth vignette */}
          <div className="kh-living-vignette" />

          {/* Living World Lighting synced to /images/keraton-heritage-editorial-cover.jpg */}
          {!isCustomPhoto ? (
            <>
              {/* Downward golden Lampu Robyong chandelier light cone */}
              <div className="kh-robyong-cone" />

              {/* Overhead Brass Lampu Robyong Chandelier Blazing Halo (50%, 28%) */}
              <div className="kh-robyong-halo" />

              {/* 6 Individual Candlelight Glints twinkling on the Lampu Robyong arms */}
              {ROBYONG_CANDLES.map((c) => (
                <span
                  key={c.id}
                  className="kh-robyong-candle"
                  style={{
                    left: c.left,
                    top: c.top,
                    width: `${c.size}px`,
                    height: `${c.size}px`,
                    animationDelay: c.delay,
                  }}
                />
              ))}

              {/* Prada-Gold Carved Gunungan Altar Molten Radiance & Metallic Sheen (50%, 55%) */}
              <div className="kh-altar-gunungan-glow" />
              <div className="kh-altar-prada-sweep" />

              {/* Polished Marble Aisle Golden Reflection Shimmer (50%, 82%) */}
              <div className="kh-marble-reflection" />
            </>
          ) : (
            <div className="kh-custom-pendopo-aura" />
          )}

          {/* Rising Melati petals & Prada gold-leaf embers inside the Pendopo */}
          <div className="kh-motes-layer">
            {PENDOPO_MOTES.map((m) => (
              <span
                key={m.id}
                className={`kh-pendopo-mote is-${m.tone}`}
                style={
                  {
                    left: m.left,
                    top: m.top,
                    width: `${m.size}px`,
                    height:
                      m.tone === "melati"
                        ? `${Math.round(m.size * 1.45)}px`
                        : `${m.size}px`,
                    "--dx": m.dx,
                    "--dy": m.dy,
                    "--rot": m.rot,
                    animationDelay: m.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        {/* Foreground 2.4x Speed Parallax Fly-By Layer (Pillars + Bokeh/Melati sweeping past camera!) */}
        <div className="kh-fg-flyby">
          <div className="kh-fg-pillar is-left" />
          <div className="kh-fg-pillar is-right" />
          {FOREGROUND_FLYBY.map((fg) => (
            <span
              key={fg.id}
              className={`kh-fg-orb is-${fg.tone}`}
              style={
                {
                  left: fg.left,
                  top: fg.top,
                  width: `${fg.size}px`,
                  height: fg.tone === "melati" ? `${Math.round(fg.size * 1.4)}px` : `${fg.size}px`,
                  "--fg-tx": fg.tx,
                  "--fg-ty": fg.ty,
                  transitionDelay: fg.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Vertical Sogan & Prada-Gold Kelir Bands parting cleanly top & bottom */}
        <div className="kh-kelir-band kh-kelir-top">
          <span className="kh-kelir-gold-trim" />
        </div>
        <div className="kh-kelir-band kh-kelir-bottom">
          <span className="kh-kelir-gold-trim" />
        </div>

        {/* Ceremonial Gunungan Kayon Seal — lifts smoothly aside (Bedhol Kayon) as you dive in */}
        <div className="kh-kayon-seal">
          <span className="kh-kayon-halo" />
          <div className="kh-kayon-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/keraton-heritage-gunungan.png"
              alt=""
              decoding="sync"
              className="kh-kayon-img"
            />
            <span className="kh-kayon-sheen" />
          </div>
        </div>

        {/* Imperial Keraton Prasasti Pahargyan Greeting Plaque */}
        <div className="kh-prasasti-plaque">
          <div className="kh-prasasti-mustaka" />
          <span className="kh-prasasti-kicker">{judulSampul}</span>
          <span className="kh-prasasti-couple">{coupleLabel}</span>
          {tempatSingkat ? (
            <span className="kh-prasasti-venue">{tempatSingkat}</span>
          ) : null}
        </div>
      </div>

      {/* Golden sanctuary light immersion veil melting smoothly into Section 2 */}
      <div className="kh-living-climax-veil" />
    </div>
  );
}

export function KeratonGebyokOverlay({
  open,
  contained = false,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul = "The Royal Wedding of",
  coupleLabel = "Rama & Shinta",
  tempatSingkat = "PENDOPO AGUNG",
  onPeak,
  onComplete,
}: KeratonGebyokOverlayProps) {
  if (!open) return null;
  return (
    <KeratonLivingWorldStage
      contained={contained}
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      judulSampul={judulSampul}
      coupleLabel={coupleLabel}
      tempatSingkat={tempatSingkat}
      onPeak={onPeak}
      onComplete={onComplete}
    />
  );
}
