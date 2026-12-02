"use client";

import React from "react";
import "./customAnimations.css";
import type {
  AmbientEffectType,
  AnimationEasing,
  CanvasElement,
  LoopSpeed,
  PageTransitionType,
} from "./customThemeTypes";

function resolveEasing(easing?: AnimationEasing): string {
  if (easing === "spring") return "cubic-bezier(0.34, 1.56, 0.64, 1)";
  if (easing === "smooth") return "cubic-bezier(0.4, 0, 0.2, 1)";
  return "cubic-bezier(0.22, 1, 0.36, 1)";
}

function resolveLoopDuration(loop: CanvasElement["loopAnim"], speed?: LoopSpeed): string {
  const base =
    loop === "spin-slow"
      ? 14
      : loop === "float"
      ? 4.2
      : loop === "sway"
      ? 4.6
      : loop === "swing"
      ? 3.8
      : loop === "shimmer"
      ? 3.2
      : loop === "heartbeat"
      ? 2.2
      : 2.8;

  const mult = speed === "slow" ? 1.55 : speed === "fast" ? 0.62 : 1;
  return `${(base * mult).toFixed(2)}s`;
}

export function getPageTransitionClass(transition?: PageTransitionType): string {
  if (transition === "slide-up") return "ct-page-enter-slide-up";
  if (transition === "slide-left") return "ct-page-enter-slide-left";
  if (transition === "zoom-fade") return "ct-page-enter-zoom-fade";
  if (transition === "curtain") return "ct-page-enter-curtain";
  return "ct-page-enter-fade";
}

export function MotionElementWrapper({
  element,
  active,
  replayKey = 0,
  children,
}: {
  element: CanvasElement;
  active: boolean;
  replayKey?: number;
  children: React.ReactNode;
}) {
  const hasEntrance = active && element.entranceAnim && element.entranceAnim !== "none";
  const hasLoop = active && element.loopAnim && element.loopAnim !== "none";

  const entranceStyle: React.CSSProperties = hasEntrance
    ? {
        width: "100%",
        height: "100%",
        animationName: `ct-${element.entranceAnim}`,
        animationDuration: `${element.animDuration ?? 700}ms`,
        animationDelay: `${element.animDelay ?? 0}ms`,
        animationTimingFunction: resolveEasing(element.animEasing),
        animationFillMode: "both",
      }
    : { width: "100%", height: "100%" };

  const loopStyle: React.CSSProperties = hasLoop
    ? {
        width: "100%",
        height: "100%",
        animationName: `ct-loop-${element.loopAnim}`,
        animationDuration: resolveLoopDuration(element.loopAnim, element.loopSpeed),
        animationDelay: hasEntrance
          ? `${(element.animDelay ?? 0) + (element.animDuration ?? 700)}ms`
          : "0ms",
        animationTimingFunction: element.loopAnim === "spin-slow" ? "linear" : "ease-in-out",
        animationIterationCount: "infinite",
      }
    : { width: "100%", height: "100%" };

  return (
    <div key={hasEntrance ? `e-${replayKey}` : "static"} style={entranceStyle}>
      <div style={loopStyle}>{children}</div>
    </div>
  );
}

// Deterministic particle seeds (zero Math.random() so SSR/hydration is 100% pure)
const PARTICLES = [
  { left: 6, delay: 0.0, dur: 9.2, size: 12, top: 14 },
  { left: 16, delay: 2.4, dur: 11.4, size: 9, top: 38 },
  { left: 27, delay: 1.1, dur: 8.6, size: 14, top: 62 },
  { left: 38, delay: 3.8, dur: 10.2, size: 10, top: 22 },
  { left: 49, delay: 0.6, dur: 9.8, size: 13, top: 76 },
  { left: 60, delay: 4.5, dur: 11.8, size: 11, top: 30 },
  { left: 71, delay: 1.9, dur: 8.9, size: 15, top: 54 },
  { left: 82, delay: 3.1, dur: 10.6, size: 9, top: 18 },
  { left: 91, delay: 0.9, dur: 9.4, size: 12, top: 68 },
  { left: 22, delay: 5.2, dur: 12.1, size: 11, top: 82 },
  { left: 55, delay: 2.8, dur: 10.0, size: 13, top: 10 },
  { left: 77, delay: 4.1, dur: 9.5, size: 10, top: 44 },
];

