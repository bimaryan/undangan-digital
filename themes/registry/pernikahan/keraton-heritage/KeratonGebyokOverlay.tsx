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

type Phase = "tancep" | "buka" | "sowan" | "fadeout";

/**
 * Individual candlelight points mapped directly onto the brass Lampu Robyong
 * chandelier inside `/images/keraton-heritage-editorial-cover.jpg`.
 */
const ROBYONG_CANDLES = [
  { id: 1, left: "42.5%", top: "32.5%", delay: "0.06s", size: 22 },
  { id: 2, left: "45.8%", top: "28.2%", delay: "0.18s", size: 26 },
  { id: 3, left: "50.0%", top: "25.4%", delay: "0.02s", size: 30 },
  { id: 4, left: "54.2%", top: "28.2%", delay: "0.24s", size: 26 },
  { id: 5, left: "57.5%", top: "32.5%", delay: "0.12s", size: 22 },
  { id: 6, left: "50.0%", top: "32.8%", delay: "0.30s", size: 24 },
];

/**
 * Drifting Melati petals & Prada gold-leaf embers rising softly through
 * the warm air of the Pendopo Agung.
 */
const PENDOPO_MOTES = [
  { id: 1, left: "26%", top: "68%", dx: "24px", dy: "-135px", delay: "0.08s", size: 9, rot: "-38deg", tone: "melati" },
  { id: 2, left: "34%", top: "74%", dx: "-18px", dy: "-155px", delay: "0.18s", size: 7, rot: "46deg", tone: "gold" },
  { id: 3, left: "42%", top: "60%", dx: "28px", dy: "-120px", delay: "0.26s", size: 8, rot: "-54deg", tone: "prada" },
  { id: 4, left: "58%", top: "62%", dx: "-26px", dy: "-130px", delay: "0.14s", size: 9, rot: "42deg", tone: "melati" },
  { id: 5, left: "66%", top: "74%", dx: "22px", dy: "-150px", delay: "0.22s", size: 7, rot: "-32deg", tone: "gold" },
  { id: 6, left: "74%", top: "68%", dx: "-24px", dy: "-140px", delay: "0.32s", size: 8, rot: "58deg", tone: "melati" },
  { id: 7, left: "48%", top: "48%", dx: "-16px", dy: "-96px", delay: "0.36s", size: 6, rot: "22deg", tone: "gold" },
  { id: 8, left: "53%", top: "50%", dx: "18px", dy: "-104px", delay: "0.42s", size: 6, rot: "-24deg", tone: "prada" },
  { id: 9, left: "38%", top: "42%", dx: "14px", dy: "110px", delay: "0.28s", size: 8, rot: "64deg", tone: "melati" },
  { id: 10, left: "62%", top: "42%", dx: "-16px", dy: "115px", delay: "0.34s", size: 8, rot: "-50deg", tone: "melati" },
];

/**
 * Signature Keraton Heritage Living Cover Opening — "Buka Kayon & Cahaya Pendopo Agung":
 *
 * Distinct from Royal Amethyst (French side-drape garden walk) — deeply rooted in
 * authentic Javanese royal court ceremony (*Tancep Kayon* -> *Bedhol Kayon* -> *Panggih*):
 *
 * 1. "tancep" (0–520ms):
 *    The cinema viewport rises directly out of the sculpted Gunungan window (`originRect`),
 *    framed vertically by dark Sogan & Prada-Gold *Kelir Keraton* silk bands, while the
 *    carved golden Gunungan Wayang (`keraton-heritage-gunungan.png`) stands poised at center.
 * 2. "buka" (520–1880ms):
 *    - *Bedhol Kayon*: The ceremonial golden Gunungan tilts gracefully like a Dalang opening
 *      the sacred stage, lifting upward & gliding aside with a trail of gilded *prada* dust;
 *    - Vertical *Kelir* bands part smoothly upward & downward to unveil the full Tumpangsari
 *      teakwood ceiling and polished marble aisle;
 *    - Flat 2D GPU camera procession (`scale(1) -> scale(1.26)`, ZERO preserve-3d blur) glides
 *      solemnly down the marble aisle toward the Prada-Gold Gunungan Gebyok altar (`50% 54%`);
 *    - On built-in Pendopo artwork: the overhead brass **Lampu Robyong** chandelier (`50% 28%`)
 *      ignites with breathing candlelight & 6 starlight candle glints, a warm downward light
 *      cone washes the aisle, a golden metallic *prada* sheen sweeps across the carved altar
 *      Gunungan (`50% 55%`), the polished marble floor reflects the warm glow (`50% 82%`), and
 *      *melati* petals & gold embers rise gently from the floral bokor bowls.
 * 3. "sowan" -> "fadeout" (1880–2540ms):
 *    The dark-sogan & prada-gold *Prasasti Pahargyan* plaque rises smoothly while `onPeak`
 *    mounts Section 2 cleanly underneath before the stage dissolves.
 */
