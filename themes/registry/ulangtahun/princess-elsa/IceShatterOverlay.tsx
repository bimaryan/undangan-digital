"use client";

import React, { useEffect, useRef } from "react";

type IceShatterOverlayProps = {
  active: boolean;
  contained?: boolean;
};

type Point = [number, number];

type CanvasShard = {
  /** Vertices in local coords relative to shard centroid */
  pts: Point[];
  cx: number;
  cy: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  tilt: number;
  vtilt: number;
  hue: "ice" | "lavender" | "snow";
  baseAlpha: number;
  delayMs: number;
};

type FrostSpark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  isFlake: boolean;
};

/**
 * 16 interlocking Voronoi-like polygons in normalized [0..1] viewport coordinates
 * tiling 100% seamlessly around impact center (0.5, 0.5).
 */
const SHARD_POLYS_NORM: Array<{ poly: Point[]; hue: CanvasShard["hue"]; ring: 0 | 1 }> = [
  // Inner 8 shards touching impact point (0.5, 0.5)
  { poly: [[0.5, 0.5], [0.28, 0.24], [0.5, 0.21]], hue: "snow", ring: 0 },
  { poly: [[0.5, 0.5], [0.5, 0.21], [0.74, 0.25]], hue: "lavender", ring: 0 },
  { poly: [[0.5, 0.5], [0.74, 0.25], [0.79, 0.5]], hue: "ice", ring: 0 },
  { poly: [[0.5, 0.5], [0.79, 0.5], [0.72, 0.76]], hue: "snow", ring: 0 },
  { poly: [[0.5, 0.5], [0.72, 0.76], [0.5, 0.79]], hue: "lavender", ring: 0 },
  { poly: [[0.5, 0.5], [0.5, 0.79], [0.26, 0.75]], hue: "ice", ring: 0 },
  { poly: [[0.5, 0.5], [0.26, 0.75], [0.21, 0.49]], hue: "snow", ring: 0 },
  { poly: [[0.5, 0.5], [0.21, 0.49], [0.28, 0.24]], hue: "lavender", ring: 0 },

  // Outer 8 perimeter glacier shards
  { poly: [[0, 0], [0.52, 0], [0.5, 0.21], [0.28, 0.24]], hue: "ice", ring: 1 },
  { poly: [[0.52, 0], [1, 0], [0.74, 0.25], [0.5, 0.21]], hue: "snow", ring: 1 },
  { poly: [[1, 0], [1, 0.48], [0.79, 0.5], [0.74, 0.25]], hue: "lavender", ring: 1 },
  { poly: [[1, 0.48], [1, 1], [0.72, 0.76], [0.79, 0.5]], hue: "ice", ring: 1 },
  { poly: [[1, 1], [0.48, 1], [0.5, 0.79], [0.72, 0.76]], hue: "snow", ring: 1 },
  { poly: [[0.48, 1], [0, 1], [0.26, 0.75], [0.5, 0.79]], hue: "lavender", ring: 1 },
  { poly: [[0, 1], [0, 0.52], [0.21, 0.49], [0.26, 0.75]], hue: "ice", ring: 1 },
  { poly: [[0, 0.52], [0, 0], [0.28, 0.24], [0.21, 0.49]], hue: "snow", ring: 1 },
];

const CRACK_RAYS_NORM: Array<Point[]> = [
  [[0.5, 0.5], [0.28, 0.24], [0, 0]],
  [[0.5, 0.5], [0.5, 0.21], [0.52, 0]],
  [[0.5, 0.5], [0.74, 0.25], [1, 0]],
  [[0.5, 0.5], [0.79, 0.5], [1, 0.48]],
  [[0.5, 0.5], [0.72, 0.76], [1, 1]],
  [[0.5, 0.5], [0.5, 0.79], [0.48, 1]],
  [[0.5, 0.5], [0.26, 0.75], [0, 1]],
  [[0.5, 0.5], [0.21, 0.49], [0, 0.52]],
];

const CRACK_RING_NORM: Point[] = [
  [0.28, 0.24],
  [0.5, 0.21],
  [0.74, 0.25],
  [0.79, 0.5],
  [0.72, 0.76],
  [0.5, 0.79],
  [0.26, 0.75],
  [0.21, 0.49],
  [0.28, 0.24],
];

function drawMiniFlake(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (Math.PI * i) / 3;
    const dx = Math.cos(a) * r;
    const dy = Math.sin(a) * r;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
  }
  ctx.stroke();
}