export function AmbientEffectOverlay({
  effect,
  accent = "#a44b5c",
}: {
  effect?: AmbientEffectType;
  accent?: string;
}) {
  if (!effect || effect === "none") return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 18,
      }}
    >
      {PARTICLES.map((p, idx) => {
        if (effect === "sparkles") {
          return (
            <span
              key={idx}
              style={{
                position: "absolute",
                left: `${p.left}%`,
                top: `${p.top}%`,
                fontSize: p.size,
                color: accent,
                textShadow: `0 0 8px ${accent}`,
                animation: `ct-twinkle ${(p.dur * 0.32).toFixed(1)}s ease-in-out ${p.delay}s infinite`,
              }}
            >
              ✦
            </span>
          );
        }

        if (effect === "snow") {
          return (
            <span
              key={idx}
              style={{
                position: "absolute",
                left: `${p.left}%`,
                top: -20,
                width: Math.max(5, p.size - 5),
                height: Math.max(5, p.size - 5),
                borderRadius: "50%",
                background: "rgba(255, 255, 255, 0.85)",
                boxShadow: `0 0 8px ${accent}`,
                animation: `ct-fall-drift ${p.dur}s linear ${p.delay}s infinite`,
              }}
            />
          );
        }

        if (effect === "hearts") {
          return (
            <span
              key={idx}
              style={{
                position: "absolute",
                left: `${p.left}%`,
                top: 0,
                fontSize: p.size + 1,
                color: accent,
                opacity: 0.72,
                animation: `ct-rise-drift ${p.dur}s ease-in-out ${p.delay}s infinite`,
              }}
            >
              ♥
            </span>
          );
        }

        if (effect === "lanterns") {
          return (
            <span
              key={idx}
              style={{
                position: "absolute",
                left: `${p.left}%`,
                top: 0,
                width: p.size + 2,
                height: p.size + 6,
                borderRadius: "6px 6px 4px 4px",
                background: `radial-gradient(circle at 50% 40%, #fff7d6, ${accent})`,
                boxShadow: `0 0 14px ${accent}`,
                animation: `ct-rise-drift ${(p.dur * 1.2).toFixed(1)}s linear ${p.delay}s infinite`,
              }}
            />
          );
        }

        if (effect === "butterflies") {
          if (idx > 6) return null;
          return (
            <svg
              key={idx}
              viewBox="0 0 32 24"
              width={p.size + 8}
              height={p.size + 4}
              style={{
                position: "absolute",
                left: `${p.left}%`,
                top: 0,
                animation: `ct-flutter ${(p.dur * 1.15).toFixed(1)}s ease-in-out ${p.delay}s infinite`,
              }}
            >
              <path
                d="M16 12 C10 2 1 4 3 12 C5 18 12 16 16 12 Z M16 12 C22 2 31 4 29 12 C27 18 20 16 16 12 Z"
                fill={accent}
                opacity="0.72"
              />
            </svg>
          );
        }

        // Default: petals
        return (
          <span
            key={idx}
            style={{
              position: "absolute",
              left: `${p.left}%`,
              top: -24,
              width: p.size,
              height: Math.round(p.size * 0.72),
              borderRadius: "70% 30% 70% 30%",
              background: accent,
              opacity: 0.6,
              animation: `ct-fall-drift ${p.dur}s linear ${p.delay}s infinite`,
            }}
          />
        );
      })}
    </div>
  );
}
