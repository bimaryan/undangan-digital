"use client";

import React, { useEffect, useRef } from "react";

const LEAF_COLORS = [
  "#6E9785", // soft sage eucalyptus
  "#4E7F72", // muted tosca green
  "#2F5D50", // emerald frond
  "#9BB7A8", // misty sage
  "#C7B07B", // soft champagne gold olive
];

type FallingBotanicalLeavesProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type LeafKind = "eucalyptus" | "olive" | "fern" | "sparkle";

function drawBotanicalLeaf(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  kind: LeafKind
) {
  if (kind === "sparkle") {
    const r = size * 0.42;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.45);
    ctx.quadraticCurveTo(r * 0.22, -r * 0.22, r * 1.45, 0);
    ctx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r * 1.45);
    ctx.quadraticCurveTo(-r * 0.22, r * 0.22, -r * 1.45, 0);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r * 1.45);
    ctx.closePath();
    ctx.fillStyle = "#D4BA82";
    ctx.fill();
    return;
  }

  const s = size / 2;

  if (kind === "eucalyptus") {
    // Rounded-oval silver-sage eucalyptus leaf with delicate central vein
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.72, s * 0.94, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, s * 0.94);
    ctx.lineTo(0, -s * 0.65);
    ctx.strokeStyle = "rgba(250, 247, 240, 0.42)";
    ctx.lineWidth = 0.7;
    ctx.stroke();
    return;
  }

  if (kind === "fern") {
    // Airy miniature fern pinna pair
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.lineTo(0, -s);
    ctx.stroke();

    ctx.fillStyle = color;
    for (let i = -2; i <= 2; i++) {
      const y = i * (s * 0.34);
      const w = (1 - Math.abs(i) * 0.16) * s * 0.68;
      ctx.beginPath();
      ctx.ellipse(-w * 0.55, y, w * 0.55, s * 0.13, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.55, y, w * 0.55, s * 0.13, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // Slender olive leaf
  ctx.beginPath();
  ctx.moveTo(0, -s * 1.05);
  ctx.bezierCurveTo(s * 0.52, -s * 0.45, s * 0.48, s * 0.55, 0, s * 1.05);
  ctx.bezierCurveTo(-s * 0.48, s * 0.55, -s * 0.52, -s * 0.45, 0, -s * 1.05);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -s * 0.85);
  ctx.lineTo(0, s * 0.85);
  ctx.strokeStyle = "rgba(255, 252, 242, 0.38)";
  ctx.lineWidth = 0.6;
  ctx.stroke();
}

type AmbientLeaf = {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  angle: number;
  angleSpeed: number;
  swaySpeed: number;
  swayDist: number;
  color: string;
  kind: LeafKind;
  opacity: number;
  flipPhase: number;
  flipSpeed: number;
};

type BurstLeaf = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  maxSize: number;
  angle: number;
  angleSpeed: number;
  color: string;
  kind: LeafKind;
  life: number;
  maxLife: number;
};

