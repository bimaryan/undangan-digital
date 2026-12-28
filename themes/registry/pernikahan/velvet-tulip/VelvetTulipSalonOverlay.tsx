"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type VelvetTulipOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type VelvetTulipSalonOverlayProps = {
  active: boolean;
  contained?: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: VelvetTulipOriginRect | null;
  judulSampul?: string;
  coupleLabel?: string;
  tempatSingkat?: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "unribbon" | "candlelight" | "toast" | "fadeout";

/**
 * Exact taper candle coordinates mapped onto `/images/velvet-tulip-editorial-cover.jpg`:
 * 5 candles lining the dusty-rose velvet tulip table + 1 mantel candle cluster on the right fireplace.
 */
const SALON_CANDLES = [
  { id: 1, left: "44.5%", top: "51.0%", delay: "0.04s", size: 22 },
  { id: 2, left: "46.8%", top: "49.5%", delay: "0.18s", size: 24 },
  { id: 3, left: "50.0%", top: "48.2%", delay: "0.08s", size: 26 },
  { id: 4, left: "53.2%", top: "49.2%", delay: "0.24s", size: 24 },
  { id: 5, left: "55.2%", top: "51.5%", delay: "0.14s", size: 22 },
  { id: 6, left: "90.2%", top: "41.8%", delay: "0.28s", size: 24 },
];

/**
 * Dusty-pink tulip petals & warm champagne sparkles drifting across the sunlit Parisian salon.
 */
const SALON_PETALS = [
  { id: 1, left: "18%", top: "24%", dx: "48px", dy: "132px", delay: "0.06s", size: 11, rot: "48deg", tone: "blush" },
  { id: 2, left: "30%", top: "18%", dx: "36px", dy: "152px", delay: "0.16s", size: 9, rot: "-38deg", tone: "ivory" },
  { id: 3, left: "42%", top: "28%", dx: "22px", dy: "118px", delay: "0.22s", size: 6, rot: "22deg", tone: "champagne" },
  { id: 4, left: "56%", top: "20%", dx: "-28px", dy: "146px", delay: "0.10s", size: 10, rot: "-54deg", tone: "blush" },
  { id: 5, left: "70%", top: "24%", dx: "-34px", dy: "138px", delay: "0.18s", size: 9, rot: "42deg", tone: "mauve" },
  { id: 6, left: "82%", top: "30%", dx: "-44px", dy: "126px", delay: "0.26s", size: 8, rot: "-30deg", tone: "ivory" },
  { id: 7, left: "36%", top: "56%", dx: "26px", dy: "-74px", delay: "0.30s", size: 6, rot: "16deg", tone: "champagne" },
  { id: 8, left: "64%", top: "58%", dx: "-26px", dy: "-68px", delay: "0.34s", size: 6, rot: "-20deg", tone: "champagne" },
  { id: 9, left: "48%", top: "38%", dx: "16px", dy: "124px", delay: "0.24s", size: 10, rot: "64deg", tone: "blush" },
  { id: 10, left: "24%", top: "46%", dx: "42px", dy: "94px", delay: "0.36s", size: 9, rot: "-46deg", tone: "mauve" },
];

/**
 * Signature Velvet Tulip Living Cover Opening — "Parisian Salon Unribboning & Candlelit Tulip Table":
 *
 * Distinct from Royal Amethyst (garden side-drapes), Keraton Heritage (Bedhol Kayon),
 * Verdant Minimalist (frosted dew glass), and Heirloom Romance (heavy velvet theatre curtains):
 *
 * 1. "unribbon" (0–540ms):
 *    Expands smoothly straight out of the cover's Oval Cameo Medallion (`originRect`), morphing
 *    from an oval cameo silhouette into a warm champagne-framed Parisian portrait window belted
 *    horizontally across the center by a Frosted Vellum & Dusty-Rose Silk Couture Ribbon
 *    cinched with the authentic Gold Tulip Wax Seal (`velvet-tulip-seal.png`).
 * 2. "candlelight" (540–1900ms):
 *    - Couture Unribboning: The Gold Tulip Wax Seal lifts gently in a champagne bloom while the
 *      left & right halves of the horizontal silk-vellum belly-band glide smoothly apart;
 *    - Flat 2D GPU Salon Glide (`scale(1) -> scale(1.24)`, ZERO preserve-3d blur) moves softly
 *      along the candlelit dusty-rose velvet tulip banquet table toward the gilded Haussmann mirror;
 *    - On built-in Parisian Salon artwork: warm afternoon golden-hour sunbeams stream from the
 *      tall left French windows onto the herringbone parquet, the overhead crystal chandelier
 *      (`50% 30%`) & its antique mirror reflection (`50% 38%`) sparkle delicately, all 6 real
 *      taper candles ignite with gentle warm candlelight flicker, and dusty-pink tulip petals
 *      & champagne sparkles drift across the room.
 * 3. "toast" -> "fadeout" (1900–2540ms):
 *    An Ivory & Dusty-Rose Parisian Atelier Plaque rises gracefully while `onDoorsPeak` mounts
 *    Section 2 cleanly underneath before the soft blush-ivory veil dissolves.
 */
