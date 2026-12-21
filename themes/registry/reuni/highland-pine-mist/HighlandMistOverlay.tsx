"use client";

import React, { useEffect, useRef } from "react";

type HighlandMistOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onStartEmerge?: () => void;
  onComplete?: () => void;
};

type PineTree = {
  xFrac: number;
  h: number;
  w: number;
  tiers: number;
  shade: number;
};

type MistParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  kind: "needle" | "gold" | "mist";
  alpha: number;
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Deterministic ridged multifractal alpine elevation profile (0..1)
 * Produces realistic craggy alpine mountain peaks, ridges, and saddles — never flat sine blobs!
 */
function sampleAlpineRidge(u: number, seed: number): number {
  const ridged = (x: number) => 1.0 - Math.abs(Math.sin(x));
  const o1 = ridged(u * 3.1 + seed) * 0.52;
  const o2 = ridged(u * 6.7 + seed * 1.9 + 1.2) * 0.27;
  const o3 = ridged(u * 13.9 + seed * 3.1 + 0.5) * 0.13;
  const o4 = ridged(u * 27.3 + seed * 4.7 + 2.1) * 0.06;
  const valleyDip = 0.72 + 0.28 * Math.sin(u * Math.PI); // taller framing shoulders / central massif
  return Math.max(0, Math.min(1, (o1 + o2 + o3 + o4) * valleyDip));
}

function buildRidgePoints(
  W: number,
  baseY: number,
  peakAmp: number,
  seed: number,
  steps = 72
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const elev = sampleAlpineRidge(u, seed);
    pts.push({
      x: u * W,
      y: baseY - elev * peakAmp,
    });
  }
  return pts;
}

function interpolateRidgeY(pts: Array<{ x: number; y: number }>, xFrac: number): number {
  const idxF = Math.max(0, Math.min(1, xFrac)) * (pts.length - 1);
  const i0 = Math.floor(idxF);
  const i1 = Math.min(pts.length - 1, i0 + 1);
  const frac = idxF - i0;
  return pts[i0].y * (1 - frac) + pts[i1].y * frac;
}

/**
 * Draws a realistic layered conifer pine tree silhouette anchored at (cx, baseY).
 */
