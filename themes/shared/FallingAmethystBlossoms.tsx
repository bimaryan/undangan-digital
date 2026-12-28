"use client";

import React, { useEffect, useRef } from "react";

const PETAL_COLORS = [
  "#A989C4", // pastel wisteria
  "#7A4998", // royal orchid purple
  "#5D2E79", // deep amethyst
  "#F3E8D4", // soft cream rose
  "#C7B0DC", // light lavender
];

const SPRITE_CANVAS_SIZE = 48;
const SPRITE_DRAW_SIZE = 30;
const SPRITE_HALF = SPRITE_CANVAS_SIZE / 2;

type FallingAmethystBlossomsProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type BlossomKind = "wisteria" | "rose" | "sparkle";

function createBlossomSprite(kind: BlossomKind, color: string): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = SPRITE_CANVAS_SIZE;
  off.height = SPRITE_CANVAS_SIZE;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  ctx.translate(SPRITE_HALF, SPRITE_HALF);

  if (kind === "sparkle") {
    const r = SPRITE_DRAW_SIZE * 0.45;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.5);
    ctx.quadraticCurveTo(r * 0.25, -r * 0.25, r * 1.5, 0);
    ctx.quadraticCurveTo(r * 0.25, r * 0.25, 0, r * 1.5);
    ctx.quadraticCurveTo(-r * 0.25, r * 0.25, -r * 1.5, 0);
    ctx.quadraticCurveTo(-r * 0.25, -r * 0.25, 0, -r * 1.5);
    ctx.closePath();
    ctx.fillStyle = "#DEC082";
    ctx.fill();
    return off;
  }

  const s = SPRITE_DRAW_SIZE / 2;
  ctx.beginPath();
  if (kind === "wisteria") {
    // Graceful teardrop wisteria / lavender petal
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.85, -s * 0.35, s * 0.72, s * 0.78, 0, s);
    ctx.bezierCurveTo(-s * 0.72, s * 0.78, -s * 0.85, -s * 0.35, 0, -s);
  } else {
    // Rounded velvety cream/orchid rose petal
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s * 1.05, s * 0.45, -s * 1.0, -s * 0.85, -s * 0.15, -s * 0.85);
    ctx.bezierCurveTo(0, -s * 0.7, 0, -s * 0.7, s * 0.15, -s * 0.85);
    ctx.bezierCurveTo(s * 1.0, -s * 0.85, s * 1.05, s * 0.45, 0, s * 0.85);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 250, 240, 0.38)";
  ctx.lineWidth = 1.1;
  ctx.stroke();
  return off;
}

type AmbientParticle = {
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
  kind: BlossomKind;
  opacity: number;
  flipPhase: number;
  flipSpeed: number;
};

type BurstParticle = {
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

export function FallingAmethystBlossoms({
  count = 20,
  contained = false,
  burstKey = 0,
}: FallingAmethystBlossomsProps) {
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
    const getSprite = (kind: BlossomKind, color: string) => {
      const key = kind === "sparkle" ? "sparkle" : `${kind}:${color}`;
      let cached = spriteCache.get(key);
      if (!cached) {
        cached = createBlossomSprite(kind, color);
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

    const particles: AmbientParticle[] = [];
    for (let i = 0; i < count; i++) {
      const kind: BlossomKind =
        i % 4 === 0 ? "sparkle" : i % 3 === 0 ? "rose" : "wisteria";
      const color = PETAL_COLORS[i % PETAL_COLORS.length];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          kind === "sparkle"
            ? 5 + Math.random() * 5
            : (contained ? 9 : 11) + Math.random() * (contained ? 7 : 9),
        speedY: kind === "sparkle" ? 0.35 + Math.random() * 0.5 : 0.65 + Math.random() * 0.9,
        speedX: -0.25 + Math.random() * 0.5,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.022,
        swaySpeed: 0.014 + Math.random() * 0.016,
        swayDist: 0.5 + Math.random() * 0.85,
        sprite: getSprite(kind, color),
        kind,
        opacity: kind === "sparkle" ? 0.55 + Math.random() * 0.35 : 0.5 + Math.random() * 0.32,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.022 + Math.random() * 0.028,
      });
    }

    const burstParticles: BurstParticle[] = [];

    const spawnBloom = () => {
      const ox = width * 0.5;
      const oy = height * 0.46;
      const total = contained ? 30 : 44;
      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.3;
        const speed = (contained ? 1.8 : 2.5) + Math.random() * (contained ? 3.2 : 4.6);
        const kind: BlossomKind =
          i % 3 === 0 ? "sparkle" : i % 2 === 0 ? "wisteria" : "rose";
        const color = PETAL_COLORS[i % PETAL_COLORS.length];
        burstParticles.push({
          x: ox + (Math.random() - 0.5) * 26,
          y: oy + (Math.random() - 0.5) * 26,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - (contained ? 1.1 : 1.6),
          gravity: kind === "sparkle" ? 0.025 : 0.055 + Math.random() * 0.03,
          maxSize:
            kind === "sparkle"
              ? 7 + Math.random() * 6
              : (contained ? 11 : 14) + Math.random() * (contained ? 8 : 11),
          angle: Math.random() * Math.PI * 2,
          angleSpeed: (Math.random() - 0.5) * 0.06,
          sprite: getSprite(kind, color),
          life: 0,
          maxLife: 115 + Math.random() * 65,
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
        spawnBloom();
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

        const scaleX = p.kind === "sparkle" ? 1 : 0.45 + Math.abs(Math.cos(p.flipPhase)) * 0.55;
        const sparklePulse =
          p.kind === "sparkle" ? 0.45 + Math.abs(Math.sin(p.flipPhase * 1.4)) * 0.55 : 1;

        const cos = Math.cos(p.angle);
        const sin = Math.sin(p.angle);
        const sy = p.size * scaleUnit;
        const sx = sy * scaleX;

        ctx.setTransform(cos * sx, sin * sx, -sin * sy, cos * sy, p.x * dpr, p.y * dpr);
        ctx.globalAlpha = p.opacity * sparklePulse;
        ctx.drawImage(p.sprite, -SPRITE_HALF, -SPRITE_HALF);
      }

      if (burstParticles.length > 0) {
        const drag = Math.pow(0.985, dt);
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
            progress < 0.1 ? progress / 0.1 : Math.max(0, 1 - (progress - 0.35) / 0.65);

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
