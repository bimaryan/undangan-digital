"use client";

import React, { useEffect, useRef } from "react";

type NocturnePatioOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type PatioOrb = {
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
  const s = Math.sin(n * 139.7 + 293.1) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60-120fps Nocturne Bistro French-Door & Warm Patio Fairy-Light Opening Animation.
 *
 * Preloads the tack-sharp photorealistic nocturnal bistro cafe facade photograph
 * (`/images/nocturne-cafe-patio-real.jpg`) so frame 1 is ultra-crisp with zero blur:
 * - Phase 1 (0.00 - 0.30): Warm amber bistro glow expands from the tapped
 *   coffee wax seal as deep espresso French bistro doors framed by a subtle
 *   champagne-gold cornice reveal the glowing nocturnal cafe facade.
 * - Peak (0.31): Section 2 mounts invisibly behind the closed bistro doors.
 * - Phase 2 (0.32 - 1.00): The twin espresso-and-brass French bistro doors
 *   part smoothly outward left & right, releasing warm patio fairy-light sparks
 *   and glowing amber light rays into the nocturnal cafe patio invitation.
 */
export function NocturnePatioOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: NocturnePatioOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bistroImgRef = useRef<HTMLImageElement | null>(null);
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  });

  // Preload tack-sharp 16:9 photorealistic nocturnal bistro facade on mount
  useEffect(() => {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/nocturne-cafe-patio-real.jpg";
    bistroImgRef.current = img;
  }, []);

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
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    };
    resize();
    window.addEventListener("resize", resize);

    const ox = origin ? origin.x : width * 0.5;
    const oy = origin ? origin.y : height * 0.54;
    const maxDim = Math.hypot(width, height);

    const orbs: PatioOrb[] = Array.from({ length: 42 }, (_, i) => {
      const ang = seeded(i + 17) * Math.PI * 2;
      const spd = 20 + seeded(i + 29) * 98;
      const hues = ["#FFF3CE", "#F4BF68", "#DE9C44", "#FFE4A6"];
      return {
        x: width * 0.5 + (seeded(i + 43) - 0.5) * width * 0.34,
        y: height * (0.24 + seeded(i + 59) * 0.58),
        vx: Math.cos(ang) * spd * 0.72,
        vy: -32 - seeded(i + 71) * 78,
        r: 2.0 + seeded(i + 89) * 4.2,
        phase: seeded(i + 101) * Math.PI * 2,
        color: hues[i % hues.length],
      };
    });

    const DURATION = 1460;
    let startTime: number | null = null;
    let peakFired = false;
    let rafId = 0;

    const drawBistroBackdrop = (
      img: HTMLImageElement,
      zoom: number,
      shiftX: number
    ) => {
      const iw = img.naturalWidth || 1376;
      const ih = img.naturalHeight || 768;
      const targetAspect = width / Math.max(1, height);
      const imgAspect = iw / Math.max(1, ih);

      let drawW: number;
      let drawH: number;
      if (imgAspect > targetAspect) {
        drawH = height * zoom;
        drawW = drawH * imgAspect;
      } else {
        drawW = width * zoom;
        drawH = drawW / imgAspect;
      }
      const dx = (width - drawW) * 0.5 + shiftX;
      const dy = (height - drawH) * 0.48;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    };

    const drawDoorPanel = (
      side: "left" | "right",
      panelX: number,
      panelW: number,
      alpha: number,
      zoom: number,
      slideDist: number
    ) => {
      const img = bistroImgRef.current;
      const hasPhoto = Boolean(img && img.complete && img.naturalWidth > 0);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.rect(panelX, 0, panelW + 1, height);
      ctx.clip();

      if (hasPhoto && img) {
        drawBistroBackdrop(img, zoom, side === "left" ? -slideDist : slideDist);
        // Subtle editorial vignette strictly along the parting door frame so the real facade stays crystal clear
        const glaze = ctx.createLinearGradient(panelX, 0, panelX + panelW, 0);
        if (side === "left") {
          glaze.addColorStop(0, "rgba(18, 12, 10, 0.36)");
          glaze.addColorStop(0.75, "rgba(18, 12, 10, 0.04)");
          glaze.addColorStop(1, "rgba(18, 12, 10, 0.34)");
        } else {
          glaze.addColorStop(0, "rgba(18, 12, 10, 0.34)");
          glaze.addColorStop(0.25, "rgba(18, 12, 10, 0.04)");
          glaze.addColorStop(1, "rgba(18, 12, 10, 0.36)");
        }
        ctx.fillStyle = glaze;
        ctx.fillRect(panelX, 0, panelW + 1, height);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, "#1D1512");
        bg.addColorStop(0.5, "#2C201B");
        bg.addColorStop(1, "#18110E");
        ctx.fillStyle = bg;
        ctx.fillRect(panelX, 0, panelW + 1, height);
      }

      // Top Striped Bistro Awning Valence (Deep Espresso & Champagne Gold)
      const awningH = Math.min(82, height * 0.095);
      const stripeW = Math.max(22, width / 26);
      const numStripes = Math.ceil((panelW + stripeW * 2) / stripeW);
      for (let i = -1; i < numStripes; i++) {
        const sx = panelX + i * stripeW;
        const isGold = i % 2 === 0;
        ctx.fillStyle = isGold ? "rgba(218, 179, 110, 0.88)" : "rgba(32, 23, 19, 0.96)";
        ctx.fillRect(sx, 0, stripeW + 0.5, awningH);
        // Scalloped awning hem
        ctx.beginPath();
        ctx.arc(sx + stripeW * 0.5, awningH, stripeW * 0.5, 0, Math.PI);
        ctx.fill();
      }
      // Subtle antique gold hem trim beneath scallops
      ctx.strokeStyle = "rgba(240, 202, 134, 0.78)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(panelX, awningH);
      ctx.lineTo(panelX + panelW, awningH);
      ctx.stroke();

      // Glowing hanging patio fairy-light string curving gently below awning
      const stringY = awningH + 22;
      ctx.strokeStyle = "rgba(220, 184, 120, 0.62)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(panelX, stringY - 4);
      ctx.quadraticCurveTo(panelX + panelW * 0.5, stringY + 18, panelX + panelW, stringY - 2);
      ctx.stroke();

      const bulbCount = Math.max(4, Math.floor(panelW / 72));
      for (let b = 0; b < bulbCount; b++) {
        const t = (b + 0.5) / bulbCount;
        const bx = panelX + t * panelW;
        const by = stringY - 3 + Math.sin(t * Math.PI) * 10;
        const bGlow = ctx.createRadialGradient(bx, by, 1, bx, by, 16);
        bGlow.addColorStop(0, "rgba(255, 246, 212, 0.98)");
        bGlow.addColorStop(0.35, "rgba(244, 190, 98, 0.55)");
        bGlow.addColorStop(1, "rgba(244, 190, 98, 0)");
        ctx.fillStyle = bGlow;
        ctx.beginPath();
        ctx.arc(bx, by, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Antique Brass French-Door Center Mullion & Door Handle
      const seamX = side === "left" ? panelX + panelW - 2 : panelX + 2;
      const brass = ctx.createLinearGradient(0, awningH, 0, height);
      brass.addColorStop(0, "rgba(176, 132, 66, 0.9)");
      brass.addColorStop(0.5, "rgba(244, 210, 144, 0.98)");
      brass.addColorStop(1, "rgba(156, 114, 54, 0.9)");
      ctx.strokeStyle = brass;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(seamX, awningH);
      ctx.lineTo(seamX, height);
      ctx.stroke();

      const innerX = side === "left" ? seamX - 12 : seamX + 12;
      ctx.strokeStyle = "rgba(229, 190, 120, 0.42)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(innerX, awningH + 16);
      ctx.lineTo(innerX, height - 18);
      ctx.stroke();

      const hX = side === "left" ? seamX - 24 : seamX + 18;
      const hH = Math.min(86, height * 0.11);
      const hY = (height - hH) * 0.52;
      ctx.fillStyle = brass;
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
      const slideDist = splitP * (halfW + 34);
      const panelAlpha = enterP * fadeEnd;
      const zoom = 1.06 - enterP * 0.04 + splitP * 0.05;

      // 1. Warm Golden Cafe Glow Spilling Through Parting Bistro Doors
      if (splitP > 0.01 && splitP < 0.98) {
        const spillAlpha = Math.sin(splitP * Math.PI) * 0.6 * fadeEnd;
        const spillW = Math.max(26, slideDist * 2.3);
        const sg = ctx.createLinearGradient(halfW - spillW * 0.5, 0, halfW + spillW * 0.5, 0);
        sg.addColorStop(0, "rgba(240, 184, 98, 0)");
        sg.addColorStop(0.5, `rgba(255, 232, 174, ${spillAlpha})`);
        sg.addColorStop(1, "rgba(240, 184, 98, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(halfW - spillW * 0.5, 0, spillW, height);
      }

      // 2. Twin Espresso Velvet Bistro French Doors
      if (panelAlpha > 0.01 && slideDist < halfW + 28) {
        drawDoorPanel("left", -slideDist, halfW, panelAlpha, zoom, slideDist);
        drawDoorPanel("right", halfW + slideDist, halfW, panelAlpha, zoom, slideDist);
      }

      // 3. Initial Warm Amber Seal Glow Pulse
      const pulseP = clamp01(p / 0.46);
      if (pulseP < 1) {
        const pulseEase = easeOutCubic(pulseP);
        const rOut = Math.max(18, 20 + pulseEase * maxDim * 0.52);
        const pulseAlpha = Math.sin(pulseP * Math.PI) * 0.5;
        const rad = ctx.createRadialGradient(ox, oy, 6, ox, oy, rOut);
        rad.addColorStop(0, `rgba(255, 236, 184, ${pulseAlpha})`);
        rad.addColorStop(0.45, `rgba(230, 174, 88, ${pulseAlpha * 0.48})`);
        rad.addColorStop(1, "rgba(204, 146, 62, 0)");
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Floating Warm Patio Fairy-Light Orbs Rising Along the Opening
      const orbEnv = clamp01((p - 0.16) / 0.22) * fadeEnd;
      if (orbEnv > 0.01) {
        const dt = Math.max(0, (elapsed - 160) / 1000);
        ctx.save();
        for (const o of orbs) {
          const px = o.x + o.vx * dt + Math.sin(o.phase + dt * 3.0) * 9;
          const py = o.y + o.vy * dt;
          const coreR = Math.max(1.4, o.r * (0.88 + 0.24 * Math.sin(o.phase + dt * 6)));
          const haloR = Math.max(7, coreR * 3.0);
          const g = ctx.createRadialGradient(px, py, 0.6, px, py, haloR);
          g.addColorStop(0, o.color);
          g.addColorStop(0.38, "rgba(242, 188, 100, 0.56)");
          g.addColorStop(1, "rgba(204, 146, 62, 0)");
          ctx.globalAlpha = orbEnv * 0.9;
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
