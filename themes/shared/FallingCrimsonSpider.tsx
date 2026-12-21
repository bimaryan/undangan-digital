"use client";

import React, { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  alpha: number;
  kind: "silver-shard" | "crimson-glint" | "silver-star";
  phase: number;
};

export function FallingCrimsonSpider({
  count = 18,
  contained = false,
  burstKey = 0,
}: {
  count?: number;
  contained?: boolean;
  burstKey?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef<Particle[]>([]);

  useEffect(() => {
    if (burstKey <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const extra: Particle[] = [];
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const speed = 1.6 + Math.random() * 3.4;
      extra.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: 4 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.12,
        alpha: 0.95,
        kind: i % 3 === 0 ? "crimson-glint" : i % 2 === 0 ? "silver-star" : "silver-shard",
        phase: Math.random() * Math.PI * 2,
      });
    }
    burstRef.current.push(...extra);
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = contained ? canvas.parentElement?.clientWidth || 390 : window.innerWidth;
      height = contained ? canvas.parentElement?.clientHeight || 720 : window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const makeParticle = (randomY: boolean): Particle => {
      const r = Math.random();
      const kind: Particle["kind"] =
        r < 0.45 ? "silver-shard" : r < 0.78 ? "silver-star" : "crimson-glint";
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -18 - Math.random() * 40,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.32 + Math.random() * 0.58,
        size: kind === "silver-star" ? 3.5 + Math.random() * 4.5 : 3 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.025,
        alpha: 0.35 + Math.random() * 0.45,
        kind,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => makeParticle(true));

    const drawParticle = (p: Particle, t: number) => {
      const twinkle = 0.72 + 0.28 * Math.sin(t * 0.0028 + p.phase);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * twinkle));

      if (p.kind === "silver-star") {
        // Sharp 4-point metallic silver glint
        const s = p.size;
        ctx.fillStyle = "#E6ECF5";
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(0, 0, s * 0.85, 0);
        ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s * 0.85, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
      } else if (p.kind === "crimson-glint") {
        // Faceted crimson ruby confetti shard
        const s = p.size;
        ctx.fillStyle = "#D62432";
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.9);
        ctx.lineTo(s * 0.65, 0);
        ctx.lineTo(0, s * 0.9);
        ctx.lineTo(-s * 0.65, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 220, 224, 0.5)";
        ctx.lineWidth = 0.6;
        ctx.stroke();
      } else {
        // Metallic silver geometric foil shard
        const s = p.size;
        ctx.fillStyle = "#CBD5E4";
        ctx.beginPath();
        ctx.moveTo(-s * 0.8, -s * 0.35);
        ctx.lineTo(s * 0.85, -s * 0.15);
        ctx.lineTo(s * 0.45, s * 0.45);
        ctx.lineTo(-s * 0.55, s * 0.28);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + Math.sin(t * 0.001 + p.phase) * 0.22;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > height + 24) {
          particles[i] = makeParticle(false);
        } else if (p.x < -24) {
          p.x = width + 18;
        } else if (p.x > width + 24) {
          p.x = -18;
        }
        drawParticle(p, t);
      }

      if (burstRef.current.length > 0) {
        const alive: Particle[] = [];
        for (const bp of burstRef.current) {
          bp.x += bp.vx;
          bp.y += bp.vy;
          bp.vy += 0.055;
          bp.vx *= 0.985;
          bp.rot += bp.vrot;
          bp.alpha -= 0.018;
          if (bp.alpha > 0.02) {
            drawParticle(bp, t);
            alive.push(bp);
          }
        }
        burstRef.current = alive;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [count, contained]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: contained ? "absolute" : "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 4,
      }}
    />
  );
}
