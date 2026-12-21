"use client";

import React, { useEffect, useRef } from "react";

const KERATON_COLORS = [
  "#E3BC67", // luminous antique gold
  "#C7983E", // royal bronze gold
  "#F4DFAA", // pale gold shimmer
  "#F7EED8", // melati keraton ivory
  "#A9792E", // warm sogan gold
];

type FallingKeratonGoldProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type ParticleKind = "melati" | "goldleaf" | "sparkle";

function drawKeratonParticle(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  kind: ParticleKind
) {
  if (kind === "sparkle") {
    const r = size * 0.44;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.55);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r * 1.55, 0);
    ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r * 1.55);
    ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 1.55, 0);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r * 1.55);
    ctx.closePath();
    ctx.fillStyle = "#F5DB9A";
    ctx.fill();
    return;
  }

  const s = size / 2;

  if (kind === "melati") {
    // Delicate Javanese Melati (jasmine) petal
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.8, -s * 0.35, s * 0.65, s * 0.82, 0, s);
    ctx.bezierCurveTo(-s * 0.65, s * 0.82, -s * 0.8, -s * 0.35, 0, -s);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 223, 170, 0.45)";
    ctx.lineWidth = 0.6;
    ctx.stroke();
    return;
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
  color: string;
  kind: ParticleKind;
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
      const kind: ParticleKind =
        i % 3 === 0 ? "sparkle" : i % 2 === 0 ? "goldleaf" : "melati";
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
        color: KERATON_COLORS[i % KERATON_COLORS.length],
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
          color: KERATON_COLORS[i % KERATON_COLORS.length],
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
        spawnGoldenRadiance();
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
        const pulse =
          p.kind === "sparkle" ? 0.45 + Math.abs(Math.sin(p.flipPhase * 1.4)) * 0.55 : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(scaleX, 1);
        ctx.globalAlpha = p.opacity * pulse;
        drawKeratonParticle(ctx, p.size, p.color, p.kind);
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
        const alpha = progress < 0.1 ? progress / 0.1 : Math.max(0, 1 - (progress - 0.36) / 0.64);

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.scale(bloom, bloom);
        ctx.globalAlpha = Math.min(0.94, alpha);
        drawKeratonParticle(ctx, b.maxSize, b.color, b.kind);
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
