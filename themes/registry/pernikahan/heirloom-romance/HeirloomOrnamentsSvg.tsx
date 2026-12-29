"use client";

import React, { useEffect, useRef } from "react";

/**
 * Heirloom Romance — Bespoke Vector Ornaments & 60 FPS Burgundy Rose Petal Canvas
 * Palette:
 * - Deep Velvet Burgundy / Wine Maroon: #4B090F / #6E1119 / #851822
 * - Antique Heirloom Cream & Champagne Lace: #FBF6EE / #F7EFE3 / #EBDEC8
 * - Burnished Antique Brass & Heirloom Gold: #E4C998 / #C59F61 / #8E6934
 * - Carved Dark Walnut: #2E1810 / #4A281A
 */

export function HeirloomWalnutPillarSvg({
  side = "left",
  className = "",
}: {
  side?: "left" | "right";
  className?: string;
}) {
  const gid = `hrWalnutGrad-${side}`;
  const brassId = `hrBrassTrim-${side}`;
  return (
    <svg
      className={className}
      viewBox="0 0 28 520"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1E0E08" />
          <stop offset="28%" stopColor="#432316" />
          <stop offset="52%" stopColor="#5C3322" />
          <stop offset="78%" stopColor="#381C11" />
          <stop offset="100%" stopColor="#180A06" />
        </linearGradient>
        <linearGradient id={brassId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8A6530" />
          <stop offset="50%" stopColor="#E6C995" />
          <stop offset="100%" stopColor="#7C5928" />
        </linearGradient>
      </defs>

      {/* Main Carved Walnut Pilaster Shaft */}
      <rect x="0" y="0" width="28" height="520" fill={`url(#${gid})`} />

      {/* Outer & Inner Antique Brass Beaded Moldings */}
      <rect x={side === "left" ? "23" : "2"} y="0" width="3" height="520" fill={`url(#${brassId})`} />
      <rect x={side === "left" ? "2" : "24"} y="0" width="2" height="520" fill="rgba(228,201,152,0.4)" />

      {/* Recessed Fluted Pilaster Panel */}
      <rect
        x="7"
        y="22"
        width="14"
        height="476"
        rx="4"
        fill="rgba(20, 8, 5, 0.36)"
        stroke="rgba(214, 181, 126, 0.45)"
        strokeWidth="0.9"
      />
      <line x1="11.5" y1="30" x2="11.5" y2="490" stroke="rgba(228, 201, 152, 0.22)" strokeWidth="0.8" />
      <line x1="16.5" y1="30" x2="16.5" y2="490" stroke="rgba(228, 201, 152, 0.22)" strokeWidth="0.8" />

      {/* Capital & Base Brass Collar Bands */}
      <rect x="0" y="0" width="28" height="14" fill={`url(#${brassId})`} opacity="0.88" />
      <rect x="0" y="14" width="28" height="4" fill="#2A120B" />
      <rect x="0" y="504" width="28" height="16" fill={`url(#${brassId})`} opacity="0.88" />
    </svg>
  );
}

export function HeirloomChandelierLampSvg({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 110 150" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="hrCandleGlow" cx="50%" cy="62%" r="48%">
          <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#E6B972" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#E6B972" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hrLampBrass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0D8A6" />
          <stop offset="50%" stopColor="#B88E4D" />
          <stop offset="100%" stopColor="#6E4E21" />
        </linearGradient>
      </defs>

      {/* Soft Candlelight Halo */}
      <circle cx="55" cy="96" r="46" fill="url(#hrCandleGlow)" />

      {/* Suspension Chain & Finial */}
      <line x1="55" y1="0" x2="55" y2="54" stroke="url(#hrLampBrass)" strokeWidth="2.2" />
      <circle cx="55" cy="18" r="3" fill="#E6C995" />
      <circle cx="55" cy="36" r="2.6" fill="#C59F61" />
      <path d="M46 54 Q55 46 64 54 L60 62 L50 62 Z" fill="url(#hrLampBrass)" />

      {/* Curved Victorian Brass Candelabra Arms */}
      <path
        d="M55 76 C44 92 31 94 24 84 M55 76 C66 92 79 94 86 84"
        stroke="url(#hrLampBrass)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M55 62 L55 112" stroke="url(#hrLampBrass)" strokeWidth="3" />
      <ellipse cx="55" cy="112" rx="14" ry="4" fill="url(#hrLampBrass)" />
      <path d="M51 116 L55 129 L59 116 Z" fill="#C59F61" />

      {/* Three Ivory Taper Candles & Glowing Flames */}
      <rect x="21" y="70" width="6" height="14" rx="1.5" fill="#FBF5E8" />
      <rect x="83" y="70" width="6" height="14" rx="1.5" fill="#FBF5E8" />
      <rect x="52" y="64" width="6" height="16" rx="1.5" fill="#FBF5E8" />

      <ellipse cx="24" cy="84" rx="6" ry="2.2" fill="url(#hrLampBrass)" />
      <ellipse cx="86" cy="84" rx="6" ry="2.2" fill="url(#hrLampBrass)" />
      <ellipse cx="55" cy="80" rx="7" ry="2.4" fill="url(#hrLampBrass)" />

      {/* Warm Flickering Flames */}
      <path d="M24 61 Q27 66 24 70 Q21 66 24 61 Z" fill="#FFF1B8" />
      <path d="M86 61 Q89 66 86 70 Q83 66 86 61 Z" fill="#FFF1B8" />
      <path d="M55 53 Q59 59 55 64 Q51 59 55 53 Z" fill="#FFF4C6" />
    </svg>
  );
}

export function HeirloomWaxSealSvg({
  className = "",
  monogram = "A&A",
}: {
  className?: string;
  monogram?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 112 112" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="hrWaxBody" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#A6202C" />
          <stop offset="56%" stopColor="#6E1119" />
          <stop offset="100%" stopColor="#3B060B" />
        </radialGradient>
        <linearGradient id="hrSealGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5E2B8" />
          <stop offset="52%" stopColor="#C89E5E" />
          <stop offset="100%" stopColor="#7A5524" />
        </linearGradient>
      </defs>

      {/* Organic Scalloped Wax Perimeter */}
      <path
        d="M56 5 C65 5 72 8 79 11 C87 14 95 20 99 28 C104 36 107 45 107 56 C107 66 103 75 98 83 C93 92 85 98 76 102 C68 106 61 107 54 107 C45 107 36 104 28 99 C20 94 13 87 9 78 C5 70 4 60 6 50 C7 40 11 31 17 23 C23 15 31 10 40 7 C46 5 51 5 56 5 Z"
        fill="url(#hrWaxBody)"
        stroke="#2E0408"
        strokeWidth="1.5"
      />

      {/* Embossed Inner Rim */}
      <circle cx="56" cy="56" r="41" fill="none" stroke="url(#hrSealGold)" strokeWidth="2.2" />
      <circle
        cx="56"
        cy="56"
        r="35.5"
        fill="none"
        stroke="rgba(245, 226, 184, 0.56)"
        strokeWidth="0.9"
        strokeDasharray="2.5 2.5"
      />

      {/* Top & Bottom Miniature Botanical Flourish */}
      <path d="M46 25 Q56 19 66 25 Q56 29 46 25 Z" fill="url(#hrSealGold)" opacity="0.88" />
      <path d="M46 87 Q56 93 66 87 Q56 83 46 87 Z" fill="url(#hrSealGold)" opacity="0.88" />

      {/* Center Monogram */}
      <text
        x="56"
        y="62"
        textAnchor="middle"
        fill="#F6E5C1"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="21"
        fontWeight="700"
        letterSpacing="1.5"
      >
        {monogram}
      </text>
    </svg>
  );
}

export function HeirloomLaceDividerSvg({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 280 28" fill="none" aria-hidden="true">
      <line x1="12" y1="14" x2="108" y2="14" stroke="#B58E52" strokeWidth="1" opacity="0.7" />
      <line x1="172" y1="14" x2="268" y2="14" stroke="#B58E52" strokeWidth="1" opacity="0.7" />
      <path
        d="M92 14 C102 7 112 7 120 14 C112 21 102 21 92 14 Z"
        stroke="#851822"
        strokeWidth="1"
        fill="rgba(133, 24, 34, 0.1)"
      />
      <path
        d="M188 14 C178 7 168 7 160 14 C168 21 178 21 188 14 Z"
        stroke="#851822"
        strokeWidth="1"
        fill="rgba(133, 24, 34, 0.1)"
      />
      <circle cx="140" cy="14" r="6.5" fill="#6E1119" stroke="#C59F61" strokeWidth="1.2" />
      <circle cx="140" cy="14" r="2.2" fill="#F5E2B8" />
      <circle cx="126" cy="14" r="2" fill="#C59F61" />
      <circle cx="154" cy="14" r="2" fill="#C59F61" />
    </svg>
  );
}

export function HeirloomManorCrestSvg({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 220 56" fill="none" aria-hidden="true">
      <path
        d="M26 32 C54 32 76 16 110 10 C144 16 166 32 194 32"
        stroke="#B58E52"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M44 37 C68 37 86 24 110 19 C134 24 152 37 176 37"
        stroke="#6E1119"
        strokeWidth="0.9"
        opacity="0.65"
        strokeLinecap="round"
      />
      {/* Central Heirloom Rose & Shield Medallion */}
      <path
        d="M110 6 L122 18 L118 35 L110 43 L102 35 L98 18 Z"
        fill="#6E1119"
        stroke="#C59F61"
        strokeWidth="1.4"
      />
      <circle cx="110" cy="23" r="5" fill="#F5E2B8" opacity="0.9" />
      <circle cx="110" cy="23" r="2.2" fill="#6E1119" />
      {/* Side Flourish Leaves */}
      <path d="M84 22 Q92 14 97 22 Q90 27 84 22 Z" fill="#B58E52" opacity="0.82" />
      <path d="M136 22 Q128 14 123 22 Q130 27 136 22 Z" fill="#B58E52" opacity="0.82" />
      <circle cx="24" cy="32" r="2.2" fill="#B58E52" />
      <circle cx="196" cy="32" r="2.2" fill="#B58E52" />
    </svg>
  );
}

export function HeirloomEventIconSvg({
  kind = "rings",
  className = "",
}: {
  kind?: "rings" | "champagne";
  className?: string;
}) {
  if (kind === "champagne") {
    return (
      <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M11 7 L16 17 C17 19 15 21 13 21 L12 21 C10 21 9 19 9.5 17 L11 7 Z"
          stroke="#6E1119"
          strokeWidth="1.5"
          fill="rgba(197, 159, 97, 0.2)"
        />
        <path
          d="M25 7 L20 17 C19 19 21 21 23 21 L24 21 C26 21 27 19 26.5 17 L25 7 Z"
          stroke="#6E1119"
          strokeWidth="1.5"
          fill="rgba(197, 159, 97, 0.2)"
        />
        <line x1="12.5" y1="21" x2="10.5" y2="29" stroke="#B58E52" strokeWidth="1.5" />
        <line x1="23.5" y1="21" x2="25.5" y2="29" stroke="#B58E52" strokeWidth="1.5" />
        <line x1="7.5" y1="29" x2="14" y2="29" stroke="#B58E52" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="22" y1="29" x2="28.5" y2="29" stroke="#B58E52" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="18" cy="6" r="1.5" fill="#C59F61" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="14.5" cy="20" r="8" stroke="#6E1119" strokeWidth="1.6" />
      <circle cx="22" cy="20" r="8" stroke="#B58E52" strokeWidth="1.6" />
      <path d="M18 6 L20.5 10.5 L18 12.5 L15.5 10.5 Z" fill="#C59F61" stroke="#6E1119" strokeWidth="0.9" />
    </svg>
  );
}

/**
 * 60 FPS GPU-Smooth Floating Burgundy Rose Petals & Candlelit Gold Motes
 */
export function FallingHeirloomPetals({ burstKey = 0 }: { burstKey?: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef(0);

  useEffect(() => {
    if (burstKey > 0) {
      burstRef.current = 18;
    }
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    type Particle = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      rot: number;
      vrot: number;
      swayPhase: number;
      swayAmp: number;
      kind: "burgundy" | "ivory" | "mote";
      alpha: number;
    };

    const makeParticle = (randomY: boolean): Particle => {
      const r = Math.random();
      const kind: Particle["kind"] =
        r < 0.48 ? "burgundy" : r < 0.78 ? "ivory" : "mote";
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -24 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 14,
        vy: kind === "mote" ? 16 + Math.random() * 18 : 22 + Math.random() * 24,
        size: kind === "mote" ? 2 + Math.random() * 2.4 : 5.5 + Math.random() * 6.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 1.1,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 12 + Math.random() * 18,
        kind,
        alpha: kind === "mote" ? 0.42 + Math.random() * 0.42 : 0.55 + Math.random() * 0.35,
      };
    };

    const count = width < 640 ? 22 : 34;
    const particles: Particle[] = Array.from({ length: count }, () => makeParticle(true));
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.045, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);

      if (burstRef.current > 0) {
        const add = Math.min(6, burstRef.current);
        burstRef.current -= add;
        for (let i = 0; i < add; i++) {
          const p = makeParticle(false);
          p.x = width * (0.2 + Math.random() * 0.6);
          p.y = height * (0.1 + Math.random() * 0.25);
          p.vy += 18;
          particles.push(p);
        }
        if (particles.length > count + 22) {
          particles.splice(0, particles.length - (count + 22));
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.swayPhase += dt * 1.45;
        p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        if (p.y > height + 36 || p.x < -48 || p.x > width + 48) {
          particles[i] = makeParticle(false);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.kind === "mote") {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 2.2);
          grad.addColorStop(0, "rgba(255, 240, 194, 0.95)");
          grad.addColorStop(1, "rgba(214, 181, 126, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.kind === "burgundy" ? "#7C1520" : "#F6ECDC";
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(
            p.size * 0.9,
            -p.size * 0.55,
            p.size * 0.85,
            p.size * 0.72,
            0,
            p.size
          );
          ctx.bezierCurveTo(
            -p.size * 0.85,
            p.size * 0.72,
            -p.size * 0.9,
            -p.size * 0.55,
            0,
            -p.size
          );
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 6,
        pointerEvents: "none",
      }}
    />
  );
}
