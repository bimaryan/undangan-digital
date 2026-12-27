"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type CeladonOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type CeladonPavilionOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: CeladonOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  dateDisplay: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "unfold" | "bloom" | "enter" | "fadeout";

/**
 * Signature Celadon Pavilion Opening — 3D Tri-Fold Cotton Folio & Living Lotus Pond Pavilion.
 *
 * Recreates the iconic horizontal Tri-Fold Folio from the theme's editorial identity and brings
 * the pavilion & lotus pond scene genuinely alive with 100% pure GPU compositing (ZERO blur!):
 * 1. "unfold" (0–1060ms):
 *    - The Ivory Cotton Tri-Fold Folio lifts gracefully from the cover's exact viewport position.
 *    - Left Wing (real Blind-Emboss floral & vine relief) unfolds smoothly (`rotateY(104deg -> 0deg)`).
 *    - Right Wing (diagonal cotton pocket, Doa & RSVP insert card, and vertical frosted vellum
 *      belly band with "الْحَمْدُ لِلَّهِ" calligraphy & gold lotus linework) unfolds (`rotateY(-104deg -> 0deg)`).
 *    - Center Diorama comes alive: warm pavilion lanterns glow inside the wooden gazebo, pale-gold
 *      dawn illuminates the mosque silhouette & crescent moon, specular ripples glide softly across
 *      the lotus pond, and white/blush lotus petals drift upward!
 * 2. "bloom" (1060–1980ms):
 *    - All 3 folio wings rest gracefully open as the center diorama glides gently closer toward
 *      the arched wooden bridge & pavilion while the real invitation title & host illuminate cleanly.
 * 3. "enter" -> "fadeout" (1980–2560ms):
 *    - The folio glides forward as Section 2 mounts beneath and dissolves cleanly into the invitation.
 *
 * Mounts inner stage only when active & stores callbacks in useRef (React 19 clean).
 */
export function CeladonPavilionOverlay({
  active,
  photoSrc,
  isCustomPhoto = false,
  originRect = null,
  judulSampul,
  namaUtama,
  namaTuanRumah,
  dateDisplay,
  onDoorsPeak,
  onComplete,
}: CeladonPavilionOverlayProps) {
  if (!active) return null;

  return (
    <CeladonLivingFolioStage
      photoSrc={photoSrc}
      isCustomPhoto={isCustomPhoto}
      originRect={originRect}
      judulSampul={judulSampul}
      namaUtama={namaUtama}
      namaTuanRumah={namaTuanRumah}
      dateDisplay={dateDisplay}
      onDoorsPeak={onDoorsPeak}
      onComplete={onComplete}
    />
  );
}

