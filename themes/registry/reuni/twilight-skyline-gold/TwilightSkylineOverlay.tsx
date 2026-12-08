"use client";

import React, { useEffect, useRef } from "react";

type TwilightSkylineOverlayProps = {
  active: boolean;
  origin?: { x: number; y: number } | null;
  onSkylinePeak?: () => void;
  onComplete?: () => void;
};

type SkyStar = {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  fourPoint: boolean;
};

type FairySpark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  color: string;
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * 60-120fps Photorealistic Split-Panorama Rooftop Skyline Opening Animation.
 *
 * Uses the tack-sharp photorealistic twilight metropolis photograph
 * (`/images/twilight-skyline-city-real.jpg`), preloaded on mount so frame 1 is
 * razor-sharp with zero blur or flat cartoon boxes:
 * - Phase 1 (0.00 - 0.30): Warm amber horizon spark radiates from the tapped
 *   wax seal as the full photorealistic twilight skyline enters crisply inside
 *   two brushed-brass rooftop terrace panels.
 * - Peak (0.31): Underlying Section 2 mounts cleanly behind the skyline doors.
 * - Phase 2 (0.32 - 1.00): The two panoramic skyline panels glide smoothly
 *   apart left & right, revealing golden citylight rays and floating rooftop
 *   fairy-light sparks onto the warm ivory invitation sheet.
 */
