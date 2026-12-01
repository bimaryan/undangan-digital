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
};

export function FallingPetals({
  sources = DEFAULT_PETAL_SOURCES,
  count = 16,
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

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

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
        size: 18 + Math.random() * 12,
        speedY: 0.8 + Math.random() * 1.2,
        speedX: -0.2 + Math.random() * 0.4,
        angle: Math.random() * Math.PI * 2,
        angleSpeed: (Math.random() - 0.5) * 0.02,
        swaySpeed: 0.012 + Math.random() * 0.015,
        swayDist: 0.6 + Math.random() * 0.9,
        imgIndex: i % Math.max(1, images.length),
        opacity: 0.65 + Math.random() * 0.25,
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
          ctx.globalAlpha = p.opacity;
          ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [sources, count]);

  return (
    <canvas
      ref={canvasRef}
      className="falling-petals-canvas"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 10,
      }}
      aria-hidden="true"
    />
  );
}
