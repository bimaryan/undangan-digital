"use client";

import React, { useEffect, useRef } from "react";

const GOLD_PALETTE = [
  "#F4D98C", // 24K bright metallic gold
  "#D9B258", // rich Versailles gold
  "#B98E3A", // antique baroque bronze-gold
];

type FallingVersaillesGoldProps = {
  count?: number;
  contained?: boolean;
  burstKey?: number;
};

type VersaillesPieceKind = "orchid" | "goldleaf" | "sparkle";

const SPRITE_DIM = 48;

/**
 * Pre-renders each Versailles Gold particle into an offscreen 48×48 sprite canvas once on mount.
 * Eliminates per-frame `createRadialGradient` and Bezier stroking for rock-solid 60 FPS scrolling.
 */
function createVersaillesSprite(kind: VersaillesPieceKind, color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = SPRITE_DIM;
  c.height = SPRITE_DIM;
  const g = c.getContext("2d");
  if (!g) return c;

  const half = SPRITE_DIM / 2;
  const s = half * 0.78;
  g.translate(half, half);

  if (kind === "sparkle") {
    const r = s * 0.52;
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.65);
    glow.addColorStop(0, "rgba(255, 250, 224, 0.95)");
    glow.addColorStop(0.42, "rgba(248, 227, 163, 0.58)");
    glow.addColorStop(1, "rgba(217, 178, 88, 0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    g.fill();

    g.beginPath();
    g.moveTo(0, -r * 1.68);
    g.quadraticCurveTo(r * 0.18, -r * 0.18, r * 1.68, 0);
    g.quadraticCurveTo(r * 0.18, r * 0.18, 0, r * 1.68);
    g.quadraticCurveTo(-r * 0.18, r * 0.18, -r * 1.68, 0);
    g.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r * 1.68);
    g.closePath();
    g.fillStyle = "#FFF7DC";
    g.fill();
    return c;
  }

  if (kind === "orchid") {
    const grad = g.createRadialGradient(0, s * 0.45, 0, 0, 0, s * 1.12);
    grad.addColorStop(0, "#F3DFAD");
    grad.addColorStop(0.35, "#FCFBF7");
    grad.addColorStop(1, "#FFFFFF");

    g.beginPath();
    g.moveTo(0, s * 0.88);
    g.bezierCurveTo(s * 1.1, s * 0.55, s * 1.05, -s * 0.85, 0, -s * 0.92);
    g.bezierCurveTo(-s * 1.05, -s * 0.85, -s * 1.1, s * 0.55, 0, s * 0.88);
    g.closePath();
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = "rgba(217, 178, 88, 0.34)";
    g.lineWidth = 1.2;
    g.stroke();
    return c;
  }

  // Shimmering faceted 24K gold leaf flake
  const leafGrad = g.createLinearGradient(-s * 0.7, -s, s * 0.7, s);
  leafGrad.addColorStop(0, "#FFF4CE");
  leafGrad.addColorStop(0.5, color);
  leafGrad.addColorStop(1, "#8F6A23");

  g.beginPath();
  g.moveTo(0, -s * 0.95);
  g.lineTo(s * 0.68, -s * 0.12);
  g.lineTo(s * 0.22, s * 0.95);
  g.lineTo(-s * 0.68, s * 0.15);
  g.closePath();
  g.fillStyle = leafGrad;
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
  kind: VersaillesPieceKind;
  sprite: HTMLCanvasElement;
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

