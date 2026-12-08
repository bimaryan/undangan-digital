"use client";

import React, { useEffect, useRef } from "react";

type NoirBallroomOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onDoorsClosed?: () => void;
  onComplete?: () => void;
};

type ChandelierSpark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  twinkle: number;
  alpha: number;
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

/**
 * 60–120fps Two-Layer Grand Art Deco Ballroom Doors & Crystal Chandelier Unveil Engine.
 * - Zero backdrop-filter lag, frame-1 clamped timestamps (zero negative gradient radii)
 * - Phase 1 (0 -> 480ms): Expanding Art Deco champagne-gold sunburst rays + stepped obsidian ballroom
 *   doors sweep smoothly shut to meet at center (triggering Section 2 behind the doors!)
 * - Phase 2 (540 -> 1580ms): The Grand Obsidian & Champagne-Gold Art Deco Ballroom Doors glide wide
 *   open LEFT & RIGHT, revealing the illuminated Warm Ivory gala invitation bathed in golden
 *   chandelier light beams and shimmering champagne sparkles!
 */
export function NoirBallroomOverlay({
  active,
  origin,
  onDoorsClosed,
  onComplete,
}: NoirBallroomOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const closedFiredRef = useRef(false);
  const onClosedRef = useRef(onDoorsClosed);
  const onDoneRef = useRef(onComplete);

  useEffect(() => {
    onClosedRef.current = onDoorsClosed;
    onDoneRef.current = onComplete;
  }, [onDoorsClosed, onComplete]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    closedFiredRef.current = false;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ox = origin ? origin.x : W * 0.5;
    const oy = origin ? origin.y : H * 0.54;

    const sparks: ChandelierSpark[] = Array.from({ length: 42 }, (_, i) => {
      const fromTop = i % 2 === 0;
      const angle = (Math.PI * 2 * i) / 42;
      return {
        x: fromTop ? (W * (0.12 + ((i * 37) % 76) / 100)) : ox + Math.cos(angle) * 14,
        y: fromTop ? -10 - (i % 6) * 24 : oy + Math.sin(angle) * 14,
        vx: fromTop ? ((i % 3) - 1) * 0.35 : Math.cos(angle) * (1.5 + (i % 4) * 0.8),
        vy: fromTop ? 1.4 + (i % 5) * 0.65 : Math.sin(angle) * (1.5 + (i % 4) * 0.8) - 0.5,
        size: 2.8 + (i % 4) * 1.4,
        twinkle: i * 0.9,
        alpha: 0.95,
      };
    });

    /**
     * Draws one half of the Grand Obsidian Black & Champagne Gold Art Deco Ballroom Door
     * with stepped geometric outer border, arched sunburst fanlight, and architectural vertical flutes.
     */
    const drawArtDecoDoorLeaf = (isLeft: boolean, shiftPx: number, alpha: number) => {
      const halfW = W / 2;
      const x0 = isLeft ? -shiftPx : halfW + shiftPx;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.beginPath();
      ctx.rect(x0, 0, halfW + 2, H);
      ctx.clip();

      // Matte Obsidian Black architectural door leaf with subtle satin sheen
      const leafGrad = ctx.createLinearGradient(x0, 0, x0 + halfW, H);
      leafGrad.addColorStop(0, "#1A1D22");
      leafGrad.addColorStop(0.5, "#111317");
      leafGrad.addColorStop(1, "#181B20");
      ctx.fillStyle = leafGrad;
      ctx.fillRect(x0, 0, halfW + 2, H);

      // Stepped Champagne Gold outer door frame
      const m = Math.max(14, Math.min(28, halfW * 0.08));
      const innerEdge = isLeft ? x0 + halfW - 6 : x0 + 6;
      const outerEdge = isLeft ? x0 + m : x0 + halfW - m;
      const minX = Math.min(innerEdge, outerEdge);
      const maxX = Math.max(innerEdge, outerEdge);

      ctx.strokeStyle = "rgba(212, 178, 114, 0.86)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(minX, m, maxX - minX, H - m * 2);

      ctx.strokeStyle = "rgba(212, 178, 114, 0.42)";
      ctx.lineWidth = 0.9;
      ctx.strokeRect(minX + 6, m + 6, Math.max(4, maxX - minX - 12), Math.max(4, H - m * 2 - 12));

      // Center Grand Ballroom Arch Sunburst split cleanly across the seam (x = W/2 when closed!)
      const archCenterX = isLeft ? x0 + halfW : x0;
      const archCenterY = H * 0.46;
      const archR = Math.min(W * 0.36, H * 0.28);

      // Concentric Art Deco gold arches
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const rr = Math.max(12, archR - rIdx * 12);
        ctx.beginPath();
        ctx.arc(archCenterX, archCenterY, rr, Math.PI, Math.PI * 2);
        ctx.strokeStyle = rIdx === 0 ? "rgba(223, 192, 134, 0.85)" : "rgba(207, 169, 104, 0.48)";
        ctx.lineWidth = rIdx === 0 ? 1.8 : 1.05;
        ctx.stroke();
      }

      // Sunburst rays radiating inside the arch dome
      const rayCount = 12;
      ctx.strokeStyle = "rgba(207, 169, 104, 0.42)";
      ctx.lineWidth = 1.0;
      for (let r = 0; r <= rayCount; r++) {
        const ang = Math.PI + (r / rayCount) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(archCenterX + Math.cos(ang) * 24, archCenterY + Math.sin(ang) * 24);
        ctx.lineTo(archCenterX + Math.cos(ang) * (archR - 24), archCenterY + Math.sin(ang) * (archR - 24));
        ctx.stroke();
      }

      // Architectural vertical flutes below the arch
      ctx.strokeStyle = "rgba(207, 169, 104, 0.34)";
      ctx.lineWidth = 1.1;
      const colStep = Math.max(24, halfW * 0.16);
      for (let c = 1; c <= 4; c++) {
        const cx = isLeft ? archCenterX - c * colStep : archCenterX + c * colStep;
        if (cx > minX + 10 && cx < maxX - 10) {
          ctx.beginPath();
          ctx.moveTo(cx, archCenterY);
          ctx.lineTo(cx, H - m - 12);
          ctx.stroke();
        }
      }

      // Luminous Champagne Gold inner door seam edge highlight
      ctx.fillStyle = "rgba(236, 206, 148, 0.85)";
      ctx.fillRect(isLeft ? x0 + halfW - 2 : x0, 0, 2, H);

      ctx.restore();
    };

    const TOTAL_MS = 1620;
    const CLOSE_END = 480;
    const HOLD_END = 620;
    let startTime: number | null = null;
    let rafId = 0;

    const frame = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = Math.max(0, now - startTime);
      const p = Math.max(0, Math.min(1, elapsed / TOTAL_MS));

      ctx.clearRect(0, 0, W, H);

      // 1. Expanding Art Deco Stepped Diamond Ring from Wax Seal (0 -> 520ms)
      if (elapsed < 520) {
        const rp = Math.max(0, Math.min(1, elapsed / 520));
        const maxR = Math.max(120, Math.hypot(W, H) * 0.5);
        const rad = Math.max(20, 24 + easeOutQuart(rp) * maxR * 0.56);

        const bloomAlpha = Math.max(0, Math.sin(rp * Math.PI) * 0.36);
        const radial = ctx.createRadialGradient(ox, oy, 8, ox, oy, Math.max(18, rad));
        radial.addColorStop(0, `rgba(244, 222, 174, ${bloomAlpha})`);
        radial.addColorStop(0.55, `rgba(207, 169, 104, ${bloomAlpha * 0.42})`);
        radial.addColorStop(1, "rgba(22, 24, 28, 0)");
        ctx.fillStyle = radial;
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(rp * 0.4);
        ctx.strokeStyle = `rgba(223, 192, 134, ${(1 - rp) * 0.92})`;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(0, -rad * 0.6);
        ctx.lineTo(rad * 0.6, 0);
        ctx.lineTo(0, rad * 0.6);
        ctx.lineTo(-rad * 0.6, 0);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // 2. Grand Art Deco Obsidian & Gold Ballroom Doors Choreography
      let doorShift = W * 0.55;
      let doorAlpha = 1;
      let chandelierGlow = 0;

      if (elapsed <= CLOSE_END) {
        const ct = Math.max(0, Math.min(1, elapsed / CLOSE_END));
        doorShift = (1 - easeInOutCubic(ct)) * (W * 0.54);
        doorAlpha = Math.min(1, ct * 1.6);
      } else if (elapsed <= HOLD_END) {
        doorShift = 0;
        doorAlpha = 1;
        chandelierGlow = ((elapsed - CLOSE_END) / (HOLD_END - CLOSE_END)) * 0.6;
        if (!closedFiredRef.current) {
          closedFiredRef.current = true;
          onClosedRef.current?.();
        }
      } else {
        if (!closedFiredRef.current) {
          closedFiredRef.current = true;
          onClosedRef.current?.();
        }
        const ot = Math.max(0, Math.min(1, (elapsed - HOLD_END) / (TOTAL_MS - HOLD_END)));
        doorShift = easeInOutCubic(ot) * (W * 0.58);
        doorAlpha = 1 - Math.pow(ot, 2.2);
        chandelierGlow = (1 - ot) * 0.62;
      }

      // Warm Golden Chandelier Light Beams shining through the parting ballroom doors!
      if (chandelierGlow > 0.01) {
        const beamR = Math.max(80, Math.hypot(W, H) * 0.58);
        const beamGrad = ctx.createRadialGradient(W * 0.5, H * 0.08, 12, W * 0.5, H * 0.34, beamR);
        beamGrad.addColorStop(0, `rgba(255, 244, 212, ${chandelierGlow})`);
        beamGrad.addColorStop(0.42, `rgba(218, 184, 118, ${chandelierGlow * 0.45})`);
        beamGrad.addColorStop(1, "rgba(218, 184, 118, 0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(0, 0, W, H);
      }

      // Draw Left & Right Grand Art Deco Ballroom Doors
      drawArtDecoDoorLeaf(true, doorShift, doorAlpha);
      drawArtDecoDoorLeaf(false, doorShift, doorAlpha);

      // 3. Shimmering Crystal Chandelier Gold Sparkles
      for (const sp of sparks) {
        sp.x += sp.vx * 1.4;
        sp.y += sp.vy * 1.4;
        sp.vy += 0.025;
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 0.012 + sp.twinkle);
        const lifeAlpha = Math.max(0, 1 - Math.pow(p, 1.55)) * sp.alpha * twinkle;
        if (lifeAlpha <= 0.01) continue;

        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.globalAlpha = lifeAlpha;
        const s = sp.size;
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.2);
        ctx.lineTo(s * 0.3, -s * 0.3);
        ctx.lineTo(s * 1.2, 0);
        ctx.lineTo(s * 0.3, s * 0.3);
        ctx.lineTo(0, s * 1.2);
        ctx.lineTo(-s * 0.3, s * 0.3);
        ctx.lineTo(-s * 1.2, 0);
        ctx.lineTo(-s * 0.3, -s * 0.3);
        ctx.closePath();
        ctx.fillStyle = "#F0D59C";
        ctx.fill();
        ctx.restore();
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        onDoneRef.current?.();
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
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
        height: "100dvh",
        zIndex: 62,
        pointerEvents: "none",
      }}
    />
  );
}