export function TwilightSkylineOverlay({
  active,
  origin,
  onSkylinePeak,
  onComplete,
}: TwilightSkylineOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const skylineImgRef = useRef<HTMLImageElement | null>(null);
  const peakRef = useRef(onSkylinePeak);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    peakRef.current = onSkylinePeak;
    completeRef.current = onComplete;
  });

  // Eagerly preload & decode the photorealistic skyline on mount so frame 1 is instant & tack-sharp
  useEffect(() => {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/twilight-skyline-city-real.jpg";
    skylineImgRef.current = img;
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    };
    resize();
    window.addEventListener("resize", resize);

    const ox = origin ? origin.x : width * 0.5;
    const oy = origin ? origin.y : height * 0.54;
    const maxDim = Math.hypot(width, height);

    const stars: SkyStar[] = Array.from({ length: 42 }, (_, i) => ({
      x: seeded(i + 7) * width,
      y: seeded(i + 19) * height * 0.44,
      r: 0.9 + seeded(i + 31) * 1.4,
      phase: seeded(i + 43) * Math.PI * 2,
      speed: 5 + seeded(i + 59) * 5,
      fourPoint: i % 4 === 0,
    }));

    const sparks: FairySpark[] = Array.from({ length: 40 }, (_, i) => {
      const ang = seeded(i + 71) * Math.PI * 2;
      const spd = 22 + seeded(i + 83) * 108;
      const palette = ["#FFF6D6", "#F2CB7C", "#D9A852", "#FFEAB2"];
      return {
        x: width * 0.5 + (seeded(i + 97) - 0.5) * width * 0.28,
        y: height * (0.28 + seeded(i + 109) * 0.56),
        vx: Math.cos(ang) * spd * 0.78,
        vy: -34 - seeded(i + 121) * 86,
        r: 1.8 + seeded(i + 137) * 3.6,
        phase: seeded(i + 149) * Math.PI * 2,
        color: palette[i % palette.length],
      };
    });

    const DURATION = 1480;
    let startTime: number | null = null;
    let peakFired = false;
    let rafId = 0;

    // Draw exact cover-fitted photorealistic skyline inside a clipped panel region
    const drawCoverSkyline = (
      img: HTMLImageElement,
      zoom: number,
      shiftX: number
    ) => {
      const iw = img.naturalWidth || 1376;
      const ih = img.naturalHeight || 768;
      const targetAspect = width / Math.max(1, height);
      const imgAspect = iw / Math.max(1, ih);

      let drawW: number;
      let drawH: number;
      if (imgAspect > targetAspect) {
        drawH = height * zoom;
        drawW = drawH * imgAspect;
      } else {
        drawW = width * zoom;
        drawH = drawW / imgAspect;
      }

      const dx = (width - drawW) * 0.5 + shiftX;
      // Keep the glowing city skyline & horizon slightly above vertical midpoint on mobile/desktop
      const dy = (height - drawH) * 0.46;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    };

    const drawBrassPanelFrame = (
      side: "left" | "right",
      panelX: number,
      panelW: number,
      alpha: number
    ) => {
      ctx.save();
      ctx.globalAlpha = alpha;

      // Subtle twilight atmospheric vignette on outer edge
      const edgeGrad =
        side === "left"
          ? ctx.createLinearGradient(panelX + panelW - 72, 0, panelX + panelW, 0)
          : ctx.createLinearGradient(panelX, 0, panelX + 72, 0);
      if (side === "left") {
        edgeGrad.addColorStop(0, "rgba(15, 25, 42, 0)");
        edgeGrad.addColorStop(1, "rgba(15, 25, 42, 0.42)");
      } else {
        edgeGrad.addColorStop(0, "rgba(15, 25, 42, 0.42)");
        edgeGrad.addColorStop(1, "rgba(15, 25, 42, 0)");
      }
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(panelX, 0, panelW, height);

      // Crisp brushed-brass vertical terrace door mullion at the parting seam
      const seamX = side === "left" ? panelX + panelW - 1.5 : panelX + 1.5;
      const brassGrad = ctx.createLinearGradient(0, 0, 0, height);
      brassGrad.addColorStop(0, "rgba(176, 134, 62, 0.85)");
      brassGrad.addColorStop(0.5, "rgba(247, 219, 158, 0.98)");
      brassGrad.addColorStop(1, "rgba(164, 122, 54, 0.85)");

      ctx.strokeStyle = brassGrad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(seamX, 0);
      ctx.lineTo(seamX, height);
      ctx.stroke();

      // Secondary architectural inner gold hairline
      const innerX = side === "left" ? seamX - 11 : seamX + 11;
      ctx.strokeStyle = "rgba(232, 194, 125, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(innerX, 18);
      ctx.lineTo(innerX, height - 18);
      ctx.stroke();

      // Elegant minimalist brass door handle bar near center height
      const handleX = side === "left" ? seamX - 24 : seamX + 18;
      const handleH = Math.min(92, height * 0.12);
      const handleY = (height - handleH) * 0.5;
      ctx.fillStyle = brassGrad;
      ctx.fillRect(handleX, handleY, 6, handleH);

      ctx.restore();
    };

    const frame = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = Math.max(0, now - startTime);
      const p = clamp01(elapsed / DURATION);

      if (!peakFired && p >= 0.31) {
        peakFired = true;
        peakRef.current?.();
      }

      ctx.clearRect(0, 0, width, height);

      const enterP = easeOutCubic(clamp01(p / 0.26));
      const splitP = easeInOutQuart(clamp01((p - 0.32) / 0.64));
      const fadeEnd = 1 - easeOutCubic(clamp01((p - 0.86) / 0.14));

      const halfW = width * 0.5;
      const slideDist = splitP * (halfW + 32);
      const panelAlpha = enterP * fadeEnd;
      const zoom = 1.05 - enterP * 0.04 + splitP * 0.05;
      const img = skylineImgRef.current;
      const hasPhoto = Boolean(img && img.complete && img.naturalWidth > 0);

      // 1. Center Golden Light Spill Emerging Through the Parting Rooftop Doors
      if (splitP > 0.01 && splitP < 0.98) {
        const spillAlpha = Math.sin(splitP * Math.PI) * 0.56 * fadeEnd;
        const spillW = Math.max(24, slideDist * 2.2);
        const spillGrad = ctx.createLinearGradient(
          halfW - spillW * 0.5,
          0,
          halfW + spillW * 0.5,
          0
        );
        spillGrad.addColorStop(0, "rgba(232, 194, 125, 0)");
        spillGrad.addColorStop(0.5, `rgba(255, 240, 200, ${spillAlpha})`);
        spillGrad.addColorStop(1, "rgba(232, 194, 125, 0)");
        ctx.fillStyle = spillGrad;
        ctx.fillRect(halfW - spillW * 0.5, 0, spillW, height);
      }

      // 2. Left & Right Panoramic Photorealistic Twilight Skyline Terrace Doors
      if (panelAlpha > 0.01 && slideDist < halfW + 28) {
        const drawPanel = (side: "left" | "right") => {
          const panelX = side === "left" ? -slideDist : halfW + slideDist;
          ctx.save();
          ctx.globalAlpha = panelAlpha;
          ctx.beginPath();
          ctx.rect(panelX, 0, halfW + 1, height);
          ctx.clip();

          if (hasPhoto && img) {
            // Translate skyline cleanly with its parting terrace glass panel
            const shiftX = side === "left" ? -slideDist : slideDist;
            drawCoverSkyline(img, zoom, shiftX);
          } else {
            // Instant crisp twilight gradient fallback while image decodes
            const bg = ctx.createLinearGradient(0, 0, 0, height);
            bg.addColorStop(0, "#0F1B2E");
            bg.addColorStop(0.55, "#1C2E49");
            bg.addColorStop(0.84, "#9A723C");
            bg.addColorStop(1, "#132136");
            ctx.fillStyle = bg;
            ctx.fillRect(panelX, 0, halfW + 1, height);
          }

          // Subtle twinkling crisp stars in upper sky of each panel
          for (const st of stars) {
            const sx = st.x + (side === "left" ? -slideDist : slideDist);
            if (sx < panelX - 6 || sx > panelX + halfW + 6) continue;
            const tw = 0.4 + 0.6 * Math.sin(st.phase + p * st.speed * Math.PI);
            ctx.fillStyle = `rgba(255, 244, 214, ${tw * 0.82})`;
            if (st.fourPoint) {
              const s = st.r * 2.3;
              ctx.beginPath();
              ctx.moveTo(sx, st.y - s);
              ctx.lineTo(sx + s * 0.24, st.y - s * 0.24);
              ctx.lineTo(sx + s, st.y);
              ctx.lineTo(sx + s * 0.24, st.y + s * 0.24);
              ctx.lineTo(sx, st.y + s);
              ctx.lineTo(sx - s * 0.24, st.y + s * 0.24);
              ctx.lineTo(sx - s, st.y);
              ctx.lineTo(sx - s * 0.24, st.y - s * 0.24);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.beginPath();
              ctx.arc(sx, st.y, st.r, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          ctx.restore();
          drawBrassPanelFrame(side, panelX, halfW, panelAlpha);
        };

        drawPanel("left");
        drawPanel("right");
      }

      // 3. Initial Golden Horizon Pulse from Tapped Skyscraper Wax Seal
      const pulseP = clamp01(p / 0.48);
      if (pulseP < 1) {
        const pulseEase = easeOutCubic(pulseP);
        const rOut = Math.max(18, 20 + pulseEase * maxDim * 0.54);
        const pulseAlpha = Math.sin(pulseP * Math.PI) * 0.48;
        const rad = ctx.createRadialGradient(ox, oy, 6, ox, oy, rOut);
        rad.addColorStop(0, `rgba(255, 242, 204, ${pulseAlpha})`);
        rad.addColorStop(0.42, `rgba(222, 174, 92, ${pulseAlpha * 0.48})`);
        rad.addColorStop(1, "rgba(209, 162, 84, 0)");
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Crisp Rising Rooftop Fairy-Light Sparks Along the Parting Seam
      const sparkEnv = clamp01((p - 0.16) / 0.22) * fadeEnd;
      if (sparkEnv > 0.01) {
        const dt = Math.max(0, (elapsed - 180) / 1000);
        ctx.save();
        for (const sp of sparks) {
          const px = sp.x + sp.vx * dt + Math.sin(sp.phase + dt * 3.2) * 8;
          const py = sp.y + sp.vy * dt;
          const coreR = Math.max(1.2, sp.r * (0.85 + 0.25 * Math.sin(sp.phase + dt * 7)));
          const haloR = Math.max(6, coreR * 3.1);
          const g = ctx.createRadialGradient(px, py, 0.5, px, py, haloR);
          g.addColorStop(0, sp.color);
          g.addColorStop(0.35, "rgba(240, 202, 128, 0.58)");
          g.addColorStop(1, "rgba(209, 162, 84, 0)");
          ctx.globalAlpha = sparkEnv * 0.9;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, haloR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        completeRef.current?.();
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [active, origin]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 95,
        pointerEvents: "none",
      }}
    />
  );
}
