"use client";

import React, { useEffect, useRef } from "react";

const HEART_PALETTE = [
  "#6E1119", // deep burgundy
  "#8F1D26", // velvet maroon
  "#B44D54", // vintage rose
  "#D9A89E", // warm blush
  "#EFE2CE", // antique cream
];

type FallingHeartsProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

function drawHeart(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  outlineColor?: string
) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.85);
  ctx.bezierCurveTo(-s * 1.15, s * 0.15, -s * 1.15, -s * 0.78, -s * 0.5, -s * 0.78);
  ctx.bezierCurveTo(-s * 0.15, -s * 0.78, 0, -s * 0.42, 0, -s * 0.25);
  ctx.bezierCurveTo(0, -s * 0.42, s * 0.15, -s * 0.78, s * 0.5, -s * 0.78);
  ctx.bezierCurveTo(s * 1.15, -s * 0.78, s * 1.15, s * 0.15, 0, s * 0.85);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (outlineColor) {
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
}

type AmbientHeart = {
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
  opacity: number;
  flipPhase: number;
  flipSpeed: number;
};

type BurstHeart = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  maxSize: number;
  angle: number;
  angleSpeed: number;
  color: string;
  life: number;
  maxLife: number;
};

export function FallingHearts({
  count = 18,
  contained = false,
  burstKey = 0,
}: FallingHeartsProps) {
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

    const hearts: AmbientHeart[] = [];
    for (let i = 0; i < count; i++) {
      hearts.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: (contained ? 9 : 11) + Math.random() * (contained ? 8 : 10),
        speedY: 0.65 + Math.random() * 0.95,
        speedX: -0.2 + Math.random() * 0.4,
        angle: (Math.random() - 0.5) * 0.6,
        angleSpeed: (Math.random() - 0.5) * 0.014,
        swaySpeed: 0.015 + Math.random() * 0.016,
        swayDist: 0.45 + Math.random() * 0.75,
        color: HEART_PALETTE[i % HEART_PALETTE.length],
        opacity: 0.45 + Math.random() * 0.35,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.02 + Math.random() * 0.025,
      });
    }

    const burstHearts: BurstHeart[] = [];

    const spawnBloomBurst = () => {
      const originX = width * 0.5;
      const originY = height * 0.44;
      const total = contained ? 28 : 42;
      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
        const speed = (contained ? 1.8 : 2.6) + Math.random() * (contained ? 3.2 : 4.8);
        burstHearts.push({
          x: originX + (Math.random() - 0.5) * 30,
          y: originY + (Math.random() - 0.5) * 30,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - (contained ? 1.3 : 1.8),
          gravity: 0.055 + Math.random() * 0.035,
          size: 3,
          maxSize: (contained ? 12 : 16) + Math.random() * (contained ? 10 : 14),
          angle: (Math.random() - 0.5) * 0.8,
          angleSpeed: (Math.random() - 0.5) * 0.05,
          color: HEART_PALETTE[i % HEART_PALETTE.length],
          life: 0,
          maxLife: 110 + Math.random() * 65,
        });
      }
    };

    let tick = 0;
    const render = () => {
      tick++;
      ctx.clearRect(0, 0, width, height);

      while (burstQueueRef.current > 0) {
        burstQueueRef.current -= 1;
        spawnBloomBurst();
      }

      // 1. Ambient gently falling hearts
      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];
        h.y += h.speedY;
        h.x += Math.sin(tick * h.swaySpeed + i) * h.swayDist + h.speedX;
        h.angle += h.angleSpeed;
        h.flipPhase += h.flipSpeed;

        if (h.y > height + 24) {
          h.y = -20;
          h.x = Math.random() * width;
        }
        if (h.x > width + 24) h.x = -18;
        if (h.x < -24) h.x = width + 18;

        const scaleX = 0.55 + Math.abs(Math.cos(h.flipPhase)) * 0.45;
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.angle);
        ctx.scale(scaleX, 1);
        ctx.globalAlpha = h.opacity;
        drawHeart(ctx, h.size, h.color, "rgba(246, 238, 226, 0.35)");
        ctx.restore();
      }

      // 2. Blooming hearts burst (saat tirai terbuka)
      for (let i = burstHearts.length - 1; i >= 0; i--) {
        const b = burstHearts[i];
        b.life += 1;
        if (b.life >= b.maxLife) {
          burstHearts.splice(i, 1);
          continue;
        }

        b.vx *= 0.985;
        b.vy = b.vy * 0.985 + b.gravity;
        b.x += b.vx + Math.sin(b.life * 0.08 + i) * 0.45;
        b.y += b.vy;
        b.angle += b.angleSpeed;

        const progress = b.life / b.maxLife;
        // Bloom-in cepat (0 -> 0.18), melayang, lalu fade-out lembut
        const bloomScale = progress < 0.18 ? 0.2 + (progress / 0.18) * 0.95 : 1.15 - progress * 0.25;
        const alpha = progress < 0.12 ? progress / 0.12 : Math.max(0, 1 - (progress - 0.35) / 0.65);

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.scale(bloomScale, bloomScale);
        ctx.globalAlpha = Math.min(0.92, alpha);
        drawHeart(ctx, b.maxSize, b.color, "rgba(246, 238, 226, 0.45)");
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
