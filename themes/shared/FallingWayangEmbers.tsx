"use client";

import React, { useEffect, useRef } from "react";

type FallingWayangEmbersProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type PieceKind = "melati" | "ember" | "gold";

const SPRITE_DIM = 44;

function createWayangSprite(kind: PieceKind, color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = SPRITE_DIM;
  c.height = SPRITE_DIM;
  const g = c.getContext("2d");
  if (!g) return c;

  const half = SPRITE_DIM / 2;
  const s = half * 0.74;
  g.translate(half, half);

  if (kind === "ember") {
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, s * 1.15);
    grad.addColorStop(0, "rgba(255, 249, 224, 0.96)");
    grad.addColorStop(0.38, "rgba(232, 187, 94, 0.62)");
    grad.addColorStop(1, "rgba(212, 168, 87, 0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, s * 1.15, 0, Math.PI * 2);
    g.fill();
    return c;
  }

  if (kind === "melati") {
    // Soft ivory Javanese Melati (jasmine) flower petal
    const petalGrad = g.createRadialGradient(0, s * 0.35, 0, 0, 0, s * 1.05);
    petalGrad.addColorStop(0, "#F4E7CC");
    petalGrad.addColorStop(0.45, "#FFFDF7");
    petalGrad.addColorStop(1, "#FFFFFF");

    g.beginPath();
    g.moveTo(0, s * 0.85);
    g.bezierCurveTo(s * 0.95, s * 0.45, s * 0.85, -s * 0.75, 0, -s * 0.9);
    g.bezierCurveTo(-s * 0.85, -s * 0.75, -s * 0.95, s * 0.45, 0, s * 0.85);
    g.closePath();
    g.fillStyle = petalGrad;
    g.fill();
    g.strokeStyle = "rgba(180, 146, 84, 0.28)";
    g.lineWidth = 1;
    g.stroke();
    return c;
  }

  // Faceted antique Prada gold diamond fleck
  const grad = g.createLinearGradient(-s * 0.6, -s, s * 0.6, s);
  grad.addColorStop(0, "#FFF4CE");
  grad.addColorStop(0.55, color);
  grad.addColorStop(1, "#8A5E1F");
  g.beginPath();
  g.moveTo(0, -s * 0.86);
  g.lineTo(s * 0.56, 0);
  g.lineTo(0, s * 0.86);
  g.lineTo(-s * 0.56, 0);
  g.closePath();
  g.fillStyle = grad;
  g.fill();
  return c;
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
  kind: PieceKind;
  sprite: HTMLCanvasElement;
  opacity: number;
  phase: number;
  phaseSpeed: number;
};

type BurstPiece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  angle: number;
  angleSpeed: number;
  sprite: HTMLCanvasElement;
  life: number;
  maxLife: number;
};

