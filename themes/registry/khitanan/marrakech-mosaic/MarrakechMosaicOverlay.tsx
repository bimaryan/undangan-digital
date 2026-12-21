"use client";

import React, { useEffect, useRef } from "react";

type MarrakechMosaicOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type SunMote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  alpha: number;
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

/** Heavy palace wooden door inertia: slow deliberate breakaway, smooth majestic swing, gentle settle */
function easeHeavyDoorSwing(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function seeded(n: number): number {
  const s = Math.sin(n * 193.7 + 419.1) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Photorealistic 60–120fps True-3D Hinged Moroccan Riad Palace Gate Opening Engine.
 *
 * Uses hardware-accelerated CSS 3D perspective (`perspective: 1400px; rotateY`) driven by a
 * single synchronized `requestAnimationFrame` clock paired with a HiDPI volumetric light-shaft
 * canvas so the heavy carved turquoise cedarwood & Zellige double doors physically swing
 * inward on their left & right brass hinges with visible 3D door thickness, shifting specular
 * shadows, warm Moroccan courtyard god-rays, and a gentle walk-through camera dolly.
 */
export function MarrakechMosaicOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: MarrakechMosaicOverlayProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const portalRef = useRef<HTMLDivElement | null>(null);
  const leftLeafRef = useRef<HTMLDivElement | null>(null);
  const rightLeafRef = useRef<HTMLDivElement | null>(null);
  const leftShadeRef = useRef<HTMLDivElement | null>(null);
  const rightShadeRef = useRef<HTMLDivElement | null>(null);
  const seamGlowRef = useRef<HTMLDivElement | null>(null);
  const lightCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  useEffect(() => {
    if (!active) return;

    const stageEl = stageRef.current;
    const portalEl = portalRef.current;
    const leftLeaf = leftLeafRef.current;
    const rightLeaf = rightLeafRef.current;
    const leftShade = leftShadeRef.current;
    const rightShade = rightShadeRef.current;
    const seamGlow = seamGlowRef.current;
    const canvas = lightCanvasRef.current;
    if (!stageEl || !portalEl || !leftLeaf || !rightLeaf || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
    };
    resize();
    window.addEventListener("resize", resize);

    const ox = origin?.x ?? vw * 0.5;
    const oy = origin?.y ?? vh * 0.5;

    // Gentle sunlit golden dust motes floating in the Riad courtyard light beams
    const motes: SunMote[] = Array.from({ length: 42 }, (_, i) => ({
      x: vw * 0.5 + (seeded(i * 11.3) - 0.5) * vw * 0.36,
      y: vh * (0.14 + seeded(i * 17.7) * 0.74),
      vx: (seeded(i * 7.9) - 0.5) * 44,
      vy: -14 - seeded(i * 13.1) * 32,
      r: 1.2 + seeded(i * 23.9) * 2.4,
      phase: seeded(i * 29.3) * Math.PI * 2,
      alpha: 0.45 + seeded(i * 31.7) * 0.5,
    }));

    const totalMs = prefersReduced ? 420 : 1580;
    const startTs = performance.now();
    let peakFired = false;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTs;
      const p = clamp01(elapsed / totalMs);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // Phase 1 (0.00 - 0.24): Massive Riad double doors materialize cleanly with golden lock flash
      if (p < 0.24) {
        const t = easeOutCubic(p / 0.24);
        stageEl.style.opacity = `${t}`;
        portalEl.style.transform = `translate3d(0, 0, 0) scale(${1.04 - 0.04 * t})`;
        leftLeaf.style.transform = "rotateY(0deg)";
        rightLeaf.style.transform = "rotateY(0deg)";
        if (leftShade) leftShade.style.opacity = `${0.12 * (1 - t)}`;
        if (rightShade) rightShade.style.opacity = `${0.12 * (1 - t)}`;
        if (seamGlow) seamGlow.style.opacity = `${Math.pow(t, 2.2) * 0.75}`;

        // Warm bloom from the tapped wax seal
        const rBloom = 36 + t * Math.max(vw, vh) * 0.42;
        const gBloom = ctx.createRadialGradient(ox, oy, 2, ox, oy, rBloom);
        gBloom.addColorStop(0, `rgba(255, 242, 194, ${0.65 * (1 - t * 0.4)})`);
        gBloom.addColorStop(0.5, `rgba(226, 138, 66, ${0.22 * (1 - t * 0.5)})`);
        gBloom.addColorStop(1, "rgba(226, 138, 66, 0)");
        ctx.fillStyle = gBloom;
        ctx.fillRect(0, 0, vw, vh);
      }
      // Phase 2 (0.24 - 0.34): Brief physical unlatch beat + sunlit crack flare; mount Section 2 behind doors!
      else if (p < 0.34) {
        if (!peakFired) {
          peakFired = true;
          peakRef.current?.();
        }
        const u = clamp01((p - 0.24) / 0.10);
        // Subtle 2.5deg initial crack as latch releases
        const crackDeg = u * 3.2;
        stageEl.style.opacity = "1";
        portalEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        leftLeaf.style.transform = `rotateY(${crackDeg}deg)`;
        rightLeaf.style.transform = `rotateY(${-crackDeg}deg)`;
        if (leftShade) leftShade.style.opacity = "0.06";
        if (rightShade) rightShade.style.opacity = "0.06";
        if (seamGlow) seamGlow.style.opacity = `${0.75 + u * 0.25}`;
      }
      // Phase 3 (0.34 - 1.00): True 3D Hinged Swing-Inward + Volumetric Courtyard Sunbeams + Walk-Through Dolly
      else {
        if (!peakFired) {
          peakFired = true;
          peakRef.current?.();
        }
        const openP = clamp01((p - 0.34) / 0.66);
        const swing = easeHeavyDoorSwing(openP);

        // Swing heavy doors inward (+102deg left, -102deg right) into the sunlit Riad courtyard!
        const deg = 3.2 + swing * 99.0;
        leftLeaf.style.transform = `rotateY(${deg}deg)`;
        rightLeaf.style.transform = `rotateY(${-deg}deg)`;

        // Dynamic physical shadow across the turning door faces as they rotate away from the courtyard light
        const faceDarken = clamp01(Math.sin(swing * Math.PI * 0.82) * 0.52);
        if (leftShade) leftShade.style.opacity = `${faceDarken}`;
        if (rightShade) rightShade.style.opacity = `${faceDarken}`;

        // Seam glow dissolves cleanly once gap widens
        if (seamGlow) seamGlow.style.opacity = `${clamp01(1 - openP * 3.4)}`;

        // Gentle cinematic walk-through dolly forward through the Moorish archway
        const dollyScale = 1.0 + Math.pow(openP, 1.35) * 0.16;
        portalEl.style.transform = `translate3d(0, 0, 0) scale(${dollyScale})`;

        // Seamless fade out near end once doors have swung fully past edges
        const fadeOut = clamp01(1 - Math.max(0, (openP - 0.72) / 0.28));
        stageEl.style.opacity = `${fadeOut}`;

        // Volumetric Moroccan morning sunbeams pouring diagonally through the widening doorway
        const beamAlpha = Math.sin(clamp01(openP * 1.05) * Math.PI) * 0.44;
        if (beamAlpha > 0.01) {
          const gapHalf = Math.max(12, swing * vw * 0.48);
          ctx.save();
          ctx.globalCompositeOperation = "screen";

          // Warm central golden daylight flood
          const sunGrad = ctx.createRadialGradient(
            vw * 0.5,
            vh * 0.36,
            8,
            vw * 0.5,
            vh * 0.48,
            Math.max(gapHalf * 1.55, vw * 0.35)
          );
          sunGrad.addColorStop(0, `rgba(255, 248, 220, ${beamAlpha * 1.15})`);
          sunGrad.addColorStop(0.45, `rgba(246, 206, 122, ${beamAlpha * 0.62})`);
          sunGrad.addColorStop(1, "rgba(246, 206, 122, 0)");
          ctx.fillStyle = sunGrad;
          ctx.fillRect(0, 0, vw, vh);

          // 3 soft diagonal volumetric god-rays angling from upper courtyard sun
          for (let r = -1; r <= 1; r++) {
            const rx = vw * 0.5 + r * gapHalf * 0.42;
            const rayW = Math.max(26, gapHalf * 0.34);
            const rayGrad = ctx.createLinearGradient(rx - rayW, 0, rx + rayW * 1.4, vh);
            rayGrad.addColorStop(0, `rgba(255, 246, 214, ${beamAlpha * 0.52})`);
            rayGrad.addColorStop(0.6, `rgba(244, 198, 114, ${beamAlpha * 0.18})`);
            rayGrad.addColorStop(1, "rgba(244, 198, 114, 0)");
            ctx.fillStyle = rayGrad;
            ctx.beginPath();
            ctx.moveTo(rx - rayW * 0.4, 0);
            ctx.lineTo(rx + rayW * 0.45, 0);
            ctx.lineTo(rx + rayW * 1.65, vh);
            ctx.lineTo(rx - rayW * 0.15, vh);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        // Floating golden sunlit dust motes drifting inside the opening sunbeams
        const moteAlpha = Math.sin(clamp01(openP * 1.06) * Math.PI);
        if (moteAlpha > 0.02) {
          for (const m of motes) {
            const mx = m.x + m.vx * openP;
            const my = m.y + m.vy * openP;
            const twinkle = 0.6 + 0.4 * Math.sin(m.phase + openP * 8.0);
            ctx.save();
            ctx.globalAlpha = moteAlpha * m.alpha * twinkle;
            const mg = ctx.createRadialGradient(mx, my, 0, mx, my, m.r * 2.4);
            mg.addColorStop(0, "rgba(255, 250, 226, 1)");
            mg.addColorStop(0.5, "rgba(244, 204, 118, 0.55)");
            mg.addColorStop(1, "rgba(244, 204, 118, 0)");
            ctx.fillStyle = mg;
            ctx.beginPath();
            ctx.arc(mx, my, m.r * 2.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        completeRef.current?.();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [active, origin]);

  if (!active) return null;

  return (
    <div ref={stageRef} className="mrm-gate-stage" aria-hidden="true">
      {/* 3D Perspective Palace Portal & Hinged Double Doors */}
      <div ref={portalRef} className="mrm-gate-portal">
        {/* Left Carved Cedarwood & Zellige Door Leaf (Hinged on Outer Left Jamb) */}
        <div ref={leftLeafRef} className="mrm-gate-leaf is-left">
          <div className="mrm-gate-face is-left" />
          <div ref={leftShadeRef} className="mrm-gate-shade" />
          {/* Visible 3D solid carved cedar & brass door edge thickness as door swings! */}
          <div className="mrm-gate-thickness is-left" />
        </div>

        {/* Right Carved Cedarwood & Zellige Door Leaf (Hinged on Outer Right Jamb) */}
        <div ref={rightLeafRef} className="mrm-gate-leaf is-right">
          <div className="mrm-gate-face is-right" />
          <div ref={rightShadeRef} className="mrm-gate-shade" />
          {/* Visible 3D solid carved cedar & brass door edge thickness as door swings! */}
          <div className="mrm-gate-thickness is-right" />
        </div>

        {/* Golden Sunlit Crack Flare Along Vertical Center Meeting Seam */}
        <div ref={seamGlowRef} className="mrm-gate-seam-glow" />

        {/* Subtle Carved Sandy-Ivory Stone Outer Doorframe Shadow Jambs */}
        <div className="mrm-gate-jamb is-left" />
        <div className="mrm-gate-jamb is-right" />
      </div>

      {/* Synchronized HiDPI Volumetric Courtyard Sunbeams & Sunlit Dust Motes */}
      <canvas ref={lightCanvasRef} className="mrm-gate-light-canvas" />
    </div>
  );
}
