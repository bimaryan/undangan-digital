"use client";

import React, { useEffect, useRef } from "react";

type ColonialShutterOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type CourtyardParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vrot: number;
  phase: number;
  kind: "petal" | "brass";
  color: string;
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

function seeded(n: number): number {
  const s = Math.sin(n * 163.7 + 291.3) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60–120fps Hardware-Accelerated Colonial Teak Louvered Shutter Doors (Pintu Krepyak).
 *
 * Crisp Retina architectural rendering:
 * - Phase 1 (0.00 - 0.30): Warm antique-brass sunlit glow expands from the tapped
 *   key wax seal as twin warm teak colonial louvered shutter doors (complete with
 *   slatted krepyak wood louvers, arched upper fanlight, antique brass center trim
 *   & split heritage key emblem) glide seamlessly into place.
 * - Peak (0.31): Section 2 mounts behind the closed wooden courtyard shutters.
 * - Phase 2 (0.32 - 1.00): Both teak louvered shutters slide smoothly apart left & right,
 *   streaming warm tropical courtyard morning sunlight & drifting dried bougainvillea
 *   petals + brass motes onto the parchment invitation sheet.
 */
export function ColonialShutterOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: ColonialShutterOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  });

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const ox = origin ? origin.x : width * 0.5;
    const oy = origin ? origin.y : height * 0.56;
    const maxDim = Math.hypot(width, height);

    const particles: CourtyardParticle[] = Array.from({ length: 40 }, (_, i) => {
      const ang = seeded(i + 17) * Math.PI * 2;
      const spd = 24 + seeded(i + 31) * 96;
      const isPetal = i % 3 !== 0;
      const petalColors = ["#B34A5E", "#C65D71", "#9B3A4D", "#C87158"];
      const brassColors = ["#F7E8C2", "#E2C282", "#FFFFFF"];
      return {
        x: width * 0.5 + (seeded(i + 47) - 0.5) * width * 0.38,
        y: height * (0.16 + seeded(i + 67) * 0.66),
        vx: Math.cos(ang) * spd * 0.78,
        vy: isPetal ? 14 + seeded(i + 83) * 46 : -22 - seeded(i + 89) * 58,
        r: isPetal ? 4.2 + seeded(i + 101) * 4.5 : 1.8 + seeded(i + 107) * 3.0,
        rot: seeded(i + 113) * Math.PI * 2,
        vrot: (seeded(i + 127) - 0.5) * 4.4,
        phase: seeded(i + 139) * Math.PI * 2,
        kind: isPetal ? "petal" : "brass",
        color: isPetal
          ? petalColors[i % petalColors.length]
          : brassColors[i % brassColors.length],
      };
    });

    const DURATION = 1480;
    let startTime: number | null = null;
    let peakFired = false;
    let rafId = 0;

    const drawShutterDoor = (
      side: "left" | "right",
      panelX: number,
      panelW: number,
      alpha: number,
      progress: number
    ) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.rect(panelX, 0, panelW + 1, height);
      ctx.clip();

      // 1. Warm Colonial Teak / Honey-Oak Wood Door Frame Surface
      const woodGrad = ctx.createLinearGradient(panelX, 0, panelX + panelW, height);
      if (side === "left") {
        woodGrad.addColorStop(0, "#DEC6A4");
        woodGrad.addColorStop(0.5, "#C7A880");
        woodGrad.addColorStop(1, "#A8875E");
      } else {
        woodGrad.addColorStop(0, "#E3CCA9");
        woodGrad.addColorStop(0.52, "#C9AB83");
        woodGrad.addColorStop(1, "#A28159");
      }
      ctx.fillStyle = woodGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 2. Inset Recessed Colonial Panel Rails (Upper Louvered Krepyak + Lower Solid Raised Panel)
      const marginX = Math.max(18, panelW * 0.085);
      const innerX = panelX + marginX;
      const innerW = Math.max(40, panelW - marginX * 2);
      const topRailY = height * 0.1;
      const louverBottomY = height * 0.67;
      const lowerPanelTopY = height * 0.72;
      const lowerPanelH = Math.max(40, height * 0.2);

      // Upper louvered krepyak recess
      ctx.fillStyle = "rgba(86, 62, 38, 0.22)";
      ctx.fillRect(innerX, topRailY, innerW, louverBottomY - topRailY);
      ctx.strokeStyle = "rgba(92, 66, 40, 0.56)";
      ctx.lineWidth = 2;
      ctx.strokeRect(innerX, topRailY, innerW, louverBottomY - topRailY);

      // Crisp horizontal wooden krepyak slats with sunlit bevels & warm shadows
      const slatStep = Math.max(14, Math.min(20, Math.round(height / 44)));
      for (let sy = topRailY + 8; sy < louverBottomY - 6; sy += slatStep) {
        // Slat sunlit top bevel
        ctx.fillStyle = "rgba(246, 232, 206, 0.56)";
        ctx.fillRect(innerX + 4, sy, innerW - 8, 2.2);
        // Slat body
        ctx.fillStyle = "rgba(184, 152, 114, 0.76)";
        ctx.fillRect(innerX + 4, sy + 2.2, innerW - 8, slatStep * 0.42);
        // Slat deep shadow gap
        ctx.fillStyle = "rgba(68, 46, 26, 0.52)";
        ctx.fillRect(innerX + 4, sy + slatStep * 0.54, innerW - 8, 3.2);
      }

      // Lower raised colonial recessed panel
      ctx.fillStyle = "rgba(196, 166, 128, 0.62)";
      ctx.fillRect(innerX, lowerPanelTopY, innerW, lowerPanelH);
      ctx.strokeStyle = "rgba(96, 70, 42, 0.52)";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(innerX, lowerPanelTopY, innerW, lowerPanelH);
      ctx.strokeStyle = "rgba(248, 236, 214, 0.54)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(innerX + 7, lowerPanelTopY + 7, innerW - 14, lowerPanelH - 14);

      // 3. Soft Diagonal Tropical Courtyard Sunlight Sweep Across Shutters
      const sweepShift = progress * panelW * 0.55;
      const sx0 =
        side === "left" ? panelX + panelW * 0.2 - sweepShift : panelX + panelW * 0.3 + sweepShift;
      const sunGrad = ctx.createLinearGradient(sx0 - 110, 0, sx0 + 170, height * 0.75);
      sunGrad.addColorStop(0, "rgba(255, 248, 232, 0)");
      sunGrad.addColorStop(0.45, "rgba(255, 246, 224, 0.28)");
      sunGrad.addColorStop(1, "rgba(255, 248, 232, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 4. Antique Brass Center Seam Molding & Split Vintage Key Medallion
      const seamX = side === "left" ? panelX + panelW - 2 : panelX + 2;
      const brassGrad = ctx.createLinearGradient(0, 0, 0, height);
      brassGrad.addColorStop(0, "#9E7A40");
      brassGrad.addColorStop(0.5, "#E8C987");
      brassGrad.addColorStop(1, "#8A6631");
      ctx.strokeStyle = brassGrad;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(seamX, 0);
      ctx.lineTo(seamX, height);
      ctx.stroke();

      // Split circular brass courtyard lock medallion
      const medR = Math.min(48, Math.min(width, height) * 0.072);
      ctx.save();
      ctx.fillStyle = "rgba(146, 110, 56, 0.28)";
      ctx.strokeStyle = brassGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(seamX, height * 0.52, medR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(seamX, height * 0.52, medR * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Vintage antique brass vertical door pull bar
      const hX = side === "left" ? seamX - 24 : seamX + 18;
      const hH = Math.min(92, height * 0.12);
      const hY = height * 0.52 - hH * 0.5;
      ctx.fillStyle = brassGrad;
      ctx.fillRect(hX, hY, 6, hH);

      ctx.restore();
    };

    const frame = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = Math.max(0, now - startTime);
      const p = clamp01(elapsed / DURATION);

      if (!peakFired && p >= 0.31) {
        peakFired = true;
        peakRef.current?.();
      }

      ctx.clearRect(0, 0, width, height);

      const enterP = easeOutCubic(clamp01(p / 0.26));
      const splitP = easeInOutQuart(clamp01((p - 0.32) / 0.64));
      const fadeEnd = 1 - easeOutCubic(clamp01((p - 0.86) / 0.14));

      const halfW = width * 0.5;
      const slideDist = splitP * (halfW + 38);
      const panelAlpha = enterP * fadeEnd;

      // 1. Warm Golden Courtyard Daylight Shaft Streaming Between Opening Shutters
      if (splitP > 0.01 && splitP < 0.98) {
        const spillAlpha = Math.sin(splitP * Math.PI) * 0.56 * fadeEnd;
        const spillW = Math.max(30, slideDist * 2.4);
        const sg = ctx.createLinearGradient(halfW - spillW * 0.5, 0, halfW + spillW * 0.5, 0);
        sg.addColorStop(0, "rgba(248, 240, 224, 0)");
        sg.addColorStop(0.5, `rgba(255, 248, 232, ${spillAlpha})`);
        sg.addColorStop(1, "rgba(248, 240, 224, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(halfW - spillW * 0.5, 0, spillW, height);
      }

      // 2. Twin Colonial Teak Louvered Shutter Doors
      if (panelAlpha > 0.01 && slideDist < halfW + 32) {
        drawShutterDoor("left", -slideDist, halfW, panelAlpha, p);
        drawShutterDoor("right", halfW + slideDist, halfW, panelAlpha, p);
      }

      // 3. Warm Antique Brass Pulse from Tapped Key Seal
      const pulseP = clamp01(p / 0.46);
      if (pulseP < 1) {
        const pulseEase = easeOutCubic(pulseP);
        const rOut = Math.max(18, 20 + pulseEase * maxDim * 0.5);
        const pulseAlpha = Math.sin(pulseP * Math.PI) * 0.48;
        const rad = ctx.createRadialGradient(ox, oy, 6, ox, oy, rOut);
        rad.addColorStop(0, `rgba(255, 246, 222, ${pulseAlpha})`);
        rad.addColorStop(0.46, `rgba(208, 172, 108, ${pulseAlpha * 0.45})`);
        rad.addColorStop(1, "rgba(182, 107, 79, 0)");
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Drifting Bougainvillea Petals & Warm Brass Daylight Motes
      const moteEnv = clamp01((p - 0.16) / 0.22) * fadeEnd;
      if (moteEnv > 0.01) {
        const dt = Math.max(0, (elapsed - 160) / 1000);
        ctx.save();
        for (const pt of particles) {
          const px = pt.x + pt.vx * dt + Math.sin(pt.phase + dt * 3.1) * 10;
          const py = pt.y + pt.vy * dt;
          ctx.globalAlpha = moteEnv * 0.86;
          if (pt.kind === "petal") {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(pt.rot + pt.vrot * dt);
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, pt.r, pt.r * 0.64, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            const haloR = Math.max(6, pt.r * 2.8);
            const g = ctx.createRadialGradient(px, py, 0.5, px, py, haloR);
            g.addColorStop(0, pt.color);
            g.addColorStop(0.45, "rgba(214, 180, 118, 0.5)");
            g.addColorStop(1, "rgba(214, 180, 118, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, haloR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        completeRef.current?.();
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [active, origin]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 95,
        pointerEvents: "none",
      }}
    />
  );
}
