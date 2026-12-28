"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type CelestialOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type CelestialTideOverlayProps = {
  active: boolean;
  contained?: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: CelestialOriginRect | null;
  judulSampul?: string;
  coupleLabel?: string;
  tempatSingkat?: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "align" | "tide" | "voyage" | "fadeout";

/* 2.5x Foreground Parallax Pearl Mist, Delphinium Petals & Starlight Sparks Fly-By */
const FOREGROUND_FLYBY = [
  { id: 1, x: "18%", y: "24%", tx: "-32vw", ty: "-20vh", size: 22, kind: "petal", delay: "0.02s" },
  { id: 2, x: "82%", y: "22%", tx: "32vw", ty: "-18vh", size: 20, kind: "petal", delay: "0.06s" },
  { id: 3, x: "24%", y: "74%", tx: "-36vw", ty: "24vh", size: 54, kind: "pearl", delay: "0.04s" },
  { id: 4, x: "76%", y: "72%", tx: "36vw", ty: "22vh", size: 50, kind: "pearl", delay: "0.09s" },
  { id: 5, x: "14%", y: "50%", tx: "-40vw", ty: "6vh", size: 26, kind: "star", delay: "0.12s" },
  { id: 6, x: "86%", y: "48%", tx: "40vw", ty: "-4vh", size: 24, kind: "star", delay: "0.15s" },
  { id: 7, x: "38%", y: "18%", tx: "-18vw", ty: "-26vh", size: 38, kind: "pearl", delay: "0.05s" },
  { id: 8, x: "62%", y: "20%", tx: "18vw", ty: "-24vh", size: 36, kind: "pearl", delay: "0.11s" },
];

const NIGHT_STARS = [
  { id: "st1", left: "12%", top: "11%", size: 4.5, delay: "0.04s" },
  { id: "st2", left: "26%", top: "7%", size: 5.5, delay: "0.22s" },
  { id: "st3", left: "41%", top: "14%", size: 4.5, delay: "0.12s" },
  { id: "st4", left: "56%", top: "9%", size: 5.5, delay: "0.30s" },
  { id: "st5", left: "86%", top: "12%", size: 4.5, delay: "0.18s" },
  { id: "st6", left: "92%", top: "18%", size: 4, delay: "0.36s" },
  { id: "st7", left: "18%", top: "19%", size: 4, delay: "0.26s" },
  { id: "st8", left: "62%", top: "16%", size: 4.5, delay: "0.08s" },
];

const COASTAL_LANTERNS = [
  { id: "l1", left: "6.0%", top: "83.0%", size: 30, delay: "0.04s" },
  { id: "l2", left: "13.0%", top: "80.0%", size: 26, delay: "0.16s" },
  { id: "l3", left: "16.0%", top: "83.0%", size: 24, delay: "0.24s" },
  { id: "l4", left: "34.0%", top: "74.0%", size: 26, delay: "0.12s" },
  { id: "l5", left: "35.5%", top: "64.0%", size: 22, delay: "0.28s" },
  { id: "r5", left: "64.5%", top: "64.0%", size: 22, delay: "0.22s" },
  { id: "r4", left: "66.0%", top: "74.0%", size: 26, delay: "0.08s" },
  { id: "r3", left: "84.0%", top: "83.0%", size: 24, delay: "0.18s" },
  { id: "r2", left: "87.0%", top: "80.0%", size: 26, delay: "0.30s" },
  { id: "r1", left: "94.0%", top: "83.0%", size: 30, delay: "0.10s" },
];

const TIDE_DRIFT = [
  { id: 1, left: "18%", top: "68%", dx: "30px", dy: "-152px", delay: "0.06s", size: 9, rot: "44deg", tone: "delphinium" },
  { id: 2, left: "28%", top: "74%", dx: "-22px", dy: "-168px", delay: "0.16s", size: 7, rot: "-32deg", tone: "pearl" },
  { id: 3, left: "38%", top: "58%", dx: "24px", dy: "-132px", delay: "0.24s", size: 6, rot: "20deg", tone: "star" },
  { id: 4, left: "62%", top: "60%", dx: "-26px", dy: "-138px", delay: "0.12s", size: 6, rot: "-24deg", tone: "star" },
  { id: 5, left: "72%", top: "74%", dx: "22px", dy: "-164px", delay: "0.20s", size: 7, rot: "36deg", tone: "pearl" },
  { id: 6, left: "82%", top: "68%", dx: "-32px", dy: "-154px", delay: "0.28s", size: 9, rot: "-48deg", tone: "delphinium" },
  { id: 7, left: "46%", top: "48%", dx: "-18px", dy: "-120px", delay: "0.32s", size: 6, rot: "14deg", tone: "star" },
  { id: 8, left: "54%", top: "50%", dx: "20px", dy: "-124px", delay: "0.36s", size: 7, rot: "-18deg", tone: "pearl" },
  { id: 9, left: "24%", top: "38%", dx: "36px", dy: "110px", delay: "0.18s", size: 9, rot: "56deg", tone: "delphinium" },
  { id: 10, left: "76%", top: "38%", dx: "-38px", dy: "116px", delay: "0.26s", size: 9, rot: "-52deg", tone: "delphinium" },
];