export function FallingBotanicalLeaves({
  count = 18,
  contained = false,
  burstKey = 0,
}: FallingBotanicalLeavesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstQueueRef = useRef<number>(0);

  useEffect(() => {
    if (burstKey > 0) {
      burstQueueRef.current += 1;
    }
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const measure = () => {
      if (contained && canvas.parentElement) {
        return {
          w: Math.max(200, canvas.parentElement.clientWidth || 390),
          h: Math.max(300, canvas.parentElement.clientHeight || 700),
        };
      }
      return { w: window.innerWidth, h: window.innerHeight };
    };

    let animId: number;
    const initial = measure();
    let width = (canvas.width = initial.w);
    let height = (canvas.height = initial.h);

    const handleResize = () => {
      if (!canvas) return;
      const next = measure();
      width = canvas.width = next.w;
      height = canvas.height = next.h;
    };

    let ro: ResizeObserver | null = null;
    if (contained && canvas.parentElement && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(handleResize);
      ro.observe(canvas.parentElement);
    } else {
      window.addEventListener("resize", handleResize);
    }

    const particles: AmbientLeaf[] = [];
    for (let i = 0; i < count; i++) {
      const kind: LeafKind =
        i % 5 === 0 ? "sparkle" : i % 3 === 0 ? "fern" : i % 2 === 0 ? "eucalyptus" : "olive";
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          kind === "sparkle"
            ? 5 + Math.random() * 4.5
            : (contained ? 9.5 : 12) + Math.random() * (contained ? 7 : 9),
        speedY: kind === "sparkle" ? 0.3 + Math.random() * 0.45 : 0.55 + Math.random() * 0.78,
        speedX: -0.22 + Math.random() * 0.44,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.018,
        swaySpeed: 0.012 + Math.random() * 0.015,
        swayDist: 0.45 + Math.random() * 0.85,
        color: LEAF_COLORS[i % LEAF_COLORS.length],
        kind,
        opacity: kind === "sparkle" ? 0.52 + Math.random() * 0.34 : 0.46 + Math.random() * 0.3,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.018 + Math.random() * 0.024,
      });
    }

    const burstParticles: BurstLeaf[] = [];

    const spawnBreezeBurst = () => {
      const ox = width * 0.5;
      const oy = height * 0.48;
      const total = contained ? 28 : 40;
      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
        const speed = (contained ? 1.7 : 2.3) + Math.random() * (contained ? 3.0 : 4.2);
        const kind: LeafKind =
          i % 4 === 0 ? "sparkle" : i % 3 === 0 ? "fern" : i % 2 === 0 ? "eucalyptus" : "olive";
        burstParticles.push({
          x: ox + (Math.random() - 0.5) * 28,
          y: oy + (Math.random() - 0.5) * 22,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - (contained ? 1.2 : 1.7),
          gravity: kind === "sparkle" ? 0.022 : 0.048 + Math.random() * 0.026,
          maxSize:
            kind === "sparkle"
              ? 6.5 + Math.random() * 5.5
              : (contained ? 11 : 14) + Math.random() * (contained ? 8 : 11),
          angle: Math.random() * Math.PI * 2,
          angleSpeed: (Math.random() - 0.5) * 0.055,
          color: LEAF_COLORS[i % LEAF_COLORS.length],
          kind,
          life: 0,
          maxLife: 118 + Math.random() * 68,
        });
      }
    };

    let tick = 0;
    const render = () => {
      tick++;
      ctx.clearRect(0, 0, width, height);

      while (burstQueueRef.current > 0) {
        burstQueueRef.current -= 1;
        spawnBreezeBurst();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY;
        p.x += Math.sin(tick * p.swaySpeed + i) * p.swayDist + p.speedX;
        p.angle += p.angleSpeed;
        p.flipPhase += p.flipSpeed;

        if (p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -18;
        if (p.x < -24) p.x = width + 18;

        const scaleX = p.kind === "sparkle" ? 1 : 0.48 + Math.abs(Math.cos(p.flipPhase)) * 0.52;
        const pulse =
          p.kind === "sparkle" ? 0.45 + Math.abs(Math.sin(p.flipPhase * 1.4)) * 0.55 : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(scaleX, 1);
        ctx.globalAlpha = p.opacity * pulse;
        drawBotanicalLeaf(ctx, p.size, p.color, p.kind);
        ctx.restore();
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.life += 1;
        if (b.life >= b.maxLife) {
          burstParticles.splice(i, 1);
          continue;
        }
        b.vx *= 0.984;
        b.vy = b.vy * 0.984 + b.gravity;
        b.x += b.vx + Math.sin(b.life * 0.08 + i) * 0.42;
        b.y += b.vy;
        b.angle += b.angleSpeed;

        const progress = b.life / b.maxLife;
        const bloom = progress < 0.18 ? 0.25 + (progress / 0.18) * 0.9 : 1.15 - progress * 0.25;
        const alpha = progress < 0.1 ? progress / 0.1 : Math.max(0, 1 - (progress - 0.38) / 0.62);

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.scale(bloom, bloom);
        ctx.globalAlpha = Math.min(0.9, alpha);
        drawBotanicalLeaf(ctx, b.maxSize, b.color, b.kind);
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      if (ro) {
        ro.disconnect();
      } else {
        window.removeEventListener("resize", handleResize);
      }
    };
  }, [count, contained]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: contained ? "absolute" : "fixed",
        top: 0,
        left: 0,
        width: contained ? "100%" : "100vw",
        height: contained ? "100%" : "100vh",
        pointerEvents: "none",
        zIndex: 30,
      }}
      aria-hidden="true"
    />
  );
}
