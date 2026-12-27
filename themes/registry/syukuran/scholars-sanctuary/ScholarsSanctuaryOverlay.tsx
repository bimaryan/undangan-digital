"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

export type ScholarOriginRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type ScholarsSanctuaryOverlayProps = {
  active: boolean;
  photoSrc: string;
  isCustomPhoto?: boolean;
  originRect?: ScholarOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  dateDisplay: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type Phase = "rise" | "turn" | "enter" | "fadeout";

/**
 * Signature Scholar's Sanctuary Opening — Living Manuscript Book Rise & Single-Page Turn.
 *
 * Choreographed to feel like the open manuscript book resting flat ("tertidur") on the
 * stone library ledge in the cover photograph literally comes alive:
 * 1. "rise" (0–1060ms):
 *    The sunlit Islamic library courtyard expands crisply from `originRect` while the
 *    3D leather-bound open manuscript book lifts up off the ledge from its lying-down
 *    angle (`rotateX(62deg) rotateZ(-10deg)`) and straightens upright facing the reader!
 * 2. "turn" (1060–2020ms):
 *    One single antique pearl-ivory parchment leaf turns smoothly right-to-left along
 *    the central book spine (`rotateY(0deg -> -174deg)`) with realistic fold shadow &
 *    parchment backside — unveiling the NEXT PAGE of the book printed with the actual
 *    invitation header (`الْحَمْدُ لِلَّهِ` + `namaUtama` + `namaTuanRumah`)!
 * 3. "enter" -> "fadeout" (2020–2540ms):
 *    The reader steps seamlessly into that freshly turned page while Section 2 mounts
 *    underneath and the book dissolves cleanly into the live invitation sheet.
 *
 * 100% pure GPU compositor (`transform`, `clip-path`, `opacity`) — ZERO blur!
 * Mounts inner stage only while active & stores callbacks in useRef (React 19 clean).
 */
export function ScholarsSanctuaryOverlay({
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
}: ScholarsSanctuaryOverlayProps) {
  if (!active) return null;

  return (
    <ScholarLivingBookStage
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

function ScholarLivingBookStage({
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
  originRect: ScholarOriginRect | null;
  judulSampul: string;
  namaUtama: string;
  namaTuanRumah: string;
  dateDisplay: string;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("rise");
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  // Exact GPU FLIP vars matching cover arch viewport -> pre-sized full-HD cinema canvas
  const portalCssVars = useMemo(() => {
    if (typeof window === "undefined" || !originRect) {
      return {
        "--sch-dx": "0px",
        "--sch-dy": "-6vh",
        "--sch-start-scale": "0.42",
        "--sch-ct": "0px",
        "--sch-cr": "0px",
        "--sch-cb": "0px",
        "--sch-cl": "0px",
        "--sch-start-radius": "40px",
      } as React.CSSProperties;
    }

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const frameW = Math.min(1080, vw);
    const frameH = vh;

    const dx = originRect.left + originRect.width / 2 - vw / 2;
    const dy = originRect.top + originRect.height / 2 - vh / 2;
    const scaleX = originRect.width / frameW;
    const scaleY = originRect.height / frameH;
    const startScale = Math.max(0.18, Math.max(scaleX, scaleY));
    const scaledW = frameW * startScale;
    const scaledH = frameH * startScale;
    const trimX = Math.max(0, (scaledW - originRect.width) / (2 * startScale));
    const trimY = Math.max(0, (scaledH - originRect.height) / (2 * startScale));
    const startRadius = Math.round(28 / startScale);

    return {
      "--sch-dx": `${dx.toFixed(1)}px`,
      "--sch-dy": `${dy.toFixed(1)}px`,
      "--sch-start-scale": startScale.toFixed(4),
      "--sch-ct": `${trimY.toFixed(1)}px`,
      "--sch-cr": `${trimX.toFixed(1)}px`,
      "--sch-cb": `${trimY.toFixed(1)}px`,
      "--sch-cl": `${trimX.toFixed(1)}px`,
      "--sch-start-radius": `${startRadius}px`,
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

    // Book finishes rising upright at ~1020ms -> turn 1 parchment page right-to-left
    const tTurn = window.setTimeout(() => setPhase("turn"), 1020);
    // Page settles on left revealing the actual invitation page -> glide gently into it
    const tEnter = window.setTimeout(() => setPhase("enter"), 1940);
    // Mount Section 2 right behind the turned page
    const tPeak = window.setTimeout(() => peakRef.current?.(), 2020);
    const tFade = window.setTimeout(() => setPhase("fadeout"), 2120);
    const tDone = window.setTimeout(() => completeRef.current?.(), 2580);

    return () => {
      window.clearTimeout(tTurn);
      window.clearTimeout(tEnter);
      window.clearTimeout(tPeak);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
    };
  }, []);

  return (
    <div
      className={`sch-book-overlay is-${phase}`}
      style={portalCssVars}
      aria-hidden="true"
      role="presentation"
    >
      {/* Slate Charcoal & Midnight Teal Surround Behind Centered HD Library World */}
      <div className="sch-book-surround" />

      {/* Background Living Cover World: Sunlit Islamic Library Courtyard & Dawn Dome */}
      <div className="sch-world-frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          decoding="sync"
          className={`sch-world-photo${isCustomPhoto ? " is-custom" : ""}`}
          style={{ objectPosition: isCustomPhoto ? "center 24%" : "center 56%" }}
        />
        <div className="sch-world-vignette" />
      </div>

      {/* 3D Perspective Stage: The Open Manuscript Book Rising Upright & Turning One Page */}
      <div className="sch-book-perspective">
        <div className="sch-book-3d">
          {/* Outer Antique Leather & Burnished-Gold Hardcover Board */}
          <div className="sch-book-cover-board" />

          {/* Stacked Gilded Page Thickness on Left & Right Outer Edges */}
          <div className="sch-book-stack-left" />
          <div className="sch-book-stack-right" />

          {/* FIXED LEFT PAGE (Antique Scholarly Manuscript Opening Spread) */}
          <div className="sch-page sch-page-left">
            <div className="sch-page-frame">
              <span className="sch-ms-arabic">الْحَمْدُ لِلَّهِ</span>
              <span className="sch-ms-rule" />
              <svg viewBox="0 0 80 80" className="sch-ms-astrolabe" fill="none" aria-hidden="true">
                <circle cx="40" cy="40" r="30" stroke="#C99A3B" strokeWidth="1.3" />
                <circle cx="40" cy="40" r="22" stroke="#163844" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" />
                <path d="M40 10 V70 M10 40 H70" stroke="#C99A3B" strokeWidth="0.9" strokeOpacity="0.7" />
                <rect x="29" y="29" width="22" height="22" stroke="#C99A3B" strokeWidth="1.1" />
                <rect x="29" y="29" width="22" height="22" transform="rotate(45 40 40)" stroke="#C99A3B" strokeWidth="1.1" />
                <circle cx="40" cy="40" r="4" fill="#163844" />
              </svg>
              <div className="sch-ms-lines">
                <span style={{ width: "78%" }} />
                <span style={{ width: "92%" }} />
                <span style={{ width: "68%" }} />
                <span style={{ width: "84%" }} />
              </div>
              <span className="sch-ms-folio-no">i</span>
            </div>
            <div className="sch-spine-shadow-left" />
          </div>

          {/* FIXED RIGHT BASE PAGE (THE REVEALED NEXT PAGE = ACTUAL INVITATION OPENING!) */}
          <div className="sch-page sch-page-right sch-next-page">
            <div className="sch-page-frame is-invitation">
              <span className="sch-next-arabic">الْحَمْدُ لِلَّهِ</span>
              <span className="sch-next-kicker">{judulSampul}</span>
              <span className="sch-ms-rule" />
              <strong className="sch-next-title">{namaUtama}</strong>
              <span className="sch-next-host">{namaTuanRumah}</span>
              <span className="sch-next-date">{dateDisplay}</span>
              <span className="sch-ms-folio-no">ii</span>
            </div>
            <div className="sch-spine-shadow-right" />
            <div className="sch-next-page-shade" />
          </div>

          {/* SINGLE TURNING PARCHMENT LEAF (Turns Smoothly Right -> Left Along Center Spine!) */}
          <div className="sch-turning-leaf">
            {/* Front Face (Visible as the Book Rises Upright Before Turning) */}
            <div className="sch-leaf-face sch-leaf-front">
              <div className="sch-page-frame">
                <span className="sch-front-kicker">WALIMATUL SYUKUR</span>
                <span className="sch-ms-rule" />
                <div className="sch-front-medallion">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/scholars-sanctuary-wax-seal.png"
                    alt=""
                    decoding="sync"
                    className="sch-front-seal"
                  />
                </div>
                <span className="sch-front-caption">Membuka Lembaran Syukur</span>
                <div className="sch-ms-lines">
                  <span style={{ width: "82%" }} />
                  <span style={{ width: "66%" }} />
                </div>
                <span className="sch-ms-folio-no">01</span>
              </div>
              <div className="sch-leaf-fold-shadow" />
            </div>

            {/* Back Face (Visible as the Leaf Sweeps Past 90deg Onto the Left Spread) */}
            <div className="sch-leaf-face sch-leaf-back">
              <div className="sch-page-frame is-back">
                <span className="sch-back-arabic">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</span>
                <span className="sch-ms-rule" />
                <p className="sch-back-verse">
                  &ldquo;Sesungguhnya jika kamu bersyukur, pasti Kami akan menambah nikmat
                  kepadamu.&rdquo;
                </p>
                <span className="sch-back-ref">QS. Ibrahim : 7</span>
              </div>
              <div className="sch-leaf-back-shadow" />
            </div>
          </div>

          {/* Center Stitched Book Spine Gutter */}
          <div className="sch-book-spine-gutter" />
        </div>
      </div>
    </div>
  );
}
