"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type VersaillesOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type VersaillesPalaceOverlayProps = {
  active: boolean;
  contained?: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: VersaillesOriginRect | null;
  monogram?: string;
  judulSampul?: string;
  coupleLabel?: string;
  tempatSingkat?: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "gilded" | "illuminate" | "decree" | "fadeout";

/**
 * Cascading 3-tier crystal chandelier & twin altar candelabra coordinates mapped directly
 * onto `/images/versailles-gold-editorial-cover.jpg` so illumination rushes down the Hall of Mirrors!
 */
const CHANDELIER_CASCADE = [
  { id: "ch1", left: "50.0%", top: "20.5%", size: 156, delay: "0.02s", tier: "grand" },
  { id: "ch2", left: "50.0%", top: "36.2%", size: 110, delay: "0.22s", tier: "mid" },
  { id: "ch3", left: "50.0%", top: "44.0%", size: 78, delay: "0.40s", tier: "far" },
  { id: "altL", left: "47.0%", top: "54.5%", size: 50, delay: "0.52s", tier: "altar" },
  { id: "altR", left: "53.0%", top: "54.5%", size: 50, delay: "0.56s", tier: "altar" },
];

/**
 * Symmetric Baroque mirrored-gallery wall sconces & aisle candelabra glints.
 */
const GALLERY_SCONCES = [
  { id: "s1", left: "8.5%", top: "44.0%", delay: "0.14s", size: 34 },
  { id: "s2", left: "19.5%", top: "47.2%", delay: "0.28s", size: 28 },
  { id: "s3", left: "80.5%", top: "47.2%", delay: "0.28s", size: 28 },
  { id: "s4", left: "91.5%", top: "44.0%", delay: "0.14s", size: 34 },
  { id: "c1", left: "20.5%", top: "57.5%", delay: "0.34s", size: 32 },
  { id: "c2", left: "79.5%", top: "57.5%", delay: "0.34s", size: 32 },
];

/**
 * Floating 24K gold-leaf flakes & crystal diamond prism sparkles across the Hall of Mirrors.
 */
const PALACE_GOLD_FLAKES = [
  { id: 1, left: "22%", top: "24%", dx: "24px", dy: "148px", delay: "0.06s", size: 7, rot: "52deg", tone: "leaf" },
  { id: 2, left: "34%", top: "16%", dx: "-18px", dy: "164px", delay: "0.16s", size: 5, rot: "-40deg", tone: "prism" },
  { id: 3, left: "46%", top: "22%", dx: "16px", dy: "152px", delay: "0.24s", size: 6, rot: "38deg", tone: "leaf" },
  { id: 4, left: "54%", top: "18%", dx: "-20px", dy: "158px", delay: "0.10s", size: 5, rot: "-48deg", tone: "prism" },
  { id: 5, left: "66%", top: "24%", dx: "22px", dy: "144px", delay: "0.20s", size: 7, rot: "64deg", tone: "leaf" },
  { id: 6, left: "78%", top: "22%", dx: "-26px", dy: "150px", delay: "0.14s", size: 5, rot: "-32deg", tone: "prism" },
  { id: 7, left: "30%", top: "54%", dx: "18px", dy: "-92px", delay: "0.30s", size: 5, rot: "20deg", tone: "prism" },
  { id: 8, left: "70%", top: "54%", dx: "-18px", dy: "-96px", delay: "0.34s", size: 5, rot: "-22deg", tone: "prism" },
  { id: 9, left: "44%", top: "64%", dx: "-14px", dy: "-108px", delay: "0.38s", size: 6, rot: "44deg", tone: "leaf" },
  { id: 10, left: "56%", top: "64%", dx: "14px", dy: "-112px", delay: "0.42s", size: 6, rot: "-46deg", tone: "leaf" },
];

/**
 * 2.5× Foreground Parallax Crystal Prisms, 24K Gold Leaves & Chandelier Bokeh Orbs
 * rushing radially past the camera lens as the guest plunges down the Hall of Mirrors!
 */
