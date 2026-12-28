"use client";

import React, { useEffect, useRef } from "react";

const BUTTERCUP_COLORS = [
  "#F6DF96", // soft butter yellow
  "#EECB68", // warm buttercup yellow
  "#FAF0C8", // pale cream-yellow petal
  "#8FA485", // sage green leaf
  "#738A6A", // deep sage leaf
];

const SPRITE_CANVAS_SIZE = 48;
const SPRITE_DRAW_SIZE = 30;
const SPRITE_HALF = SPRITE_CANVAS_SIZE / 2;

type FallingButtercupPetalsProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type GardenParticleKind = "buttercup" | "petal" | "sage-leaf";

function createGardenSprite(kind: GardenParticleKind, color: string): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = SPRITE_CANVAS_SIZE;
  off.height = SPRITE_CANVAS_SIZE;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  ctx.translate(SPRITE_HALF, SPRITE_HALF);
  const s = SPRITE_DRAW_SIZE / 2;

  if (kind === "buttercup") {
    // Delicate 5-petal wild buttercup blossom
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.44, Math.sin(a) * s * 0.44, s * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = "#C9A143";
    ctx.fill();
    return off;
  }

  if (kind === "sage-leaf") {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.72, -s * 0.45, s * 0.68, s * 0.52, 0, s);
    ctx.bezierCurveTo(-s * 0.68, s * 0.52, -s * 0.72, -s * 0.45, 0, -s);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.78);
    ctx.lineTo(0, s * 0.82);
    ctx.strokeStyle = "rgba(251, 248, 239, 0.45)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    return off;
  }

  // Soft pastel butter-yellow garden rose petal
  const grad = ctx.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, color);
  grad.addColorStop(0.75, "#F9EBB9");
  grad.addColorStop(1, "#FBF8EF");

  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.bezierCurveTo(s * 0.94, s * 0.52, s * 0.86, -s * 0.74, 0, -s);
  ctx.bezierCurveTo(-s * 0.86, -s * 0.74, -s * 0.94, s * 0.52, 0, s);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "rgba(186, 160, 92, 0.28)";
  ctx.lineWidth = 1;
  ctx.stroke();
  return off;
}

type AmbientPiece = {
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

type BurstPiece = {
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

export function FallingButtercupPetals({
  count = 16,
  contained = false,
  burstKey = 0,
}: FallingButtercupPetalsProps) {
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
    const getSprite = (kind: GardenParticleKind, color: string) => {
      const key = `${kind}:${color}`;
      let cached = spriteCache.get(key);
      if (!cached) {
        cached = createGardenSprite(kind, color);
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

    const particles: AmbientPiece[] = [];
    for (let i = 0; i < count; i++) {
      const kind: GardenParticleKind =
        i % 4 === 0 ? "sage-leaf" : i % 3 === 0 ? "buttercup" : "petal";
      const color =
        kind === "sage-leaf" ? BUTTERCUP_COLORS[3 + (i % 2)] : BUTTERCUP_COLORS[i % 3];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          kind === "buttercup"
            ? (contained ? 8 : 10) + Math.random() * 4.5
            : kind === "sage-leaf"
              ? (contained ? 10 : 12.5) + Math.random() * 6
              : (contained ? 10 : 13) + Math.random() * (contained ? 6 : 9),
        speedY: 0.45 + Math.random() * 0.72,
        speedX: -0.2 + Math.random() * 0.4,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.018,
        swaySpeed: 0.012 + Math.random() * 0.015,
        swayDist: 0.45 + Math.random() * 0.8,
        sprite: getSprite(kind, color),
        opacity: 0.56 + Math.random() * 0.3,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.016 + Math.random() * 0.022,
      });
    }

    const burstParticles: BurstPiece[] = [];

    const spawnGardenBloom = () => {
      const ox = width * 0.5;
      const oy = height * 0.48;
      const total = contained ? 28 : 42;
      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.34;
        const speed = (contained ? 1.6 : 2.3) + Math.random() * (contained ? 3.0 : 4.2);
        const kind: GardenParticleKind =
          i % 4 === 0 ? "sage-leaf" : i % 3 === 0 ? "buttercup" : "petal";
        const color =
          kind === "sage-leaf" ? BUTTERCUP_COLORS[3 + (i % 2)] : BUTTERCUP_COLORS[i % 3];
        burstParticles.push({
          x: ox + (Math.random() - 0.5) * 28,
          y: oy + (Math.random() - 0.5) * 24,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - (contained ? 1.1 : 1.6),
          gravity: 0.044 + Math.random() * 0.025,
          maxSize:
            kind === "buttercup"
              ? 9 + Math.random() * 4.5
              : (contained ? 11 : 15) + Math.random() * (contained ? 7 : 10),
          angle: Math.random() * Math.PI * 2,
          angleSpeed: (Math.random() - 0.5) * 0.052,
          sprite: getSprite(kind, color),
          life: 0,
          maxLife: 118 + Math.random() * 68,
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
        spawnGardenBloom();
      }

      const scaleUnit = dpr / SPRITE_DRAW_SIZE;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY * dt;
        p.x += (Math.sin(elapsedFrames * p.swaySpeed + i) * p.swayDist + p.speedX) * dt;
        p.angle += p.angleSpeed * dt;
        p.flipPhase += p.flipSpeed * dt;

        if (p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -18;
        if (p.x < -24) p.x = width + 18;

        const scaleX = 0.52 + Math.abs(Math.cos(p.flipPhase)) * 0.48;
        const cos = Math.cos(p.angle);
        const sin = Math.sin(p.angle);
        const sy = p.size * scaleUnit;
        const sx = sy * scaleX;

        ctx.setTransform(cos * sx, sin * sx, -sin * sy, cos * sy, p.x * dpr, p.y * dpr);
        ctx.globalAlpha = p.opacity;
        ctx.drawImage(p.sprite, -SPRITE_HALF, -SPRITE_HALF);
      }

      if (burstParticles.length > 0) {
        const drag = Math.pow(0.984, dt);
        for (let i = burstParticles.length - 1; i >= 0; i--) {
          const b = burstParticles[i];
          b.life += dt;
          if (b.life >= b.maxLife) {
            burstParticles.splice(i, 1);
            continue;
          }
          b.vx *= drag;
          b.vy = b.vy * drag + b.gravity * dt;
          b.x += (b.vx + Math.sin(b.life * 0.08 + i) * 0.4) * dt;
          b.y += b.vy * dt;
          b.angle += b.angleSpeed * dt;

          const progress = b.life / b.maxLife;
          const bloom =
            progress < 0.18 ? 0.25 + (progress / 0.18) * 0.9 : 1.15 - progress * 0.25;
          const alpha =
            progress < 0.1 ? progress / 0.1 : Math.max(0, 1 - (progress - 0.38) / 0.62);

          const cos = Math.cos(b.angle);
          const sin = Math.sin(b.angle);
          const s = b.maxSize * bloom * scaleUnit;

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