export function IceShatterOverlay({
  active,
  contained = false,
}: IceShatterOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const parent = canvas.parentElement;
    const W = contained && parent ? parent.clientWidth || 390 : window.innerWidth;
    const H = contained && parent ? parent.clientHeight || 720 : window.innerHeight;
    canvas.width = Math.max(1, Math.floor(W * dpr));
    canvas.height = Math.max(1, Math.floor(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = W * 0.5;
    const originY = H * 0.5;
    const diag = Math.hypot(W, H);

    // Precompute all 16 shards with crisp radial physics velocities
    const shards: CanvasShard[] = SHARD_POLYS_NORM.map((def, idx) => {
      const worldPts: Point[] = def.poly.map(([nx, ny]) => [nx * W, ny * H]);
      const cx = worldPts.reduce((acc, p) => acc + p[0], 0) / worldPts.length;
      const cy = worldPts.reduce((acc, p) => acc + p[1], 0) / worldPts.length;
      const localPts: Point[] = worldPts.map(([px, py]) => [px - cx, py - cy]);

      const dx = cx - originX;
      const dy = cy - originY;
      const dist = Math.max(20, Math.hypot(dx, dy));
      const speedBase = def.ring === 0 ? diag * 0.92 : diag * 0.72;
      const jitter = 0.88 + ((idx * 19) % 10) * 0.028;

      return {
        pts: localPts,
        cx,
        cy,
        vx: (dx / dist) * speedBase * jitter,
        vy: (dy / dist) * speedBase * jitter - diag * 0.14,
        rot: 0,
        vrot: (idx % 2 === 0 ? 1 : -1) * (1.8 + (idx % 5) * 0.42),
        tilt: 0,
        vtilt: (idx % 3 === 0 ? 1 : -1) * (2.6 + (idx % 4) * 0.65),
        hue: def.hue,
        baseAlpha: def.ring === 0 ? 0.74 : 0.62,
        delayMs: def.ring === 0 ? (idx % 3) * 14 : 36 + (idx % 4) * 14,
      };
    });

    // Precompute 34 sparkling crystal dust shards & snowflakes
    const sparks: FrostSpark[] = Array.from({ length: 34 }, (_, idx) => {
      const ang = (Math.PI * 2 * idx) / 34 + ((idx * 7) % 11) * 0.04;
      const spd = diag * (0.28 + ((idx * 13) % 17) * 0.042);
      return {
        x: originX + Math.cos(ang) * 14,
        y: originY + Math.sin(ang) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - diag * 0.08,
        size: idx % 3 === 0 ? 7 + (idx % 4) * 2.2 : 3.5 + (idx % 3) * 1.8,
        rot: ang,
        vrot: (idx % 2 === 0 ? 1 : -1) * 3.8,
        life: 0,
        maxLife: 0.72 + (idx % 5) * 0.08,
        isFlake: idx % 3 === 0,
      };
    });

    const SHATTER_MS = 230;
    const TOTAL_MS = 1220;
    const gravity = H * 1.65;
    const startTs = performance.now();
    let prevTs = startTs;
    let rafId = 0;

    const renderFrame = (now: number) => {
      const elapsed = now - startTs;
      const dt = Math.min(0.032, (now - prevTs) / 1000);
      prevTs = now;

      ctx.clearRect(0, 0, W, H);

      // Subtle crisp micro-impact vibration right at the fracture moment (190ms..320ms)
      let shakeX = 0;
      let shakeY = 0;
      if (elapsed > 180 && elapsed < 330) {
        const intensity = (1 - (elapsed - 180) / 150) * 4.5;
        shakeX = Math.sin(elapsed * 0.22) * intensity;
        shakeY = Math.cos(elapsed * 0.28) * intensity;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // 1) Draw all 16 crystalline shards
      const freezeAlpha = Math.min(1, elapsed / 110);
      for (const s of shards) {
        const flyMs = elapsed - (SHATTER_MS + s.delayMs);
        let alpha = s.baseAlpha * freezeAlpha;
        let scale = 1;
        let tiltScaleX = 1;
        let glint = 0;

        if (flyMs > 0) {
          s.cx += s.vx * dt;
          s.cy += s.vy * dt;
          s.vy += gravity * dt;
          s.rot += s.vrot * dt;
          s.tilt += s.vtilt * dt;

          const flyT = Math.min(1, flyMs / 860);
          alpha = s.baseAlpha * Math.pow(1 - flyT, 1.35);
          scale = 1 - flyT * 0.22;
          tiltScaleX = 0.35 + 0.65 * Math.abs(Math.cos(s.tilt));
          // Specular prism flash when facet catches light mid-tumble
          glint = Math.max(0, Math.sin(s.tilt * 1.8)) * 0.38;
        }

        if (alpha <= 0.01) continue;

        ctx.save();
        ctx.translate(s.cx, s.cy);
        ctx.rotate(s.rot);
        ctx.scale(scale * tiltScaleX, scale);

        ctx.beginPath();
        ctx.moveTo(s.pts[0][0], s.pts[0][1]);
        for (let i = 1; i < s.pts.length; i++) {
          ctx.lineTo(s.pts[i][0], s.pts[i][1]);
        }
        ctx.closePath();

        // Crisp crystalline facet fill (Glacier Ice Blue / Frosty Lavender / Snow White)
        if (s.hue === "snow") {
          ctx.fillStyle = `rgba(248, 253, 255, ${(alpha + glint * 0.35).toFixed(3)})`;
        } else if (s.hue === "lavender") {
          ctx.fillStyle = `rgba(218, 214, 242, ${(alpha + glint * 0.3).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(196, 227, 248, ${(alpha + glint * 0.3).toFixed(3)})`;
        }
        ctx.fill();

        // Diagonal specular prism highlight stripe inside each crystal shard
        if (glint > 0.05 || flyMs <= 0) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.95, alpha + 0.28).toFixed(3)})`;
          ctx.lineWidth = flyMs > 0 ? 1.8 : 1.1;
          ctx.stroke();
        }

        ctx.restore();
      }

      // 2) Glowing spiderweb glacial fracture cracks radiating out from center (0ms..360ms)
      if (elapsed < 380) {
        const crackProg = Math.min(1, elapsed / 195);
        const crackAlpha = elapsed < 250 ? 0.96 : Math.max(0, 1 - (elapsed - 250) / 130);

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Soft ice-blue outer glow stroke (zero SVG filter cost!)
        ctx.strokeStyle = `rgba(166, 216, 248, ${(crackAlpha * 0.65).toFixed(3)})`;
        ctx.lineWidth = 5.5;
        for (const ray of CRACK_RAYS_NORM) {
          drawPartialPolyline(ctx, ray, W, H, crackProg);
        }

        // Razor-sharp crisp white fracture core
        ctx.strokeStyle = `rgba(255, 255, 255, ${crackAlpha.toFixed(3)})`;
        ctx.lineWidth = 2.0;
        for (const ray of CRACK_RAYS_NORM) {
          drawPartialPolyline(ctx, ray, W, H, crackProg);
        }

        // Inner spiderweb ring crack appearing at 35% -> 100%
        if (crackProg > 0.32) {
          const ringProg = Math.min(1, (crackProg - 0.32) / 0.68);
          ctx.strokeStyle = `rgba(244, 250, 255, ${(crackAlpha * 0.92).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          drawPartialPolyline(ctx, CRACK_RING_NORM, W, H, ringProg);
        }
        ctx.restore();
      }

      // 3) Bright Prismatic Ice Impact Flash right at shatter moment (190ms..520ms)
      if (elapsed > 180 && elapsed < 540) {
        const ft = (elapsed - 180) / 360;
        const flashAlpha = ft < 0.25 ? ft / 0.25 : Math.pow(1 - (ft - 0.25) / 0.75, 1.6);
        const rad = 40 + ft * diag * 0.44;
        const grad = ctx.createRadialGradient(originX, originY, 0, originX, originY, rad);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(flashAlpha * 0.92).toFixed(3)})`);
        grad.addColorStop(0.38, `rgba(207, 234, 252, ${(flashAlpha * 0.62).toFixed(3)})`);
        grad.addColorStop(0.7, `rgba(215, 210, 238, ${(flashAlpha * 0.28).toFixed(3)})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(originX, originY, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4) Explosive Frost Sparks & Silver Snowflakes blasting out after shatter
      if (elapsed >= SHATTER_MS - 30) {
        for (const sp of sparks) {
          sp.life += dt;
          if (sp.life > sp.maxLife) continue;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += gravity * 0.42 * dt;
          sp.rot += sp.vrot * dt;

          const pAlpha = Math.pow(1 - sp.life / sp.maxLife, 1.3);
          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.rot);
          if (sp.isFlake) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${(pAlpha * 0.95).toFixed(3)})`;
            ctx.lineWidth = 1.5;
            drawMiniFlake(ctx, sp.size);
          } else {
            ctx.fillStyle = `rgba(235, 246, 255, ${(pAlpha * 0.92).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(0, -sp.size);
            ctx.lineTo(sp.size * 0.65, 0);
            ctx.lineTo(0, sp.size);
            ctx.lineTo(-sp.size * 0.65, 0);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
      }

      ctx.restore();

      if (elapsed < TOTAL_MS) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [active, contained]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className={`pe-shatter-canvas${contained ? " is-contained" : ""}`}
      aria-hidden="true"
    />
  );
}

function drawPartialPolyline(
  ctx: CanvasRenderingContext2D,
  ptsNorm: Point[],
  W: number,
  H: number,
  progress: number
) {
  if (ptsNorm.length < 2 || progress <= 0) return;
  const pts: Point[] = ptsNorm.map(([nx, ny]) => [nx * W, ny * H]);
  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segLens.push(l);
    totalLen += l;
  }
  let remaining = totalLen * Math.min(1, progress);
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const seg = segLens[i - 1];
    if (remaining >= seg) {
      ctx.lineTo(pts[i][0], pts[i][1]);
      remaining -= seg;
    } else if (remaining > 0) {
      const f = remaining / seg;
      ctx.lineTo(
        pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f,
        pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f
      );
      break;
    } else {
      break;
    }
  }
  ctx.stroke();
}