function VelvetTulipLivingStage({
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
  originRect: VelvetTulipOriginRect | null;
  judulSampul: string;
  coupleLabel: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("unribbon");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect || contained) {
      return {
        "--vt-dx": "0px",
        "--vt-dy": "-6vh",
        "--vt-start-scale": "0.46",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const stageW = Math.min(720, vw * 0.96, (vh * 0.92 * 3) / 4);
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.3, Math.min(0.74, originRect.width / Math.max(240, stageW)));

    return {
      "--vt-dx": `${dx.toFixed(1)}px`,
      "--vt-dy": `${dy.toFixed(1)}px`,
      "--vt-start-scale": startScale.toFixed(3),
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

    const tCandle = window.setTimeout(() => setPhase("candlelight"), 540);
    const tToast = window.setTimeout(() => setPhase("toast"), 1900);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2000);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2120);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2560);

    return () => {
      window.clearTimeout(tCandle);
      window.clearTimeout(tToast);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "vt-living-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Warm mauve-taupe Parisian salon backdrop */}
      <div className="vt-living-backdrop" />

      {/* Living Parisian Salon Portrait Stage — expands cleanly from cover's Oval Cameo */}
      <div className="vt-living-stage" style={stageCssVars}>
        {/* Flat GPU 2D Camera Glide Layer — razor-sharp HD, ZERO preserve-3d blur */}
        <div
          className={`vt-stage-motion${isCustomPhoto ? " is-custom-photo" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt=""
            decoding="sync"
            className="vt-living-photo"
            style={{
              objectPosition: isCustomPhoto ? "center 24%" : "center center",
            }}
          />

          {/* Soft Parisian warm rose-ivory peripheral vignette */}
          <div className="vt-living-vignette" />

          {/* Living Parisian Salon Overlays synced to /images/velvet-tulip-editorial-cover.jpg */}
          {!isCustomPhoto ? (
            <>
              {/* Warm late-afternoon sunbeams streaming from the tall left Haussmann French windows */}
              <div className="vt-window-sunbeam vt-window-sunbeam-a" />
              <div className="vt-window-sunbeam vt-window-sunbeam-b" />

              {/* Overhead Crystal Chandelier Glow (50%, 30%) & Gilded Mirror Reflection (50%, 38%) */}
              <div className="vt-chandelier-sparkle" />
              <div className="vt-mirror-gleam" />

              {/* 6 Individual Flickering Taper Candle Flames down the tulip table & right fireplace */}
              {SALON_CANDLES.map((c) => (
                <span
                  key={c.id}
                  className="vt-salon-candle"
                  style={{
                    left: c.left,
                    top: c.top,
                    width: `${c.size}px`,
                    height: `${c.size}px`,
                    animationDelay: c.delay,
                  }}
                />
              ))}

              {/* Soft blush-champagne warmth kissing the dusty-rose velvet table runner */}
              <div className="vt-runner-warmth" />
            </>
          ) : (
            <div className="vt-custom-parisian-glow" />
          )}

          {/* Drifting dusty-pink tulip petals & champagne sparkles */}
          <div className="vt-petals-layer">
            {SALON_PETALS.map((p) => (
              <span
                key={p.id}
                className={`vt-salon-petal is-${p.tone}`}
                style={
                  {
                    left: p.left,
                    top: p.top,
                    width: `${p.size}px`,
                    height:
                      p.tone === "champagne"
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

        {/* Horizontal Couture Dusty-Rose & Frosted Vellum Belly-Band Ribbon (Unfurls Left & Right!) */}
        <div className="vt-ribbon-band">
          <div className="vt-ribbon-half vt-ribbon-left">
            <span className="vt-ribbon-gold-line is-top" />
            <span className="vt-ribbon-gold-line is-bottom" />
          </div>
          <div className="vt-ribbon-half vt-ribbon-right">
            <span className="vt-ribbon-gold-line is-top" />
            <span className="vt-ribbon-gold-line is-bottom" />
          </div>
        </div>

        {/* Authentic Gold Tulip Wax Seal Hub — unseals cleanly as the couture belly-band unfurls */}
        <div className="vt-seal-hub">
          <span className="vt-seal-halo" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/velvet-tulip-seal.png"
            alt=""
            decoding="sync"
            className="vt-seal-hub-img"
          />
        </div>

        {/* Subtle Inner Champagne-Gold Parisian Boiserie Hairline Frame */}
        <div className="vt-living-gilt-frame" />

        {/* Parisian Couture Dusty-Rose & Warm Ivory Atelier Plaque */}
        <div className="vt-atelier-plaque">
          <span className="vt-atelier-plaque-flourish">❀</span>
          <span className="vt-atelier-plaque-kicker">{judulSampul}</span>
          <span className="vt-atelier-plaque-couple">{coupleLabel}</span>
          {tempatSingkat ? (
            <span className="vt-atelier-plaque-venue">{tempatSingkat}</span>
          ) : null}
        </div>
      </div>

      {/* Soft rosy-ivory dissolution veil at climax */}
      <div className="vt-living-climax-veil" />
    </div>
  );
}

export function VelvetTulipSalonOverlay({
  active,
  contained = false,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul = "THE WEDDING OF",
  coupleLabel = "Ananda & Amira",
  tempatSingkat = "ATELIER TULIPE",
  onDoorsPeak,
  onComplete,
}: VelvetTulipSalonOverlayProps) {
  if (!active) return null;
  return (
    <VelvetTulipLivingStage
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
