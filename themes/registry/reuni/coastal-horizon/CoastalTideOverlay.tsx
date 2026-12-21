"use client";

import React, { useEffect, useRef } from "react";

type CoastalTideOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onCoverPeak?: () => void;
  onComplete?: () => void;
};

type SprayParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  kind: "foam" | "gold" | "leaf";
  alpha: number;
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

/**
 * 60–120fps HTML5 Canvas Coastal Tide & Golden Horizon Opening Engine.
 * Zero DOM backdrop-filter overhead: renders 3 smooth multi-harmonic coastal wave
 * layers (Deep Slate Navy sea, Pale Sage mist, and Champagne-Gold / Ivory lacy foam)
 * plus a golden compass bearing shock-ring and drifting sea-spray & eucalyptus leaves.
 */
export function CoastalTideOverlay({
  active,
  origin,
  onCoverPeak,
  onComplete,
}: CoastalTideOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const peakFiredRef = useRef(false);
  const onPeakRef = useRef(onCoverPeak);
  const onDoneRef = useRef(onComplete);

  useEffect(() => {
    onPeakRef.current = onCoverPeak;
    onDoneRef.current = onComplete;
  }, [onCoverPeak, onComplete]);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    peakFiredRef.current = false;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ox = origin ? origin.x : W * 0.5;
    const oy = origin ? origin.y : H * 0.54;

    // Seed lightweight sea-spray, champagne gold glints & pale sage eucalyptus leaves
    const particles: SprayParticle[] = Array.from({ length: 38 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 38 + (i % 3) * 0.14;
      const speed = 1.4 + (i % 5) * 0.85;
      const kind: SprayParticle["kind"] =
        i % 5 === 0 ? "leaf" : i % 2 === 0 ? "gold" : "foam";
      return {
        x: ox + Math.cos(angle) * (10 + (i % 4) * 8),
        y: oy + Math.sin(angle) * (10 + (i % 4) * 8),
        vx: Math.cos(angle) * speed * (kind === "leaf" ? 1.35 : 1.1),
        vy: Math.sin(angle) * speed - (kind === "leaf" ? 0.9 : 0.4),
        size: kind === "leaf" ? 7 + (i % 4) * 2.2 : kind === "gold" ? 3.5 + (i % 3) * 1.4 : 2.8 + (i % 4) * 1.2,
        rot: angle,
        vrot: ((i % 2 === 0 ? 1 : -1) * (0.04 + (i % 4) * 0.015)),
        kind,
        alpha: 0.92,
      };
    });

    // Helper: draw one smooth harmonic coastal wave crest filling from yBase down to bottom
    const drawWaveBand = (
      yBase: number,
      amp: number,
      phase: number,
      freq: number,
      fillStyle: CanvasGradient | string,
      strokeGold?: string
    ) => {
      const steps = 28;
      ctx.beginPath();
      ctx.moveTo(0, H + 40);
      ctx.lineTo(0, yBase);
      for (let i = 0; i <= steps; i++) {
        const px = (i / steps) * W;
        const t = (i / steps) * Math.PI * freq;
        const wy =
          yBase +
          Math.sin(t + phase) * amp +
          Math.sin(t * 2.1 - phase * 1.3) * (amp * 0.34);
        ctx.lineTo(px, wy);
      }
      ctx.lineTo(W, H + 40);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();

      if (strokeGold) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const px = (i / steps) * W;
          const t = (i / steps) * Math.PI * freq;
          const wy =
            yBase +
            Math.sin(t + phase) * amp +
            Math.sin(t * 2.1 - phase * 1.3) * (amp * 0.34);
          if (i === 0) ctx.moveTo(px, wy);
          else ctx.lineTo(px, wy);
        }
        ctx.strokeStyle = strokeGold;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    };

    const TOTAL_MS = 1480;
    const PEAK_MS = 760;
    let startTime: number | null = null;
    let rafId = 0;

    const frame = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = Math.max(0, now - startTime);
      const p = Math.max(0, Math.min(1, elapsed / TOTAL_MS));

      ctx.clearRect(0, 0, W, H);

      // 1. Compass Bearing Shock-Ring & Golden Horizon Glow (0 -> 640ms)
      if (elapsed < 640) {
        const rp = Math.max(0, Math.min(1, elapsed / 640));
        const eased = easeOutQuart(rp);
        const maxR = Math.max(120, Math.hypot(W, H) * 0.56);
        const r1 = Math.max(26, 26 + eased * maxR);
        const r2 = Math.max(14, 14 + easeInOutCubic(rp) * (maxR * 0.72));

        // Warm champagne sunlit radial bloom
        const bloomAlpha = Math.max(0, Math.sin(rp * Math.PI) * 0.34);
        const radial = ctx.createRadialGradient(ox, oy, 8, ox, oy, Math.max(16, r1 * 0.9));
        radial.addColorStop(0, `rgba(246, 226, 178, ${bloomAlpha})`);
        radial.addColorStop(0.55, `rgba(199, 165, 107, ${bloomAlpha * 0.45})`);
        radial.addColorStop(1, "rgba(250, 248, 243, 0)");
        ctx.fillStyle = radial;
        ctx.fillRect(0, 0, W, H);

        // Outer compass bearing dashed ring
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(rp * 0.95);
        ctx.beginPath();
        ctx.setLineDash([7, 7]);
        ctx.arc(0, 0, r1 * 0.58, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(199, 165, 107, ${(1 - rp) * 0.85})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Inner crisp gold bearing circle + 4 cardinal ticks
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(0, 0, r2 * 0.46, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 253, 249, ${(1 - rp) * 0.78})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        const tickR = r2 * 0.46;
        for (let k = 0; k < 4; k++) {
          const a = (Math.PI / 2) * k;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (tickR - 8), Math.sin(a) * (tickR - 8));
          ctx.lineTo(Math.cos(a) * (tickR + 12), Math.sin(a) * (tickR + 12));
          ctx.strokeStyle = `rgba(224, 197, 146, ${(1 - rp) * 0.9})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Layered Coastal Ocean Tide Wash (rolls UP from bottom 160ms -> 780ms, recedes DOWN 780ms -> 1480ms)
      if (elapsed > 140) {
        const tideStart = 140;
        const tidePeak = 780;
        let crestProgress = 0; // 0 = below screen, 1 = completely covering top of screen
        let fadeOut = 1;

        if (elapsed <= tidePeak) {
          const up = Math.min(1, (elapsed - tideStart) / (tidePeak - tideStart));
          crestProgress = easeInOutCubic(up);
        } else {
          const down = Math.min(1, (elapsed - tidePeak) / (TOTAL_MS - tidePeak));
          crestProgress = 1 - easeInOutCubic(down);
          fadeOut = 1 - Math.pow(down, 1.8);
        }

        // Fire cover -> Section 2 swap seamlessly right at the luminous tide crest peak!
        if (!peakFiredRef.current && elapsed >= PEAK_MS) {
          peakFiredRef.current = true;
          onPeakRef.current?.();
        }

        const phase = elapsed * 0.0042;
        const topMargin = -84;
        const bottomStart = H + 70;
        const yMain = bottomStart - crestProgress * (bottomStart - topMargin);

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, fadeOut));

        // Back Layer: Luminous Ivory & Champagne-Gold Sea-Foam Crest leading the tide
        const foamGrad = ctx.createLinearGradient(0, yMain - 38, 0, yMain + 260);
        foamGrad.addColorStop(0, "rgba(255, 253, 249, 0.96)");
        foamGrad.addColorStop(0.45, "rgba(245, 236, 220, 0.92)");
        foamGrad.addColorStop(1, "rgba(218, 198, 168, 0.88)");
        drawWaveBand(
          yMain - 26,
          22,
          phase + 0.6,
          2.2,
          foamGrad,
          "rgba(224, 197, 146, 0.88)"
        );

        // Middle Layer: Pale Sage Coastal Sea-Mist Swell
        const sageGrad = ctx.createLinearGradient(0, yMain + 16, 0, H);
        sageGrad.addColorStop(0, "rgba(166, 187, 174, 0.9)");
        sageGrad.addColorStop(0.5, "rgba(128, 152, 140, 0.92)");
        sageGrad.addColorStop(1, "rgba(86, 110, 118, 0.94)");
        drawWaveBand(
          yMain + 24,
          19,
          phase * 1.18 + 2.1,
          2.6,
          sageGrad,
          "rgba(255, 253, 249, 0.72)"
        );

        // Front Layer: Deep Slate Navy Horizon Surf with Champagne-Gold Rim
        const navyGrad = ctx.createLinearGradient(0, yMain + 66, 0, H + 40);
        navyGrad.addColorStop(0, "rgba(56, 78, 98, 0.94)");
        navyGrad.addColorStop(0.55, "rgba(38, 54, 70, 0.97)");
        navyGrad.addColorStop(1, "rgba(26, 38, 50, 0.98)");
        drawWaveBand(
          yMain + 72,
          16,
          phase * 0.92 + 4.0,
          2.1,
          navyGrad,
          "rgba(199, 165, 107, 0.78)"
        );

        // Delicate sparkling foam bubbles riding along the leading wave crest
        for (let b = 0; b < 18; b++) {
          const bx = ((b + 0.4) / 18) * W + Math.sin(phase + b) * 14;
          const bt = (bx / W) * Math.PI * 2.2;
          const by =
            yMain -
            22 +
            Math.sin(bt + phase + 0.6) * 22 +
            ((b % 3) - 1) * 11;
          const br = 1.6 + (b % 3) * 1.3;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fillStyle = b % 2 === 0 ? "rgba(255, 253, 249, 0.85)" : "rgba(224, 197, 146, 0.85)";
          ctx.fill();
        }

        ctx.restore();
      }

      // 3. Drifting Eucalyptus Leaves, Champagne Gold Glints & Sea-Spray Particles
      for (const pt of particles) {
        pt.x += pt.vx * 1.55;
        pt.y += pt.vy * 1.55;
        pt.vy += 0.032; // gentle coastal breeze arc
        pt.vx *= 0.992;
        pt.rot += pt.vrot;
        const lifeAlpha = Math.max(0, 1 - Math.pow(p, 1.55)) * pt.alpha;
        if (lifeAlpha <= 0.01) continue;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = lifeAlpha;

        if (pt.kind === "leaf") {
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.size * 0.55, pt.size, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#8FA595";
          ctx.fill();
          ctx.strokeStyle = "rgba(250, 248, 243, 0.55)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(0, -pt.size * 0.8);
          ctx.lineTo(0, pt.size * 0.8);
          ctx.stroke();
        } else if (pt.kind === "gold") {
          const s = pt.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.35, -s * 0.35);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.35, s * 0.35);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.35, s * 0.35);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.35, -s * 0.35);
          ctx.closePath();
          ctx.fillStyle = "#E4C78D";
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
          ctx.fillStyle = "#FFFDF9";
          ctx.fill();
        }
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
        zIndex: 60,
        pointerEvents: "none",
      }}
    />
  );
}
