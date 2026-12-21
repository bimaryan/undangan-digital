"use client";

import React, { useEffect, useState } from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";
import { ArtDecoDividerSvg } from "./NoirGalaOrnamentsSvg";

export type NoirGalleryItem = {
  url?: string;
  caption?: string;
};

type NoirGalaGalleryProps = {
  spec: CategoryGridSpec;
  items: NoirGalleryItem[];
  previewMode?: boolean;
};

export function NoirGalaGallery({
  spec,
  items,
  previewMode = false,
}: NoirGalaGalleryProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const slotCount = Math.max(0, spec.gallerySlotCount || 4);
  const normalized = Array.from({ length: slotCount }, (_, idx) => {
    const raw = items[idx];
    const slotMeta = spec.slotSpecs[idx];
    return {
      url: raw?.url?.trim() || "",
      caption:
        raw?.caption?.trim() ||
        slotMeta?.captionPlaceholder?.replace(/^Contoh:\s*/i, "") ||
        `Momen Gala #${idx + 1}`,
      badge: slotMeta?.badge || "Landscape 16:10",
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
            : (prev - 1 + Math.max(1, clickableUrls.length)) % clickableUrls.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, clickableUrls.length]);

  if (slotCount === 0 || visibleItems.length === 0) return null;

  const openLightboxForUrl = (url: string) => {
    if (!url || previewMode) return;
    const idx = clickableUrls.findIndex((c) => c.url === url);
    if (idx >= 0) setLightboxIdx(idx);
  };

  return (
    <section className="ngs-block">
      <div className="ngs-section-head">
        <span className="ngs-kicker">{spec.galleryKicker}</span>
        <h2 className="ngs-section-title">{spec.galleryTitle}</h2>
        <ArtDecoDividerSvg className="ngs-deco-divider" />
      </div>

      {/* MODE 1: RINGKAS (1 Foto Banner Grup Landscape 16:10) */}
      {spec.galleryVariant === "single" ? (
        <figure className="ngs-banner-card">
          <div
            className={`ngs-banner-media${visibleItems[0].url && !previewMode ? " is-clickable" : ""}`}
            onClick={() => openLightboxForUrl(visibleItems[0].url)}
            role={visibleItems[0].url && !previewMode ? "button" : undefined}
            tabIndex={visibleItems[0].url && !previewMode ? 0 : undefined}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") openLightboxForUrl(visibleItems[0].url);
            }}
          >
            {visibleItems[0].url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={visibleItems[0].url} alt={visibleItems[0].caption} />
            ) : (
              <div className="ngs-photo-empty">
                <span className="ngs-photo-empty-badge">{visibleItems[0].badge}</span>
                <span>{visibleItems[0].caption}</span>
                <small>Foto Banner Angkatan / Tim 16:10</small>
              </div>
            )}
          </div>
          <figcaption className="ngs-banner-caption">{visibleItems[0].caption}</figcaption>
        </figure>
      ) : (
        /* MODE 2 & 3: GALERI ANGKATAN (4 foto 16:10) & EDITORIAL NOSTALGIA (6 foto 16:10)
           Auto-spans hero #1 and lone orphan last photo (e.g. #6) cleanly centered full-width! */
        <div
          className={`ngs-nostalgia-grid${visibleItems.length >= 6 ? " is-editorial" : ""}`}
        >
          {visibleItems.map((item, idx) => {
            const hasHeroSpan = visibleItems.length >= 5;
            const remainingCount = hasHeroSpan ? visibleItems.length - 1 : visibleItems.length;
            const isHeroWide = hasHeroSpan && idx === 0;
            const isOrphanLast =
              idx === visibleItems.length - 1 && remainingCount % 2 === 1;
            const isFullWidth = isHeroWide || isOrphanLast;
            return (
              <figure
                key={idx}
                className={`ngs-nostalgia-card${isFullWidth ? " is-span2" : ""}${
                  item.url && !previewMode ? " is-clickable" : ""
                }`}
                onClick={() => openLightboxForUrl(item.url)}
              >
                <div className="ngs-nostalgia-media">
                  {item.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.url} alt={item.caption} loading="lazy" />
                  ) : (
                    <div className="ngs-photo-empty">
                      <span className="ngs-photo-empty-badge">{item.badge}</span>
                      <span>{item.caption}</span>
                    </div>
                  )}
                </div>
                <figcaption className="ngs-nostalgia-caption">
                  <span className="ngs-nostalgia-num">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="ngs-nostalgia-text">{item.caption}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxIdx !== null && clickableUrls[lightboxIdx] ? (
        <div
          className="ngs-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto gala"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="ngs-lightbox-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup foto"
          >
            ✕
          </button>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="ngs-lightbox-nav is-prev"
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
          <div className="ngs-lightbox-content" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clickableUrls[lightboxIdx].url}
              alt={clickableUrls[lightboxIdx].caption}
            />
            <p className="ngs-lightbox-caption">{clickableUrls[lightboxIdx].caption}</p>
          </div>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="ngs-lightbox-nav is-next"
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
