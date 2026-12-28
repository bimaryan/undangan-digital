"use client";

import React, { useEffect, useRef } from "react";

const KERATON_COLORS = [
  "#E3BC67", // luminous antique gold
  "#C7983E", // royal bronze gold
  "#F4DFAA", // pale gold shimmer
  "#F7EED8", // melati keraton ivory
  "#A9792E", // warm sogan gold
];

const SPRITE_CANVAS_SIZE = 48;
const SPRITE_DRAW_SIZE = 30;
const SPRITE_HALF = SPRITE_CANVAS_SIZE / 2;

type FallingKeratonGoldProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type ParticleKind = "melati" | "goldleaf" | "sparkle";

function createParticleSprite(kind: ParticleKind, color: string): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = SPRITE_CANVAS_SIZE;
  off.height = SPRITE_CANVAS_SIZE;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  ctx.translate(SPRITE_HALF, SPRITE_HALF);

  if (kind === "sparkle") {
    const r = SPRITE_DRAW_SIZE * 0.44;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.55);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r * 1.55, 0);
    ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r * 1.55);
    ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 1.55, 0);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r * 1.55);
    ctx.closePath();
    ctx.fillStyle = "#F5DB9A";
    ctx.fill();
    return off;
  }

  const s = SPRITE_DRAW_SIZE / 2;

  if (kind === "melati") {
    // Delicate Javanese Melati (jasmine) petal
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.8, -s * 0.35, s * 0.65, s * 0.82, 0, s);
    ctx.bezierCurveTo(-s * 0.65, s * 0.82, -s * 0.8, -s * 0.35, 0, -s);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 223, 170, 0.48)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    return off;
  }

  // Faceted antique gold leaf diamond flake
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.92);
  ctx.lineTo(s * 0.65, 0);
  ctx.lineTo(0, s * 0.92);
  ctx.lineTo(-s * 0.65, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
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
  kind: ParticleKind;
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

export function FallingKeratonGold({
  count = 20,
  contained = false,
  burstKey = 0,
}: FallingKeratonGoldProps) {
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

    // Pre-render particle sprites once so every frame only issues fast drawImage blits
    const spriteCache = new Map<string, HTMLCanvasElement>();
    const getSprite = (kind: ParticleKind, color: string) => {
      const key = kind === "sparkle" ? "sparkle" : `${kind}:${color}`;
      let cached = spriteCache.get(key);
      if (!cached) {
        cached = createParticleSprite(kind, color);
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
        // Ignore mobile browser URL-bar height shifts during scroll so canvas never resets mid-scroll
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
      const kind: ParticleKind =
        i % 3 === 0 ? "sparkle" : i % 2 === 0 ? "goldleaf" : "melati";
      const color = KERATON_COLORS[i % KERATON_COLORS.length];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          kind === "sparkle"
            ? 5 + Math.random() * 5
            : (contained ? 8.5 : 10.5) + Math.random() * (contained ? 6 : 8),
        speedY: kind === "sparkle" ? 0.3 + Math.random() * 0.45 : 0.55 + Math.random() * 0.8,
        speedX: -0.22 + Math.random() * 0.44,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.02,
        swaySpeed: 0.013 + Math.random() * 0.016,
        swayDist: 0.45 + Math.random() * 0.8,
        sprite: getSprite(kind, color),
        kind,
        opacity: kind === "sparkle" ? 0.52 + Math.random() * 0.38 : 0.44 + Math.random() * 0.34,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.022 + Math.random() * 0.028,
      });
    }

    const burstParticles: BurstPiece[] = [];

    const spawnGoldenRadiance = () => {
      const ox = width * 0.5;
      const oy = height * 0.44;
      const total = contained ? 30 : 46;
      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.32;
        const speed = (contained ? 1.8 : 2.5) + Math.random() * (contained ? 3.2 : 4.6);
        const kind: ParticleKind =
          i % 3 === 0 ? "sparkle" : i % 2 === 0 ? "goldleaf" : "melati";
        const color = KERATON_COLORS[i % KERATON_COLORS.length];
        burstParticles.push({
          x: ox + (Math.random() - 0.5) * 28,
          y: oy + (Math.random() - 0.5) * 28,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - (contained ? 1.1 : 1.7),
          gravity: kind === "sparkle" ? 0.02 : 0.048 + Math.random() * 0.025,
          maxSize:
            kind === "sparkle"
              ? 7 + Math.random() * 6
              : (contained ? 10 : 13) + Math.random() * (contained ? 7 : 10),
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

      // Delta-time normalized to 60fps frames (clamped so scroll spikes/tab resume never jump)
      const rawMs = now - lastTime;
      lastTime = now;
      const dt = rawMs > 0 ? Math.min(rawMs, 40) / 16.6667 : 1;
      elapsedFrames += dt;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      while (burstQueueRef.current > 0) {
        burstQueueRef.current -= 1;
        spawnGoldenRadiance();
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
            progress < 0.1 ? progress / 0.1 : Math.max(0, 1 - (progress - 0.36) / 0.64);

          const cos = Math.cos(b.angle);
          const sin = Math.sin(b.angle);
          const s = b.maxSize * bloom * scaleUnit;

          ctx.setTransform(cos * s, sin * s, -sin * s, cos * s, b.x * dpr, b.y * dpr);
          ctx.globalAlpha = Math.min(0.94, alpha);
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
