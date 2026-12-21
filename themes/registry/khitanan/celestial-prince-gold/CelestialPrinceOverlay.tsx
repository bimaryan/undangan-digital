"use client";

import React, { useEffect, useRef } from "react";

type CelestialPrinceOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type StarDust = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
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
  const s = Math.sin(n * 187.3 + 331.9) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60–120fps Hardware-Accelerated Royal Midnight Blue & Champagne-Gold Starlit Doors.
 *
 * Pure Retina celestial architectural rendering:
 * - Phase 1 (0.00 - 0.30): Champagne-gold starlight pulse radiates from the tapped
 *   crown wax seal as twin Royal Midnight Blue doors inlaid with golden constellation
 *   star maps, hanging 8-point stars, & split crescent-crown emblem glide into frame.
 * - Peak (0.31): Section 2 mounts behind the closed starlit doors.
 * - Phase 2 (0.32 - 1.00): The twin celestial doors glide smoothly apart left & right,
 *   streaming warm golden moonlight & twinkling stars onto the Cream Ivory khitanan sheet.
 */
export function CelestialPrinceOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: CelestialPrinceOverlayProps) {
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

    const dust: StarDust[] = Array.from({ length: 44 }, (_, i) => {
      const ang = seeded(i + 17) * Math.PI * 2;
      const spd = 24 + seeded(i + 37) * 96;
      const palette = ["#FFF7DF", "#E7CA88", "#C8A45C", "#B4C8AE"];
      return {
        x: width * 0.5 + (seeded(i + 53) - 0.5) * width * 0.38,
        y: height * (0.18 + seeded(i + 71) * 0.64),
        vx: Math.cos(ang) * spd * 0.74,
        vy: -24 - seeded(i + 89) * 66,
        r: 1.8 + seeded(i + 107) * 3.4,
        phase: seeded(i + 127) * Math.PI * 2,
        color: palette[i % palette.length],
      };
    });

    const DURATION = 1480;
    let startTime: number | null = null;
    let peakFired = false;
    let rafId = 0;

    const drawFourPointStar = (cx: number, cy: number, r: number, color: string) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx, cy, cx + r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + r);
      ctx.quadraticCurveTo(cx, cy, cx - r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawCelestialDoor = (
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

      // 1. Royal Midnight Blue Velvet Sky Gradient
      const skyGrad = ctx.createLinearGradient(panelX, 0, panelX + panelW, height);
      if (side === "left") {
        skyGrad.addColorStop(0, "#15253E");
        skyGrad.addColorStop(0.5, "#1E3354");
        skyGrad.addColorStop(1, "#101E34");
      } else {
        skyGrad.addColorStop(0, "#182A46");
        skyGrad.addColorStop(0.52, "#1F3658");
        skyGrad.addColorStop(1, "#0F1C30");
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 2. Crisp Champagne-Gold Architectural Double Frame & Hanging Stars
      const pad = Math.max(16, panelW * 0.075);
      ctx.strokeStyle = "rgba(214, 180, 108, 0.42)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(panelX + pad, pad, Math.max(20, panelW - pad * 2), height - pad * 2);

      // Hanging golden star strings from top frame
      const stringPositions = [0.24, 0.48, 0.72];
      stringPositions.forEach((frac, idx) => {
        const sx = panelX + panelW * frac;
        const len = height * (0.14 + (idx % 2) * 0.08 + (side === "right" ? 0.04 : 0));
        ctx.strokeStyle = "rgba(218, 186, 118, 0.56)";
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(sx, pad);
        ctx.lineTo(sx, len);
        ctx.stroke();
        drawFourPointStar(sx, len + 2, 7.5 + (idx % 2) * 2.5, "#E8CB8B");
      });

      // Subtle constellation lines across the midnight door
      const cPts = [
        [panelX + panelW * 0.22, height * 0.38],
        [panelX + panelW * 0.44, height * 0.32],
        [panelX + panelW * 0.62, height * 0.44],
        [panelX + panelW * 0.78, height * 0.36],
        [panelX + panelW * 0.34, height * 0.66],
        [panelX + panelW * 0.58, height * 0.74],
      ];
      ctx.strokeStyle = "rgba(214, 180, 108, 0.3)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(cPts[0][0], cPts[0][1]);
      ctx.lineTo(cPts[1][0], cPts[1][1]);
      ctx.lineTo(cPts[2][0], cPts[2][1]);
      ctx.lineTo(cPts[3][0], cPts[3][1]);
      ctx.moveTo(cPts[4][0], cPts[4][1]);
      ctx.lineTo(cPts[5][0], cPts[5][1]);
      ctx.stroke();
      for (const [px, py] of cPts) {
        drawFourPointStar(px, py, 4.2, "rgba(238, 212, 152, 0.85)");
      }

      // 3. Soft Sweeping Golden Moonlight Sheen
      const sheenShift = progress * panelW * 0.55;
      const sx0 =
        side === "left" ? panelX + panelW * 0.2 - sheenShift : panelX + panelW * 0.3 + sheenShift;
      const sheenGrad = ctx.createLinearGradient(sx0 - 110, 0, sx0 + 170, height * 0.75);
      sheenGrad.addColorStop(0, "rgba(244, 224, 174, 0)");
      sheenGrad.addColorStop(0.48, "rgba(244, 224, 174, 0.16)");
      sheenGrad.addColorStop(1, "rgba(244, 224, 174, 0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 4. Split Champagne-Gold Celestial Wreath & Center Seam Trim
      const seamX = side === "left" ? panelX + panelW - 2 : panelX + 2;
      const goldGrad = ctx.createLinearGradient(0, 0, 0, height);
      goldGrad.addColorStop(0, "#A98440");
      goldGrad.addColorStop(0.5, "#F2DC9F");
      goldGrad.addColorStop(1, "#9B7634");
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(seamX, 0);
      ctx.lineTo(seamX, height);
      ctx.stroke();

      const medR = Math.min(54, Math.min(width, height) * 0.082);
      ctx.save();
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(seamX, height * 0.5, medR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.arc(seamX, height * 0.5, medR * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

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

      // 1. Warm Golden Starlight Shaft Streaming Through Opening Doors
      if (splitP > 0.01 && splitP < 0.98) {
        const spillAlpha = Math.sin(splitP * Math.PI) * 0.6 * fadeEnd;
        const spillW = Math.max(30, slideDist * 2.4);
        const sg = ctx.createLinearGradient(halfW - spillW * 0.5, 0, halfW + spillW * 0.5, 0);
        sg.addColorStop(0, "rgba(246, 234, 200, 0)");
        sg.addColorStop(0.5, `rgba(255, 246, 218, ${spillAlpha})`);
        sg.addColorStop(1, "rgba(246, 234, 200, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(halfW - spillW * 0.5, 0, spillW, height);
      }

      // 2. Twin Royal Midnight Blue & Champagne-Gold Starlit Doors
      if (panelAlpha > 0.01 && slideDist < halfW + 32) {
        drawCelestialDoor("left", -slideDist, halfW, panelAlpha, p);
        drawCelestialDoor("right", halfW + slideDist, halfW, panelAlpha, p);
      }

      // 3. Champagne-Gold Starlight Pulse from Tapped Crown Wax Seal
      const pulseP = clamp01(p / 0.46);
      if (pulseP < 1) {
        const pulseEase = easeOutCubic(pulseP);
        const rOut = Math.max(18, 20 + pulseEase * maxDim * 0.5);
        const pulseAlpha = Math.sin(pulseP * Math.PI) * 0.54;
        const rad = ctx.createRadialGradient(ox, oy, 6, ox, oy, rOut);
        rad.addColorStop(0, `rgba(255, 248, 224, ${pulseAlpha})`);
        rad.addColorStop(0.45, `rgba(218, 184, 114, ${pulseAlpha * 0.48})`);
        rad.addColorStop(1, "rgba(34, 58, 94, 0)");
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Twinkling Golden Stardust Motes
      const moteEnv = clamp01((p - 0.16) / 0.22) * fadeEnd;
      if (moteEnv > 0.01) {
        const dt = Math.max(0, (elapsed - 160) / 1000);
        ctx.save();
        for (const m of dust) {
          const px = m.x + m.vx * dt + Math.sin(m.phase + dt * 2.8) * 9;
          const py = m.y + m.vy * dt;
          const twinkle = 0.72 + 0.28 * Math.sin(m.phase + dt * 7);
          const haloR = Math.max(6, m.r * 2.9 * twinkle);
          const g = ctx.createRadialGradient(px, py, 0.5, px, py, haloR);
          g.addColorStop(0, m.color);
          g.addColorStop(0.45, "rgba(218, 184, 114, 0.52)");
          g.addColorStop(1, "rgba(218, 184, 114, 0)");
          ctx.globalAlpha = moteEnv * 0.9;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, haloR, 0, Math.PI * 2);
          ctx.fill();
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