const FOREGROUND_PRISMS = [
  { id: "fp1", left: "18%", top: "24%", tx: "-32vw", ty: "-20vh", size: 22, delay: "0.06s", kind: "prism", rot: "-64deg" },
  { id: "fp2", left: "82%", top: "22%", tx: "34vw", ty: "-18vh", size: 24, delay: "0.10s", kind: "prism", rot: "58deg" },
  { id: "fp3", left: "26%", top: "74%", tx: "-28vw", ty: "24vh", size: 18, delay: "0.14s", kind: "leaf", rot: "-82deg" },
  { id: "fp4", left: "74%", top: "72%", tx: "30vw", ty: "22vh", size: 20, delay: "0.18s", kind: "leaf", rot: "76deg" },
  { id: "fp5", left: "34%", top: "36%", tx: "-24vw", ty: "-14vh", size: 44, delay: "0.12s", kind: "bokeh", rot: "0deg" },
  { id: "fp6", left: "66%", top: "38%", tx: "24vw", ty: "-12vh", size: 40, delay: "0.16s", kind: "bokeh", rot: "0deg" },
  { id: "fp7", left: "14%", top: "54%", tx: "-36vw", ty: "8vh", size: 16, delay: "0.22s", kind: "prism", rot: "-44deg" },
  { id: "fp8", left: "86%", top: "56%", tx: "36vw", ty: "10vh", size: 17, delay: "0.24s", kind: "prism", rot: "48deg" },
];

/**
 * Signature Versailles Gold Full-Bleed Living World Dive-In — "Illumination de la Galerie des Glaces":
 *
 * 1. "gilded" (0–480ms):
 *    Expands full-bleed `100vw × 100dvh` straight out of the cover's Chamfered Octagonal Royal Mirror
 *    (`originRect` octagonal clip-path morph), unveiling the candlelit black-velvet Hall of Mirrors
 *    framed by a 24K Octagonal Baroque Bevel Iris & the couple's Royal Sunburst Monogram Seal.
 * 2. "illuminate" (480–1980ms):
 *    - Deep Full-Bleed Royal Procession Plunge (`scale(1) -> scale(1.78)`, flat 2D GPU, zero blur)
 *      advancing down the checkered black-and-white marble aisle straight into the golden altar;
 *    - 2.5× Foreground Parallax Baroque Mirrored Colonnade Pilasters & Crystal Chandelier Prisms
 *      rushing smoothly past the camera edges for genuine 3D spatial depth;
 *    - Sequential 3-Tier Crystal Chandelier & Twin Altar Candelabra Starburst Cascade + symmetric
 *      mirrored gallery wall sweeps + flickering wall sconces + marble floor radiance.
 * 3. "decree" -> "fadeout" (1980–2640ms):
 *    A Jet-Black Velvet & Chamfered 24K Gold Royal Chancellery Plaque rises cleanly while `onDoorsPeak`
 *    mounts Section 2 seamlessly underneath before dissolving in a warm 24K chandelier shimmer.
 */