export function FallingWayangEmbers({
  count = 18,
  contained = false,
  burstKey = 0,
}: FallingWayangEmbersProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstQueueRef = useRef(0);

  useEffect(() => {
    if (burstKey > 0) burstQueueRef.current += 1;
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const melatiSprite = createWayangSprite("melati", "#FFFDF7");
    const emberSprite = createWayangSprite("ember", "#F3DC9B");
    const goldSprites = ["#E8C676", "#D4A857", "#B58538"].map((c) =>
      createWayangSprite("gold", c)
    );

    const pickSprite = (kind: PieceKind, i: number) => {
      if (kind === "melati") return melatiSprite;
      if (kind === "ember") return emberSprite;
      return goldSprites[i % goldSprites.length];
    };

    const measure = () => {
      if (contained && canvas.parentElement) {
        return {
          w: Math.max(200, canvas.parentElement.clientWidth || 390),
          h: Math.max(300, canvas.parentElement.clientHeight || 700),
        };
      }
      return { w: window.innerWidth, h: window.innerHeight };
    };

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const initial = measure();
    let width = initial.w;
    let height = initial.h;

    const applySize = (w: number, h: number) => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = w;
      height = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    applySize(width, height);

    let resizeTimer: number | null = null;
    const handleResize = () => {
      const next = measure();
      if (!contained && next.w === width && Math.abs(next.h - height) < 140) return;
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => applySize(next.w, next.h), 120);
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
      const kind: PieceKind = i % 3 === 0 ? "ember" : i % 3 === 1 ? "melati" : "gold";
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          kind === "ember"
            ? 8 + Math.random() * 6
            : kind === "melati"
              ? (contained ? 11 : 14) + Math.random() * 6
              : (contained ? 8 : 10) + Math.random() * 5,
        speedY: kind === "ember" ? 0.24 + Math.random() * 0.34 : 0.44 + Math.random() * 0.62,
        speedX: -0.18 + Math.random() * 0.36,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.018,
        swaySpeed: 0.012 + Math.random() * 0.014,
        swayDist: 0.42 + Math.random() * 0.72,
        kind,
        sprite: pickSprite(kind, i),
        opacity: kind === "ember" ? 0.48 + Math.random() * 0.36 : 0.44 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.02 + Math.random() * 0.024,
      });
    }

    const bursts: BurstPiece[] = [];
    const spawnBurst = () => {
      const ox = width * 0.5;
      const oy = height * 0.44;
      const total = contained ? 26 : 40;
      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
        const spd = (contained ? 1.6 : 2.2) + Math.random() * (contained ? 2.6 : 3.8);
        const kind: PieceKind = i % 3 === 0 ? "ember" : i % 3 === 1 ? "melati" : "gold";
        bursts.push({
          x: ox + (Math.random() - 0.5) * 24,
          y: oy + (Math.random() - 0.5) * 20,
          vx: Math.cos(theta) * spd,
          vy: Math.sin(theta) * spd - 1.2,
          gravity: kind === "ember" ? 0.018 : 0.042,
          size: kind === "melati" ? 13 + Math.random() * 7 : 9 + Math.random() * 6,
          angle: Math.random() * Math.PI * 2,
          angleSpeed: (Math.random() - 0.5) * 0.05,
          sprite: pickSprite(kind, i),
          life: 0,
          maxLife: 108 + Math.random() * 58,
        });
      }
    };

    let animId = 0;
    let lastTime = 0;
    let tick = 0;
    let isHidden = document.hidden;

    const render = (now: number) => {
      if (isHidden) {
        animId = 0;
        return;
      }
      const rawMs = lastTime ? now - lastTime : 16.6667;
      lastTime = now;
      const dt = rawMs > 0 ? Math.min(rawMs, 40) / 16.6667 : 1;
      tick += dt;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      while (burstQueueRef.current > 0) {
        burstQueueRef.current -= 1;
        spawnBurst();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY * dt;
        p.x += (Math.sin(tick * p.swaySpeed + i) * p.swayDist + p.speedX) * dt;
        p.angle += p.angleSpeed * dt;
        p.phase += p.phaseSpeed * dt;

        if (p.y > height + 22) {
          p.y = -18;
          p.x = Math.random() * width;
        }
        if (p.x > width + 22) p.x = -16;
        if (p.x < -22) p.x = width + 16;

        const scaleX = p.kind === "ember" ? 1 : 0.48 + Math.abs(Math.cos(p.phase)) * 0.52;
        const pulse = p.kind === "ember" ? 0.42 + Math.abs(Math.sin(p.phase * 1.3)) * 0.58 : 1;
        const cos = Math.cos(p.angle);
        const sin = Math.sin(p.angle);
        const drawScale = (p.size / SPRITE_DIM) * 1.45;

        ctx.setTransform(
          cos * scaleX * drawScale * dpr,
          sin * scaleX * drawScale * dpr,
          -sin * drawScale * dpr,
          cos * drawScale * dpr,
          p.x * dpr,
          p.y * dpr
        );
        ctx.globalAlpha = p.opacity * pulse;
        ctx.drawImage(p.sprite, -SPRITE_DIM / 2, -SPRITE_DIM / 2);
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          bursts.splice(i, 1);
          continue;
        }
        const drag = Math.pow(0.984, dt);
        b.vx *= drag;
        b.vy = b.vy * drag + b.gravity * dt;
        b.x += (b.vx + Math.sin(b.life * 0.08 + i) * 0.36) * dt;
        b.y += b.vy * dt;
        b.angle += b.angleSpeed * dt;

        const progress = b.life / b.maxLife;
        const bloom = progress < 0.18 ? 0.25 + (progress / 0.18) * 0.88 : 1.12 - progress * 0.22;
        const alpha = progress < 0.1 ? progress / 0.1 : Math.max(0, 1 - (progress - 0.36) / 0.64);
        const cos = Math.cos(b.angle);
        const sin = Math.sin(b.angle);
        const drawScale = (b.size / SPRITE_DIM) * 1.45 * bloom;

        ctx.setTransform(
          cos * drawScale * dpr,
          sin * drawScale * dpr,
          -sin * drawScale * dpr,
          cos * drawScale * dpr,
          b.x * dpr,
          b.y * dpr
        );
        ctx.globalAlpha = Math.min(0.92, alpha);
        ctx.drawImage(b.sprite, -SPRITE_DIM / 2, -SPRITE_DIM / 2);
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    const handleVisibility = () => {
      isHidden = document.hidden;
      if (!isHidden && animId === 0) {
        lastTime = 0;
        animId = requestAnimationFrame(render);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    animId = requestAnimationFrame(render);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (ro) ro.disconnect();
      else window.removeEventListener("resize", handleResize);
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
        zIndex: 25,
        transform: "translate3d(0, 0, 0)",
        willChange: "transform",
        contain: "strict",
        backfaceVisibility: "hidden",
      }}
      aria-hidden="true"
    />
  );
}
