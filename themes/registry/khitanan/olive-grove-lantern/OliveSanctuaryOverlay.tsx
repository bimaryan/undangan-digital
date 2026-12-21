"use client";

import React, { useEffect, useRef } from "react";

type OliveSanctuaryOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type SanctuaryEmber = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  color: string;
  isLeaf: boolean;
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
  const s = Math.sin(n * 167.3 + 277.1) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60–120fps Hardware-Accelerated Sage Olive & Antique-Brass Sanctuary Lantern Doors.
 *
 * Pure Retina Islamic courtyard architecture:
 * - Phase 1 (0.00 - 0.30): Warm candlelight glow radiates from the tapped brass fanoos
 *   wax seal as twin Sage Olive doors carved with Islamic 8-point star (Rub el Hizb)
 *   lattice, hanging glowing brass lanterns, and a central pointed-arch fanoos medallion
 *   glide into frame.
 * - Peak (0.31): Section 2 mounts behind the closed sanctuary courtyard doors.
 * - Phase 2 (0.32 - 1.00): The twin sage-olive doors glide smoothly apart left & right,
 *   streaming warm amber lantern light, drifting olive leaves & golden embers onto the
 *   Warm Cream Parchment khitanan sheet.
 */
export function OliveSanctuaryOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: OliveSanctuaryOverlayProps) {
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

    const ox = origin ? origin.x : width * 0.56;
    const oy = origin ? origin.y : height * 0.44;
    const maxDim = Math.hypot(width, height);

    const embers: SanctuaryEmber[] = Array.from({ length: 42 }, (_, i) => {
      const ang = seeded(i + 17) * Math.PI * 2;
      const spd = 22 + seeded(i + 41) * 86;
      const palette = ["#FFF6DC", "#EED08E", "#C8A052", "#A8BA96"];
      return {
        x: width * 0.5 + (seeded(i + 59) - 0.5) * width * 0.36,
        y: height * (0.18 + seeded(i + 79) * 0.64),
        vx: Math.cos(ang) * spd * 0.72,
        vy: -22 - seeded(i + 97) * 62,
        r: 2.0 + seeded(i + 113) * 3.5,
        phase: seeded(i + 131) * Math.PI * 2,
        color: palette[i % palette.length],
        isLeaf: i % 3 === 0,
      };
    });

    const DURATION = 1480;
    let startTime: number | null = null;
    let peakFired = false;
    let rafId = 0;

    const drawEightPointStar = (cx: number, cy: number, s: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.restore();
    };

    const drawHangingLantern = (cx: number, topY: number, chainLen: number) => {
      ctx.save();
      ctx.strokeStyle = "rgba(228, 196, 126, 0.68)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx, topY + chainLen);
      ctx.stroke();

      const ly = topY + chainLen + 14;
      // Soft candlelight halo
      const glow = ctx.createRadialGradient(cx, ly, 2, cx, ly, 32);
      glow.addColorStop(0, "rgba(255, 236, 176, 0.45)");
      glow.addColorStop(1, "rgba(255, 236, 176, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, ly, 32, 0, Math.PI * 2);
      ctx.fill();

      // Miniature brass fanoos body
      ctx.strokeStyle = "rgba(232, 200, 128, 0.9)";
      ctx.fillStyle = "rgba(248, 224, 158, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, ly - 15);
      ctx.lineTo(cx + 8, ly - 7);
      ctx.lineTo(cx + 7, ly + 8);
      ctx.lineTo(cx, ly + 15);
      ctx.lineTo(cx - 7, ly + 8);
      ctx.lineTo(cx - 8, ly - 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFF4CE";
      ctx.beginPath();
      ctx.arc(cx, ly, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawSanctuaryDoor = (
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

      // 1. Deep Sage Olive Matte Courtyard Door Surface
      const doorGrad = ctx.createLinearGradient(panelX, 0, panelX + panelW, height);
      if (side === "left") {
        doorGrad.addColorStop(0, "#46563F");
        doorGrad.addColorStop(0.5, "#5A6C50");
        doorGrad.addColorStop(1, "#354330");
      } else {
        doorGrad.addColorStop(0, "#4B5C43");
        doorGrad.addColorStop(0.52, "#5E7154");
        doorGrad.addColorStop(1, "#384632");
      }
      ctx.fillStyle = doorGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 2. Subtle Islamic 8-Point Star (Rub el Hizb) Geometric Lattice
      ctx.strokeStyle = "rgba(220, 188, 118, 0.16)";
      ctx.lineWidth = 0.85;
      const cell = Math.max(52, Math.min(76, panelW * 0.2));
      for (let gy = cell * 0.6; gy < height; gy += cell) {
        for (let gx = panelX + cell * 0.5; gx < panelX + panelW; gx += cell) {
          drawEightPointStar(gx, gy, cell * 0.22);
        }
      }

      // 3. Antique Brass Architectural Molding & Hanging Glowing Lanterns
      const pad = Math.max(16, panelW * 0.08);
      ctx.strokeStyle = "rgba(224, 192, 122, 0.52)";
      ctx.lineWidth = 1.25;
      ctx.strokeRect(panelX + pad, pad, Math.max(20, panelW - pad * 2), height - pad * 2);

      drawHangingLantern(
        panelX + panelW * (side === "left" ? 0.36 : 0.64),
        pad,
        Math.min(110, height * 0.14)
      );
      drawHangingLantern(
        panelX + panelW * (side === "left" ? 0.72 : 0.28),
        pad,
        Math.min(156, height * 0.20)
      );

      // 4. Sweeping Warm Amber Candlelight Sheen
      const sheenShift = progress * panelW * 0.55;
      const sx0 =
        side === "left" ? panelX + panelW * 0.22 - sheenShift : panelX + panelW * 0.28 + sheenShift;
      const sheenGrad = ctx.createLinearGradient(sx0 - 110, 0, sx0 + 170, height * 0.78);
      sheenGrad.addColorStop(0, "rgba(250, 228, 174, 0)");
      sheenGrad.addColorStop(0.5, "rgba(250, 228, 174, 0.14)");
      sheenGrad.addColorStop(1, "rgba(250, 228, 174, 0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(panelX, 0, panelW, height);

      // 5. Antique Brass Center Seam & Split Pointed-Arch Fanoos Emblem
      const seamX = side === "left" ? panelX + panelW : panelX;
      const trimGrad = ctx.createLinearGradient(seamX - 5, 0, seamX + 5, 0);
      trimGrad.addColorStop(0, "rgba(146, 112, 48, 0.45)");
      trimGrad.addColorStop(0.5, "rgba(236, 206, 138, 0.94)");
      trimGrad.addColorStop(1, "rgba(146, 112, 48, 0.45)");
      ctx.fillStyle = trimGrad;
      ctx.fillRect(side === "left" ? seamX - 3.5 : seamX, 0, 3.5, height);

      const medR = Math.min(width, height) * 0.088;
      const medY = height * 0.49;

      // Outer brass circle & 8-point star halo split cleanly across both doors
      ctx.strokeStyle = "rgba(232, 200, 128, 0.92)";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(seamX, medY, medR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(224, 190, 118, 0.5)";
      ctx.lineWidth = 1.05;
      drawEightPointStar(seamX, medY, medR * 0.64);

      // Central golden pointed-arch fanoos silhouette
      ctx.fillStyle = "rgba(246, 218, 146, 0.26)";
      ctx.strokeStyle = "rgba(242, 214, 148, 0.96)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(seamX, medY - medR * 0.56);
      ctx.quadraticCurveTo(seamX + medR * 0.34, medY - medR * 0.24, seamX + medR * 0.26, medY + medR * 0.30);
      ctx.lineTo(seamX, medY + medR * 0.52);
      ctx.lineTo(seamX - medR * 0.26, medY + medR * 0.30);
      ctx.quadraticCurveTo(seamX - medR * 0.34, medY - medR * 0.24, seamX, medY - medR * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    };

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const p = clamp01(elapsed / DURATION);

      ctx.clearRect(0, 0, width, height);

      if (p < 0.42) {
        const rp = easeOutCubic(p / 0.42);
        const radius = Math.max(24, rp * maxDim * 0.84);
        const glowAlpha = (1 - rp) * 0.44;
        const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
        grad.addColorStop(0, `rgba(255, 246, 218, ${glowAlpha * 1.15})`);
        grad.addColorStop(0.42, `rgba(222, 186, 108, ${glowAlpha * 0.72})`);
        grad.addColorStop(1, "rgba(74, 92, 66, 0)");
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

      // Warm golden lantern daylight streaming through the opening courtyard doors
      if (p >= 0.3 && p < 0.94) {
        const gapP = clamp01((p - 0.3) / 0.58);
        const beamAlpha = Math.sin(gapP * Math.PI) * 0.4;
        const beamW = Math.max(46, slide * 2.15);
        const beamGrad = ctx.createLinearGradient(halfW - beamW * 0.5, 0, halfW + beamW * 0.5, 0);
        beamGrad.addColorStop(0, "rgba(246, 241, 230, 0)");
        beamGrad.addColorStop(0.5, `rgba(252, 235, 188, ${beamAlpha})`);
        beamGrad.addColorStop(1, "rgba(246, 241, 230, 0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(halfW - beamW * 0.5, 0, beamW, height);
      }

      if (doorAlpha > 0.01) {
        drawSanctuaryDoor("left", -slide, halfW, doorAlpha, p);
        drawSanctuaryDoor("right", halfW + slide, halfW, doorAlpha, p);
      }

      if (p > 0.22) {
        const dp = clamp01((p - 0.22) / 0.78);
        const dustAlpha = dp < 0.2 ? dp / 0.2 : 1 - (dp - 0.2) / 0.8;
        const dt = (elapsed - DURATION * 0.22) / 1000;
        ctx.save();
        for (const e of embers) {
          const x = e.x + e.vx * dt + Math.sin(dt * 2.6 + e.phase) * 9;
          const y = e.y + e.vy * dt;
          const twinkle = 0.55 + 0.45 * Math.sin(dt * 5.8 + e.phase);
          ctx.globalAlpha = clamp01(dustAlpha * twinkle * 0.9);
          ctx.fillStyle = e.color;
          ctx.beginPath();
          if (e.isLeaf) {
            ctx.ellipse(x, y, e.r * 1.5, e.r * 0.72, dt * 1.5 + e.phase, 0, Math.PI * 2);
          } else {
            ctx.arc(x, y, e.r * 0.72, 0, Math.PI * 2);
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

  return <canvas ref={canvasRef} className="ogl-sanctuary-canvas" aria-hidden="true" />;
}