function VersaillesLivingStage({
  contained,
  photoSrc,
  isCustomPhoto,
  originRect,
  monogram,
  judulSampul,
  coupleLabel,
  tempatSingkat,
  onDoorsPeak,
  onComplete,
}: {
  contained: boolean;
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: VersaillesOriginRect | null;
  monogram: string;
  judulSampul: string;
  coupleLabel: string;
  tempatSingkat: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("gilded");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  /**
   * Computes an exact chamfered octagonal viewport clip-path matching the cover's `.vg-mirror-bezel`
   * so the full-bleed 100vw × 100dvh Hall of Mirrors blossoms directly out of the mirror on screen!
   */
  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect || contained) {
      return {
        "--vg-start-clip":
          "polygon(28% 12%, 72% 12%, 78% 18%, 78% 58%, 72% 64%, 28% 64%, 22% 58%, 22% 18%)",
      } as React.CSSProperties;
    }

    const vw = Math.max(1, window.innerWidth || 1280);
    const vh = Math.max(1, window.innerHeight || 800);
    const l = Math.max(0, Math.min(92, (originRect.left / vw) * 100));
    const r = Math.max(l + 8, Math.min(100, ((originRect.left + originRect.width) / vw) * 100));
    const t = Math.max(0, Math.min(92, (originRect.top / vh) * 100));
    const b = Math.max(t + 8, Math.min(100, ((originRect.top + originRect.height) / vh) * 100));
    const cx = (r - l) * 0.11;
    const cy = (b - t) * 0.08;

    const poly = [
      `${(l + cx).toFixed(2)}% ${t.toFixed(2)}%`,
      `${(r - cx).toFixed(2)}% ${t.toFixed(2)}%`,
      `${r.toFixed(2)}% ${(t + cy).toFixed(2)}%`,
      `${r.toFixed(2)}% ${(b - cy).toFixed(2)}%`,
      `${(r - cx).toFixed(2)}% ${b.toFixed(2)}%`,
      `${(l + cx).toFixed(2)}% ${b.toFixed(2)}%`,
      `${l.toFixed(2)}% ${(b - cy).toFixed(2)}%`,
      `${l.toFixed(2)}% ${(t + cy).toFixed(2)}%`,
    ].join(", ");

    return {
      "--vg-start-clip": `polygon(${poly})`,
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

    const tIllum = window.setTimeout(() => setPhase("illuminate"), 480);
    const tDecree = window.setTimeout(() => setPhase("decree"), 1980);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2100);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2220);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2640);

    return () => {
      window.clearTimeout(tIllum);
      window.clearTimeout(tDecree);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={[
        "vg-living-overlay",
        contained ? "is-contained" : "",
        `phase-${phase}`,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      {/* Full-Bleed 100vw × 100dvh Hall of Mirrors Stage — expands from cover's Octagonal Mirror */}
      <div className="vg-living-stage" style={stageCssVars}>
        {/* Flat GPU 2D Deep Royal Procession Dive — razor-sharp HD, ZERO preserve-3d blur */}
        <div
          className={`vg-stage-motion${isCustomPhoto ? " is-custom-photo" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt=""
            decoding="sync"
            className="vg-living-photo"
            style={{
              objectPosition: isCustomPhoto ? "center 24%" : "center 44%",
            }}
          />

          {/* Royal Dusk-to-Splendor Illumination Layer (starts candlelit dark, ignites into 24K gold!) */}
          <div className="vg-dusk-veil" />

          {/* Living Hall of Mirrors Effects synced to /images/versailles-gold-editorial-cover.jpg */}
          {!isCustomPhoto ? (
            <>
              {/* Symmetric Arched Mirror Gallery Reflections sweeping left & right walls */}
              <div className="vg-mirror-wall-sweep is-left" />
              <div className="vg-mirror-wall-sweep is-right" />

              {/* Sequential 3-Tier Crystal Chandelier & Twin Altar Candelabra Cascade */}
              {CHANDELIER_CASCADE.map((ch) => (
                <div
                  key={ch.id}
                  className={`vg-chandelier-node is-${ch.tier}`}
                  style={{
                    left: ch.left,
                    top: ch.top,
                    width: `${ch.size}px`,
                    height: `${ch.size}px`,
                    animationDelay: ch.delay,
                  }}
                >
                  <span className="vg-starburst-h" />
                  <span className="vg-starburst-v" />
                </div>
              ))}

              {/* Symmetric 24K Gilded Wall Sconces & Aisle Candelabra Flicker */}
              {GALLERY_SCONCES.map((sc) => (
                <span
                  key={sc.id}
                  className="vg-gallery-sconce"
                  style={{
                    left: sc.left,
                    top: sc.top,
                    width: `${sc.size}px`,
                    height: `${sc.size}px`,
                    animationDelay: sc.delay,
                  }}
                />
              ))}

              {/* Polished Black-and-White Checkered Marble Floor Reflection Glow */}
              <div className="vg-marble-aisle-glow" />
            </>
          ) : (
            <div className="vg-custom-chandelier-aura" />
          )}

          {/* Floating 24K Gold-Leaf Flakes & Crystal Diamond Prism Sparks */}
          <div className="vg-flakes-layer">
            {PALACE_GOLD_FLAKES.map((fl) => (
              <span
                key={fl.id}
                className={`vg-gold-flake is-${fl.tone}`}
                style={
                  {
                    left: fl.left,
                    top: fl.top,
                    width: `${fl.size}px`,
                    height: `${fl.size}px`,
                    "--dx": fl.dx,
                    "--dy": fl.dy,
                    "--rot": fl.rot,
                    animationDelay: fl.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        {/* 2.5× Foreground Parallax Baroque Mirrored Colonnade & Crystal Prism Fly-By */}
        <div className="vg-fg-flyby">
          <div className="vg-fg-column is-left" />
          <div className="vg-fg-column is-right" />
          {FOREGROUND_PRISMS.map((fp) => (
            <span
              key={fp.id}
              className={`vg-fg-orb is-${fp.kind}`}
              style={
                {
                  left: fp.left,
                  top: fp.top,
                  width: `${fp.size}px`,
                  height: `${fp.size}px`,
                  "--vg-tx": fp.tx,
                  "--vg-ty": fp.ty,
                  "--vg-rot": fp.rot,
                  animationDelay: fp.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Expanding 24K Octagonal Beveled Mirror Iris (Signature Versailles!) */}
        <div className="vg-sunburst-iris">
          <svg
            viewBox="0 0 300 400"
            preserveAspectRatio="none"
            className="vg-bevel-svg"
            aria-hidden="true"
          >
            <polygon
              points="52,14 248,14 286,52 286,348 248,386 52,386 14,348 14,52"
              fill="none"
              stroke="rgba(245, 222, 155, 0.72)"
              strokeWidth="1.4"
            />
            <polygon
              points="150,48 252,200 150,352 48,200"
              fill="none"
              stroke="rgba(217, 178, 88, 0.42)"
              strokeWidth="0.9"
            />
          </svg>
        </div>

        {/* Centered 24K Royal Sunburst Monogram Seal — expands & dissolves into chandelier brilliance */}
        <div className="vg-sunburst-seal">
          <span className="vg-sunburst-ring is-outer" />
          <span className="vg-sunburst-ring is-inner" />
          <span className="vg-sunburst-rays" />
          <div className="vg-sunburst-medallion">
            <span className="vg-sunburst-crown">♛</span>
            <span className="vg-sunburst-mono">{monogram}</span>
          </div>
        </div>

        {/* Hairline Chamfered 24K Gold Inner Gallery Frame */}
        <div className="vg-living-gold-frame" />

        {/* Jet-Black Velvet & Chamfered 24K Gold Royal Chancellery Plaque */}
        <div className="vg-decree-plaque">
          <span className="vg-decree-crown">♛</span>
          <span className="vg-decree-kicker">{judulSampul}</span>
          <span className="vg-decree-couple">{coupleLabel}</span>
          {tempatSingkat ? (
            <span className="vg-decree-venue">{tempatSingkat}</span>
          ) : null}
        </div>
      </div>

      {/* Radiant 24K gold shimmer dissolution veil at climax */}
      <div className="vg-living-climax-veil" />
    </div>
  );
}

export function VersaillesPalaceOverlay({
  active,
  contained = false,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  monogram = "A & A",
  judulSampul = "THE WEDDING OF",
  coupleLabel = "Ananda & Amira",
  tempatSingkat = "PALACE OF VERSAILLES",
  onDoorsPeak,
  onComplete,
}: VersaillesPalaceOverlayProps) {
  if (!active) return null;
  return (
    <VersaillesLivingStage
      contained={contained}
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      monogram={monogram}
      judulSampul={judulSampul}
      coupleLabel={coupleLabel}
      tempatSingkat={tempatSingkat}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}
