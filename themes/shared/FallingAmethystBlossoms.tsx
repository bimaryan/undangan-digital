"use client";

import React, { useEffect, useRef } from "react";

const PETAL_COLORS = [
  "#A989C4", // pastel wisteria
  "#7A4998", // royal orchid purple
  "#5D2E79", // deep amethyst
  "#F3E8D4", // soft cream rose
  "#C7B0DC", // light lavender
];

type FallingAmethystBlossomsProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

function drawBotanicalPetal(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  kind: "wisteria" | "rose" | "sparkle"
) {
  if (kind === "sparkle") {
    const r = size * 0.45;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.5);
    ctx.quadraticCurveTo(r * 0.25, -r * 0.25, r * 1.5, 0);
    ctx.quadraticCurveTo(r * 0.25, r * 0.25, 0, r * 1.5);
    ctx.quadraticCurveTo(-r * 0.25, r * 0.25, -r * 1.5, 0);
    ctx.quadraticCurveTo(-r * 0.25, -r * 0.25, 0, -r * 1.5);
    ctx.closePath();
    ctx.fillStyle = "#DEC082";
    ctx.fill();
    return;
  }

  const s = size / 2;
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
  ctx.strokeStyle = "rgba(255, 250, 240, 0.35)";
  ctx.lineWidth = 0.6;
  ctx.stroke();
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
  color: string;
  kind: "wisteria" | "rose" | "sparkle";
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
  color: string;
  kind: "wisteria" | "rose" | "sparkle";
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

    const particles: AmbientParticle[] = [];
    for (let i = 0; i < count; i++) {
      const kind: AmbientParticle["kind"] =
        i % 4 === 0 ? "sparkle" : i % 3 === 0 ? "rose" : "wisteria";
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
        color: PETAL_COLORS[i % PETAL_COLORS.length],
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
        const kind: BurstParticle["kind"] =
          i % 3 === 0 ? "sparkle" : i % 2 === 0 ? "wisteria" : "rose";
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
          color: PETAL_COLORS[i % PETAL_COLORS.length],
          kind,
          life: 0,
          maxLife: 115 + Math.random() * 65,
        });
      }
    };

    let tick = 0;
    const render = () => {
      tick++;
      ctx.clearRect(0, 0, width, height);

      while (burstQueueRef.current > 0) {
        burstQueueRef.current -= 1;
        spawnBloom();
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

        const scaleX = p.kind === "sparkle" ? 1 : 0.45 + Math.abs(Math.cos(p.flipPhase)) * 0.55;
        const sparklePulse =
          p.kind === "sparkle" ? 0.45 + Math.abs(Math.sin(p.flipPhase * 1.4)) * 0.55 : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(scaleX, 1);
        ctx.globalAlpha = p.opacity * sparklePulse;
        drawBotanicalPetal(ctx, p.size, p.color, p.kind);
        ctx.restore();
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.life += 1;
        if (b.life >= b.maxLife) {
          burstParticles.splice(i, 1);
          continue;
        }
        b.vx *= 0.985;
        b.vy = b.vy * 0.985 + b.gravity;
        b.x += b.vx + Math.sin(b.life * 0.08 + i) * 0.4;
        b.y += b.vy;
        b.angle += b.angleSpeed;

        const progress = b.life / b.maxLife;
        const bloom = progress < 0.18 ? 0.25 + (progress / 0.18) * 0.9 : 1.15 - progress * 0.25;
        const alpha = progress < 0.1 ? progress / 0.1 : Math.max(0, 1 - (progress - 0.35) / 0.65);

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.scale(bloom, bloom);
        ctx.globalAlpha = Math.min(0.92, alpha);
        drawBotanicalPetal(ctx, b.maxSize, b.color, b.kind);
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
