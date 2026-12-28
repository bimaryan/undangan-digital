"use client";

import React, { useEffect, useRef } from "react";

const HEART_PALETTE = [
  "#6E1119", // deep burgundy
  "#8F1D26", // velvet maroon
  "#B44D54", // vintage rose
  "#D9A89E", // warm blush
  "#EFE2CE", // antique cream
];

const SPRITE_CANVAS_SIZE = 48;
const SPRITE_DRAW_SIZE = 30;
const SPRITE_HALF = SPRITE_CANVAS_SIZE / 2;

type FallingHeartsProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

function createHeartSprite(color: string, outlineColor: string): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = SPRITE_CANVAS_SIZE;
  off.height = SPRITE_CANVAS_SIZE;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  ctx.translate(SPRITE_HALF, SPRITE_HALF);
  const s = SPRITE_DRAW_SIZE / 2;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.85);
  ctx.bezierCurveTo(-s * 1.15, s * 0.15, -s * 1.15, -s * 0.78, -s * 0.5, -s * 0.78);
  ctx.bezierCurveTo(-s * 0.15, -s * 0.78, 0, -s * 0.42, 0, -s * 0.25);
  ctx.bezierCurveTo(0, -s * 0.42, s * 0.15, -s * 0.78, s * 0.5, -s * 0.78);
  ctx.bezierCurveTo(s * 1.15, -s * 0.78, s * 1.15, s * 0.15, 0, s * 0.85);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  return off;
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
  sprite: HTMLCanvasElement;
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
  maxSize: number;
  angle: number;
  angleSpeed: number;
  sprite: HTMLCanvasElement;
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
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const spriteCache = new Map<string, HTMLCanvasElement>();
    const getSprite = (color: string, burst = false) => {
      const key = `${color}:${burst ? "b" : "a"}`;
      let cached = spriteCache.get(key);
      if (!cached) {
        cached = createHeartSprite(
          color,
          burst ? "rgba(246, 238, 226, 0.45)" : "rgba(246, 238, 226, 0.35)"
        );
        spriteCache.set(key, cached);
      }
      return cached;
    };

    const getDpr = () => Math.min(window.devicePixelRatio || 1, 1.5);

    const measure = () => {
      if (contained && canvas.parentElement) {
        return {
          w: Math.max(200, canvas.parentElement.clientWidth || 390),
          h: Math.max(300, canvas.parentElement.clientHeight || 700),
        };
      }
      return {
        w: Math.max(200, document.documentElement.clientWidth || window.innerWidth),
        h: Math.max(300, window.innerHeight),
      };
    };

    let dpr = getDpr();
    let width = 0;
    let height = 0;

    const applySize = (nextW: number, nextH: number) => {
      dpr = getDpr();
      width = nextW;
      height = nextH;
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
    };

    const initial = measure();
    applySize(initial.w, initial.h);

    let resizeTimer: number | null = null;
    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        if (!canvasRef.current) return;
        const next = measure();
        if (!contained && next.w === width && Math.abs(next.h - height) < 140) {
          return;
        }
        if (next.w === width && next.h === height) return;
        applySize(next.w, next.h);
      }, 150);
    };

    let ro: ResizeObserver | null = null;
    if (contained && canvas.parentElement && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(handleResize);
      ro.observe(canvas.parentElement);
    } else {
      window.addEventListener("resize", handleResize, { passive: true });
    }

    const hearts: AmbientHeart[] = [];
    for (let i = 0; i < count; i++) {
      const color = HEART_PALETTE[i % HEART_PALETTE.length];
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
        sprite: getSprite(color, false),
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
        const color = HEART_PALETTE[i % HEART_PALETTE.length];
        burstHearts.push({
          x: originX + (Math.random() - 0.5) * 30,
          y: originY + (Math.random() - 0.5) * 30,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - (contained ? 1.3 : 1.8),
          gravity: 0.055 + Math.random() * 0.035,
          maxSize: (contained ? 12 : 16) + Math.random() * (contained ? 10 : 14),
          angle: (Math.random() - 0.5) * 0.8,
          angleSpeed: (Math.random() - 0.5) * 0.05,
          sprite: getSprite(color, true),
          life: 0,
          maxLife: 110 + Math.random() * 65,
        });
      }
    };

    let animId = 0;
    let lastTime = performance.now();
    let elapsedFrames = 0;
    let isHidden = document.hidden;

    const render = (now: number) => {
      if (isHidden) return;

      const rawMs = now - lastTime;
      lastTime = now;
      const dt = rawMs > 0 ? Math.min(rawMs, 40) / 16.6667 : 1;
      elapsedFrames += dt;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      while (burstQueueRef.current > 0) {
        burstQueueRef.current -= 1;
        spawnBloomBurst();
      }

      const scaleUnit = dpr / SPRITE_DRAW_SIZE;

      // 1. Ambient gently falling hearts
      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];
        h.y += h.speedY * dt;
        h.x += (Math.sin(elapsedFrames * h.swaySpeed + i) * h.swayDist + h.speedX) * dt;
        h.angle += h.angleSpeed * dt;
        h.flipPhase += h.flipSpeed * dt;

        if (h.y > height + 24) {
          h.y = -20;
          h.x = Math.random() * width;
        }
        if (h.x > width + 24) h.x = -18;
        if (h.x < -24) h.x = width + 18;

        const scaleX = 0.55 + Math.abs(Math.cos(h.flipPhase)) * 0.45;
        const cos = Math.cos(h.angle);
        const sin = Math.sin(h.angle);
        const sy = h.size * scaleUnit;
        const sx = sy * scaleX;

        ctx.setTransform(cos * sx, sin * sx, -sin * sy, cos * sy, h.x * dpr, h.y * dpr);
        ctx.globalAlpha = h.opacity;
        ctx.drawImage(h.sprite, -SPRITE_HALF, -SPRITE_HALF);
      }

      // 2. Blooming hearts burst (saat tirai terbuka)
      if (burstHearts.length > 0) {
        const drag = Math.pow(0.985, dt);
        for (let i = burstHearts.length - 1; i >= 0; i--) {
          const b = burstHearts[i];
          b.life += dt;
          if (b.life >= b.maxLife) {
            burstHearts.splice(i, 1);
            continue;
          }

          b.vx *= drag;
          b.vy = b.vy * drag + b.gravity * dt;
          b.x += (b.vx + Math.sin(b.life * 0.08 + i) * 0.45) * dt;
          b.y += b.vy * dt;
          b.angle += b.angleSpeed * dt;

          const progress = b.life / b.maxLife;
          const bloomScale =
            progress < 0.18 ? 0.2 + (progress / 0.18) * 0.95 : 1.15 - progress * 0.25;
          const alpha =
            progress < 0.12 ? progress / 0.12 : Math.max(0, 1 - (progress - 0.35) / 0.65);

          const cos = Math.cos(b.angle);
          const sin = Math.sin(b.angle);
          const s = b.maxSize * bloomScale * scaleUnit;

          ctx.setTransform(cos * s, sin * s, -sin * s, cos * s, b.x * dpr, b.y * dpr);
          ctx.globalAlpha = Math.min(0.92, alpha);
          ctx.drawImage(b.sprite, -SPRITE_HALF, -SPRITE_HALF);
        }
      }

      animId = requestAnimationFrame(render);
    };

    const handleVisibility = () => {
      isHidden = document.hidden;
      if (isHidden) {
        cancelAnimationFrame(animId);
      } else {
        lastTime = performance.now();
        animId = requestAnimationFrame(render);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    if (!isHidden) {
      animId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(animId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", handleVisibility);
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
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 30,
        transform: "translate3d(0, 0, 0)",
        willChange: "transform",
        contain: "strict",
        backfaceVisibility: "hidden",
      }}
      aria-hidden="true"
    />
  );
}