export function FallingVersaillesGold({
  count = 20,
  contained = false,
  burstKey = 0,
}: FallingVersaillesGoldProps) {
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

    // Pre-bake offscreen sprites once per mount
    const sparkleSprite = createVersaillesSprite("sparkle", GOLD_PALETTE[0]);
    const orchidSprite = createVersaillesSprite("orchid", GOLD_PALETTE[0]);
    const leafSprites = GOLD_PALETTE.map((c) => createVersaillesSprite("goldleaf", c));

    const pickSprite = (kind: VersaillesPieceKind, idx: number) => {
      if (kind === "sparkle") return sparkleSprite;
      if (kind === "orchid") return orchidSprite;
      return leafSprites[idx % leafSprites.length];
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
      if (!canvas) return;
      const next = measure();
      // Ignore mobile browser URL-bar height shifts while scrolling
      if (!contained && next.w === width && Math.abs(next.h - height) < 140) {
        return;
      }
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        applySize(next.w, next.h);
      }, 120);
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
      const kind: VersaillesPieceKind =
        i % 3 === 0 ? "sparkle" : i % 3 === 1 ? "goldleaf" : "orchid";
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          kind === "sparkle"
            ? 8 + Math.random() * 6
            : kind === "orchid"
              ? (contained ? 12 : 15) + Math.random() * (contained ? 6 : 9)
              : (contained ? 9 : 11) + Math.random() * 6,
        speedY: kind === "sparkle" ? 0.3 + Math.random() * 0.45 : 0.52 + Math.random() * 0.78,
        speedX: -0.22 + Math.random() * 0.44,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.02,
        swaySpeed: 0.013 + Math.random() * 0.016,
        swayDist: 0.45 + Math.random() * 0.82,
        kind,
        sprite: pickSprite(kind, i),
        opacity: kind === "sparkle" ? 0.58 + Math.random() * 0.36 : 0.52 + Math.random() * 0.34,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.02 + Math.random() * 0.026,
      });
    }

    const burstParticles: BurstPiece[] = [];

    const spawnPalaceBurst = () => {
      const ox = width * 0.5;
      const oy = height * 0.48;
      const total = contained ? 32 : 48;
      for (let i = 0; i < total; i++) {
        const theta = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.32;
        const speed = (contained ? 1.8 : 2.5) + Math.random() * (contained ? 3.2 : 4.6);
        const kind: VersaillesPieceKind =
          i % 3 === 0 ? "sparkle" : i % 3 === 1 ? "goldleaf" : "orchid";
        burstParticles.push({
          x: ox + (Math.random() - 0.5) * 28,
          y: oy + (Math.random() - 0.5) * 24,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - (contained ? 1.2 : 1.7),
          gravity: kind === "sparkle" ? 0.02 : 0.048 + Math.random() * 0.025,
          maxSize:
            kind === "sparkle"
              ? 10 + Math.random() * 7
              : kind === "orchid"
                ? (contained ? 13 : 17) + Math.random() * 9
                : (contained ? 10 : 14) + Math.random() * 7,
          angle: Math.random() * Math.PI * 2,
          angleSpeed: (Math.random() - 0.5) * 0.058,
          sprite: pickSprite(kind, i),
          life: 0,
          maxLife: 118 + Math.random() * 68,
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
        spawnPalaceBurst();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY * dt;
        p.x += (Math.sin(tick * p.swaySpeed + i) * p.swayDist + p.speedX) * dt;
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
        const drawScale = (p.size / SPRITE_DIM) * 1.48;
        const a = cos * scaleX * drawScale * dpr;
        const b = sin * scaleX * drawScale * dpr;
        const c = -sin * drawScale * dpr;
        const d = cos * drawScale * dpr;

        ctx.setTransform(a, b, c, d, p.x * dpr, p.y * dpr);
        ctx.globalAlpha = p.opacity * pulse;
        ctx.drawImage(p.sprite, -SPRITE_DIM / 2, -SPRITE_DIM / 2);
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          burstParticles.splice(i, 1);
          continue;
        }
        const drag = Math.pow(0.985, dt);
        b.vx *= drag;
        b.vy = b.vy * drag + b.gravity * dt;
        b.x += (b.vx + Math.sin(b.life * 0.08 + i) * 0.42) * dt;
        b.y += b.vy * dt;
        b.angle += b.angleSpeed * dt;

        const progress = b.life / b.maxLife;
        const bloom = progress < 0.18 ? 0.25 + (progress / 0.18) * 0.9 : 1.15 - progress * 0.25;
        const alpha = progress < 0.1 ? progress / 0.1 : Math.max(0, 1 - (progress - 0.36) / 0.64);

        const cos = Math.cos(b.angle);
        const sin = Math.sin(b.angle);
        const drawScale = (b.maxSize / SPRITE_DIM) * 1.48 * bloom;

        ctx.setTransform(
          cos * drawScale * dpr,
          sin * drawScale * dpr,
          -sin * drawScale * dpr,
          cos * drawScale * dpr,
          b.x * dpr,
          b.y * dpr
        );
        ctx.globalAlpha = Math.min(0.94, alpha);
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
