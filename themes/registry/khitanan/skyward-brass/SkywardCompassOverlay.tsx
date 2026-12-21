"use client";

import React, { useEffect, useRef } from "react";

type SkywardCompassOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type SkySpark = {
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
  const s = Math.sin(n * 193.1 + 409.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60–120fps Hardware-Accelerated Sky Slate Aviation Map Folios & Rotating Brass Compass Dial.
 *
 * Distinctive opening sequence tailored to Skyward & Brass:
 * - Phase 1 (0.00 - 0.30): Warm golden sunset & compass-ring pulse blooms from the tapped
 *   antique brass compass seal as twin Sky-Slate Aviation Chart Folios (inlaid with latitude
 *   meridians, dashed golden flight routes, brass corner rivets, and a rotating central
 *   astrolabe compass rose) glide seamlessly into frame.
 * - Peak (0.31): Section 2 mounts behind the closed aviation chart folios.
 * - Phase 2 (0.32 - 1.00): As the twin sky-slate folios part left & right, golden horizon
 *   sunbeams stream across the viewport while a graceful antique-brass vintage biplane
 *   banks upward through soft paper clouds & twinkling brass compass sparks!
 */
export function SkywardCompassOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: SkywardCompassOverlayProps) {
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

    const ox = origin ? origin.x : width * 0.58;
    const oy = origin ? origin.y : height * 0.44;
    const maxDim = Math.hypot(width, height);

    const sparks: SkySpark[] = Array.from({ length: 42 }, (_, i) => {
      const ang = seeded(i + 23) * Math.PI * 2;
      const spd = 26 + seeded(i + 47) * 92;
      const palette = ["#FFFBF0", "#E8CA86", "#C49A4C", "#B8CEDE"];
      return {
        x: width * 0.5 + (seeded(i + 61) - 0.5) * width * 0.36,
        y: height * (0.2 + seeded(i + 83) * 0.62),
        vx: Math.cos(ang) * spd * 0.8,
        vy: -26 - seeded(i + 101) * 68,
        r: 1.8 + seeded(i + 119) * 3.4,
        phase: seeded(i + 137) * Math.PI * 2,
        color: palette[i % palette.length],
      };
    });

    const DURATION = 1520;
    let startTime: number | null = null;
    let peakFired = false;
    let rafId = 0;

    const drawChartFolio = (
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

      // 1. Rich Sky Slate Blue Matte Folio Gradient
      const folioGrad = ctx.createLinearGradient(panelX, 0, panelX + panelW, height);
      if (side === "left") {
        folioGrad.addColorStop(0, "#3D556A");
        folioGrad.addColorStop(0.5, "#506C84");
        folioGrad.addColorStop(1, "#324759");
      } else {
        folioGrad.addColorStop(0, "#425C72");
        folioGrad.addColorStop(0.52, "#547189");
        folioGrad.addColorStop(1, "#344A5D");
      }
      ctx.fillStyle = folioGrad;
      ctx.fillRect(panelX, 0, panelW + 1, height);

      // 2. Vintage Latitude & Longitude Cartography Graticule Grid
      ctx.strokeStyle = "rgba(222, 192, 126, 0.16)";
      ctx.lineWidth = 0.85;
      const step = Math.max(54, Math.min(82, panelW * 0.18));
      for (let gx = panelX + step * 0.5; gx < panelX + panelW; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = step * 0.5; gy < height; gy += step) {
        ctx.beginPath();
        ctx.moveTo(panelX, gy);
        ctx.lineTo(panelX + panelW, gy);
        ctx.stroke();
      }

      // 3. Dashed Golden Aviation Flight-Route Arcs
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(228, 196, 128, 0.42)";
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      if (side === "left") {
        ctx.moveTo(panelX + panelW * 0.12, height * 0.78);
        ctx.quadraticCurveTo(panelX + panelW * 0.48, height * 0.36, panelX + panelW, height * 0.48);
      } else {
        ctx.moveTo(panelX, height * 0.48);
        ctx.quadraticCurveTo(panelX + panelW * 0.52, height * 0.24, panelX + panelW * 0.88, height * 0.18);
      }
      ctx.stroke();
      ctx.restore();

      // 4. Warm Cognac Leather Outer Binding Strip + Antique Brass Frame & Corner Rivets
      const bindW = Math.max(12, panelW * 0.05);
      const bindX = side === "left" ? panelX : panelX + panelW - bindW;
      const leatherGrad = ctx.createLinearGradient(bindX, 0, bindX + bindW, 0);
      leatherGrad.addColorStop(0, "#6E4327");
      leatherGrad.addColorStop(0.5, "#8E5B39");
      leatherGrad.addColorStop(1, "#5A351E");
      ctx.fillStyle = leatherGrad;
      ctx.fillRect(bindX, 0, bindW, height);

      const pad = Math.max(18, panelW * 0.085);
      ctx.strokeStyle = "rgba(220, 186, 114, 0.54)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(panelX + pad, pad, Math.max(20, panelW - pad * 2), height - pad * 2);

      // Brass corner rivets
      const corners = [
        [panelX + pad + 10, pad + 10],
        [panelX + panelW - pad - 10, pad + 10],
        [panelX + pad + 10, height - pad - 10],
        [panelX + panelW - pad - 10, height - pad - 10],
      ];
      ctx.fillStyle = "#DFBE78";
      for (const [rx, ry] of corners) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Sweeping Warm Golden Horizon Sheen
      const sheenShift = progress * panelW * 0.56;
      const sx0 =
        side === "left" ? panelX + panelW * 0.22 - sheenShift : panelX + panelW * 0.28 + sheenShift;
      const sheenGrad = ctx.createLinearGradient(sx0 - 110, 0, sx0 + 170, height * 0.78);
      sheenGrad.addColorStop(0, "rgba(252, 232, 182, 0)");
      sheenGrad.addColorStop(0.5, "rgba(252, 232, 182, 0.16)");
      sheenGrad.addColorStop(1, "rgba(252, 232, 182, 0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(panelX, 0, panelW, height);

      // 6. Antique Brass Beveled Seam & Rotating Split Astrolabe Compass Dial
      const seamX = side === "left" ? panelX + panelW : panelX;
      const trimGrad = ctx.createLinearGradient(seamX - 5, 0, seamX + 5, 0);
      trimGrad.addColorStop(0, "rgba(138, 102, 42, 0.45)");
      trimGrad.addColorStop(0.5, "rgba(236, 206, 138, 0.96)");
      trimGrad.addColorStop(1, "rgba(138, 102, 42, 0.45)");
      ctx.fillStyle = trimGrad;
      ctx.fillRect(side === "left" ? seamX - 3.5 : seamX, 0, 3.5, height);

      const medR = Math.min(width, height) * 0.095;
      const medY = height * 0.48;
      const spin = progress * Math.PI * 0.45;

      ctx.save();
      ctx.translate(seamX, medY);
      ctx.rotate(spin);

      // Outer graduated compass bezel
      ctx.strokeStyle = "rgba(232, 200, 128, 0.92)";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, medR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(220, 186, 114, 0.55)";
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(0, 0, medR * 0.82, 0, Math.PI * 2);
      ctx.stroke();

      // 16 degree ticks
      for (let t = 0; t < 16; t++) {
        const a = (t / 16) * Math.PI * 2;
        const inner = t % 4 === 0 ? medR * 0.72 : medR * 0.84;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * medR, Math.sin(a) * medR);
        ctx.stroke();
      }

      // 8-point Antique Brass Compass Star
      ctx.fillStyle = "rgba(228, 194, 118, 0.28)";
      ctx.strokeStyle = "rgba(242, 214, 148, 0.96)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 - Math.PI * 0.5;
        const rTip = k % 2 === 0 ? medR * 0.68 : medR * 0.42;
        const aMid = a + Math.PI / 8;
        const rIn = medR * 0.16;
        if (k === 0) ctx.moveTo(Math.cos(a) * rTip, Math.sin(a) * rTip);
        else ctx.lineTo(Math.cos(a) * rTip, Math.sin(a) * rTip);
        ctx.lineTo(Math.cos(aMid) * rIn, Math.sin(aMid) * rIn);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    };

    const drawGlidingBiplane = (x: number, y: number, scale: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(-0.22);
      ctx.scale(scale, scale);
      ctx.fillStyle = "#F5DFAA";
      ctx.strokeStyle = "#8C6424";
      ctx.lineWidth = 1.2;
      // Top wing
      ctx.beginPath();
      ctx.roundRect(-24, -12, 46, 5.5, 2.5);
      ctx.fill();
      ctx.stroke();
      // Fuselage
      ctx.beginPath();
      ctx.moveTo(-28, -2);
      ctx.lineTo(18, -5);
      ctx.quadraticCurveTo(25, -2, 22, 3);
      ctx.lineTo(-24, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Bottom wing
      ctx.beginPath();
      ctx.roundRect(-16, 2, 38, 4.5, 2);
      ctx.fill();
      ctx.stroke();
      // Tail fin
      ctx.beginPath();
      ctx.moveTo(-26, -2);
      ctx.lineTo(-30, -10);
      ctx.lineTo(-22, -7);
      ctx.lineTo(-20, -2);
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

      // Phase 1: Warm golden horizon & compass pulse from tapped wax seal
      if (p < 0.42) {
        const rp = easeOutCubic(p / 0.42);
        const radius = Math.max(24, rp * maxDim * 0.84);
        const glowAlpha = (1 - rp) * 0.44;
        const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
        grad.addColorStop(0, `rgba(255, 248, 232, ${glowAlpha * 1.15})`);
        grad.addColorStop(0.42, `rgba(218, 178, 98, ${glowAlpha * 0.72})`);
        grad.addColorStop(1, "rgba(74, 102, 126, 0)");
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

      // Warm golden sunrise light streaming through the parting map folios
      if (p >= 0.3 && p < 0.94) {
        const gapP = clamp01((p - 0.3) / 0.58);
        const beamAlpha = Math.sin(gapP * Math.PI) * 0.4;
        const beamW = Math.max(46, slide * 2.15);
        const beamGrad = ctx.createLinearGradient(halfW - beamW * 0.5, 0, halfW + beamW * 0.5, 0);
        beamGrad.addColorStop(0, "rgba(247, 243, 234, 0)");
        beamGrad.addColorStop(0.5, `rgba(252, 234, 188, ${beamAlpha})`);
        beamGrad.addColorStop(1, "rgba(247, 243, 234, 0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(halfW - beamW * 0.5, 0, beamW, height);
      }

      if (doorAlpha > 0.01) {
        drawChartFolio("left", -slide, halfW, doorAlpha, p);
        drawChartFolio("right", halfW + slide, halfW, doorAlpha, p);
      }

      // Graceful vintage biplane banking upward across the opening sunbeam!
      if (p >= 0.34 && p < 0.92) {
        const fp = clamp01((p - 0.34) / 0.58);
        const fe = easeOutCubic(fp);
        const bx = width * (0.28 + fe * 0.44);
        const by = height * (0.58 - fe * 0.28);
        const bAlpha = Math.sin(fp * Math.PI) * 0.88;
        drawGlidingBiplane(bx, by, Math.max(0.85, Math.min(1.25, width / 920)), bAlpha);
      }

      // Twinkling brass compass sparks & cloud motes
      if (p > 0.22) {
        const dp = clamp01((p - 0.22) / 0.78);
        const dustAlpha = dp < 0.2 ? dp / 0.2 : 1 - (dp - 0.2) / 0.8;
        const dt = (elapsed - DURATION * 0.22) / 1000;
        ctx.save();
        for (const s of sparks) {
          const x = s.x + s.vx * dt + Math.sin(dt * 2.8 + s.phase) * 9;
          const y = s.y + s.vy * dt;
          const twinkle = 0.55 + 0.45 * Math.sin(dt * 6.0 + s.phase);
          ctx.globalAlpha = clamp01(dustAlpha * twinkle * 0.9);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(x, y, s.r * 0.75, 0, Math.PI * 2);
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

  return <canvas ref={canvasRef} className="swb-compass-canvas" aria-hidden="true" />;
}