function drawPineSilhouette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  height: number,
  halfWidth: number,
  tiers: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  // Top spire tip
  const topY = baseY - height;
  ctx.moveTo(cx, topY);
  // Right ragged pine boughs going down
  for (let t = 1; t <= tiers; t++) {
    const tf = t / tiers;
    const tierY = topY + height * tf;
    const w = halfWidth * (0.28 + 0.76 * Math.pow(tf, 0.85));
    const inset = w * 0.42;
    ctx.lineTo(cx + w, tierY);
    if (t < tiers) {
      ctx.lineTo(cx + inset, tierY - height * 0.035);
    }
  }
  // Trunk base
  ctx.lineTo(cx + halfWidth * 0.16, baseY + 6);
  ctx.lineTo(cx - halfWidth * 0.16, baseY + 6);
  // Left ragged pine boughs going up
  for (let t = tiers; t >= 1; t--) {
    const tf = t / tiers;
    const tierY = topY + height * tf;
    const w = halfWidth * (0.28 + 0.76 * Math.pow(tf, 0.85));
    const inset = w * 0.42;
    if (t < tiers) {
      ctx.lineTo(cx - inset, tierY - height * 0.035);
    }
    ctx.lineTo(cx - w, tierY);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Two-Layer 60–120fps Realistic Alpine Mountain & Emerging Invitation Engine:
 * - Back Canvas (z-index: 54): Sunlit golden highland sky + 3 distant craggy misty mountain ranges
 * - Middle Layer (z-index: 58, in parent): The Warm Ivory invitation card rising OUT FROM BEHIND the mountains!
 * - Front Canvas (z-index: 62): Foreground dark pine-forested mountain ridges, sunlit bronze contour lines,
 *   soft atmospheric valley fog banks, and drifting pine needles — receding cleanly as the card emerges!
 */
export function HighlandMistOverlay({
  active,
  origin,
  onStartEmerge,
  onComplete,
}: HighlandMistOverlayProps) {
  const backCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const emergeFiredRef = useRef(false);
  const onEmergeRef = useRef(onStartEmerge);
  const onDoneRef = useRef(onComplete);

  useEffect(() => {
    onEmergeRef.current = onStartEmerge;
    onDoneRef.current = onComplete;
  }, [onStartEmerge, onComplete]);

  useEffect(() => {
    if (!active) return;
    const backCanvas = backCanvasRef.current;
    const frontCanvas = frontCanvasRef.current;
    if (!backCanvas || !frontCanvas) return;
    const bCtx = backCanvas.getContext("2d");
    const fCtx = frontCanvas.getContext("2d");
    if (!bCtx || !fCtx) return;

    emergeFiredRef.current = false;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = window.innerWidth;
    const H = window.innerHeight;
    backCanvas.width = Math.round(W * dpr);
    backCanvas.height = Math.round(H * dpr);
    frontCanvas.width = Math.round(W * dpr);
    frontCanvas.height = Math.round(H * dpr);
    bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ox = origin ? origin.x : W * 0.5;
    const oy = origin ? origin.y : H * 0.55;

    // Pre-generate realistic pine forest trees lining the 2 foreground mountain ridges
    const midRidgeTrees: PineTree[] = Array.from({ length: 42 }, (_, i) => ({
      xFrac: (i + ((i * 37) % 10) * 0.08) / 42,
      h: 22 + ((i * 19) % 18),
      w: 7 + ((i * 11) % 6),
      tiers: 3 + (i % 2),
      shade: i % 3,
    }));

    const frontRidgeTrees: PineTree[] = Array.from({ length: 34 }, (_, i) => ({
      xFrac: (i + ((i * 23) % 10) * 0.07) / 34,
      h: 34 + ((i * 29) % 28),
      w: 11 + ((i * 13) % 8),
      tiers: 4 + (i % 2),
      shade: i % 3,
    }));

    // Soft atmospheric valley mist puffs
    const fogPuffs = Array.from({ length: 12 }, (_, i) => ({
      xFrac: (i + 0.3) / 12,
      yOffset: ((i % 3) - 1) * 28,
      rx: Math.max(110, W * (0.14 + (i % 4) * 0.035)),
      ry: 38 + (i % 3) * 16,
      speed: (i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 6),
      alpha: 0.24 + (i % 3) * 0.08,
    }));

    const particles: MistParticle[] = Array.from({ length: 34 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 34 + (i % 3) * 0.14;
      const speed = 1.25 + (i % 5) * 0.72;
      const kind: MistParticle["kind"] =
        i % 4 === 0 ? "needle" : i % 2 === 0 ? "gold" : "mist";
      return {
        x: ox + Math.cos(angle) * (10 + (i % 4) * 8),
        y: oy + Math.sin(angle) * (10 + (i % 4) * 8),
        vx: Math.cos(angle) * speed * 1.1,
        vy: Math.sin(angle) * speed - (kind === "needle" ? 0.8 : 0.45),
        size: kind === "needle" ? 9 + (i % 4) * 2 : kind === "gold" ? 3.5 + (i % 3) * 1.3 : 3.6 + (i % 4) * 1.4,
        rot: angle,
        vrot: (i % 2 === 0 ? 1 : -1) * (0.035 + (i % 4) * 0.014),
        kind,
        alpha: 0.9,
      };
    });

    const drawMountainPolygon = (
      ctx: CanvasRenderingContext2D,
      pts: Array<{ x: number; y: number }>,
      fill: CanvasGradient | string,
      sunlitRim?: string
    ) => {
      ctx.beginPath();
      ctx.moveTo(0, H + 120);
      for (const pt of pts) ctx.lineTo(pt.x, pt.y);
      ctx.lineTo(W, H + 120);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();

      if (sunlitRim) {
        // Paint subtle sunlit highlight ONLY along sun-facing ascending slopes (realistic mountain light!)
        ctx.strokeStyle = sunlitRim;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        for (let i = 1; i < pts.length; i++) {
          if (pts[i].y < pts[i - 1].y) {
            ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
            ctx.lineTo(pts[i].x, pts[i].y);
          }
        }
        ctx.stroke();
      }
    };

    const drawFogLayer = (
      ctx: CanvasRenderingContext2D,
      baseY: number,
      driftSec: number,
      globalAlpha: number
    ) => {
      ctx.save();
      for (const puff of fogPuffs) {
        const px = ((puff.xFrac * W + driftSec * puff.speed) % (W + puff.rx * 2) + (W + puff.rx * 2)) % (W + puff.rx * 2) - puff.rx;
        const py = baseY + puff.yOffset;
        const r = Math.max(24, puff.rx);
        const grad = ctx.createRadialGradient(px, py, 6, px, py, r);
        grad.addColorStop(0, `rgba(250, 247, 240, ${puff.alpha * globalAlpha})`);
        grad.addColorStop(0.55, `rgba(220, 226, 222, ${puff.alpha * 0.5 * globalAlpha})`);
        grad.addColorStop(1, "rgba(220, 226, 222, 0)");
        ctx.fillStyle = grad;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, puff.ry / r);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };

    // Timeline (1860ms total for majestic mountain rise -> invitation emerges from behind -> mountains recede):
    //   0 -> 500ms  : Mountain range rises up cleanly to frame the valley + seal contour bloom
    //   480ms       : Trigger onStartEmerge() -> Section 2 mounts behind the foreground pine ridge & rises up!
    //   500 -> 1140ms: Foreground pine mountains hold majestically in front while the invitation glides UP out from behind them!
    //   1140 -> 1860ms: Both distant backdrop & foreground pine mountain range gently descend & dissolve into pure clarity!
    const TOTAL_MS = 1860;
    const RISE_END = 520;
    const EMERGE_TRIGGER = 480;
    const RECEDE_START = 1140;

    let startTime: number | null = null;
    let rafId = 0;

    const frame = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = Math.max(0, now - startTime);
      const p = Math.max(0, Math.min(1, elapsed / TOTAL_MS));
      const driftSec = elapsed / 1000;

      bCtx.clearRect(0, 0, W, H);
      fCtx.clearRect(0, 0, W, H);

      if (!emergeFiredRef.current && elapsed >= EMERGE_TRIGGER) {
        emergeFiredRef.current = true;
        onEmergeRef.current?.();
      }

      // Compute vertical mountain curtain progress (0 = below screen, 1 = full scenic mountain framing)
      let mountVis = 0;
      let skyAlpha = 0;
      let frontAlpha = 1;

      if (elapsed <= RISE_END) {
        const t = Math.max(0, Math.min(1, elapsed / RISE_END));
        mountVis = easeOutQuart(t);
        skyAlpha = easeInOutCubic(t);
      } else if (elapsed <= RECEDE_START) {
        const holdT = (elapsed - RISE_END) / (RECEDE_START - RISE_END);
        // Subtle gentle parallax settle while the invitation rises from behind!
        mountVis = 1 - holdT * 0.08;
        skyAlpha = 1 - holdT * 0.25;
      } else {
        const recT = Math.max(0, Math.min(1, (elapsed - RECEDE_START) / (TOTAL_MS - RECEDE_START)));
        mountVis = (1 - 0.08) * (1 - easeInOutCubic(recT));
        skyAlpha = 0.75 * (1 - easeOutCubic(recT));
        frontAlpha = 1 - Math.pow(recT, 1.55);
      }

      // ================================================================
      // BACK CANVAS (z-index: 54 — BEHIND the rising Warm Ivory invitation!)
      // ================================================================
      if (skyAlpha > 0.01) {
        bCtx.save();
        bCtx.globalAlpha = Math.max(0, Math.min(1, skyAlpha));

        // 1. Brushed Golden Sunrise Highland Sky Gradient
        const skyGrad = bCtx.createLinearGradient(0, 0, 0, H);
        skyGrad.addColorStop(0, "rgba(218, 191, 134, 0.94)");
        skyGrad.addColorStop(0.32, "rgba(241, 224, 184, 0.9)");
        skyGrad.addColorStop(0.62, "rgba(164, 178, 172, 0.88)");
        skyGrad.addColorStop(1, "rgba(38, 60, 52, 0.96)");
        bCtx.fillStyle = skyGrad;
        bCtx.fillRect(0, 0, W, H);

        // Soft glowing highland sun orb peeking over the distant mountain saddle
        const sunX = W * 0.5;
        const sunY = H * 0.26 + (1 - mountVis) * 140;
        const sunR = Math.max(60, Math.min(W, H) * 0.36);
        const sunGlow = bCtx.createRadialGradient(sunX, sunY, 10, sunX, sunY, sunR);
        sunGlow.addColorStop(0, "rgba(255, 249, 228, 0.78)");
        sunGlow.addColorStop(0.45, "rgba(232, 204, 146, 0.36)");
        sunGlow.addColorStop(1, "rgba(232, 204, 146, 0)");
        bCtx.fillStyle = sunGlow;
        bCtx.fillRect(0, 0, W, H);

        // 2. Distant Alpine Mountain Range 1 (Hazy Pale Mist Peaks)
        const riseOffsetBack = (1 - mountVis) * (H * 0.55);
        const farPts = buildRidgePoints(W, H * 0.54 + riseOffsetBack, H * 0.24, 1.35);
        const farGrad = bCtx.createLinearGradient(0, H * 0.28 + riseOffsetBack, 0, H * 0.72 + riseOffsetBack);
        farGrad.addColorStop(0, "rgba(136, 152, 147, 0.92)");
        farGrad.addColorStop(0.68, "rgba(196, 206, 201, 0.88)");
        farGrad.addColorStop(1, "rgba(240, 238, 232, 0.82)");
        drawMountainPolygon(bCtx, farPts, farGrad, "rgba(248, 234, 198, 0.65)");

        // 3. Mid-Distant Alpine Mountain Range 2 (Cool Slate-Pine Ridge)
        const midBackPts = buildRidgePoints(W, H * 0.64 + riseOffsetBack * 1.15, H * 0.23, 3.85);
        const midBackGrad = bCtx.createLinearGradient(0, H * 0.38 + riseOffsetBack, 0, H * 0.82 + riseOffsetBack);
        midBackGrad.addColorStop(0, "rgba(76, 98, 92, 0.95)");
        midBackGrad.addColorStop(0.65, "rgba(126, 144, 138, 0.92)");
        midBackGrad.addColorStop(1, "rgba(218, 222, 217, 0.86)");
        drawMountainPolygon(bCtx, midBackPts, midBackGrad, "rgba(225, 199, 140, 0.52)");

        // Valley mist drifting right behind where the invitation emerges!
        drawFogLayer(bCtx, H * 0.60 + riseOffsetBack, driftSec, 0.9);

        bCtx.restore();
      }

      // ================================================================
      // FRONT CANVAS (z-index: 62 — IN FRONT OF the emerging invitation's lower half!)
      // So the Warm Ivory card visibly RISES OUT FROM BEHIND these craggy pine mountains!
      // ================================================================
      if (frontAlpha > 0.01) {
        fCtx.save();
        fCtx.globalAlpha = Math.max(0, Math.min(1, frontAlpha));

        // 1. Expanding Antique Bronze Topographic Ring from Seal (0 -> 600ms)
        if (elapsed < 600) {
          const rp = Math.max(0, Math.min(1, elapsed / 600));
          const maxR = Math.max(110, Math.hypot(W, H) * 0.48);
          const ringR = Math.max(16, 22 + easeOutQuart(rp) * maxR * 0.58);
          fCtx.save();
          fCtx.translate(ox, oy);
          fCtx.beginPath();
          for (let s = 0; s <= 48; s++) {
            const a = (s / 48) * Math.PI * 2;
            const wobble = 1 + 0.07 * Math.sin(a * 3) + 0.04 * Math.cos(a * 5 - rp * 3);
            const rx = Math.cos(a) * ringR * wobble;
            const ry = Math.sin(a) * ringR * wobble;
            if (s === 0) fCtx.moveTo(rx, ry);
            else fCtx.lineTo(rx, ry);
          }
          fCtx.closePath();
          fCtx.strokeStyle = `rgba(214, 184, 128, ${(1 - rp) * 0.9})`;
          fCtx.lineWidth = 1.9;
          fCtx.stroke();
          fCtx.restore();
        }

        // Foreground vertical offset: rises to cover lower ~48% of screen with a natural dip in the center
        // so the invitation cleanly peeks & rises straight out from behind the twin pine mountain shoulders!
        const frontShiftY = (1 - mountVis) * (H * 0.68);

        // 2. Mid-Foreground Pine Mountain Shoulder (Deep Forest Sage-Pine + Pine Tree Line)
        const midFrontBaseY = H * 0.78 + frontShiftY;
        const midFrontPts = buildRidgePoints(W, midFrontBaseY, H * 0.21, 6.2).map((pt) => {
          // Gentle central saddle dip so the emerging card crowns right between the mountain peaks!
          const centerDist = Math.abs(pt.x / W - 0.5) * 2;
          const saddle = (1 - centerDist * centerDist) * (H * 0.065);
          return { x: pt.x, y: pt.y + saddle };
        });

        const midFrontGrad = fCtx.createLinearGradient(0, midFrontBaseY - H * 0.22, 0, H + 40);
        midFrontGrad.addColorStop(0, "rgba(42, 72, 60, 0.97)");
        midFrontGrad.addColorStop(0.55, "rgba(28, 54, 44, 0.99)");
        midFrontGrad.addColorStop(1, "rgba(18, 36, 29, 1)");
        drawMountainPolygon(fCtx, midFrontPts, midFrontGrad, "rgba(207, 175, 120, 0.62)");

        // Pine forest silhouettes standing along Mid-Foreground ridge
        for (const tree of midRidgeTrees) {
          const tx = tree.xFrac * W;
          const ty = interpolateRidgeY(midFrontPts, tree.xFrac) + 4;
          const col = tree.shade === 0 ? "#24473A" : tree.shade === 1 ? "#1D3B30" : "#2C5244";
          drawPineSilhouette(fCtx, tx, ty, tree.h, tree.w, tree.tiers, col);
        }

        // Soft rolling valley fog bank nestled BETWEEN mid-foreground & closest pine ridge
        drawFogLayer(fCtx, H * 0.77 + frontShiftY, driftSec * 1.25 + 1.5, 0.85);

        // 3. Closest Foreground Alpine Pine Ridge (Deepest Forest Green + Crisp Pine Trees + Gold Contours)
        const closestBaseY = H * 0.90 + frontShiftY * 1.1;
        const closestPts = buildRidgePoints(W, closestBaseY, H * 0.19, 9.15).map((pt) => {
          const centerDist = Math.abs(pt.x / W - 0.5) * 2;
          const saddle = (1 - centerDist * centerDist) * (H * 0.085);
          return { x: pt.x, y: pt.y + saddle };
        });

        const closestGrad = fCtx.createLinearGradient(0, closestBaseY - H * 0.2, 0, H + 60);
        closestGrad.addColorStop(0, "rgba(25, 50, 40, 0.99)");
        closestGrad.addColorStop(0.6, "rgba(16, 35, 28, 1)");
        closestGrad.addColorStop(1, "rgba(11, 24, 19, 1)");
        drawMountainPolygon(fCtx, closestPts, closestGrad, "rgba(183, 147, 91, 0.78)");

        // Crisp tall foreground highland pine forest along the closest ridge
        for (const tree of frontRidgeTrees) {
          const tx = tree.xFrac * W;
          const ty = interpolateRidgeY(closestPts, tree.xFrac) + 5;
          const col = tree.shade === 0 ? "#163127" : tree.shade === 1 ? "#10251D" : "#1C3B2F";
          drawPineSilhouette(fCtx, tx, ty, tree.h, tree.w, tree.tiers, col);
        }

        // Fine Antique Bronze Topographic Elevation Contours etched across the closest mountain face
        fCtx.strokeStyle = "rgba(207, 175, 120, 0.42)";
        fCtx.lineWidth = 1.15;
        for (let line = 1; line <= 3; line++) {
          fCtx.beginPath();
          const drop = line * 24;
          for (let i = 0; i < closestPts.length; i++) {
            const pt = closestPts[i];
            const cy = pt.y + drop + Math.sin(i * 0.25 + line) * 4;
            if (i === 0) fCtx.moveTo(pt.x, cy);
            else fCtx.lineTo(pt.x, cy);
          }
          fCtx.stroke();
        }

        // 4. Drifting Pine Needles & Golden Sunlight Dust
        for (const pt of particles) {
          pt.x += pt.vx * 1.35;
          pt.y += pt.vy * 1.35;
          pt.vy += 0.024;
          pt.vx *= 0.992;
          pt.rot += pt.vrot;
          const lifeAlpha = Math.max(0, 1 - Math.pow(p, 1.5)) * pt.alpha;
          if (lifeAlpha <= 0.01) continue;

          fCtx.save();
          fCtx.translate(pt.x, pt.y);
          fCtx.rotate(pt.rot);
          fCtx.globalAlpha = lifeAlpha * frontAlpha;

          if (pt.kind === "needle") {
            fCtx.strokeStyle = "#4F7E66";
            fCtx.lineWidth = 1.6;
            fCtx.beginPath();
            fCtx.moveTo(0, -pt.size);
            fCtx.lineTo(0, pt.size);
            fCtx.moveTo(0, -pt.size * 0.35);
            fCtx.lineTo(-pt.size * 0.42, pt.size * 0.12);
            fCtx.moveTo(0, -pt.size * 0.2);
            fCtx.lineTo(pt.size * 0.42, pt.size * 0.28);
            fCtx.stroke();
          } else if (pt.kind === "gold") {
            const s = pt.size;
            fCtx.beginPath();
            fCtx.moveTo(0, -s);
            fCtx.lineTo(s * 0.35, -s * 0.35);
            fCtx.lineTo(s, 0);
            fCtx.lineTo(s * 0.35, s * 0.35);
            fCtx.lineTo(0, s);
            fCtx.lineTo(-s * 0.35, s * 0.35);
            fCtx.lineTo(-s, 0);
            fCtx.lineTo(-s * 0.35, -s * 0.35);
            fCtx.closePath();
            fCtx.fillStyle = "#E4C78D";
            fCtx.fill();
          } else {
            fCtx.beginPath();
            fCtx.arc(0, 0, pt.size, 0, Math.PI * 2);
            fCtx.fillStyle = "rgba(250, 247, 240, 0.72)";
            fCtx.fill();
          }
          fCtx.restore();
        }

        fCtx.restore();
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
    <>
      {/* BACK LAYER (z-index: 54): Sunlit Golden Sky + Distant Misty Alpine Mountains */}
      <canvas
        ref={backCanvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100dvh",
          zIndex: 54,
          pointerEvents: "none",
        }}
      />
      {/* FRONT LAYER (z-index: 62): Foreground Craggy Pine-Forested Mountains & Valley Fog (IN FRONT of rising invitation!) */}
      <canvas
        ref={frontCanvasRef}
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
    </>
  );
}
