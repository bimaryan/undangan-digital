"use client";

import React, { useEffect, useRef } from "react";

type OttomanCourtyardOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsPeak?: () => void;
  onComplete?: () => void;
};

type CourtyardPetal = {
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
  const s = Math.sin(n * 179.7 + 293.3) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60–120fps Hardware-Accelerated Iznik Cobalt & Turquoise Ottoman Courtyard Doors.
 *
 * Pure Retina Ottoman Islamic architecture:
 * - Phase 1 (0.00 - 0.30): Golden dawn sunlight radiates from the tapped gold dome wax seal
 *   as twin Iznik Cobalt doors inlaid with turquoise 8-point Iznik geometric tiles, gilded
 *   Ottoman tulip medallions, and a split central Blue Mosque Dome & Crescent emblem close in.
 * - Peak (0.31): Section 2 mounts behind the closed Ottoman courtyard doors.
 * - Phase 2 (0.32 - 1.00): The twin Iznik doors sweep smoothly apart left & right, releasing
 *   Bosphorus morning sunbeams, coral tulip petals, and turquoise-gold ceramic sparkles onto
 *   the Porcelain White khitanan sheet.
 */
export function OttomanCourtyardOverlay({
  active,
  origin,
  onDoorsPeak,
  onComplete,
}: OttomanCourtyardOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const peakRef = useRef(onDoorsPeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onDoorsPeak;
    completeRef.current = onComplete;
  }, [onDoorsPeak, onComplete]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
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

    const particles: CourtyardPetal[] = Array.from({ length: 48 }, (_, i) => {
      const ang = (i / 48) * Math.PI * 2 + seeded(i * 3.1) * 0.4;
      const spd = 75 + seeded(i * 7.3) * 190;
      const isPetal = i % 3 === 0;
      return {
        x: vw * 0.5 + (seeded(i * 11.7) - 0.5) * 44,
        y: vh * 0.5 + (seeded(i * 13.1) - 0.5) * vh * 0.54,
        vx: Math.cos(ang) * spd * (0.45 + seeded(i * 5.9)),
        vy: Math.sin(ang) * spd * 0.42 - 18,
        r: isPetal ? 4.4 + seeded(i * 17.3) * 3.6 : 1.7 + seeded(i * 19.1) * 2.5,
        phase: seeded(i * 23.3) * Math.PI * 2,
        color: isPetal
          ? i % 6 === 0
            ? "#E47A65"
            : "#D25B47"
          : i % 2 === 0
            ? "#F2D488"
            : "#7BC6DB",
        isPetal,
      };
    });

    const drawIznikStar = (x: number, y: number, r: number, strokeAlpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = `rgba(116, 194, 214, ${strokeAlpha})`;
      ctx.lineWidth = 1.0;
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = `rgba(232, 202, 126, ${strokeAlpha * 0.92})`;
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(218, 102, 80, ${strokeAlpha * 0.85})`;
      ctx.fill();
      ctx.restore();
    };

    const drawDoorPanel = (side: "left" | "right", shiftX: number, opacity: number) => {
      const halfW = vw * 0.5 + 4;
      const x0 = side === "left" ? -shiftX : vw * 0.5 + shiftX;

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.rect(x0, 0, halfW, vh);
      ctx.clip();

      // Rich Iznik Cobalt & Deep Bosphorus panel gradient
      const grad = ctx.createLinearGradient(x0, 0, x0 + halfW, vh);
      if (side === "left") {
        grad.addColorStop(0, "#152B47");
        grad.addColorStop(0.54, "#1F3F66");
        grad.addColorStop(1, "#2A547A");
      } else {
        grad.addColorStop(0, "#2A547A");
        grad.addColorStop(0.46, "#1F3F66");
        grad.addColorStop(1, "#152B47");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x0, 0, halfW, vh);

      // Subtle Iznik ceramic 8-point star geometric tile lattice
      const cell = Math.max(70, Math.min(108, vw * 0.1));
      const startX = Math.floor(x0 / cell) * cell;
      for (let gx = startX; gx < x0 + halfW + cell; gx += cell) {
        for (let gy = cell * 0.5; gy < vh + cell; gy += cell) {
          drawIznikStar(gx, gy, cell * 0.23, 0.18);
        }
      }

      // Recessed inner gilded frame + turquoise pinstripe
      const pad = Math.max(16, Math.min(34, vw * 0.032));
      ctx.strokeStyle = "rgba(232, 202, 126, 0.52)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x0 + pad, pad, halfW - pad * 2, vh - pad * 2);

      ctx.strokeStyle = "rgba(116, 194, 214, 0.32)";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(x0 + pad + 7, pad + 7, halfW - (pad + 7) * 2, vh - (pad + 7) * 2);

      // Polished gold vertical meeting stile
      const seamX = side === "left" ? x0 + halfW - 3 : x0 + 3;
      const seamGrad = ctx.createLinearGradient(0, 0, 0, vh);
      seamGrad.addColorStop(0, "rgba(232, 202, 126, 0.28)");
      seamGrad.addColorStop(0.5, "rgba(255, 240, 196, 0.92)");
      seamGrad.addColorStop(1, "rgba(232, 202, 126, 0.28)");
      ctx.fillStyle = seamGrad;
      ctx.fillRect(seamX - 1.5, 0, 3, vh);

      // Central Split Ottoman Pointed Arch & Blue Mosque Dome Gold Medallion
      const cx = side === "left" ? x0 + halfW : x0;
      const cy = vh * 0.5;
      const rMed = Math.max(66, Math.min(104, Math.min(vw, vh) * 0.145));

      ctx.save();
      ctx.translate(cx, cy);

      // Medallion cobalt-turquoise glowing disk
      const diskGrad = ctx.createRadialGradient(0, -rMed * 0.12, rMed * 0.08, 0, 0, rMed);
      diskGrad.addColorStop(0, "#3D7E94");
      diskGrad.addColorStop(0.65, "#1E3E63");
      diskGrad.addColorStop(1, "#12263F");
      ctx.beginPath();
      ctx.arc(0, 0, rMed, 0, Math.PI * 2);
      ctx.fillStyle = diskGrad;
      ctx.fill();

      // Double polished-gold rings
      ctx.strokeStyle = "#E8CA7E";
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, rMed * 0.86, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(128, 204, 224, 0.65)";
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // Pointed Ottoman dome & crescent emblem inside medallion
      const dm = rMed * 0.42;
      ctx.strokeStyle = "#F5E2AE";
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.arc(0, dm * 0.22, dm * 0.72, Math.PI, 0, false);
      ctx.closePath();
      ctx.fillStyle = "rgba(116, 194, 214, 0.26)";
      ctx.fill();
      ctx.stroke();

      // Courtyard base under dome
      ctx.strokeRect(-dm * 0.82, dm * 0.22, dm * 1.64, dm * 0.42);
      // Crescent spire
      ctx.beginPath();
      ctx.moveTo(0, -dm * 0.5);
      ctx.lineTo(0, -dm * 0.84);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -dm * 0.96, dm * 0.14, 0.2 * Math.PI, 1.8 * Math.PI);
      ctx.stroke();

      // Coral tulip dots flanking dome
      ctx.fillStyle = "#E47A65";
      ctx.beginPath();
      ctx.arc(-dm * 0.96, dm * 0.44, dm * 0.12, 0, Math.PI * 2);
      ctx.arc(dm * 0.96, dm * 0.44, dm * 0.12, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      ctx.restore();
    };

    const totalMs = prefersReduced ? 360 : 1280;
    const startTs = performance.now();
    let peakFired = false;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTs;
      const p = clamp01(elapsed / totalMs);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // Phase 1 (0.00 - 0.30): Doors close & dawn sunbeam radiates from wax seal
      if (p < 0.30) {
        const t = easeOutCubic(p / 0.30);
        const shift = (1 - t) * (vw * 0.54);

        const glowR = 44 + t * Math.max(vw, vh) * 0.52;
        const glow = ctx.createRadialGradient(ox, oy, 4, ox, oy, glowR);
        glow.addColorStop(0, `rgba(255, 244, 206, ${0.72 * (1 - t * 0.35)})`);
        glow.addColorStop(0.45, `rgba(116, 194, 214, ${0.28 * (1 - t * 0.4)})`);
        glow.addColorStop(1, "rgba(21, 43, 71, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, vw, vh);

        drawDoorPanel("left", shift, Math.min(1, t * 1.35));
        drawDoorPanel("right", shift, Math.min(1, t * 1.35));
      } else {
        // Trigger section mount at peak closure
        if (!peakFired) {
          peakFired = true;
          peakRef.current?.();
        }

        // Phase 2 (0.30 - 1.00): Twin Iznik doors glide apart with Bosphorus morning light & tulip petals
        const openP = clamp01((p - 0.33) / 0.67);
        const eased = easeInOutQuart(openP);
        const shift = eased * (vw * 0.56);
        const doorAlpha = clamp01(1 - Math.max(0, (openP - 0.72) / 0.28));

        // Golden dawn courtyard light band streaming through opening
        const beamW = Math.max(18, shift * 1.9);
        const beamAlpha = Math.sin(openP * Math.PI) * 0.56;
        if (beamAlpha > 0.01) {
          const beam = ctx.createLinearGradient(vw * 0.5 - beamW, 0, vw * 0.5 + beamW, 0);
          beam.addColorStop(0, "rgba(232, 202, 126, 0)");
          beam.addColorStop(0.5, `rgba(255, 245, 214, ${beamAlpha})`);
          beam.addColorStop(1, "rgba(232, 202, 126, 0)");
          ctx.fillStyle = beam;
          ctx.fillRect(vw * 0.5 - beamW, 0, beamW * 2, vh);
        }

        if (doorAlpha > 0.01) {
          drawDoorPanel("left", shift, doorAlpha);
          drawDoorPanel("right", shift, doorAlpha);
        }

        // Drifting coral tulip petals & turquoise-gold sparkles
        const dt = openP;
        const pAlpha = Math.sin(clamp01(openP * 1.08) * Math.PI) * 0.92;
        if (pAlpha > 0.02) {
          for (const pt of particles) {
            const px = pt.x + pt.vx * dt;
            const py = pt.y + pt.vy * dt + 42 * dt * dt;
            ctx.save();
            ctx.globalAlpha = pAlpha;
            ctx.translate(px, py);
            if (pt.isPetal) {
              ctx.rotate(pt.phase + dt * 3.4);
              ctx.fillStyle = pt.color;
              ctx.beginPath();
              ctx.ellipse(0, 0, pt.r * 1.35, pt.r * 0.64, 0, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = pt.color;
              ctx.beginPath();
              ctx.arc(0, 0, pt.r, 0, Math.PI * 2);
              ctx.fill();
            }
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

  return <canvas ref={canvasRef} className="otc-courtyard-canvas" aria-hidden="true" />;
}
