"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import s from "./AdminLoading.module.css";

export default function AdminRouteProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [state, setState] = useState<{ active: boolean; progress: number }>({
    active: false,
    progress: 0,
  });

  const trickleRef = useRef<number | null>(null);
  const doneTimeoutRef = useRef<number | null>(null);
  const lastRouteRef = useRef(routeKey);

  const clearTimers = () => {
    if (trickleRef.current !== null) {
      window.clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
    if (doneTimeoutRef.current !== null) {
      window.clearTimeout(doneTimeoutRef.current);
      doneTimeoutRef.current = null;
    }
  };

  // Selesaikan progress bar setiap kali rute berubah.
  useEffect(() => {
    if (lastRouteRef.current === routeKey) return;
    lastRouteRef.current = routeKey;
    clearTimers();

    queueMicrotask(() => {
      setState((prev) => (prev.active ? { active: true, progress: 100 } : prev));
    });
    doneTimeoutRef.current = window.setTimeout(() => {
      setState({ active: false, progress: 0 });
    }, 240);
  }, [routeKey]);

  // Mulai progress bar saat klik tautan internal /admin/*.
  useEffect(() => {
    const startProgress = () => {
      clearTimers();
      setState({ active: true, progress: 22 });
      trickleRef.current = window.setInterval(() => {
        setState((prev) => {
          if (!prev.active) return prev;
          const next = prev.progress + Math.max(2, (88 - prev.progress) * 0.18);
          return { active: true, progress: Math.min(88, next) };
        });
      }, 180);
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.origin);
        if (dest.origin !== window.location.origin) return;
        const destKey = `${dest.pathname}?${dest.searchParams.toString()}`;
        if (destKey === lastRouteRef.current) return;
        startProgress();
      } catch {
        // Abaikan URL tidak valid
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      clearTimers();
    };
  }, []);

  if (!state.active) return null;

  return (
    <div className={s.topProgressWrap} aria-hidden="true">
      <div
        className={s.topProgressFill}
        style={{
          width: `${state.progress}%`,
          opacity: state.progress >= 100 ? 0 : 1,
        }}
      />
    </div>
  );
}
