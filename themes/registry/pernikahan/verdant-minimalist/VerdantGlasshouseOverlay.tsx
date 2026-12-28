"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type VerdantOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type VerdantGlasshouseOverlayProps = {
  open: boolean;
  contained?: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: VerdantOriginRect | null;
  judulSampul?: string;
  coupleLabel?: string;
  tempatSingkat?: string;
  onPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "mist" | "bloom" | "arrive" | "fadeout";

/* 2.5x Foreground Parallax Dew Bokeh & Eucalyptus Leaves Flying Past the Lens */
const FOREGROUND_FLYBY = [
  { id: 1, x: "18%", y: "26%", tx: "-32vw", ty: "-20vh", size: 22, kind: "leaf", delay: "0.02s" },
  { id: 2, x: "82%", y: "24%", tx: "32vw", ty: "-18vh", size: 20, kind: "leaf", delay: "0.06s" },
  { id: 3, x: "24%", y: "74%", tx: "-36vw", ty: "24vh", size: 54, kind: "dew", delay: "0.04s" },
  { id: 4, x: "76%", y: "72%", tx: "36vw", ty: "22vh", size: 50, kind: "dew", delay: "0.09s" },
  { id: 5, x: "14%", y: "52%", tx: "-40vw", ty: "6vh", size: 26, kind: "leaf", delay: "0.12s" },
  { id: 6, x: "86%", y: "48%", tx: "40vw", ty: "-4vh", size: 24, kind: "leaf", delay: "0.15s" },
  { id: 7, x: "38%", y: "18%", tx: "-18vw", ty: "-26vh", size: 38, kind: "dew", delay: "0.05s" },
  { id: 8, x: "62%", y: "20%", tx: "18vw", ty: "-24vh", size: 36, kind: "dew", delay: "0.11s" },
];

const CONSERVATORY_DRIFT = [
  { id: 1, left: "16%", top: "22%", dx: "48px", dy: "126px", delay: "0.05s", size: 11, rot: "46deg", tone: "sage" },
  { id: 2, left: "28%", top: "16%", dx: "36px", dy: "152px", delay: "0.14s", size: 9, rot: "-34deg", tone: "petal" },
  { id: 3, left: "41%", top: "20%", dx: "26px", dy: "134px", delay: "0.22s", size: 6, rot: "20deg", tone: "pollen" },
  { id: 4, left: "56%", top: "14%", dx: "-28px", dy: "160px", delay: "0.09s", size: 10, rot: "-52deg", tone: "sage" },
  { id: 5, left: "69%", top: "18%", dx: "-40px", dy: "144px", delay: "0.18s", size: 9, rot: "38deg", tone: "petal" },
  { id: 6, left: "82%", top: "24%", dx: "-52px", dy: "132px", delay: "0.12s", size: 11, rot: "-44deg", tone: "emerald" },
  { id: 7, left: "34%", top: "46%", dx: "24px", dy: "-68px", delay: "0.28s", size: 6, rot: "14deg", tone: "pollen" },
  { id: 8, left: "64%", top: "50%", dx: "-26px", dy: "-76px", delay: "0.32s", size: 6, rot: "-18deg", tone: "pollen" },
  { id: 9, left: "48%", top: "34%", dx: "20px", dy: "118px", delay: "0.26s", size: 9, rot: "58deg", tone: "petal" },
  { id: 10, left: "74%", top: "42%", dx: "-34px", dy: "106px", delay: "0.36s", size: 10, rot: "-32deg", tone: "sage" },
];

/**
 * Signature Verdant Minimalist Full-Bleed Living World Dive-In:
 * "Sunlit Glasshouse Conservatory — Sliding Mullion Doors & Morning Dew Plunge"
 *
 * Distinct from Keraton Heritage (Javanese Pendopo), Royal Amethyst (Wisteria Prism),
 * and Heirloom Romance (Burgundy Velvet Opera):
 * 1. "mist" (0–460ms):
 *    Breaks free from the cover's asymmetric leaf-cut aperture (`originRect`) directly
 *    into a full-bleed 100vw x 100dvh glasshouse conservatory framed by sliding
 *    emerald-steel mullioned dew-glass doors & the Sage Botanical Wax Seal.
 * 2. "bloom" (460–1860ms):
 *    - The Sage Botanical Wax Seal unseals with a crisp architectural compass ripple;
 *    - Twin translucent emerald-mullioned conservatory glass doors glide smoothly apart
 *      horizontally along steel skylight rails;
 *    - Deep flat 2D GPU travertine-aisle plunge (`scale(1) -> scale(1.76)`) walks the guest
 *      straight into the sunlit white-rose ceremony arch (`50% 54.5%`);
 *    - 2.5x foreground parallax olive/eucalyptus boughs & sunlit dew bokeh fly past the lens;
 *    - Overhead skylight glare sweeps across, diagonal morning sunbeams bathe the aisle,
 *      and fresh eucalyptus leaves & white rose petals drift through pure morning light.
 * 3. "arrive" -> "fadeout" (1860–2520ms):
 *    Minimalist Alabaster Swiss Editorial Pavilion Strip rises cleanly before revealing Slide 1.
 */
