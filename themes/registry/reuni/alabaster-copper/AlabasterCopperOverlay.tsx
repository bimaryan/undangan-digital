"use client";

import React, { useEffect, useRef } from "react";

type AlabasterCopperOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type GalleryMote = {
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
  const s = Math.sin(n * 179.3 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60–120fps Hardware-Accelerated Stone Grey & Brushed-Copper Gallery Portal Doors.
 *
 * Crisp Retina architectural exhibition rendering:
 * - Phase 1 (0.00 - 0.30): Warm brushed-copper gallery spotlight pulse blooms from the
 *   tapped copper monogram wax seal as twin matte Stone Grey & Warm Alabaster gallery
 *   exhibition sliding doors adorned with copper perspective chevron linework & split
 *   concentric sculptural arches glide cleanly into frame.
 * - Peak (0.31): Section 2 mounts behind the closed exhibition doors.
 * - Phase 2 (0.32 - 1.00): The twin gallery doors glide smoothly apart left & right,
 *   streaming warm museum gallery spotlight & floating brushed-copper motes onto the
 *   Warm Alabaster invitation sheet.
 */
export function AlabasterCopperOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: AlabasterCopperOverlayProps) {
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

    const motes: GalleryMote[] = Array.from({ length: 38 }, (_, i) => {
      const ang = seeded(i + 17) * Math.PI * 2;
      const spd = 22 + seeded(i + 37) * 90;
      const palette = ["#F9EFE2", "#DDA07A", "#E6C28F", "#FFFFFF"];
      return {
        x: width * 0.5 + (seeded(i + 53) - 0.5) * width * 0.36,
        y: height * (0.2 + seeded(i + 71) * 0.62),
        vx: Math.cos(ang) * spd * 0.72,
        vy: -24 - seeded(i + 89) * 64,
        r: 1.8 + seeded(i + 107) * 3.2,
        phase: seeded(i + 127) * Math.PI * 2,
        color: palette[i % palette.length],
      };
    });

    const DURATION = 1460;
    let startTime: number | null = null;
    let peakFired = false;
    let rafId = 0;

    const drawGalleryDoor = (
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

      // 1. Matte Architectural Stone Grey & Warm Alabaster Exhibition Wall Panel
      const wallGrad = ctx.createLinearGradient(panelX, 0, panelX + panelW, height);
      if (side === "left") {
        wallGrad.addColorStop(0, "#B7B3AE");
        wallGrad.addColorStop(0.5, "#A39E99");
        wallGrad.addColorStop(1, "#8D8882");
      } else {
        wallGrad.addColorStop(0, "#BCB8B3");
        wallGrad.addColorStop(0.52, "#A5A09B");
        wallGrad.addColorStop(1, "#89847E");
      }
      ctx.fillStyle = wallGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 2. Crisp Brushed-Copper Architectural Perspective Chevron Lines (echoing envelope liner!)
      const seamX = side === "left" ? panelX + panelW : panelX;
      const apexY = height * 0.34;
      ctx.strokeStyle = "rgba(218, 152, 114, 0.52)";
      ctx.lineWidth = 1.15;

      for (let i = 1; i <= 7; i++) {
        const offset = i * Math.max(28, panelW * 0.12);
        const dir = side === "left" ? -1 : 1;
        const xReach = seamX + dir * offset;
        ctx.beginPath();
        ctx.moveTo(seamX, apexY + i * 26);
        ctx.lineTo(xReach, apexY + i * 26 + offset * 0.65);
        ctx.lineTo(xReach, height);
        ctx.stroke();
      }

      // 3. Split Sculptural Concentric Gallery Portal Arches Centered on Door Seam
      const archBaseY = height * 0.78;
      const archR1 = Math.min(panelW * 0.56, height * 0.24);
      const archSpecs = [
        { r: archR1, color: "rgba(232, 224, 214, 0.45)", w: 2.2 },
        { r: archR1 * 0.8, color: "rgba(184, 102, 62, 0.68)", w: 2.0 },
        { r: archR1 * 0.6, color: "rgba(212, 166, 100, 0.65)", w: 1.8 },
      ];
      for (const a of archSpecs) {
        ctx.strokeStyle = a.color;
        ctx.lineWidth = a.w;
        ctx.beginPath();
        ctx.arc(seamX, archBaseY - a.r * 0.6, a.r, Math.PI, 0, false);
        ctx.stroke();
        const legX = side === "left" ? seamX - a.r : seamX + a.r;
        ctx.beginPath();
        ctx.moveTo(legX, archBaseY - a.r * 0.6);
        ctx.lineTo(legX, archBaseY);
        ctx.stroke();
      }

      // 4. Sweeping Warm Museum Gallery Spotlight Across Stone Panel
      const sheenShift = progress * panelW * 0.55;
      const sx0 =
        side === "left" ? panelX + panelW * 0.2 - sheenShift : panelX + panelW * 0.3 + sheenShift;
      const spotGrad = ctx.createLinearGradient(sx0 - 110, 0, sx0 + 170, height * 0.72);
      spotGrad.addColorStop(0, "rgba(255, 244, 226, 0)");
      spotGrad.addColorStop(0.46, "rgba(255, 240, 214, 0.24)");
      spotGrad.addColorStop(1, "rgba(255, 244, 226, 0)");
      ctx.fillStyle = spotGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 5. Brushed-Copper Architectural Door Stile & Vertical Pull Handle
      const edgeX = side === "left" ? panelX + panelW - 2 : panelX + 2;
      const copperGrad = ctx.createLinearGradient(0, 0, 0, height);
      copperGrad.addColorStop(0, "#9E5936");
      copperGrad.addColorStop(0.5, "#E8AD88");
      copperGrad.addColorStop(1, "#8A4A2B");
      ctx.strokeStyle = copperGrad;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(edgeX, 0);
      ctx.lineTo(edgeX, height);
      ctx.stroke();

      const hX = side === "left" ? edgeX - 24 : edgeX + 18;
      const hH = Math.min(104, height * 0.13);
      const hY = (height - hH) * 0.5;
      ctx.fillStyle = copperGrad;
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

      // 1. Warm Exhibition Spotlight Shaft Streaming Between Opening Gallery Doors
      if (splitP > 0.01 && splitP < 0.98) {
        const spillAlpha = Math.sin(splitP * Math.PI) * 0.58 * fadeEnd;
        const spillW = Math.max(28, slideDist * 2.4);
        const sg = ctx.createLinearGradient(halfW - spillW * 0.5, 0, halfW + spillW * 0.5, 0);
        sg.addColorStop(0, "rgba(246, 238, 224, 0)");
        sg.addColorStop(0.5, `rgba(255, 246, 228, ${spillAlpha})`);
        sg.addColorStop(1, "rgba(246, 238, 224, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(halfW - spillW * 0.5, 0, spillW, height);
      }

      // 2. Twin Matte Stone Grey & Brushed-Copper Exhibition Doors
      if (panelAlpha > 0.01 && slideDist < halfW + 32) {
        drawGalleryDoor("left", -slideDist, halfW, panelAlpha, p);
        drawGalleryDoor("right", halfW + slideDist, halfW, panelAlpha, p);
      }

      // 3. Luminous Brushed-Copper Pulse from Tapped Monogram Wax Seal
      const pulseP = clamp01(p / 0.46);
      if (pulseP < 1) {
        const pulseEase = easeOutCubic(pulseP);
        const rOut = Math.max(18, 20 + pulseEase * maxDim * 0.5);
        const pulseAlpha = Math.sin(pulseP * Math.PI) * 0.5;
        const rad = ctx.createRadialGradient(ox, oy, 6, ox, oy, rOut);
        rad.addColorStop(0, `rgba(255, 245, 232, ${pulseAlpha})`);
        rad.addColorStop(0.45, `rgba(218, 150, 110, ${pulseAlpha * 0.46})`);
        rad.addColorStop(1, "rgba(184, 110, 72, 0)");
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Floating Warm Brushed-Copper Gallery Dust Motes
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
          g.addColorStop(0.44, "rgba(214, 148, 108, 0.52)");
          g.addColorStop(1, "rgba(184, 110, 72, 0)");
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
