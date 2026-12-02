"use client";

import React, { useEffect, useRef } from "react";

const DEFAULT_PETAL_SOURCES = [
  "/images/petal-blue.png",
  "/images/petal-white.png",
  "/images/petal-lilac.png",
];

type FallingPetalsProps = {
  sources?: string[];
  count?: number;
  contained?: boolean;
  filter?: string;
  opacityScale?: number;
};

export function FallingPetals({
  sources = DEFAULT_PETAL_SOURCES,
  count = 16,
  contained = false,
  filter,
  opacityScale = 1,
}: FallingPetalsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    const images: HTMLImageElement[] = sources.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    type Petal = {
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      angle: number;
      angleSpeed: number;
      swaySpeed: number;
      swayDist: number;
      imgIndex: number;
      opacity: number;
    };

    const petals: Petal[] = [];
    for (let i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: (contained ? 14 : 18) + Math.random() * (contained ? 10 : 12),
        speedY: 0.75 + Math.random() * 1.15,
        speedX: -0.2 + Math.random() * 0.4,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.02,
        swaySpeed: 0.012 + Math.random() * 0.015,
        swayDist: 0.55 + Math.random() * 0.85,
        imgIndex: i % Math.max(1, images.length),
        opacity: (0.65 + Math.random() * 0.25) * opacityScale,
      });
    }

    let tick = 0;
    const render = () => {
      tick++;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.speedY;
        p.x += Math.sin(tick * p.swaySpeed + i) * p.swayDist + p.speedX;
        p.angle += p.angleSpeed;

        if (p.y > height + 35) {
          p.y = -30;
          p.x = Math.random() * width;
        }
        if (p.x > width + 35) p.x = -25;
        if (p.x < -35) p.x = width + 25;

        const img = images[p.imgIndex];
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = Math.max(0.15, Math.min(1, p.opacity));
          ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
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
  }, [sources, count, contained, opacityScale]);

  return (
    <canvas
      ref={canvasRef}
      className={contained ? undefined : "falling-petals-canvas"}
      style={{
        position: contained ? "absolute" : "fixed",
        top: 0,
        left: 0,
        width: contained ? "100%" : "100vw",
        height: contained ? "100%" : "100vh",
        pointerEvents: "none",
        zIndex: 10,
        filter,
      }}
      aria-hidden="true"
    />
  );
}
