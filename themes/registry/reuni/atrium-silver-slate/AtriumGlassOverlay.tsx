"use client";

import React, { useEffect, useRef } from "react";

type AtriumGlassOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type DaylightMote = {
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
  const s = Math.sin(n * 151.3 + 263.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60-120fps Hardware-Accelerated Brushed-Silver Architectural Glass Atrium Doors.
 *
 * Pure tack-sharp Retina architectural rendering (zero upscaled blur, zero cartoon art):
 * - Phase 1 (0.00 - 0.30): Crisp sunlit platinum pulse expands from the tapped
 *   silver cube wax seal as soaring floor-to-ceiling brushed-silver & slate-teal
 *   architectural glass atrium doors glide smoothly into view with diagonal morning
 *   daylight reflections and glass-roof mullion geometry.
 * - Peak (0.31): Section 2 mounts invisibly behind the architectural glass doors.
 * - Phase 2 (0.32 - 1.00): The twin brushed-silver sliding glass doors glide smoothly
 *   apart left & right, flooding the viewport with crisp morning sunbeams and
 *   floating silver daylight motes onto the warm-white invitation sheet.
 */
export function AtriumGlassOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: AtriumGlassOverlayProps) {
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
    const oy = origin ? origin.y : height * 0.54;
    const maxDim = Math.hypot(width, height);

    const motes: DaylightMote[] = Array.from({ length: 38 }, (_, i) => {
      const ang = seeded(i + 19) * Math.PI * 2;
      const spd = 22 + seeded(i + 37) * 92;
      const palette = ["#FFFFFF", "#E6EEF2", "#CBD7DD", "#F6F3EC"];
      return {
        x: width * 0.5 + (seeded(i + 53) - 0.5) * width * 0.36,
        y: height * (0.2 + seeded(i + 71) * 0.62),
        vx: Math.cos(ang) * spd * 0.72,
        vy: -26 - seeded(i + 89) * 68,
        r: 1.8 + seeded(i + 107) * 3.4,
        phase: seeded(i + 127) * Math.PI * 2,
        color: palette[i % palette.length],
      };
    });

    const DURATION = 1440;
    let startTime: number | null = null;
    let peakFired = false;
    let rafId = 0;

    const drawGlassDoor = (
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

      // 1. Frosted Architectural Slate-Teal & Platinum Daylight Glass Surface
      const glassGrad = ctx.createLinearGradient(panelX, 0, panelX + panelW, height);
      if (side === "left") {
        glassGrad.addColorStop(0, "rgba(232, 238, 241, 0.96)");
        glassGrad.addColorStop(0.45, "rgba(182, 198, 205, 0.94)");
        glassGrad.addColorStop(1, "rgba(104, 128, 138, 0.96)");
      } else {
        glassGrad.addColorStop(0, "rgba(240, 244, 246, 0.96)");
        glassGrad.addColorStop(0.48, "rgba(186, 202, 209, 0.94)");
        glassGrad.addColorStop(1, "rgba(96, 120, 130, 0.96)");
      }
      ctx.fillStyle = glassGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 2. Crisp Converging Silver Glass Atrium Ceiling & Skylight Perspective Grid
      const vpX = side === "left" ? panelX + panelW : panelX;
      const vpY = height * 0.44;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.56)";
      ctx.lineWidth = 1.15;

      // Vertical architectural window mullions across the glass panel
      const cols = Math.max(3, Math.round(panelW / 110));
      for (let c = 1; c < cols; c++) {
        const mx = panelX + (panelW * c) / cols;
        ctx.beginPath();
        ctx.moveTo(mx, 0);
        ctx.lineTo(mx, height);
        ctx.stroke();
      }

      // Horizontal brushed-silver transoms + subtle converging perspective skylight rays
      const rows = Math.max(4, Math.round(height / 145));
      for (let r = 1; r < rows; r++) {
        const my = (height * r) / rows;
        ctx.beginPath();
        ctx.moveTo(panelX, my);
        ctx.lineTo(panelX + panelW, my);
        ctx.stroke();
      }

      // Upper atrium glass roof converging diagonal rafters
      ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
      ctx.lineWidth = 1;
      for (let k = 0; k < 5; k++) {
        const topX = panelX + (panelW * k) / 4;
        ctx.beginPath();
        ctx.moveTo(topX, 0);
        ctx.lineTo(vpX, vpY);
        ctx.stroke();
      }

      // 3. Sweeping Crisp Morning Sunlight Specular Reflection Across the Glass Pane
      const sheenShift = progress * panelW * 0.65;
      const sx0 = side === "left" ? panelX + panelW * 0.15 - sheenShift : panelX + panelW * 0.35 + sheenShift;
      const sheenGrad = ctx.createLinearGradient(sx0 - 120, 0, sx0 + 180, height * 0.75);
      sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
      sheenGrad.addColorStop(0.45, "rgba(255, 255, 255, 0.36)");
      sheenGrad.addColorStop(0.55, "rgba(255, 255, 255, 0.14)");
      sheenGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 4. Split Brushed-Silver Isometric Architectural Cube Emblem at Center Seam
      const cubeR = Math.min(54, Math.min(width, height) * 0.08);
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const hx = vpX + Math.cos(a) * cubeR;
        const hy = height * 0.5 + Math.sin(a) * cubeR;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(vpX, height * 0.5 - cubeR);
      ctx.lineTo(vpX, height * 0.5 + cubeR);
      ctx.moveTo(vpX - Math.cos(Math.PI / 6) * cubeR, height * 0.5 - cubeR * 0.5);
      ctx.lineTo(vpX, height * 0.5);
      ctx.lineTo(vpX + Math.cos(Math.PI / 6) * cubeR, height * 0.5 - cubeR * 0.5);
      ctx.stroke();
      ctx.restore();

      // 5. Brushed-Silver Aluminum Architectural Door Stile & Vertical Pull Handle
      const seamX = side === "left" ? panelX + panelW - 2 : panelX + 2;
      const silverGrad = ctx.createLinearGradient(0, 0, 0, height);
      silverGrad.addColorStop(0, "rgba(182, 194, 200, 0.95)");
      silverGrad.addColorStop(0.5, "rgba(250, 252, 253, 0.98)");
      silverGrad.addColorStop(1, "rgba(148, 162, 170, 0.95)");
      ctx.strokeStyle = silverGrad;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(seamX, 0);
      ctx.lineTo(seamX, height);
      ctx.stroke();

      const innerX = side === "left" ? seamX - 14 : seamX + 14;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(innerX, 20);
      ctx.lineTo(innerX, height - 20);
      ctx.stroke();

      // Sleek vertical brushed-silver architectural lobby handle
      const hX = side === "left" ? seamX - 28 : seamX + 22;
      const hH = Math.min(110, height * 0.14);
      const hY = (height - hH) * 0.5;
      ctx.fillStyle = silverGrad;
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
      const slideDist = splitP * (halfW + 36);
      const panelAlpha = enterP * fadeEnd;

      // 1. Bright Morning Daylight Shaft Streaming Through Opening Glass Doors
      if (splitP > 0.01 && splitP < 0.98) {
        const spillAlpha = Math.sin(splitP * Math.PI) * 0.58 * fadeEnd;
        const spillW = Math.max(28, slideDist * 2.4);
        const sg = ctx.createLinearGradient(halfW - spillW * 0.5, 0, halfW + spillW * 0.5, 0);
        sg.addColorStop(0, "rgba(248, 250, 252, 0)");
        sg.addColorStop(0.5, `rgba(255, 255, 255, ${spillAlpha})`);
        sg.addColorStop(1, "rgba(248, 250, 252, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(halfW - spillW * 0.5, 0, spillW, height);
      }

      // 2. Twin Brushed-Silver Glass Atrium Doors
      if (panelAlpha > 0.01 && slideDist < halfW + 30) {
        drawGlassDoor("left", -slideDist, halfW, panelAlpha, p);
        drawGlassDoor("right", halfW + slideDist, halfW, panelAlpha, p);
      }

      // 3. Crisp Platinum Light Pulse from Tapped Architectural Cube Seal
      const pulseP = clamp01(p / 0.46);
      if (pulseP < 1) {
        const pulseEase = easeOutCubic(pulseP);
        const rOut = Math.max(18, 20 + pulseEase * maxDim * 0.52);
        const pulseAlpha = Math.sin(pulseP * Math.PI) * 0.5;
        const rad = ctx.createRadialGradient(ox, oy, 6, ox, oy, rOut);
        rad.addColorStop(0, `rgba(255, 255, 255, ${pulseAlpha})`);
        rad.addColorStop(0.45, `rgba(210, 222, 228, ${pulseAlpha * 0.48})`);
        rad.addColorStop(1, "rgba(182, 196, 204, 0)");
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Floating Crisp Silver Daylight Motes
      const moteEnv = clamp01((p - 0.16) / 0.22) * fadeEnd;
      if (moteEnv > 0.01) {
        const dt = Math.max(0, (elapsed - 160) / 1000);
        ctx.save();
        for (const m of motes) {
          const px = m.x + m.vx * dt + Math.sin(m.phase + dt * 2.8) * 8;
          const py = m.y + m.vy * dt;
          const coreR = Math.max(1.2, m.r * (0.88 + 0.24 * Math.sin(m.phase + dt * 6)));
          const haloR = Math.max(6, coreR * 2.8);
          const g = ctx.createRadialGradient(px, py, 0.5, px, py, haloR);
          g.addColorStop(0, m.color);
          g.addColorStop(0.42, "rgba(216, 226, 232, 0.55)");
          g.addColorStop(1, "rgba(180, 194, 202, 0)");
          ctx.globalAlpha = moteEnv * 0.88;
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