function VerdantLivingStage({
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
  originRect: VerdantOriginRect | null;
  judulSampul: string;
  coupleLabel: string;
  tempatSingkat: string;
  onPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("mist");
  const peakRef = useRef(onPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onPeak;
    completeRef.current = onComplete;
  }, [onPeak, onComplete]);

  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect || contained) {
      return {
        "--vm-dx": "0px",
        "--vm-dy": "-5vh",
        "--vm-start-scale": "0.42",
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
      "--vm-dx": `${dx.toFixed(1)}px`,
      "--vm-dy": `${dy.toFixed(1)}px`,
      "--vm-start-scale": startScale.toFixed(3),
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

    const tBloom = window.setTimeout(() => setPhase("bloom"), 460);
    const tArrive = window.setTimeout(() => setPhase("arrive"), 1840);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 1940);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2060);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2520);

    return () => {
      window.clearTimeout(tBloom);
      window.clearTimeout(tArrive);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "vm-living-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* FULL-BLEED 100vw x 100dvh Sunlit Botanical Glasshouse World */}
      <div className="vm-living-stage" style={stageCssVars}>
        {/* Flat GPU 2D Deep Aisle Plunge Layer — ZERO preserve-3d blur */}
        <div
          className={`vm-stage-motion${isCustomPhoto ? " is-custom-photo" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt=""
            decoding="sync"
            className="vm-living-photo"
            style={{
              objectPosition: isCustomPhoto ? "center 24%" : "center center",
            }}
          />

          {/* Subtle airy conservatory peripheral framing */}
          <div className="vm-living-vignette" />

          {/* Living Daylight Overlays synced to /images/verdant-minimalist-editorial-cover.jpg */}
          {!isCustomPhoto ? (
            <>
              {/* Overhead skylight glass specular sweep */}
              <div className="vm-skylight-sweep" />

              {/* Crisp diagonal morning sunbeams streaming from upper-right skylight onto travertine aisle */}
              <div className="vm-morning-ray vm-morning-ray-a" />
              <div className="vm-morning-ray vm-morning-ray-b" />

              {/* Pure airy daylight bloom behind the white-rose altar arch & diamond gable glass */}
              <div className="vm-altar-daylight-bloom" />

              {/* Sunlit limestone aisle patch & dappled olive-leaf shimmer */}
              <div className="vm-aisle-sunpatch" />
            </>
          ) : (
            <div className="vm-custom-daylight-veil" />
          )}

          {/* Drifting sage eucalyptus leaves, white rose petals & morning pollen */}
          <div className="vm-drift-layer">
            {CONSERVATORY_DRIFT.map((p) => (
              <span
                key={p.id}
                className={`vm-drift-particle is-${p.tone}`}
                style={
                  {
                    left: p.left,
                    top: p.top,
                    width: `${p.size}px`,
                    height:
                      p.tone === "pollen"
                        ? `${p.size}px`
                        : `${Math.round(p.size * 1.48)}px`,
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

        {/* 2.5x Speed Foreground Parallax Botanical Boughs & Morning Dew Orbs */}
        <div className="vm-fg-flyby">
          <div className="vm-fg-bough is-left" />
          <div className="vm-fg-bough is-right" />
          {FOREGROUND_FLYBY.map((item) => (
            <span
              key={item.id}
              className={`vm-fg-orb is-${item.kind}`}
              style={
                {
                  left: item.x,
                  top: item.y,
                  width: `${item.size}px`,
                  height:
                    item.kind === "leaf"
                      ? `${Math.round(item.size * 1.5)}px`
                      : `${item.size}px`,
                  "--fg-tx": item.tx,
                  "--fg-ty": item.ty,
                  transitionDelay: item.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Twin Architectural Sliding Emerald-Steel Conservatory Glass Doors */}
        <div className="vm-glass-door is-left">
          <span className="vm-door-mullion-h is-top" />
          <span className="vm-door-mullion-h is-mid" />
          <span className="vm-door-glare" />
        </div>
        <div className="vm-glass-door is-right">
          <span className="vm-door-mullion-h is-top" />
          <span className="vm-door-mullion-h is-mid" />
          <span className="vm-door-glare" />
        </div>

        {/* Authentic Sage Botanical Wax Seal Hub — unseals cleanly in an architectural compass ripple */}
        <div className="vm-wax-hub">
          <span className="vm-wax-ripple" />
          <span className="vm-wax-compass-ring" />
          <span className="vm-wax-crosshair" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/verdant-minimalist-seal.png"
            alt=""
            decoding="sync"
            className="vm-wax-img"
          />
        </div>

        {/* Minimalist Warm-Alabaster Swiss Editorial Pavilion Strip */}
        <div className="vm-editorial-plaque">
          <span className="vm-editorial-spine" />
          <div className="vm-editorial-body">
            <span className="vm-editorial-kicker">{judulSampul}</span>
            <span className="vm-editorial-couple">{coupleLabel}</span>
            {tempatSingkat ? (
              <span className="vm-editorial-venue">{tempatSingkat}</span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Airy sunlit alabaster morning dissolution veil */}
      <div className="vm-living-climax-veil" />
    </div>
  );
}

export function VerdantGlasshouseOverlay({
  open,
  contained = false,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul = "The Wedding of",
  coupleLabel = "Ananda & Amira",
  tempatSingkat = "BOTANICAL PAVILION",
  onPeak,
  onComplete,
}: VerdantGlasshouseOverlayProps) {
  if (!open) return null;
  return (
    <VerdantLivingStage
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