/**
 * Signature Celestial Tide Full-Bleed Living World Dive-In:
 * "Astrolabe Horizon Alignment & Moonlit Ocean Voyage"
 *
 * Distinct from Keraton Heritage, Royal Amethyst, Heirloom Romance, & Verdant Minimalist:
 * 1. "align" (0–480ms):
 *    Breaks free from the cover's arched moonlit window (`originRect`) directly into a
 *    full-bleed 100vw x 100dvh midnight oceanfront pavilion centered with twin counter-rotating
 *    Brass Astrolabe & Meridian Rings locked around the Gold Sea-Fan Wax Seal.
 * 2. "tide" (480–1940ms):
 *    - Counter-rotating brass astrolabe rings spin into celestial alignment and sweep outward;
 *    - Deep flat 2D GPU coastal plunge (`scale(1) -> scale(1.78)`) sails forward across the
 *      candlelit limestone steps straight toward the moonlit ocean horizon (`50% 54%`);
 *    - 2.5x foreground parallax coastal stone archway silhouettes & luminous pearl/starlight
 *      orbs rush past the lens;
 *    - Crescent moon blooms, 8 midnight stars twinkle, shooting star streaks across the sky,
 *      moonbeams shimmer on the ocean waves, and 10 brass coastal lanterns flicker warmly.
 * 3. "voyage" -> "fadeout" (1940–2580ms):
 *    Midnight-Navy & Celestial-Gold Maritime Star-Chart Plaque rises cleanly before Slide 1.
 */
