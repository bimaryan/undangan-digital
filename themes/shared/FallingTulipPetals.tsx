"use client";

import React, { useEffect, useRef } from "react";

const TULIP_COLORS = [
  "#E5B6C0", // blush dusty pink
  "#D79CA8", // velvet dusty rose
  "#F0CFD5", // pale blush petal
  "#FBF8F1", // baby's breath ivory white
  "#CFAF76", // champagne gold
];

type FallingTulipPetalsProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type TulipParticleKind = "tulip-petal" | "babys-breath" | "sparkle";

function drawTulipParticle(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  kind: TulipParticleKind
) {
  if (kind === "sparkle") {
    const r = size * 0.42;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.45);
    ctx.quadraticCurveTo(r * 0.22, -r * 0.22, r * 1.45, 0);
    ctx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r * 1.45);
    ctx.quadraticCurveTo(-r * 0.22, r * 0.22, -r * 1.45, 0);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r * 1.45);
    ctx.closePath();
    ctx.fillStyle = "#D4B67B";
    ctx.fill();
    return;
  }

  const s = size / 2;

  if (kind === "babys-breath") {
    // Delicate 5-petal tiny white Gypsophila blossom
    ctx.fillStyle = "#FFFDF8";
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42, s * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = "#E6D29B";
    ctx.fill();
    return;
  }

  // Cupped velvety dusty-pink tulip petal with warm creamy base
  const grad = ctx.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, color);
  grad.addColorStop(0.75, "#F2CFD6");
  grad.addColorStop(1, "#FAF1DE");

  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.bezierCurveTo(s * 0.92, s * 0.55, s * 0.88, -s * 0.72, 0, -s);
  ctx.bezierCurveTo(-s * 0.88, -s * 0.72, -s * 0.92, s * 0.55, 0, s);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "rgba(186, 128, 140, 0.28)";
  ctx.lineWidth = 0.6;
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
  kind: TulipParticleKind;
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
  kind: TulipParticleKind;
  life: number;
  maxLife: number;
};

export function FallingTulipPetals({
  count = 18,
  contained = false,
  burstKey = 0,
}: FallingTulipPetalsProps) {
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
      const kind: TulipParticleKind =
        i % 5 === 0 ? "sparkle" : i % 3 === 0 ? "babys-breath" : "tulip-petal";
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          kind === "sparkle"
            ? 5 + Math.random() * 4.5
            : kind === "babys-breath"
              ? (contained ? 7 : 8.5) + Math.random() * 4
              : (contained ? 11 : 14) + Math.random() * (contained ? 7 : 10),
        speedY: kind === "sparkle" ? 0.3 + Math.random() * 0.42 : 0.52 + Math.random() * 0.78,
        speedX: -0.22 + Math.random() * 0.44,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.018,
        swaySpeed: 0.013 + Math.random() * 0.015,
        swayDist: 0.48 + Math.random() * 0.85,
        color: TULIP_COLORS[i % 3],
        kind,
        opacity: kind === "sparkle" ? 0.54 + Math.random() * 0.34 : 0.58 + Math.random() * 0.3,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.018 + Math.random() * 0.025,
      });
    }

    const burstParticles: BurstPiece[] = [];

    const spawnTulipBloom = () => {
      const ox = width * 0.5;
      const oy = height * 0.48;
      const total = contained ? 30 : 44;
      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.34;
        const speed = (contained ? 1.7 : 2.4) + Math.random() * (contained ? 3.1 : 4.4);
        const kind: TulipParticleKind =
          i % 4 === 0 ? "sparkle" : i % 3 === 0 ? "babys-breath" : "tulip-petal";
        burstParticles.push({
          x: ox + (Math.random() - 0.5) * 28,
          y: oy + (Math.random() - 0.5) * 24,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - (contained ? 1.2 : 1.7),
          gravity: kind === "sparkle" ? 0.022 : 0.048 + Math.random() * 0.026,
          maxSize:
            kind === "sparkle"
              ? 6.5 + Math.random() * 5.5
              : kind === "babys-breath"
                ? 8 + Math.random() * 4.5
                : (contained ? 12 : 16) + Math.random() * (contained ? 8 : 11),
          angle: Math.random() * Math.PI * 2,
          angleSpeed: (Math.random() - 0.5) * 0.055,
          color: TULIP_COLORS[i % 3],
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
        spawnTulipBloom();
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

        const scaleX = p.kind === "sparkle" ? 1 : 0.5 + Math.abs(Math.cos(p.flipPhase)) * 0.5;
        const pulse =
          p.kind === "sparkle" ? 0.45 + Math.abs(Math.sin(p.flipPhase * 1.4)) * 0.55 : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(scaleX, 1);
        ctx.globalAlpha = p.opacity * pulse;
        drawTulipParticle(ctx, p.size, p.color, p.kind);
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
        b.x += b.vx + Math.sin(b.life * 0.08 + i) * 0.42;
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
        drawTulipParticle(ctx, b.maxSize, b.color, b.kind);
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
