"use client";

import React, { useEffect, useRef } from "react";

const LEAF_COLORS = [
  "#6E9785", // soft sage eucalyptus
  "#4E7F72", // muted tosca green
  "#2F5D50", // emerald frond
  "#9BB7A8", // misty sage
  "#C7B07B", // soft champagne gold olive
];

const SPRITE_CANVAS_SIZE = 48;
const SPRITE_DRAW_SIZE = 30;
const SPRITE_HALF = SPRITE_CANVAS_SIZE / 2;

type FallingBotanicalLeavesProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type LeafKind = "eucalyptus" | "olive" | "fern" | "sparkle";

function createLeafSprite(kind: LeafKind, color: string): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = SPRITE_CANVAS_SIZE;
  off.height = SPRITE_CANVAS_SIZE;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  ctx.translate(SPRITE_HALF, SPRITE_HALF);

  if (kind === "sparkle") {
    const r = SPRITE_DRAW_SIZE * 0.42;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.45);
    ctx.quadraticCurveTo(r * 0.22, -r * 0.22, r * 1.45, 0);
    ctx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r * 1.45);
    ctx.quadraticCurveTo(-r * 0.22, r * 0.22, -r * 1.45, 0);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r * 1.45);
    ctx.closePath();
    ctx.fillStyle = "#D4BA82";
    ctx.fill();
    return off;
  }

  const s = SPRITE_DRAW_SIZE / 2;

  if (kind === "eucalyptus") {
    // Rounded-oval silver-sage eucalyptus leaf with delicate central vein
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.72, s * 0.94, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, s * 0.94);
    ctx.lineTo(0, -s * 0.65);
    ctx.strokeStyle = "rgba(250, 247, 240, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    return off;
  }

  if (kind === "fern") {
    // Airy miniature fern pinna pair
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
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
    return off;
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
  ctx.strokeStyle = "rgba(255, 252, 242, 0.42)";
  ctx.lineWidth = 1.1;
  ctx.stroke();
  return off;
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
  sprite: HTMLCanvasElement;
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
  sprite: HTMLCanvasElement;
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
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const spriteCache = new Map<string, HTMLCanvasElement>();
    const getSprite = (kind: LeafKind, color: string) => {
      const key = kind === "sparkle" ? "sparkle" : `${kind}:${color}`;
      let cached = spriteCache.get(key);
      if (!cached) {
        cached = createLeafSprite(kind, color);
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

    const particles: AmbientLeaf[] = [];
    for (let i = 0; i < count; i++) {
      const kind: LeafKind =
        i % 5 === 0 ? "sparkle" : i % 3 === 0 ? "fern" : i % 2 === 0 ? "eucalyptus" : "olive";
      const color = LEAF_COLORS[i % LEAF_COLORS.length];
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
        sprite: getSprite(kind, color),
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
        const color = LEAF_COLORS[i % LEAF_COLORS.length];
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
        spawnBreezeBurst();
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

        const scaleX = p.kind === "sparkle" ? 1 : 0.48 + Math.abs(Math.cos(p.flipPhase)) * 0.52;
        const pulse =
          p.kind === "sparkle" ? 0.45 + Math.abs(Math.sin(p.flipPhase * 1.4)) * 0.55 : 1;

        const cos = Math.cos(p.angle);
        const sin = Math.sin(p.angle);
        const sy = p.size * scaleUnit;
        const sx = sy * scaleX;

        ctx.setTransform(cos * sx, sin * sx, -sin * sy, cos * sy, p.x * dpr, p.y * dpr);
        ctx.globalAlpha = p.opacity * pulse;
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
          b.x += (b.vx + Math.sin(b.life * 0.08 + i) * 0.42) * dt;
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
          ctx.globalAlpha = Math.min(0.9, alpha);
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