function CelestialLivingStage({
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
  originRect: CelestialOriginRect | null;
  judulSampul: string;
  coupleLabel: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("align");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect || contained) {
      return {
        "--ct-dx": "0px",
        "--ct-dy": "-6vh",
        "--ct-start-scale": "0.42",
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
      "--ct-dx": `${dx.toFixed(1)}px`,
      "--ct-dy": `${dy.toFixed(1)}px`,
      "--ct-start-scale": startScale.toFixed(3),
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

    const tTide = window.setTimeout(() => setPhase("tide"), 480);
    const tVoyage = window.setTimeout(() => setPhase("voyage"), 1900);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2000);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2120);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2580);

    return () => {
      window.clearTimeout(tTide);
      window.clearTimeout(tVoyage);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "ct-living-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* FULL-BLEED 100vw x 100dvh Moonlit Ocean Pavilion World */}
      <div className="ct-living-stage" style={stageCssVars}>
        {/* Flat GPU 2D Deep Horizon Plunge Layer — ZERO preserve-3d blur */}
        <div
          className={`ct-stage-motion${isCustomPhoto ? " is-custom-photo" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt=""
            decoding="sync"
            className="ct-living-photo"
            style={{
              objectPosition: isCustomPhoto ? "center 24%" : "center center",
            }}
          />

          {/* Soft midnight-navy atmospheric vignette */}
          <div className="ct-living-vignette" />

          {/* Living Moonlit Ocean & Sky Effects synced to /images/celestial-tide-editorial-cover.jpg */}
          {!isCustomPhoto ? (
            <>
              <div className="ct-moon-halo" />

              {NIGHT_STARS.map((st) => (
                <span
                  key={st.id}
                  className="ct-night-star"
                  style={{
                    left: st.left,
                    top: st.top,
                    width: `${st.size}px`,
                    height: `${st.size}px`,
                    animationDelay: st.delay,
                  }}
                />
              ))}

              <div className="ct-shooting-star" />
              <div className="ct-ocean-shimmer" />

              {COASTAL_LANTERNS.map((lt) => (
                <span
                  key={lt.id}
                  className="ct-coastal-lantern"
                  style={{
                    left: lt.left,
                    top: lt.top,
                    width: `${lt.size}px`,
                    height: `${lt.size}px`,
                    animationDelay: lt.delay,
                  }}
                />
              ))}
            </>
          ) : (
            <div className="ct-custom-moonlight-aura" />
          )}

          {/* Rising Delphinium Petals, Pearl Mist & Golden Starlight */}
          <div className="ct-drift-layer">
            {TIDE_DRIFT.map((p) => (
              <span
                key={p.id}
                className={`ct-tide-particle is-${p.tone}`}
                style={
                  {
                    left: p.left,
                    top: p.top,
                    width: `${p.size}px`,
                    height:
                      p.tone === "delphinium"
                        ? `${Math.round(p.size * 1.38)}px`
                        : `${p.size}px`,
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

        {/* 2.5x Speed Foreground Parallax Coastal Pillars & Pearl Starlight Fly-By */}
        <div className="ct-fg-flyby">
          <div className="ct-fg-arch is-left" />
          <div className="ct-fg-arch is-right" />
          {FOREGROUND_FLYBY.map((item) => (
            <span
              key={item.id}
              className={`ct-fg-orb is-${item.kind}`}
              style={
                {
                  left: item.x,
                  top: item.y,
                  width: `${item.size}px`,
                  height:
                    item.kind === "petal"
                      ? `${Math.round(item.size * 1.45)}px`
                      : `${item.size}px`,
                  "--fg-tx": item.tx,
                  "--fg-ty": item.ty,
                  transitionDelay: item.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Counter-Rotating Brass Astrolabe Dial & Celestial Compass Rings */}
        <div className="ct-astrolabe-dial">
          <svg
            viewBox="0 0 260 260"
            className="ct-astro-ring is-outer"
            aria-hidden="true"
          >
            <circle
              cx="130"
              cy="130"
              r="116"
              fill="none"
              stroke="rgba(243, 217, 151, 0.78)"
              strokeWidth="1.2"
              strokeDasharray="4 6"
            />
            <circle
              cx="130"
              cy="130"
              r="104"
              fill="none"
              stroke="rgba(216, 178, 98, 0.48)"
              strokeWidth="0.9"
            />
            <line x1="130" y1="6" x2="130" y2="26" stroke="#f3d997" strokeWidth="1.5" />
            <line x1="130" y1="234" x2="130" y2="254" stroke="#f3d997" strokeWidth="1.5" />
            <line x1="6" y1="130" x2="26" y2="130" stroke="#f3d997" strokeWidth="1.5" />
            <line x1="234" y1="130" x2="254" y2="130" stroke="#f3d997" strokeWidth="1.5" />
          </svg>

          <svg
            viewBox="0 0 260 260"
            className="ct-astro-ring is-inner"
            aria-hidden="true"
          >
            <circle
              cx="130"
              cy="130"
              r="82"
              fill="none"
              stroke="rgba(139, 166, 206, 0.72)"
              strokeWidth="1.1"
            />
            <ellipse
              cx="130"
              cy="130"
              rx="82"
              ry="34"
              fill="none"
              stroke="rgba(243, 217, 151, 0.52)"
              strokeWidth="0.95"
              transform="rotate(-24 130 130)"
            />
            <circle cx="130" cy="48" r="3" fill="#f3d997" />
            <circle cx="130" cy="212" r="3" fill="#f3d997" />
          </svg>

          <span className="ct-tide-ripple" />

          <div className="ct-seal-hub">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/celestial-tide-seal.png"
              alt=""
              decoding="sync"
              className="ct-seal-hub-img"
            />
          </div>
        </div>

        {/* Midnight Navy & Celestial Gold Maritime Star-Chart Plaque */}
        <div className="ct-voyage-plaque">
          <span className="ct-voyage-moon">☽ ✦ ☾</span>
          <span className="ct-voyage-kicker">{judulSampul}</span>
          <span className="ct-voyage-couple">{coupleLabel}</span>
          {tempatSingkat ? (
            <span className="ct-voyage-venue">{tempatSingkat}</span>
          ) : null}
        </div>
      </div>

      {/* Soft pearl-moonlight dissolution veil at climax */}
      <div className="ct-living-climax-veil" />
    </div>
  );
}

export function CelestialTideOverlay({
  active,
  contained = false,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul = "THE WEDDING OF",
  coupleLabel = "Ananda & Amira",
  tempatSingkat = "MOONLIT PAVILION",
  onDoorsPeak,
  onComplete,
}: CelestialTideOverlayProps) {
  if (!active) return null;
  return (
    <CelestialLivingStage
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
