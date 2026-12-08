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
  kind: "gold-star" | "red-star" | "sky-spark";
  phase: number;
};

export function FallingManOfSteel({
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
    for (let i = 0; i < 26; i++) {
      const angle = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25;
      const speed = 1.8 + Math.random() * 3.6;
      extra.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.0,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        alpha: 0.96,
        kind: i % 3 === 0 ? "red-star" : i % 4 === 0 ? "sky-spark" : "gold-star",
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
        r < 0.62 ? "gold-star" : r < 0.84 ? "red-star" : "sky-spark";
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20 - Math.random() * 40,
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.36 + Math.random() * 0.62,
        size: kind === "gold-star" ? 4.5 + Math.random() * 4.5 : 3.5 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.03,
        alpha: 0.42 + Math.random() * 0.45,
        kind,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => makeParticle(true));

    const drawFiveStar = (s: number, fill: string, stroke: string) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? s : s * 0.45;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    };

    const drawParticle = (p: Particle, t: number) => {
      const twinkle = 0.75 + 0.25 * Math.sin(t * 0.003 + p.phase);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * twinkle));

      if (p.kind === "gold-star") {
        drawFiveStar(p.size, "#FFD43B", "rgba(182, 126, 12, 0.75)");
      } else if (p.kind === "red-star") {
        drawFiveStar(p.size * 0.9, "#E02634", "rgba(130, 12, 22, 0.65)");
      } else {
        const s = p.size;
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(0, 0, s * 0.85, 0);
        ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s * 0.85, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + Math.sin(t * 0.0012 + p.phase) * 0.24;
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
          bp.vy += 0.06;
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
