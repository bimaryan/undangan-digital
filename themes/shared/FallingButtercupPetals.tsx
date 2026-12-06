"use client";

import React, { useEffect, useRef } from "react";

const BUTTERCUP_COLORS = [
  "#F6DF96", // soft butter yellow
  "#EECB68", // warm buttercup yellow
  "#FAF0C8", // pale cream-yellow petal
  "#8FA485", // sage green leaf
  "#738A6A", // deep sage leaf
];

type FallingButtercupPetalsProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type GardenParticleKind = "buttercup" | "petal" | "sage-leaf";

function drawGardenParticle(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  kind: GardenParticleKind
) {
  const s = size / 2;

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
    return;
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
    ctx.strokeStyle = "rgba(251, 248, 239, 0.42)";
    ctx.lineWidth = 0.65;
    ctx.stroke();
    return;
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
  ctx.strokeStyle = "rgba(186, 160, 92, 0.25)";
  ctx.lineWidth = 0.55;
  ctx.stroke();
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
  color: string;
  kind: GardenParticleKind;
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
  color: string;
  kind: GardenParticleKind;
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

    const particles: AmbientPiece[] = [];
    for (let i = 0; i < count; i++) {
      const kind: GardenParticleKind =
        i % 4 === 0 ? "sage-leaf" : i % 3 === 0 ? "buttercup" : "petal";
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
        color: kind === "sage-leaf" ? BUTTERCUP_COLORS[3 + (i % 2)] : BUTTERCUP_COLORS[i % 3],
        kind,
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
          color: kind === "sage-leaf" ? BUTTERCUP_COLORS[3 + (i % 2)] : BUTTERCUP_COLORS[i % 3],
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
        spawnGardenBloom();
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

        const scaleX = 0.52 + Math.abs(Math.cos(p.flipPhase)) * 0.48;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(scaleX, 1);
        ctx.globalAlpha = p.opacity;
        drawGardenParticle(ctx, p.size, p.color, p.kind);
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
        b.x += b.vx + Math.sin(b.life * 0.08 + i) * 0.4;
        b.y += b.vy;
        b.angle += b.angleSpeed;

        const progress = b.life / b.maxLife;
        const bloom = progress < 0.18 ? 0.25 + (progress / 0.18) * 0.9 : 1.15 - progress * 0.25;
        const alpha = progress < 0.1 ? progress / 0.1 : Math.max(0, 1 - (progress - 0.38) / 0.62);

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.scale(bloom, bloom);
        ctx.globalAlpha = Math.min(0.92, alpha);
        drawGardenParticle(ctx, b.maxSize, b.color, b.kind);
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