function KeratonLivingStage({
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
  const [phase, setPhase] = useState<Phase>("tancep");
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
        "--kh-dy": "-5vh",
        "--kh-start-scale": "0.48",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(720, vw * 0.96, (vh * 0.92 * 3) / 4);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.32, Math.min(0.76, originRect.width / Math.max(240, stageW)));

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

    const tBuka = window.setTimeout(() => setPhase("buka"), 520);
    const tSowan = window.setTimeout(() => setPhase("sowan"), 1880);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1980);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2100);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2560);

    return () => {
      window.clearTimeout(tBuka);
      window.clearTimeout(tSowan);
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
      {/* Warm sogan-espresso cinema backdrop */}
      <div className="kh-living-backdrop" />

      {/* Living Pendopo Portrait Stage — expands cleanly from cover's Gunungan frame */}
      <div className="kh-living-stage" style={stageCssVars}>
        {/* Flat GPU 2D Camera Procession Layer — razor-sharp HD, ZERO preserve-3d blur */}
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
              objectPosition: isCustomPhoto ? "center 22%" : "center center",
            }}
          />

          {/* Warm Pendopo amber atmospheric vignette */}
          <div className="kh-living-vignette" />

          {/* Living Architectural Overlays synced to /images/keraton-heritage-editorial-cover.jpg */}
          {!isCustomPhoto ? (
            <>
              {/* Downward golden Pendopo chandelier light wash */}
              <div className="kh-robyong-cone" />

              {/* Overhead Brass Lampu Robyong Chandelier Core Glow (50%, 28%) */}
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

              {/* Prada-Gold Carved Gunungan Altar Rim Radiance & Metallic Sheen (50%, 55%) */}
              <div className="kh-altar-gunungan-glow" />
              <div className="kh-altar-prada-sweep" />

              {/* Polished Marble Aisle Golden Reflection Shimmer (50%, 82%) */}
              <div className="kh-marble-reflection" />
            </>
          ) : (
            <div className="kh-custom-pendopo-aura" />
          )}

          {/* Rising Melati petals & Prada gold embers in the Pendopo air */}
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

        {/* Vertical Sogan & Prada-Gold Kelir Keraton Silk Bands (Top & Bottom — distinct from side drapes!) */}
        <div className="kh-kelir-band kh-kelir-top">
          <span className="kh-kelir-gold-trim" />
        </div>
        <div className="kh-kelir-band kh-kelir-bottom">
          <span className="kh-kelir-gold-trim" />
        </div>

        {/* Ceremonial Gunungan Kayon Seal — Tancep at center, then Bedhol Kayon lift & arc out */}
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

        {/* Subtle Inner Prada-Gold Keraton Hairline Frame */}
        <div className="kh-living-gilt-frame" />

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

      {/* Soft warm prada-ivory dissolution veil at climax */}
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
    <KeratonLivingStage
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
