"use client";

import React, { useEffect, useRef } from "react";

type NusantaraPendopoOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type MelatiMote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  color: string;
  isPetal: boolean;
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
  const s = Math.sin(n * 173.7 + 291.3) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60–120fps Hardware-Accelerated Royal Emerald Jade & Antique-Gold Keraton Pendopo Doors.
 *
 * Pure Retina Javanese architectural rendering:
 * - Phase 1 (0.00 - 0.30): Antique-gold gunungan glow expands from the tapped wax seal
 *   as twin Royal Emerald Jade doors trimmed with Warm Carved Teak pilasters, antique-gold
 *   batik kawung lattice, hanging ronce melati garlands, and a split golden gunungan emblem
 *   glide into frame.
 * - Peak (0.31): Section 2 mounts behind the closed keraton pendopo doors.
 * - Phase 2 (0.32 - 1.00): The twin emerald-gold doors glide smoothly apart left & right,
 *   streaming warm pendopo lantern light & drifting melati petals onto the Parchment Ivory sheet.
 */
export function NusantaraPendopoOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: NusantaraPendopoOverlayProps) {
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

    const motes: MelatiMote[] = Array.from({ length: 42 }, (_, i) => {
      const ang = seeded(i + 19) * Math.PI * 2;
      const spd = 22 + seeded(i + 41) * 88;
      const palette = ["#FFFDF7", "#F3E4BC", "#D4B062", "#9EC4B8"];
      return {
        x: width * 0.5 + (seeded(i + 59) - 0.5) * width * 0.36,
        y: height * (0.16 + seeded(i + 73) * 0.68),
        vx: Math.cos(ang) * spd * 0.7,
        vy: -20 - seeded(i + 97) * 62,
        r: 2.0 + seeded(i + 113) * 3.6,
        phase: seeded(i + 131) * Math.PI * 2,
        color: palette[i % palette.length],
        isPetal: i % 3 === 0,
      };
    });

    const DURATION = 1480;
    let startTime: number | null = null;
    let peakFired = false;
    let rafId = 0;

    const drawKawungNode = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 0.65, r * 0.34, r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.65, r * 0.34, r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.65, cy, r * 0.62, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + r * 0.65, cy, r * 0.62, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    };

    const drawPendopoDoor = (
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

      // 1. Royal Emerald Jade Keraton Door Surface
      const doorGrad = ctx.createLinearGradient(panelX, 0, panelX + panelW, height);
      if (side === "left") {
        doorGrad.addColorStop(0, "#123A32");
        doorGrad.addColorStop(0.5, "#1A4F44");
        doorGrad.addColorStop(1, "#0E2F29");
      } else {
        doorGrad.addColorStop(0, "#143E36");
        doorGrad.addColorStop(0.52, "#1C5347");
        doorGrad.addColorStop(1, "#0D2D27");
      }
      ctx.fillStyle = doorGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 2. Subtle Antique-Gold Batik Kawung Lattice Field
      ctx.strokeStyle = "rgba(205, 168, 92, 0.16)";
      ctx.lineWidth = 0.9;
      const cell = Math.max(46, Math.min(68, panelW * 0.18));
      for (let gy = cell * 0.6; gy < height; gy += cell) {
        for (let gx = panelX + cell * 0.5; gx < panelX + panelW; gx += cell) {
          drawKawungNode(gx, gy, cell * 0.34);
        }
      }

      // 3. Carved Warm Teak Outer Pilaster & Antique-Gold Double Architectural Molding
      const pilasterW = Math.max(12, panelW * 0.055);
      const outerX = side === "left" ? panelX : panelX + panelW - pilasterW;
      const teakGrad = ctx.createLinearGradient(outerX, 0, outerX + pilasterW, 0);
      teakGrad.addColorStop(0, "#4B2E1A");
      teakGrad.addColorStop(0.5, "#6E472B");
      teakGrad.addColorStop(1, "#3D2414");
      ctx.fillStyle = teakGrad;
      ctx.fillRect(outerX, 0, pilasterW, height);

      const pad = Math.max(18, panelW * 0.085);
      ctx.strokeStyle = "rgba(212, 175, 98, 0.52)";
      ctx.lineWidth = 1.25;
      ctx.strokeRect(panelX + pad, pad, Math.max(20, panelW - pad * 2), height - pad * 2);

      // 4. Delicate Hanging Ronce Melati Garland Draping Across Top of Door
      const swagStartX = panelX + pad + 8;
      const swagEndX = panelX + panelW - pad - 8;
      const swagY = pad + 12;
      const swagSag = Math.min(54, height * 0.068);
      ctx.strokeStyle = "rgba(248, 243, 232, 0.72)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(swagStartX, swagY);
      ctx.quadraticCurveTo((swagStartX + swagEndX) * 0.5, swagY + swagSag, swagEndX, swagY);
      ctx.stroke();

      // Melati pearl beads along the garland
      const steps = 11;
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const bx = (1 - t) * (1 - t) * swagStartX + 2 * (1 - t) * t * ((swagStartX + swagEndX) * 0.5) + t * t * swagEndX;
        const by = (1 - t) * (1 - t) * swagY + 2 * (1 - t) * t * (swagY + swagSag) + t * t * swagY;
        ctx.fillStyle = "#FDFBF5";
        ctx.beginPath();
        ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Vertical hanging melati tassel near inner seam
      const tasselX = side === "left" ? panelX + panelW - pad - 18 : panelX + pad + 18;
      ctx.strokeStyle = "rgba(246, 240, 226, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tasselX, swagY + 2);
      ctx.lineTo(tasselX, swagY + 62);
      ctx.stroke();
      for (let m = 0; m < 6; m++) {
        ctx.fillStyle = m === 5 ? "#E4C47A" : "#FDFBF5";
        ctx.beginPath();
        ctx.arc(tasselX, swagY + 12 + m * 10, m === 5 ? 3.2 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Soft Sweeping Golden Keraton Lantern Sheen
      const sheenShift = progress * panelW * 0.55;
      const sx0 =
        side === "left" ? panelX + panelW * 0.22 - sheenShift : panelX + panelW * 0.28 + sheenShift;
      const sheenGrad = ctx.createLinearGradient(sx0 - 110, 0, sx0 + 170, height * 0.78);
      sheenGrad.addColorStop(0, "rgba(236, 206, 138, 0)");
      sheenGrad.addColorStop(0.5, "rgba(236, 206, 138, 0.14)");
      sheenGrad.addColorStop(1, "rgba(236, 206, 138, 0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(panelX, 0, panelW, height);

      // 6. Antique-Gold Beveled Meeting Stile & Split Gunungan Emblem at Center Seam
      const seamX = side === "left" ? panelX + panelW : panelX;
      const trimGrad = ctx.createLinearGradient(seamX - 6, 0, seamX + 6, 0);
      trimGrad.addColorStop(0, "rgba(143, 106, 41, 0.45)");
      trimGrad.addColorStop(0.5, "rgba(229, 198, 128, 0.94)");
      trimGrad.addColorStop(1, "rgba(143, 106, 41, 0.45)");
      ctx.fillStyle = trimGrad;
      ctx.fillRect(side === "left" ? seamX - 4 : seamX, 0, 4, height);

      const medR = Math.min(width, height) * 0.088;
      const medY = height * 0.49;

      // Outer antique gold medallion ring split across both keraton doors
      ctx.strokeStyle = "rgba(225, 192, 118, 0.92)";
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(seamX, medY, medR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(216, 180, 102, 0.55)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(seamX, medY, medR * 0.84, 0, Math.PI * 2);
      ctx.stroke();

      // Split golden Gunungan Wayang silhouette at the center seam
      ctx.save();
      ctx.fillStyle = "rgba(218, 182, 104, 0.24)";
      ctx.strokeStyle = "rgba(236, 204, 134, 0.96)";
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(seamX, medY - medR * 0.62);
      ctx.bezierCurveTo(
        seamX + medR * 0.26,
        medY - medR * 0.22,
        seamX + medR * 0.46,
        medY + medR * 0.08,
        seamX + medR * 0.36,
        medY + medR * 0.42
      );
      ctx.lineTo(seamX - medR * 0.36, medY + medR * 0.42);
      ctx.bezierCurveTo(
        seamX - medR * 0.46,
        medY + medR * 0.08,
        seamX - medR * 0.26,
        medY - medR * 0.22,
        seamX,
        medY - medR * 0.62
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner pendopo gate inside gunungan
      ctx.lineWidth = 1.2;
      ctx.strokeRect(seamX - medR * 0.14, medY + medR * 0.12, medR * 0.28, medR * 0.24);
      ctx.beginPath();
      ctx.moveTo(seamX - medR * 0.19, medY + medR * 0.12);
      ctx.lineTo(seamX, medY - medR * 0.05);
      ctx.lineTo(seamX + medR * 0.19, medY + medR * 0.12);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    };

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const p = clamp01(elapsed / DURATION);

      ctx.clearRect(0, 0, width, height);

      // Phase 1: Warm antique-gold gunungan radiance from tapped wax seal
      if (p < 0.42) {
        const rp = easeOutCubic(p / 0.42);
        const radius = Math.max(24, rp * maxDim * 0.84);
        const glowAlpha = (1 - rp) * 0.42;
        const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
        grad.addColorStop(0, `rgba(252, 244, 224, ${glowAlpha * 1.15})`);
        grad.addColorStop(0.42, `rgba(212, 174, 96, ${glowAlpha * 0.72})`);
        grad.addColorStop(1, "rgba(24, 75, 65, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      const halfW = width * 0.5;
      let doorAlpha = 1;
      let slide = 0;

      if (p < 0.3) {
        doorAlpha = easeOutCubic(p / 0.26);
        slide = 0;
      } else {
        if (!peakFired) {
          peakFired = true;
          peakRef.current?.();
        }
        const openP = clamp01((p - 0.31) / 0.69);
        slide = easeInOutQuart(openP) * (halfW + 36);
        doorAlpha = openP > 0.76 ? 1 - (openP - 0.76) / 0.24 : 1;
      }

      // Warm golden pendopo daylight streaming through the opening gap
      if (p >= 0.3 && p < 0.94) {
        const gapP = clamp01((p - 0.3) / 0.58);
        const beamAlpha = Math.sin(gapP * Math.PI) * 0.38;
        const beamW = Math.max(46, slide * 2.1);
        const beamGrad = ctx.createLinearGradient(
          halfW - beamW * 0.5,
          0,
          halfW + beamW * 0.5,
          0
        );
        beamGrad.addColorStop(0, "rgba(246, 241, 231, 0)");
        beamGrad.addColorStop(0.5, `rgba(248, 235, 202, ${beamAlpha})`);
        beamGrad.addColorStop(1, "rgba(246, 241, 231, 0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(halfW - beamW * 0.5, 0, beamW, height);
      }

      // Twin Royal Emerald Jade & Carved Teak Pendopo Doors
      if (doorAlpha > 0.01) {
        drawPendopoDoor("left", -slide, halfW, doorAlpha, p);
        drawPendopoDoor("right", halfW + slide, halfW, doorAlpha, p);
      }

      // Drifting white melati petals & antique gold motes
      if (p > 0.22) {
        const dp = clamp01((p - 0.22) / 0.78);
        const dustAlpha = dp < 0.2 ? dp / 0.2 : 1 - (dp - 0.2) / 0.8;
        const dt = (elapsed - DURATION * 0.22) / 1000;
        ctx.save();
        for (const m of motes) {
          const x = m.x + m.vx * dt + Math.sin(dt * 2.6 + m.phase) * 10;
          const y = m.y + m.vy * dt;
          const twinkle = 0.55 + 0.45 * Math.sin(dt * 5.8 + m.phase);
          ctx.globalAlpha = clamp01(dustAlpha * twinkle * 0.9);
          ctx.fillStyle = m.color;
          ctx.beginPath();
          if (m.isPetal) {
            ctx.ellipse(x, y, m.r * 1.45, m.r * 0.85, dt * 1.6 + m.phase, 0, Math.PI * 2);
          } else {
            ctx.arc(x, y, m.r * 0.72, 0, Math.PI * 2);
          }
          ctx.fill();
        }
        ctx.restore();
      }

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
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
    <canvas
      ref={canvasRef}
      className="nrh-pendopo-canvas"
      aria-hidden="true"
    />
  );
}
