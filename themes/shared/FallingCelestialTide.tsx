"use client";

import React, { useEffect, useRef } from "react";

const TIDE_COLORS = [
  "#F3D997", // bright metallic gold
  "#D8B262", // antique gold star
  "#FAF9F5", // luminous pearl white
  "#7D99C7", // periwinkle delphinium petal
  "#5F82AD", // dusty blue petal
];

type FallingCelestialTideProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type CelestialParticleKind = "star" | "pearl" | "delphinium";

function drawCelestialParticle(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  kind: CelestialParticleKind
) {
  const s = size / 2;

  if (kind === "star") {
    const r = s * 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.45);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r * 1.45, 0);
    ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r * 1.45);
    ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 1.45, 0);
    ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r * 1.45);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    return;
  }

  if (kind === "pearl") {
    const r = Math.max(2.2, s * 0.56);
    const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.12, 0, 0, r);
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(0.58, "#F4F1EA");
    grad.addColorStop(1, "#C9C3B6");
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    return;
  }

  // Soft dusty-blue / periwinkle delphinium petal
  const grad = ctx.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, color);
  grad.addColorStop(0.75, "#9BB3D9");
  grad.addColorStop(1, "#DCE6F4");
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.bezierCurveTo(s * 0.9, s * 0.5, s * 0.85, -s * 0.72, 0, -s);
  ctx.bezierCurveTo(-s * 0.85, -s * 0.72, -s * 0.9, s * 0.5, 0, s);
  ctx.closePath();
  ctx.fillStyle = grad;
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
  kind: CelestialParticleKind;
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
  kind: CelestialParticleKind;
  life: number;
  maxLife: number;
};

export function FallingCelestialTide({
  count = 20,
  contained = false,
  burstKey = 0,
}: FallingCelestialTideProps) {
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
      const kind: CelestialParticleKind =
        i % 3 === 0 ? "star" : i % 3 === 1 ? "pearl" : "delphinium";
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          kind === "star"
            ? 5.5 + Math.random() * 5
            : kind === "pearl"
              ? 6 + Math.random() * 4.5
              : (contained ? 9.5 : 12) + Math.random() * 7,
        speedY: kind === "star" ? 0.28 + Math.random() * 0.42 : 0.44 + Math.random() * 0.65,
        speedX: -0.18 + Math.random() * 0.36,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.018,
        swaySpeed: 0.012 + Math.random() * 0.015,
        swayDist: 0.42 + Math.random() * 0.78,
        color:
          kind === "star"
            ? TIDE_COLORS[i % 2]
            : kind === "pearl"
              ? TIDE_COLORS[2]
              : TIDE_COLORS[3 + (i % 2)],
        kind,
        opacity: kind === "star" ? 0.52 + Math.random() * 0.38 : 0.55 + Math.random() * 0.32,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.018 + Math.random() * 0.024,
      });
    }

    const burstParticles: BurstPiece[] = [];

    const spawnCelestialBurst = () => {
      const ox = width * 0.5;
      const oy = height * 0.48;
      const total = contained ? 30 : 46;
      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.34;
        const speed = (contained ? 1.6 : 2.4) + Math.random() * (contained ? 3.1 : 4.4);
        const kind: CelestialParticleKind =
          i % 3 === 0 ? "star" : i % 3 === 1 ? "pearl" : "delphinium";
        burstParticles.push({
          x: ox + (Math.random() - 0.5) * 28,
          y: oy + (Math.random() - 0.5) * 24,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - (contained ? 1.1 : 1.7),
          gravity: kind === "star" ? 0.022 : 0.044 + Math.random() * 0.026,
          maxSize:
            kind === "star"
              ? 7 + Math.random() * 5.5
              : kind === "pearl"
                ? 7 + Math.random() * 4.5
                : (contained ? 11 : 14) + Math.random() * 8,
          angle: Math.random() * Math.PI * 2,
          angleSpeed: (Math.random() - 0.5) * 0.055,
          color:
            kind === "star"
              ? TIDE_COLORS[i % 2]
              : kind === "pearl"
                ? TIDE_COLORS[2]
                : TIDE_COLORS[3 + (i % 2)],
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
        spawnCelestialBurst();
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

        const scaleX = p.kind === "delphinium" ? 0.52 + Math.abs(Math.cos(p.flipPhase)) * 0.48 : 1;
        const pulse = p.kind === "star" ? 0.45 + Math.abs(Math.sin(p.flipPhase * 1.5)) * 0.55 : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(scaleX, 1);
        ctx.globalAlpha = p.opacity * pulse;
        drawCelestialParticle(ctx, p.size, p.color, p.kind);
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
        drawCelestialParticle(ctx, b.maxSize, b.color, b.kind);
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