function CeladonLivingFolioStage({
  photoSrc,
  isCustomPhoto,
  originRect,
  judulSampul,
  namaUtama,
  namaTuanRumah,
  dateDisplay,
  onDoorsPeak,
  onComplete,
}: {
  photoSrc: string;
  isCustomPhoto: boolean;
  originRect: CeladonOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  dateDisplay: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("unfold");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Smooth GPU FLIP origin offset from the cover arch viewport to screen center
  const stageCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect) {
      return {
        "--cdp-dx": "0px",
        "--cdp-dy": "-4vh",
        "--cdp-start-scale": "0.62",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const startScale = Math.max(0.45, Math.min(0.78, originRect.width / Math.min(760, vw * 0.94)));

    return {
      "--cdp-dx": `${dx.toFixed(1)}px`,
      "--cdp-dy": `${dy.toFixed(1)}px`,
      "--cdp-start-scale": startScale.toFixed(3),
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

    // Trigger "bloom" phase after wings unfold smoothly
    const tBloom = window.setTimeout(() => setPhase("bloom"), 1020);
    // Glide gracefully into the live invitation sheet
    const tEnter = window.setTimeout(() => setPhase("enter"), 1940);
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2020);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2120);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2580);

    return () => {
      window.clearTimeout(tBloom);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`cdp-trifold-overlay is-${phase}`}
      style={stageCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Calm Mist-Grey Porcelain & Celadon Jade Ambient Surround */}
      <div className="cdp-trifold-surround" />

      {/* 3D Perspective Stage Holding the Authentic Tri-Fold Cotton Folio */}
      <div className="cdp-trifold-perspective">
        <div className="cdp-trifold-folio">
          {/* ==========================================================
              LEFT WING PANEL: BLIND-EMBOSS FLORAL & LOTUS VINE RELIEF
              Swings smoothly outward from folded closed -> open flat!
             ========================================================== */}
          <div className="cdp-wing cdp-wing-left">
            <div className="cdp-wing-face cdp-wing-left-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/celadon-pavilion-emboss-panel.jpg"
                alt=""
                decoding="sync"
                className="cdp-emboss-img"
              />
              <div className="cdp-crease-shadow-left" />
            </div>
            <div className="cdp-wing-face cdp-wing-back">
              <div className="cdp-wing-back-frame">
                <span className="cdp-wing-back-monogram">✦</span>
              </div>
            </div>
          </div>

          {/* ==========================================================
              CENTER PANEL: LIVING PAVILION, ARCHED BRIDGE & LOTUS POND
              + REAL INVITATION CALLIGRAPHY ILLUMINATING BELOW
             ========================================================== */}
          <div className="cdp-center-panel">
            <div className="cdp-living-diorama">
              {/* Sharp Architectural Pavilion & Lotus Pond Scene */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoSrc}
                alt=""
                decoding="sync"
                className={`cdp-living-photo${isCustomPhoto ? " is-custom" : ""}`}
                style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 50%" }}
              />

              {/* Living Light Layer 1: Golden Dawn Sunbeams Behind Mosque Dome & Crescent */}
              {!isCustomPhoto ? <div className="cdp-living-dawn-glow" /> : null}

              {/* Living Light Layer 2: 3 Warm Breathing Brass Lanterns Inside the Wooden Pavilion */}
              {!isCustomPhoto ? (
                <>
                  <div className="cdp-pavilion-lantern is-left" />
                  <div className="cdp-pavilion-lantern is-center" />
                  <div className="cdp-pavilion-lantern is-right" />
                </>
              ) : null}

              {/* Living Water Layer 3: Gently Shimmering Lotus Pond Ripples */}
              {!isCustomPhoto ? (
                <div className="cdp-pond-shimmer">
                  <span className="cdp-ripple r1" />
                  <span className="cdp-ripple r2" />
                  <span className="cdp-ripple r3" />
                </div>
              ) : null}

              {/* Living Botanical Layer 4: Drifting Lotus White & Peach-Blush Petals */}
              <div className="cdp-living-petals">
                <span className="cdp-lp lp1" />
                <span className="cdp-lp lp2" />
                <span className="cdp-lp lp3" />
                <span className="cdp-lp lp4" />
              </div>

              {/* Subtle Paper-Cut Arch Inner Shadow */}
              <div className="cdp-diorama-vignette" />
            </div>

            {/* Center Ivory Cotton Invitation Plaque Illuminating Below the Living Diorama */}
            <div className="cdp-center-plaque">
              <span className="cdp-center-kicker">{judulSampul}</span>
              <strong className="cdp-center-title">{namaUtama}</strong>
              <span className="cdp-center-host">{namaTuanRumah}</span>
              <span className="cdp-center-date">{dateDisplay}</span>
            </div>
          </div>

          {/* ==========================================================
              RIGHT WING PANEL: DIAGONAL POCKET + DOA & RSVP INSERT CARD
              + VERTICAL FROSTED VELLUM "ALHAMDULILLAH" LOTUS BELLY BAND
             ========================================================== */}
          <div className="cdp-wing cdp-wing-right">
            <div className="cdp-wing-face cdp-wing-right-inner">
              {/* Cream Insert Card Tucked Inside Pocket */}
              <div className="cdp-insert-card">
                <span className="cdp-insert-side-lbl">Doa &amp; RSVP</span>
              </div>

              {/* Signature Vertical Frosted Vellum Belly Band with Alhamdulillah & Gold Lotus */}
              <div className="cdp-vertical-vellum">
                <svg viewBox="0 0 60 44" className="cdp-vv-lotus" fill="none" aria-hidden="true">
                  <path d="M30 6 C36 14 36 26 30 34 C24 26 24 14 30 6 Z" stroke="#C5A25A" strokeWidth="1.4" fill="#FBF7EE" />
                  <path d="M30 34 C36 22 46 16 54 20 C48 30 39 35 30 34 Z" stroke="#C5A25A" strokeWidth="1.2" fill="#F4DDD0" />
                  <path d="M30 34 C24 22 14 16 6 20 C12 30 21 35 30 34 Z" stroke="#C5A25A" strokeWidth="1.2" fill="#F4DDD0" />
                </svg>
                <span className="cdp-vv-arabic">الْحَمْدُ لِلَّهِ</span>
                <span className="cdp-vv-sub">Silaturahmi &amp; Doa</span>
                <svg viewBox="0 0 60 44" className="cdp-vv-lotus is-bottom" fill="none" aria-hidden="true">
                  <path d="M30 6 C36 14 36 26 30 34 C24 26 24 14 30 6 Z" stroke="#C5A25A" strokeWidth="1.4" fill="#FBF7EE" />
                  <path d="M30 34 C36 22 46 16 54 20 C48 30 39 35 30 34 Z" stroke="#C5A25A" strokeWidth="1.2" fill="#F4DDD0" />
                  <path d="M30 34 C24 22 14 16 6 20 C12 30 21 35 30 34 Z" stroke="#C5A25A" strokeWidth="1.2" fill="#F4DDD0" />
                </svg>
              </div>

              {/* Diagonal Cotton Pocket Flap */}
              <div className="cdp-diagonal-pocket" />
              <div className="cdp-crease-shadow-right" />
            </div>
            <div className="cdp-wing-face cdp-wing-back">
              <div className="cdp-wing-back-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/celadon-pavilion-wax-seal.png"
                  alt=""
                  decoding="sync"
                  className="cdp-wing-back-seal"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
