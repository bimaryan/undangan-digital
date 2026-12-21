"use client";

import React, { useEffect, useState } from "react";
import type { CategoryGridSpec } from "@/lib/orderPresets";
import { SkylineDividerSvg } from "./TwilightOrnamentsSvg";

export type TwilightGalleryItem = {
  url?: string;
  caption?: string;
};

type TwilightSkylineGalleryProps = {
  spec: CategoryGridSpec;
  items: TwilightGalleryItem[];
  previewMode?: boolean;
};

export function TwilightSkylineGallery({
  spec,
  items,
  previewMode = false,
}: TwilightSkylineGalleryProps) {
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
        `Momen Rooftop #${idx + 1}`,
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
    <section className="tsg-block">
      <div className="tsg-section-head">
        <span className="tsg-kicker">{spec.galleryKicker}</span>
        <h2 className="tsg-section-title">{spec.galleryTitle}</h2>
        <SkylineDividerSvg className="tsg-deco-divider" />
      </div>

      {/* MODE 1: RINGKAS (1 Foto Banner Grup Landscape 16:10) */}
      {spec.galleryVariant === "single" ? (
        <figure className="tsg-banner-card">
          <div
            className={`tsg-banner-media${visibleItems[0].url && !previewMode ? " is-clickable" : ""}`}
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
              <div className="tsg-photo-empty">
                <span className="tsg-photo-empty-badge">{visibleItems[0].badge}</span>
                <span>{visibleItems[0].caption}</span>
                <small>Foto Banner Angkatan / Tim 16:10</small>
              </div>
            )}
          </div>
          <figcaption className="tsg-banner-caption">{visibleItems[0].caption}</figcaption>
        </figure>
      ) : (
        /* MODE 2 & 3: GALERI ANGKATAN (4 foto 16:10) & EDITORIAL NOSTALGIA (6 foto 16:10)
           Auto-spans hero #1 and lone orphan last photo (e.g. #6) cleanly centered full-width! */
        <div
          className={`tsg-nostalgia-grid${visibleItems.length >= 6 ? " is-editorial" : ""}`}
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
                className={`tsg-nostalgia-card${isFullWidth ? " is-span2" : ""}${
                  item.url && !previewMode ? " is-clickable" : ""
                }`}
                onClick={() => openLightboxForUrl(item.url)}
              >
                <div className="tsg-nostalgia-media">
                  {item.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.url} alt={item.caption} loading="lazy" />
                  ) : (
                    <div className="tsg-photo-empty">
                      <span className="tsg-photo-empty-badge">{item.badge}</span>
                      <span>{item.caption}</span>
                    </div>
                  )}
                </div>
                <figcaption className="tsg-nostalgia-caption">
                  <span className="tsg-nostalgia-num">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="tsg-nostalgia-text">{item.caption}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxIdx !== null && clickableUrls[lightboxIdx] ? (
        <div
          className="tsg-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto rooftop"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            className="tsg-lightbox-close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup foto"
          >
            ✕
          </button>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="tsg-lightbox-nav is-prev"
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
          <div className="tsg-lightbox-content" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clickableUrls[lightboxIdx].url}
              alt={clickableUrls[lightboxIdx].caption}
            />
            <p className="tsg-lightbox-caption">{clickableUrls[lightboxIdx].caption}</p>
          </div>
          {clickableUrls.length > 1 ? (
            <button
              type="button"
              className="tsg-lightbox-nav is-next"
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
