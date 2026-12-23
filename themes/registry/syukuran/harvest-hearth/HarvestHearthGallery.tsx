"use client";

import React, { useEffect, useState } from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";
import { HarvestWheatDividerSvg } from "./HarvestOrnamentsSvg";

export type HarvestGalleryItem = {
  url?: string;
  caption?: string;
};

type HarvestHearthGalleryProps = {
  spec: CategoryGridSpec;
  items: HarvestGalleryItem[];
  previewMode?: boolean;
};

export function HarvestHearthGallery({
  spec,
  items,
  previewMode = false,
}: HarvestHearthGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slotCount = Math.max(0, spec.gallerySlotCount || 0);
  const normalized = Array.from({ length: slotCount }, (_, idx) => {
    const raw = items[idx];
    const slotMeta = spec.slotSpecs[idx];
    return {
      url: raw?.url?.trim() || "",
      caption:
        raw?.caption?.trim() ||
        slotMeta?.captionPlaceholder?.replace(/^Contoh:\s*/i, "") ||
        `Dokumentasi Syukuran #${idx + 1}`,
      badge: slotMeta?.badge || "Dokumentasi",
      shape: slotMeta?.shape || "rect",
    };
  });

  const hasUploaded = normalized.some((item) => Boolean(item.url));
  const visibleItems =
    !previewMode && hasUploaded ? normalized.filter((item) => Boolean(item.url)) : normalized;

  const clickableUrls = visibleItems.filter((it) => Boolean(it.url));

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % Math.max(1, clickableUrls.length)
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + clickableUrls.length) % clickableUrls.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, clickableUrls.length]);

  // Syukuran "ringkas" allows zero-photo typography-focused layout cleanly
  if (slotCount === 0 || visibleItems.length === 0) return null;

  const openLightboxForUrl = (url: string) => {
    if (!url || previewMode) return;
    const idx = clickableUrls.findIndex((c) => c.url === url);
    if (idx >= 0) setLightboxIdx(idx);
  };

  return (
    <section className="hvh-block">
      <div className="hvh-section-head">
        <span className="hvh-kicker">{spec.galleryKicker}</span>
        <h2 className="hvh-section-title">{spec.galleryTitle}</h2>
        <HarvestWheatDividerSvg className="hvh-deco-divider" />
      </div>

      <div className={`hvh-doc-grid${spec.layoutId === "editorial" ? " is-album" : ""}`}>
        {visibleItems.map((item, idx) => {
          const isWideHero =
            spec.layoutId === "editorial" &&
            (item.shape === "wide" || (idx === 0 && visibleItems.length >= 3));
          return (
            <figure
              key={idx}
              className={`hvh-doc-card${isWideHero ? " is-span2" : ""}${
                item.url && !previewMode ? " is-clickable" : ""
              }`}
              onClick={() => openLightboxForUrl(item.url)}
            >
              <div className={`hvh-doc-media${isWideHero ? " is-wide" : ""}`}>
                {item.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={item.url} alt={item.caption} loading="lazy" />
                ) : (
                  <div className="hvh-photo-empty">
                    <span className="hvh-photo-empty-badge">{item.badge}</span>
                    <span>{item.caption}</span>
                  </div>
                )}
              </div>
              <figcaption className="hvh-doc-caption">
                <span className="hvh-doc-num">{String(idx + 1).padStart(2, "0")}</span>
                <span className="hvh-doc-text">{item.caption}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {lightboxIdx !== null && clickableUrls[lightboxIdx] ? (
        <div
          className="hvh-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto dokumentasi syukuran"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="hvh-lightbox-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup foto"
          >
            ✕
          </button>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="hvh-lightbox-nav is-prev"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) =>
                  prev === null
                    ? 0
                    : (prev - 1 + clickableUrls.length) % clickableUrls.length
                );
              }}
              aria-label="Foto sebelumnya"
            >
              ‹
            </button>
          ) : null}
          <div className="hvh-lightbox-content" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clickableUrls[lightboxIdx].url}
              alt={clickableUrls[lightboxIdx].caption}
            />
            <p className="hvh-lightbox-caption">{clickableUrls[lightboxIdx].caption}</p>
          </div>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="hvh-lightbox-nav is-next"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((prev) =>
                  prev === null ? 0 : (prev + 1) % clickableUrls.length
                );
              }}
              aria-label="Foto berikutnya"
            >
              ›
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
